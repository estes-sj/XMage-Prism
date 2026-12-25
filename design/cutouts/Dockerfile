FROM python:3.11-slim
RUN pip install --no-cache-dir "rembg[cpu]" pillow numpy
ENV U2NET_HOME=/models OMP_NUM_THREADS=2 HOME=/models
COPY serve.py /serve.py
CMD ["python", "-I", "/serve.py"]
