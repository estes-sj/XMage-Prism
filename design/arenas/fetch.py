"""fetch.py <folder>: the CC0 models and textures of the rooms, from Poly Haven"""
import json,os,sys,urllib.request as u,hashlib
from concurrent.futures import ThreadPoolExecutor
R=sys.argv[1]
IDS='''m:ArmChair_01 m:GothicCabinet_01 m:GothicCommode_01 m:boulder_01 m:dead_tree_trunk_02 m:fancy_picture_frame_01 m:fern_02 m:gothic_statue m:industrial_caged_sconce m:kite_shield m:large_castle_door m:lion_head m:mantel_clock_01 m:marble_bust_01 m:ornate_mirror_01 m:treasure_chest m:tree_stump_01 m:vintage_grandfather_clock_01 m:wine_barrel_01 m:wooden_bookshelf_worn t:bark_brown_02 t:castle_brick_07 t:dark_paneled_wood t:dark_rock_02 t:dark_wood t:forest_leaves_02 t:hangar_concrete_floor t:herringbone_parquet t:marble_01 t:marble_tiles t:metal_plate t:monastery_stone_floor t:mossy_cobblestone t:quatrefoil_jacquard_fabric t:rock_wall_08 t:rock_wall_10 t:snow_02 m:lambis_shell m:antique_ceramic_vase_01 m:quiver_tree_01 t:coast_sand_01 t:sand_01 t:large_sandstone_blocks_01 t:sandstone_blocks_05 m:antique_estoc m:ornate_medieval_mace m:brass_vase_01 m:brass_vase_03 m:brass_pot_01 m:book_encyclopedia_set_01 m:jug_01 m:wooden_table_02 m:round_wooden_table_01 m:wooden_stool_01 m:painted_wooden_bench m:wine_bottles_01 m:wooden_crate_01 m:namaqualand_boulder_02 m:chemistry_set m:wooden_axe m:brass_goblets m:ornate_war_hammer m:wooden_barrels_01 t:church_bricks_03 t:rock_face_03 m:bull_head m:moon_rock_01 t:wood_floor_deck t:medieval_wood'''
def get(url,path,md5=None):
    if os.path.exists(path): return
    os.makedirs(os.path.dirname(path),exist_ok=True)
    b=u.urlopen(u.Request(url,headers={'User-Agent':'asset-fetch'}),timeout=60).read()
    assert not md5 or hashlib.md5(b).hexdigest()==md5,url
    open(path,'wb').write(b)
def one(a):
    kind,i=a.split(':'); 
    d=json.load(u.urlopen(u.Request('https://api.polyhaven.com/files/'+i,headers={'User-Agent':'asset-fetch'}),timeout=60))
    if kind=='m':
        g=d['gltf']['1k']['gltf']; get(g['url'],f'{R}/{i}/{i}.gltf',g.get('md5'))
        for p,x in g['include'].items():
            assert '..' not in p and not p.startswith('/'); get(x['url'],f'{R}/{i}/{p}',x.get('md5'))
    else:
        for name,out in (('Diffuse','diff'),('nor_gl','nor'),('Rough','rough')):
            if name in d: get(d[name]['2k']['jpg']['url'],f'{R}/{i}/{out}.jpg',d[name]['2k']['jpg'].get('md5'))
    return i
def safe(a):
    try: return one(a)
    except Exception as e: return f'FAILED {a} {e!r}'[:200]
with ThreadPoolExecutor(6) as p: print(*p.map(safe,IDS.split()))
