"""Enlarges a commander's art four times: GET /painting?set=c17&number=36 (or ?name=Edgar Markov) gives it as WebP.

X-Artist says who painted it. The art is only 626 pixels wide, too soft for a whole screen. Each one is worked on once
(about 17 seconds on one core) and kept in /cache. The model is Real-ESRGAN's small general one (BSD). It listens on this
machine only, unless BIND says otherwise (0.0.0.0 inside a private Docker network).
"""
import io, json, os, re, threading, urllib.parse, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import numpy as np, onnxruntime as ort
from PIL import Image

CACHE, API = '/cache', 'https://api.scryfall.com/cards/'
work, waiting = threading.Lock(), threading.Semaphore(12)
o = ort.SessionOptions()
o.enable_cpu_mem_arena = o.enable_mem_pattern = False  # it would never give memory back
o.intra_op_num_threads = 1
model = ort.InferenceSession('/models/upscale-x4.onnx', o, providers=['CPUExecutionProvider'])


def get(url, most):
    q = urllib.request.Request(url, headers={'User-Agent': 'card-cutout/1.0', 'Accept': '*/*'})
    with urllib.request.urlopen(q, timeout=20) as r:
        b = r.read(most + 1)
    if len(b) > most:
        raise ValueError('too large')
    return b


def make(url, path):
    card = json.loads(get(url, 400_000))
    face = card if 'image_uris' in card else card['card_faces'][0]
    art = Image.open(io.BytesIO(get(face['image_uris']['art_crop'], 6_000_000))).convert('RGB')
    if art.width * art.height < 700_000:
        x = (np.asarray(art, np.float32) / 255).transpose(2, 0, 1)[None]
        y = model.run(None, {'x': x})[0][0].clip(0, 1)
        art = Image.fromarray((y * 255 + 0.5).astype('uint8').transpose(1, 2, 0))
    art.save(path + '.tmp', 'WEBP', quality=90)
    with open(path + '.json', 'w') as f:
        json.dump({'artist': face.get('artist') or card.get('artist', '')}, f)
    os.replace(path + '.tmp', path)


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        url = urllib.parse.urlsplit(self.path)
        q = {k: v[0] for k, v in urllib.parse.parse_qs(url.query).items()}
        code, number, name = q.get('set', '').lower(), q.get('number', ''), q.get('name', '')
        if url.path != '/painting':
            return self.send_error(404)
        if re.fullmatch(r'[a-z0-9]{2,6}', code) and re.fullmatch(r'[0-9A-Za-z★†Φ-]{1,12}', number):
            key, source = f'{code}-{number}', f'{API}{code}/{urllib.parse.quote(number)}'
        elif 0 < len(name) <= 120:
            key, source = 'name-' + re.sub(r'[^a-z0-9]+', '-', name.lower())[:120], f'{API}named?exact=' + urllib.parse.quote(name)
        else:
            return self.send_error(400)
        path = f'{CACHE}/{key}.webp'
        if not os.path.exists(path):
            if not waiting.acquire(blocking=False):
                return self.send_error(503)
            try:
                with work:
                    if not os.path.exists(path):
                        make(source, path)
            except Exception as e:
                print('failed', key, repr(e)[:200], flush=True)
                return self.send_error(404)
            finally:
                waiting.release()
        with open(path, 'rb') as f:
            body = f.read()
        with open(path + '.json') as f:
            about = json.load(f)
        self.send_response(200)
        for k, v in {'Content-Type': 'image/webp', 'Content-Length': str(len(body)), 'Cache-Control': 'public, max-age=86400', 'X-Artist': urllib.parse.quote(about['artist'])}.items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *a):
        pass


print('ready', flush=True)
ThreadingHTTPServer((os.environ.get('BIND', '127.0.0.1'), 19098), Handler).serve_forever()
