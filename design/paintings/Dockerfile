FROM python:3.11-slim
RUN pip install --no-cache-dir onnxruntime pillow numpy
COPY serve.py /serve.py
CMD ["python", "-I", "/serve.py"]
