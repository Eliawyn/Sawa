import numpy as np, cv2
W,H=1170,1680
Y,X=np.mgrid[0:H,0:W].astype(np.float32); x=X/W; y=Y/W   # unités = largeur
rng=np.random.default_rng(7)
def grain(s):
    n=rng.standard_normal((H,W)).astype(np.float32)
    f=cv2.GaussianBlur(n,(0,0),.75); return s*f/f.std()
hexc=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def mix(a,b,t): return a+(b-a)*t[...,None]
def ramp(t,stops):
    t=np.clip(t,0,1); out=np.zeros((H,W,3),np.float32); p=[s[0] for s in stops]
    for c in range(3): out[...,c]=np.interp(t,p,[hexc(s[1])[c] for s in stops])
    return out
bump=lambda c,w,h:h*np.exp(-((x-c)/w)**2)
def layer(img,ridge,col,soft=.0016):
    a=np.clip((y-ridge)/soft+.5,0,1); return mix(img,col,a)
def sky(sx,sy,r,warm):
    img=ramp(y/1.02,[(0,'#CFE7F6'),(.42,'#DFEFF8'),(.72,'#FBEFE4'),(1,'#FFE0CB')])
    d=np.hypot(x-sx,y-sy)
    img=mix(img,hexc('#FFD9BD'),np.exp(-(d/(r*2.3))**2)*warm)
    disc=ramp((y-sy)/(2*r)+.5,[(0,'#FFD3A6'),(.55,'#FFB48C'),(1,'#FB957A')])
    return mix(img,disc,1-ss(r*.93,r*1.05,d+grain(.0045)))
def finish(img,name):
    img=mix(img,hexc('#F5FAFD'),ss(1.12,1.36,y))
    img=img+grain(2.6)[...,None]
    cv2.imwrite(name,cv2.cvtColor(np.clip(img,0,255).astype(np.uint8),cv2.COLOR_RGB2BGR))
def hill(img,ridge,stops,light,amp=.11,depth=.36,k=.5):
    d=(y-ridge)/depth
    t=np.clip(d,0,1)*k+light*(1-k)+grain(amp)
    return layer(img,ridge,ramp(t,stops))
# --- mois chargé : sommet large et plat
img=sky(.80,.735,.135,.9)
far=.90-bump(.02,.22,.06)-bump(1.0,.2,.07)
img=hill(img,far,[(0,'#BFDDEE'),(1,'#E9F3F8')],x*0+.4,.08)
c=.42
u=np.abs(x-c)
flank=np.where(x<c,1.,.92)
prof=.36/(1+(np.maximum(u-.105,0)/.205*flank)**1.8)
top=.007*np.sin((x-c)*36)*np.exp(-(u/.13)**4)+.010*np.sin(x*23+1)*ss(.08,.3,u)
ridge=.935-prof-top
fold=.035*np.sin((x-c)*17+y*5+.6)+.012*np.sin((x-c)*41-y*9)
lit=ss(-.24,.30,(x-c)+(y-.6)*-.14+fold)
body=ramp(lit+grain(.085),[(0,'#3F7FAE'),(.30,'#6FA9D0'),(.52,'#B5D5E8'),(.68,'#F6E6DB'),(.88,'#FFC3A0'),(1,'#FFB08A')])
body=mix(body,hexc('#DCECF5'),ss(.24,.43,y-ridge+0*x)*.8)
cap=1-ss(.035,.075,(y-ridge)+.016*np.sin(x*58)+.011*np.sin(x*103+2)+grain(.008)); cap*=1-ss(.15,.21,u)
snow=ramp(lit,[(0,'#DCEBF5'),(.5,'#FFFFFF'),(1,'#FFF3EA')])
body=body+(snow-body)*(cap*.92)[...,None]
img=layer(img,ridge,body)
h1=.985-bump(.10,.24,.115)-bump(.62,.20,.045)
img=hill(img,h1,[(0,'#5E9CC6'),(.5,'#9CC8E2'),(1,'#D9EBF5')],ss(0,.6,x)*.9,.12)
h2=1.05-bump(.95,.34,.135)-bump(.30,.22,.035)
img=hill(img,h2,[(0,'#FFC6A6'),(.35,'#CFE3E6'),(1,'#A9D0E6')],ss(1.05,.55,x),.12)if False else hill(img,h2,[(0,'#F9C8AC'),(.4,'#D5E6E6'),(1,'#CFE5F2')],1-ss(.55,1.02,x),.12)
h3=1.14-bump(.18,.36,.10)
img=hill(img,h3,[(0,'#8FC0DE'),(.5,'#BFDDEE'),(1,'#EAF4FA')],ss(.0,.75,x),.11)
finish(img,'mois-charge.png')
# --- mois tranquille : collines basses, soleil haut
img=sky(.66,.60,.165,.9)
a1=.90-bump(.22,.26,.075)-bump(.86,.22,.06)
img=hill(img,a1,[(0,'#FFC7A8'),(.5,'#FFDDC8'),(1,'#FBEFE6')],x*0+.35,.10)
a2=.965-bump(.70,.30,.095)-bump(.0,.2,.05)
img=hill(img,a2,[(0,'#7FB4D6'),(.45,'#AED2E7'),(1,'#DDEEF6')],1-ss(.35,.95,1-x),.12)
a3=1.04-bump(.22,.34,.10)-bump(1.02,.2,.05)
img=hill(img,a3,[(0,'#A9D6B8'),(.5,'#CBE7D2'),(1,'#E6F3EC')],ss(0,.6,x),.11)
a4=1.14-bump(.78,.40,.085)
img=hill(img,a4,[(0,'#9CC9E3'),(.5,'#C6E1F0'),(1,'#EEF6FB')],1-ss(.3,.95,x),.11)
finish(img,'mois-tranquille.png')
a=cv2.imread('mois-charge.png');b=cv2.imread('mois-tranquille.png');cv2.imwrite('duo.png',cv2.resize(np.hstack([a,b]),None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA))

for n in ('mois-charge','mois-tranquille'): cv2.imwrite(n+'.jpg',cv2.imread(n+'.png'),[1,90])
