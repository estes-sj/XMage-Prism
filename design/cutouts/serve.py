"""Cuts the figure out of a commander's art: GET /cut?set=c17&number=36 (or ?name=Edgar Markov) gives its mask, and with &art=1 the art itself,
enlarged four times.

X-Print says which printing it fits, X-Artist who painted it. Each picture is worked on once (about 25 seconds on one
core) and kept in /cache. IS-Net (Apache 2.0, run by rembg) cuts; BiRefNet cuts finer but needs over 5 GB. Real-ESRGAN's
small general model (BSD) enlarges, as the art is only 626 pixels wide. It listens on this machine only.
"""
import io, json, os, re, threading, urllib.parse, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from PIL import Image, ImageFilter

CACHE, API = '/cache', 'https://api.scryfall.com/cards/'
work, waiting = threading.Lock(), threading.Semaphore(12)
session = larger = None  # the models load with the first new picture; those in the cache need them not


def get(url, most):
    q = urllib.request.Request(url, headers={'User-Agent': 'card-cutout/1.0', 'Accept': '*/*'})
    with urllib.request.urlopen(q, timeout=20) as r:
        b = r.read(most + 1)
    if len(b) > most:
        raise ValueError('too large')
    return b


def enlarge(art):
    import numpy as np
    x = (np.asarray(art, np.float32) / 255).transpose(2, 0, 1)[None]
    y = larger.run(None, {'x': x})[0][0].clip(0, 1)
    return Image.fromarray((y * 255 + 0.5).astype('uint8').transpose(1, 2, 0))


def tidy(mask):
    """Fills small holes within the figure, and drops loose pieces beside it."""
    import numpy as np
    from scipy import ndimage as nd
    from skimage.morphology import reconstruction
    m = np.asarray(mask, np.float32)
    seed = np.full_like(m, m.max())
    seed[0], seed[-1], seed[:, 0], seed[:, -1] = m[0], m[-1], m[:, 0], m[:, -1]
    full = reconstruction(seed, m, method='erosion')
    holes, n = nd.label(full - m > 12)
    small = np.concatenate([[False], np.bincount(holes.ravel(), minlength=n + 1)[1:] < 0.002 * m.size])
    m = np.where(nd.binary_dilation(small[holes], iterations=4), full, m)
    parts, n = nd.label(m > 150)
    size = np.bincount(parts.ravel(), minlength=n + 1)
    size[0] = 0
    keep = nd.binary_dilation((size >= 0.25 * size.max())[parts] & (parts > 0), iterations=10)
    return Image.fromarray((m * nd.gaussian_filter(keep.astype('float32'), 3)).clip(0, 255).astype('uint8'))


def make(url, path):
    global session, larger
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
        larger = lean('/models/models/upscale-x4.onnx', providers=['CPUExecutionProvider'])
        session = new_session('isnet-general-use')
    card = json.loads(get(url, 400_000))
    face = card if 'image_uris' in card else card['card_faces'][0]
    art = Image.open(io.BytesIO(get(face['image_uris']['art_crop'], 6_000_000))).convert('RGB')
    if art.width * art.height < 700_000:
        art = enlarge(art)
    art.save(path + '-art', 'WEBP', quality=90)
    mask = remove(art, session=session, only_mask=True)
    tidy(mask.convert('L').resize((art.width // 2, art.height // 2), Image.LANCZOS)).filter(ImageFilter.GaussianBlur(0.8)).save(path + '.tmp', 'WEBP', quality=85)
    with open(path + '.json', 'w') as f:
        json.dump({'print': f"{card['set']}/{card['collector_number']}", 'artist': face.get('artist') or card.get('artist', '')}, f)
    os.replace(path + '.tmp', path)  # last: the mask says that all of it is there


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
        path = f'{CACHE}/{key}-x4.webp'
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
        with open(path + '-art' if 'art' in q else path, 'rb') as f:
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
