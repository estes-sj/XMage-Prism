"""Cuts the figure out of a commander's art: GET /cut?set=c17&number=36 (or ?name=Edgar Markov) gives its mask.

X-Print says which printing it fits, X-Artist who painted it. Each picture is worked on once (about eight seconds on two
cores) and kept in /cache. The model is IS-Net (Apache 2.0), run by rembg; BiRefNet cuts finer but needs over 5 GB. It listens on this machine only.
"""
import io, json, os, re, threading, urllib.parse, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from PIL import Image, ImageFilter

CACHE, API = '/cache', 'https://api.scryfall.com/cards/'
work, waiting = threading.Lock(), threading.Semaphore(12)
session = None  # the model loads with the first new picture; those in the cache need none


def get(url, most):
    q = urllib.request.Request(url, headers={'User-Agent': 'card-cutout/1.0', 'Accept': '*/*'})
    with urllib.request.urlopen(q, timeout=20) as r:
        b = r.read(most + 1)
    if len(b) > most:
        raise ValueError('too large')
    return b


def make(url, path):
    global session
    from rembg import new_session, remove  # half a minute, so only when there is a new picture
    if not session:
        import onnxruntime as ort
        start = ort.InferenceSession

        def lean(*args, sess_options=None, **more):
            # its pool never gives memory back and grew to 8 GB with a larger model
            o = sess_options or ort.SessionOptions()
            o.enable_cpu_mem_arena = o.enable_mem_pattern = False
            return start(*args, sess_options=o, **more)
        ort.InferenceSession = lean
    session = session or new_session('isnet-general-use')
    card = json.loads(get(url, 400_000))
    face = card if 'image_uris' in card else card['card_faces'][0]
    art = Image.open(io.BytesIO(get(face['image_uris']['art_crop'], 6_000_000))).convert('RGB')
    remove(art, session=session, only_mask=True).filter(ImageFilter.GaussianBlur(0.6)).save(path + '.tmp', 'WEBP', quality=80)
    with open(path + '.json', 'w') as f:
        json.dump({'print': f"{card['set']}/{card['collector_number']}", 'artist': face.get('artist') or card.get('artist', '')}, f)
    os.replace(path + '.tmp', path)


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        url = urllib.parse.urlsplit(self.path)
        q = {k: v[0] for k, v in urllib.parse.parse_qs(url.query).items()}
        code, number, name = q.get('set', '').lower(), q.get('number', ''), q.get('name', '')
        if url.path != '/cut':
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
        for k, v in {'Content-Type': 'image/webp', 'Content-Length': str(len(body)), 'Cache-Control': 'public, max-age=86400', 'X-Print': urllib.parse.quote(about['print']), 'X-Artist': urllib.parse.quote(about['artist'])}.items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *a):
        pass


print('ready', flush=True)
ThreadingHTTPServer(('127.0.0.1', 19098), Handler).serve_forever()
