# Portrait frames

One frame for each milestone on a player's record, sculpted and lit in Blender by `frames.py`. All shapes are made by the
script, so there are no models or textures to fetch. It writes `<frame>.webp`, 288 pixels wide with a clear middle, for
`webclient/public/frames/`.

    pip install bpy==5.3.1 pillow        # Python 3.13, best in a container that is thrown away
    OUT=<folder> CORES=3 python frames.py               # all of them, about ten minutes
    OUT=<folder> PX=384 SAMPLES=16 python frames.py red # a quick look at one

A new frame needs a function here, listed in `FRAMES`, and its id in `webclient/src/lib/frames.ts`.
