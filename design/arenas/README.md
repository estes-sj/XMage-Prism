# Arenas

Fifteen rooms built and lit in Blender by script: `manor`, `foundry`, `grove`, `icehall`, `lavahall`, `skytemple`, `library`, `sunken`,
`graveyard`, `desert`, `blackspire`, `winterhold`, `hoard`, `tavern`, `sanctum`. `kit.py` has the walls, materials, lights and the saving; each room is one file. The models and textures are from Poly Haven (CC0).

A room is saved in `webclient/public/arenas/` as

- `<id>.webp`: the still room, for the settings, Calm and devices without WebGL 2;
- `<id>-a.webp` and `<id>-b.webp`: its steady and its flickering light, which the client adds up (`arena/live.ts`);
- `<id>.json`: where flames, fans, arcs, lava and water are, in parts of the picture.

On the flat board the room is the background. On the high-detail 3D table it is thrown from the camera it was rendered
with onto a real floor and walls (`table3d/stage.tsx`), so change the camera in `kit.py` and there together.

    pip install bpy==5.3.1 pillow        # Python 3.13, best in a container that is thrown away
    python3 -I fetch.py <folder>         # the models and textures
    ASSETS=<folder> CORES=2 SIZE=1920,1080,24 PYTHONPATH=. python manor.py   # saves to /w/rooms

A new room also needs a line in `ARENAS` and `ROOMS` (`lib/looks.ts`), its lamp colors in `TABLES` (`table3d/fine.tsx`), the
light on the cards in `GLOW` (`table3d/stage.tsx`), the material of its panels in `styles/room.css` and its sound in
`ROOM_SOUND` (`lib/sound/ambience.ts`).
