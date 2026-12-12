import numpy as np, json
from scipy.optimize import minimize_scalar
from scipy.integrate import quad
D='/home/claude/data/'
# ---------- models (dimensionless distances in units c/H0)
def E_j(z,q0): om=2*q0; return np.sqrt(om*(1+z)**3+(1-om)*(1+z)**2)
def dM_j_num(z,q0):
    ok=1-2*q0; I=quad(lambda x:1/E_j(x,q0),0,z)[0]; return np.sinh(np.sqrt(ok)*I)/np.sqrt(ok)
def dL_j(z,q0):  # Mattig, formule de D'Agostini-Petit 2018
    return z+z*z*(1-q0)/(1+q0*z+np.sqrt(1+2*q0*z))
def E_l(z,om): return np.sqrt(om*(1+z)**3+1-om)
def dM_l(z,om):
    z=np.atleast_1d(z); return np.array([quad(lambda x:1/E_l(x,om),0,zz)[0] for zz in z])
# check Mattig vs numerical
for z in (0.1,1,2.3,5): print('mattig check',z,dL_j(z,-0.087)/(1+z),dM_j_num(z,-0.087))
# ---------- Pantheon+
import pandas as pd
df=pd.read_csv(D+'pantheon.dat',sep=r'\s+')
cov=np.loadtxt(D+'pcov.dat',skiprows=1).reshape(1701,1701)
m=(df.zHD>0.01)&(df.IS_CALIBRATOR==0)
idx=np.where(m)[0]; z=df.zHD.values[idx]; zhel=df.zHEL.values[idx]; mb=df.m_b_corr.values[idx]
C=cov[np.ix_(idx,idx)]; Ci=np.linalg.inv(C); one=np.ones(len(idx))
print('N SN',len(idx))
def chi2_full(mu5):  # mu5 = 5log10(dL) ; marginalise offset analytically (minimise)
    r=mb-mu5; a=one@Ci@r/(one@Ci@one); r=r-a; return r@Ci@r
def mu_j(q0): return 5*np.log10((1+zhel)/(1+z)*dL_j(z,q0))
def mu_l(om): return 5*np.log10((1+zhel)*dM_l(z,om))
res={}
rj=minimize_scalar(lambda q:chi2_full(mu_j(q)),bounds=(-0.2,0.0),method='bounded')
rl=minimize_scalar(lambda o:chi2_full(mu_l(o)),bounds=(0.05,0.8),method='bounded')
def err(f,x0,c0,lo,hi):
    from scipy.optimize import brentq
    a=brentq(lambda x:f(x)-c0-1,lo,x0); b=brentq(lambda x:f(x)-c0-1,x0,hi); return (b-a)/2
ej=err(lambda q:chi2_full(mu_j(q)),rj.x,rj.fun,-0.2,-0.0001); el=err(lambda o:chi2_full(mu_l(o)),rl.x,rl.fun,0.05,0.8)
res['sn_full']={'N':int(len(idx)),'janus':{'q0':rj.x,'err':ej,'chi2':rj.fun},'lcdm':{'om':rl.x,'err':el,'chi2':rl.fun},
 'janus_paper':{'q0':-0.087,'chi2':chi2_full(mu_j(-0.087))},
 'eds':{'chi2':chi2_full(mu_l(0.99999))},'milne':{'chi2':chi2_full(5*np.log10((1+zhel)*np.sinh(np.log(1+z))))}}
print(json.dumps(res,indent=1))
# ---------- binned (diag errors) for the browser
sig=df.m_b_corr_err_DIAG.values[idx]
edges=np.logspace(np.log10(0.01),np.log10(2.3),37); bins=[]
for a,b in zip(edges[:-1],edges[1:]):
    s=(z>=a)&(z<b)
    if s.sum()<3: continue
    w=1/sig[s]**2
    # recentre chaque SN au z moyen du bin avec une pente locale neutre (5/ln10/z ~ loi de Hubble) -> biais négligeable
    zb=np.exp(np.sum(w*np.log(z[s]))/w.sum())
    mcorr=mb[s]-5*np.log10(z[s]/zb)
    bins.append([round(float(zb),5),round(float(np.sum(w*mcorr)/w.sum()),4),round(float(1/np.sqrt(w.sum())),4),int(s.sum())])
bins=np.array(bins); print(len(bins),'bins', bins[:,3].sum())
zb,mbb,sb=bins[:,0],bins[:,1],bins[:,2]
def chi2_bin(mu5):
    w=1/sb**2; r=mbb-mu5; a=np.sum(w*r)/w.sum(); return float(np.sum(w*(r-a)**2)),a
fj=lambda q:chi2_bin(5*np.log10(dL_j(zb,q)))[0]; fl=lambda o:chi2_bin(5*np.log10((1+zb)*dM_l(zb,o)))[0]
bj=minimize_scalar(fj,bounds=(-0.2,0),method='bounded'); bl=minimize_scalar(fl,bounds=(0.05,0.8),method='bounded')
res['sn_bin']={'nb':len(bins),'janus':{'q0':bj.x,'chi2':bj.fun},'lcdm':{'om':bl.x,'chi2':bl.fun},'janus_paper_chi2':fj(-0.087)}
print(res['sn_bin'])
# ---------- DESI DR2 BAO
rows=[l.split() for l in open(D+'dr2_desi_gaussian_bao_ALL_GCcomb_mean.txt') if not l.startswith('#')]
zB=np.array([float(r[0]) for r in rows]); vB=np.array([float(r[1]) for r in rows]); kB=[r[2][:2] for r in rows]
CB=np.loadtxt(D+'dr2_desi_gaussian_bao_ALL_GCcomb_cov.txt'); CBi=np.linalg.inv(CB)
def shape(zs,kinds,dM,E):
    out=[]
    for zz,k in zip(zs,kinds):
        dm=dM(zz); dh=1/E(zz)
        out.append(dm if k=='DM' else dh if k=='DH' else (zz*dm*dm*dh)**(1/3))
    return np.array(out)
def chi2_bao(t):
    beta=(t@CBi@vB)/(t@CBi@t); r=vB-beta*t; return float(r@CBi@r),beta
fbj=lambda q:chi2_bao(shape(zB,kB,lambda x:dL_j(x,q)/(1+x),lambda x:E_j(x,q)))
fbl=lambda o:chi2_bao(shape(zB,kB,lambda x:dM_l(x,o)[0],lambda x:E_l(x,o)))
aj=minimize_scalar(lambda q:fbj(q)[0],bounds=(-0.08,0),method='bounded'); al=minimize_scalar(lambda o:fbl(o)[0],bounds=(0.05,0.8),method='bounded')
res['bao']={'n':len(vB),'janus':{'q0':aj.x,'chi2':aj.fun,'beta':fbj(aj.x)[1]},'janus_paper':{'chi2':fbj(-0.087)[0],'beta':fbj(-0.087)[1]},
 'janus_snbest':{'chi2':fbj(rj.x)[0]},'lcdm':{'om':al.x,'chi2':al.fun,'beta':fbl(al.x)[1]}}
print(json.dumps(res['bao'],indent=1))
# scan q0 for bao
for q in (-0.2,-0.15,-0.087,-0.05,-0.02,-0.001): print(q,fbj(q))
json.dump({'res':res,'bins':bins.tolist(),'bao':{'z':zB.tolist(),'v':vB.tolist(),'k':kB,'cov':CB.tolist()}},open('fit.json','w'))
