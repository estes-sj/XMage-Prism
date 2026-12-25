"""Turns Real-ESRGAN's small general model (BSD-3-Clause) into ONNX, once. In python:3.11-slim with torch (CPU) and onnx:

    curl -L -o /sr/general.pth https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-general-x4v3.pth
    python -I upscale.py    # reads /sr/general.pth, writes /out/upscale-x4.onnx
"""
import torch
from torch import nn
import torch.nn.functional as F
class Net(nn.Module):  # SRVGGNetCompact, Real-ESRGAN (BSD-3-Clause)
    def __init__(s, nf=64, nc=32, up=4):
        super().__init__(); s.up = up
        b = [nn.Conv2d(3, nf, 3, 1, 1), nn.PReLU(nf)]
        for _ in range(nc): b += [nn.Conv2d(nf, nf, 3, 1, 1), nn.PReLU(nf)]
        b.append(nn.Conv2d(nf, 3 * up * up, 3, 1, 1)); s.body = nn.ModuleList(b); s.ps = nn.PixelShuffle(up)
    def forward(s, x):
        y = x
        for m in s.body: y = m(y)
        return s.ps(y) + F.interpolate(x, scale_factor=float(s.up), mode='nearest')
n = Net(); d = torch.load('/sr/general.pth', map_location='cpu', weights_only=True); n.load_state_dict(d.get('params', d)); n.eval()
torch.onnx.export(n, torch.zeros(1, 3, 64, 64), '/out/upscale-x4.onnx', input_names=['x'], output_names=['y'], dynamic_axes={'x': {2: 'h', 3: 'w'}, 'y': {2: 'h', 3: 'w'}}, opset_version=17, dynamo=False)
print('exported')
