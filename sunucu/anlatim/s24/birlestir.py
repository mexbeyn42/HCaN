from PIL import Image
A='kapak tema ana onek medya guven asistan sor profil destek gun'.split()
o=Image.new('RGB',(1812,3*530*1),'#888');o=Image.new('RGB',(1512,1770),'#888')
for k,n in enumerate(A):
  i=Image.open(f'dz/g-{n}.png').convert('RGB')
  if n=='gun':
    g=Image.open('dy/9629.webp');F=[];T=[]
    for f in range(g.n_frames):
      g.seek(f);T.append(g.info.get('duration',100));b=i.copy();x=g.convert('RGB').resize((770,286),Image.LANCZOS);b.paste(x,(56,200));F.append(b)
    F[0].save('dz/gun.webp',save_all=True,append_images=F[1:],duration=T,loop=0,quality=82,method=4);i=F[0]
  else: i.save(f'dz/{n}.webp',quality=88,method=6)
  if k<9: o.paste(i.resize((500,292)),(0,0)) if 0 else None
  o.paste(i.resize((752,439)),(k%2*758,k//2*443)) if k<8 else None
o.save('y7.png')
p=Image.new('RGB',(1512,880),'#888')
for k,n in enumerate(A[8:]):p.paste(Image.open(f'dz/g-{n}.png').convert('RGB').resize((752,439)),(k%2*758,k//2*443))
p.save('y8.png')
