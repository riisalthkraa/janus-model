import numpy as np, json
from scipy.optimize import minimize
from scipy.integrate import quad
J=json.load(open('/home/claude/janus-model/js/data.js').read().split('var JANUS_DATA = ')[1].split(';\nif')[0].__class__ and None) if False else None
txt=open('/home/claude/janus-model/js/data.js').read(); D=json.loads(txt.split('var JANUS_DATA = ')[1].split(';\nif (typeof')[0])
sn,bao=D['sn'],D['bao']; zs=np.array(sn['z']); ms=np.array(sn['m']); Ci=np.array(sn['icov']); one=np.ones(len(zs))
zb=np.array(bao['z']); vb=np.array(bao['v']); kb=bao['k']; Bi=np.array(bao['icov'])
def dists(E,ok,zz):
    out=[]
    for z in zz:
        I=quad(lambda x:1/E(x),0,z,limit=200)[0]
        out.append(I if abs(ok)<1e-9 else (np.sinh(np.sqrt(ok)*I)/np.sqrt(ok) if ok>0 else np.sin(np.sqrt(-ok)*I)/np.sqrt(-ok)))
    return np.array(out)
def chi2(E,ok):
    try:
        dm=dists(E,ok,zs); r=ms-5*np.log10((1+zs)*dm); a=one@Ci@r/(one@Ci@one); r=r-a; cs=r@Ci@r
        dmb=dists(E,ok,zb); t=np.array([dmb[i] if k=='DM' else 1/E(zb[i]) if k=='DH' else (zb[i]*dmb[i]**2/E(zb[i]))**(1/3) for i,k in enumerate(kb)])
        b=(t@Bi@vb)/(t@Bi@t); r=vb-b*t; cb=r@Bi@r
        return cs,cb
    except Exception: return 1e9,1e9
def tot(E,ok): c=chi2(E,ok); return (c[0]+c[1]) if np.isfinite(c[0]+c[1]) else 1e9
# références
for name,om in (('LCDM',None),):
    f=lambda p: tot(lambda x:np.sqrt(p[0]*(1+x)**3+1-p[0]),0)
    r=minimize(f,[0.3],method='Nelder-Mead'); print('ΛCDM joint',r.x,chi2(lambda x:np.sqrt(r.x[0]*(1+x)**3+1-r.x[0]),0))
f=lambda p: tot(lambda x:np.sqrt(max(1e-12,2*p[0]*(1+x)**3+(1-2*p[0])*(1+x)**2)),1-2*p[0]) if -0.2<p[0]<0 else 1e9
r=minimize(f,[-0.02],method='Nelder-Mead'); print('Janus publié joint q0',r.x,chi2(lambda x:np.sqrt(2*r.x[0]*(1+x)**3+(1-2*r.x[0])*(1+x)**2),1-2*r.x[0]))
# H-A : deux fluides. E² = Op x³ − On x^m + Ok x²,  Op,On ≥ 0, m libre (comment la masse négative se dilue), Ok = 1 − Op + On
def EA(p):
    Op,On,m=p; ok=1-Op+On
    return (lambda x:np.sqrt(np.maximum(1e-12,Op*(1+x)**3-On*(1+x)**m+ok*(1+x)**2))),ok
def fA(p):
    if p[0]<0 or p[1]<0 or p[2]<-3 or p[2]>3: return 1e9
    E,ok=EA(p)
    if min(p[0]*(1+x)**3-p[1]*(1+x)**p[2]+ok*(1+x)**2 for x in np.linspace(0,2.4,60))<=0: return 1e9
    return tot(E,ok)
best=None
for s in ([0.3,0.5,2.5],[0.3,0.7,0.0],[0.1,0.3,2.8],[0.3,1.0,1.0],[0.5,0.2,-1.0],[0.05,0.2,2.2]):
    r=minimize(fA,s,method='Nelder-Mead',options={'xatol':1e-4,'fatol':1e-3,'maxiter':600})
    print('H-A départ',s,'→',np.round(r.x,3),round(r.fun,1))
    if best is None or r.fun<best.fun: best=r
E,ok=EA(best.x); print('H-A meilleur',best.x,'Ok',ok,chi2(E,ok))
# H-A' : même chose, univers plat imposé (Ok=0) : E² = Op x³ − On x^m, Op − On = 1
def fB(p):
    Op,m=p; On=Op-1
    if On<0 or m>3 or m<-3: return 1e9
    if min(Op*(1+x)**3-On*(1+x)**m for x in np.linspace(0,2.4,60))<=0: return 1e9
    return tot(lambda x:np.sqrt(Op*(1+x)**3-On*(1+x)**m),0)
for s in ([1.5,2.5],[1.2,1.0],[2.0,2.9]):
    r=minimize(fB,s,method='Nelder-Mead'); print('H-A plat',np.round(r.x,3),round(r.fun,1))
# z max de la solution publiée
for q in (-0.087,-0.05,-0.035,-0.021): print('q0',q,'z_max =',round(-1/(2*q),1))
