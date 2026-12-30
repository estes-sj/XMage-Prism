"""How far away everything in a flat room is, so that its animals can walk behind the furniture (webclient/src/components/game/arena/pets.ts).
Reads the room files real.py wrote:  python3 -I far.py <folder with the .room files> <folder to write to> room...
<room>-far.webp: seen from the camera of kit.py, black at 10 m and white at 26, 0 where nothing is. lamps.json: the lamps of each room."""
import json, math, os, sys
import numpy as np
from PIL import Image

SRC, OUT, ROOMS = sys.argv[1], sys.argv[2], sys.argv[3:]
W, H = 1280, 720
CAM, LOOK = np.array([0, 13.4, 13.2]), np.array([0, 0, -0.75])
ahead = (LOOK - CAM) / np.linalg.norm(LOOK - CAM); side = np.array([1.0, 0, 0]); up = np.cross(side, ahead)
K = W * 31 / 36  # a 31 mm lens on a 36 mm film
lamps = {}
for name in ROOMS:
    b = open(f'{SRC}/{name}.room', 'rb').read(); e = b.index(b'\n') + 1; h = json.loads(b[:e]); v, t = h['verts'], h['tris']
    lamps[name] = [[round(x, 3) for x in l] for l in h.get('lamps', [])]
    p = np.frombuffer(b, np.uint16, v * 3, e).reshape(-1, 3) / 65535 * np.array(h['size']) + np.array(h['lo'])
    o = e + math.ceil(v * 3 * 2 / 4) * 4 + v * 4; tri = np.frombuffer(b, np.uint32, t * 3, o).reshape(-1, 3)
    q = p - CAM; z = q @ ahead; x = q @ side / np.maximum(z, 0.1) * K + W / 2; y = H / 2 - q @ up / np.maximum(z, 0.1) * K
    keep = (z[tri].min(1) > 1) & (p[tri][:, :, 2].min(1) < h['front']); tri = tri[keep]
    s = np.stack([x[tri], y[tri], z[tri]], 2)
    s = s[(s[:, :, 0].max(1) >= 0) & (s[:, :, 0].min(1) < W) & (s[:, :, 1].max(1) >= 0) & (s[:, :, 1].min(1) < H)]
    far = np.full(W * H, 1e9)
    edge = np.max([np.hypot(*(s[:, i, :2] - s[:, (i + 1) % 3, :2]).T) for i in range(3)], 0)
    n = np.clip(np.ceil(edge / 0.7) + 1, 2, 1400).astype(int); n = np.where(n > 40, (np.ceil(n / 20) * 20).astype(int), n)
    for k in np.unique(n):
        u, w = np.meshgrid(np.linspace(0, 1, k), np.linspace(0, 1, k)); m = u + w <= 1.00001; u, w = u[m], w[m]
        some = s[n == k]; step = max(1, 4_000_000 // len(u))
        for i in range(0, len(some), step):
            a = some[i:i + step]; pts = a[:, 0, None] * (1 - u - w)[None, :, None] + a[:, 1, None] * u[None, :, None] + a[:, 2, None] * w[None, :, None]
            px, py = pts[..., 0].astype(int).ravel(), pts[..., 1].astype(int).ravel(); ok = (px >= 0) & (px < W) & (py >= 0) & (py < H)
            np.minimum.at(far, (py * W + px)[ok], pts[..., 2].ravel()[ok])
    g = np.where(far < 1e8, np.clip((far - 10) / 16 * 255, 1, 255), 0).astype(np.uint8).reshape(H, W)
    Image.fromarray(g).save(f'{OUT}/{name}-far.webp', lossless=True, method=6)
    print(name, os.path.getsize(f'{OUT}/{name}-far.webp') // 1024, 'KB', flush=True)
old = f'{OUT}/lamps.json'
all_ = json.load(open(old)) if os.path.exists(old) else {}
json.dump({**all_, **lamps}, open(old, 'w'), separators=(',', ':'), sort_keys=True)
