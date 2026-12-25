# Paintings for the commander entrances

`serve.py` hands the client a commander's art enlarged four times. The trial client reaches it through the proxy in
`webclient/vite.config.ts`, a server through its gateway: `PAINTING_URL` is the address of this service (see
`docker/compose.high-detail.yml`). Production has none yet: without it an entrance shows the art as the
gateway has it, which is soft on a large screen. An earlier version cut the figure out of the art, but it lost wings,
hands and whole dragons.

    docker build -t hd-paintings .
    docker run -d --name hd-paintings --restart unless-stopped --network host --cpus 1 --memory 1500m --memory-swap 1500m \
      -v <models>:/models:ro -v <cache>:/cache hd-paintings

It listens on 127.0.0.1:19098. For a server in a container, run it in that server's network with `-e BIND=0.0.0.0` in place of
`--network host`. The model is made once with `upscale.py`, whose first lines say how; put `upscale-x4.onnx`
into `<models>`. A new commander takes about 17 seconds, so the client asks when the game starts.
