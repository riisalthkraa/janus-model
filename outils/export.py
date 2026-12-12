import numpy as np, json, pandas as pd
from scipy.optimize import minimize_scalar
from scipy.integrate import quad
D='/home/claude/data/'
df=pd.read_csv(D+'pantheon.dat',sep=r'\s+'); cov=np.loadtxt(D+'pcov.dat',skiprows=1).reshape(1701,1701)
idx=np.where((df.zHD>0.01)&(df.IS_CALIBRATOR==0))[0]; z=df.zHD.values[idx]; mb=df.m_b_corr.values[idx]; C=cov[np.ix_(idx,idx)]
sig=df.m_b_corr_err_DIAG.values[idx]
edges=np.logspace(np.log10(0.01),np.log10(2.3),37); W=[]; zb=[]; n=[]
for a,b in zip(edges[:-1],edges[1:]):
    s=(z>=a)&(z<b)
    if s.sum()<3: continue
    w=np.where(s,1/sig**2,0); w/=w.sum(); W.append(w); zb.append(np.exp(np.sum(w*np.log(z)))); n.append(int(s.sum()))
W=np.array(W); zb=np.array(zb)
zz=((W>0).astype(float).T@zb); zz=np.where(zz>0,zz,z); mcorr=mb-5*np.log10(z/zz)   # recentrage sur le z du bin (pente loi de Hubble)
mbin=W@mcorr; Cb=W@C@W.T; Cbi=np.linalg.inv(Cb); one=np.ones(len(zb))
def chi2(mu5):
    r=mbin-mu5; a=one@Cbi@r/(one@Cbi@one); r=r-a; return float(r@Cbi@r)
dLj=lambda z,q:z+z*z*(1-q)/(1+q*z+np.sqrt(1+2*q*z))
dMl=lambda z,o:np.array([quad(lambda x:1/np.sqrt(o*(1+x)**3+1-o),0,zz)[0] for zz in z])
fj=lambda q:chi2(5*np.log10(dLj(zb,q))); fl=lambda o:chi2(5*np.log10((1+zb)*dMl(zb,o)))
bj=minimize_scalar(fj,bounds=(-0.2,0),method='bounded'); bl=minimize_scalar(fl,bounds=(0.05,0.8),method='bounded')
print(len(zb),sum(n),'janus',bj.x,bj.fun,'paper',fj(-0.087),'lcdm',bl.x,bl.fun,'milne',chi2(5*np.log10((1+zb)*np.sinh(np.log(1+zb)))),'eds',fl(0.99999))
f=json.load(open('fit.json')); CB=np.array(f['bao']['cov'])
r5=lambda a:[float(f'{x:.6g}') for x in a]
out={'sn':{'z':r5(zb),'m':[round(float(x),5) for x in mbin],'err':r5(np.sqrt(np.diag(Cb))),'n':n,'icov':[r5(r) for r in Cbi]},
     'bao':{'z':f['bao']['z'],'v':f['bao']['v'],'k':f['bao']['k'],'err':r5(np.sqrt(np.diag(CB))),'icov':[[float(f'{x:.9g}') for x in r] for r in np.linalg.inv(CB)]},
     'ref':f['res']}
out['ref']['sn_bin']={'nb':len(zb),'janus':{'q0':bj.x,'chi2':bj.fun},'janus_paper_chi2':fj(-0.087),'lcdm':{'om':bl.x,'chi2':bl.fun}}
open('data.js','w').write('/* Données réelles — généré par outils/export.py. Ne pas modifier à la main.\n   Supernovae : Pantheon+ (Brout et al. 2022), 1580 SNe (z>0,01, hors calibrateurs) regroupées en '+str(len(zb))+' intervalles,\n   covariance statistique + systématique projetée. BAO : DESI DR2 (arXiv:2503.14738), 13 mesures + covariance. */\nvar JANUS_DATA = '+json.dumps(out)+';\nif (typeof module !== "undefined") module.exports = JANUS_DATA;\n')
import os; print(os.path.getsize('data.js'))
