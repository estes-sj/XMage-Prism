import base64,io,glob,os,json,subprocess
from PIL import Image,ImageFilter
d='/opt/xmage-tmp/v3d/'; pub='/opt/xmage-web-claude-main/webclient/public/'
def uri(p,w,q=82,blur=0):
    im=Image.open(p).convert('RGB')
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    if blur: im=im.filter(ImageFilter.GaussianBlur(blur))
    b=io.BytesIO(); im.save(b,'WEBP',quality=q); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
img={os.path.basename(f)[:-4]:uri(f,672,80) for f in sorted(glob.glob(d+'c/*.jpg'))}
for k in ('coffee','nebula','island'): img['bg'+k]=uri(pub+f'arenas/{k}.webp',1400,70,7)
img['av1']=uri(pub+'avatars/13.jpg',300); img['av2']=uri(pub+'avatars/17.jpg',300)
js=open(d+'dist/main.js').read().replace('</script','<\\/script')
h=open(d+'page.html').read()
for k,v in {'@@DUEL@@':uri(d+'duel.png',1300,78),'@@FOUR@@':uri(d+'four.png',1300,78),'@@IMG@@':json.dumps(img)}.items(): h=h.replace(k,v)
h=h.replace('@@JS@@',js); open(d+'3d-proposals.html','w').write(h); print(len(h)//1024,'KB')
