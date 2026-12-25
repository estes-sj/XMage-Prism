# Figures for the commander entrances

`serve.py` cuts the figure out of a commander's art and hands the client its mask; the art itself still comes from the
gateway. The trial client reaches it through the proxy in `webclient/vite.config.ts`. The production gateway has no such
service yet: without it an entrance shows the whole art with soft edges.

    docker build -t hd-cutouts .
    docker run -d --name hd-cutouts --restart unless-stopped --network host --cpus 1 --memory 3g --memory-swap 3g \
      -v <models>:/models -v <cache>:/cache hd-cutouts

It listens on 127.0.0.1:19098. The model file (about 180 MB) is downloaded into `/models` once.
