"""Turns the body into a smooth, faceless shop mannequin, with its thin, heavy, tall and short builds."""
import numpy as np, json, gzip, sys
from scipy import sparse
from scipy.special import sph_harm
from scipy.spatial import cKDTree
import body as B
NB=B.NB; T=B.T; HEAD=B.HEAD[:NB]
def smoothstep(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def adjacency(tri,n):
    e=np.vstack([tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]]); e=np.vstack([e,e[:,::-1]])
    A=sparse.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)).tocsr(); A.data[:]=1
    return sparse.diags(1/np.maximum(A.sum(1).A1 if hasattr(A.sum(1),"A1") else np.asarray(A.sum(1)).ravel(),1))@A
L=adjacency(T,NB)
def normals(V,tri):
    f=np.cross(V[tri[:,1]]-V[tri[:,0]],V[tri[:,2]]-V[tri[:,0]]); n=np.zeros_like(V)
    for k in range(3): np.add.at(n,tri[:,k],f)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def soften(V,mask,steps):
    for _ in range(steps):
        V=V+.5*mask[:,None]*(L@V-V); V=V-.515*mask[:,None]*(L@V-V)
    return V
def cot(V,tri):
    r=[];c=[];w=[]
    for i,j,k in((0,1,2),(1,2,0),(2,0,1)):
        a,b,o=V[tri[:,i]],V[tri[:,j]],V[tri[:,k]]; p,q=a-o,b-o; x=np.clip((p*q).sum(1)/np.maximum(np.linalg.norm(np.cross(p,q),axis=1),1e-9),.02,8)/2
        r+=[tri[:,i],tri[:,j]]; c+=[tri[:,j],tri[:,i]]; w+=[x,x]
    A=sparse.coo_matrix((np.concatenate(w),(np.concatenate(r),np.concatenate(c))),(NB,NB)).tocsr(); return sparse.diags(np.asarray(A.sum(1)).ravel()+1e-9)-A
def patch(V,sel):
    """Replace a detail with the smoothest skin that joins its surroundings."""
    from scipy.sparse.linalg import spsolve
    K=cot(REF,T); M=sparse.diags(1/np.maximum(AREA,1e-6)); Q=(K@M@K).tocsr(); i=np.where(sel)[0]; o=np.where(~sel)[0]
    out=V.copy(); out[i]=spsolve(Q[i][:,i].tocsc(),-(Q[i][:,o]@V[o])); return out
from scipy.sparse.linalg import factorized
_lu={}
def diffuse(X,t):
    if t not in _lu: _lu[t]=factorized((sparse.diags(AREA+1e-7)+t*cot(REF,T)).tocsc())
    return np.stack([_lu[t]((AREA+1e-7)*X[:,i]) for i in range(X.shape[1])],1)
REF=(B.raw("average"))[:NB]; AREA=np.zeros(NB); _f=np.linalg.norm(np.cross(REF[T[:,1]]-REF[T[:,0]],REF[T[:,2]]-REF[T[:,0]]),axis=1)/6
for _k in range(3): np.add.at(AREA,T[:,_k],_f)
# --- regions
arm=np.clip(B.W("upperarm01.L")[:NB]+B.W("upperarm01.R")[:NB],0,1); hand=np.clip(B.W("wrist.L")[:NB]+B.W("wrist.R")[:NB],0,1)
foot=np.clip(B.W("foot.L")[:NB]+B.W("foot.R")[:NB],0,1); leg=np.clip(B.W("upperleg01.L")[:NB]+B.W("upperleg01.R")[:NB],0,1)
shin=np.clip(B.W("lowerleg01.L")[:NB]+B.W("lowerleg01.R")[:NB],0,1); fore=np.clip(B.W("lowerarm01.L")[:NB]+B.W("lowerarm01.R")[:NB],0,1)
_x=np.abs(B.raw('average')[:NB,0]); arm=np.maximum(arm,smoothstep(2.6,3.2,_x)); hand=np.maximum(hand,smoothstep(5.2,5.6,_x)); torso=np.clip(1-arm-leg-HEAD,0,1)
def basis(d,deg):
    th=np.arccos(np.clip(d[:,1],-1,1)); ph=np.arctan2(d[:,0],d[:,2]); out=[]
    for l in range(deg+1):
        for m in range(0,l+1): out.append(sph_harm(m,l,ph,th).real)   # even in x: a symmetric head
    return np.stack(out,1)
DEG=4
def egg(V):
    skull=HEAD>.97; P=V[skull]; lo,hi=P[:,1].min(),P[:,1].max(); c=np.array([0,lo+.56*(hi-lo),(P[:,2].min()+P[:,2].max())/2-.08])
    d=P-c; r=np.linalg.norm(d,axis=1); u=d/r[:,None]
    ear=(np.abs(u[:,0])>.80)&(u[:,1]<.45)&(u[:,1]>-.75); nose=(u[:,2]>.8)&(np.abs(u[:,0])<.28)&(u[:,1]<.1)&(u[:,1]>-.62); throat=(u[:,1]<-.72)
    ok=~(ear|nose|throat)
    g=np.random.default_rng(1).normal(size=(1500,3)); g/=np.linalg.norm(g,axis=1,keepdims=True)
    half=np.array([.745,hi-c[1],.98]); down=np.where(g[:,1]<0,(c[1]-lo)*.98,half[1]); e=1/np.sqrt((g[:,0]/half[0])**2+(g[:,1]/down)**2+(g[:,2]/half[2])**2)
    cell=np.round(u*7).astype(int); _,ix=np.unique(cell,axis=0,return_inverse=True); ix=ix.ravel(); top=np.zeros(ix.max()+1); np.maximum.at(top,ix,r); cnt=np.bincount(ix)
    outer=(r>top[ix]-.05)&ok
    X=np.vstack([basis(u[outer],DEG),basis(g,DEG)]); y=np.r_[r[outer],e]; w=np.r_[1/cnt[ix][outer],np.full(len(g),.12)]
    k=np.linalg.solve(X.T@(w[:,None]*X)+1e-6*np.eye(X.shape[1]),X.T@(w*y)); return c,k
def headless_face(V):
    c,k=egg(V); d=V-c; r=np.linalg.norm(d,axis=1); u=d/np.maximum(r,1e-6)[:,None]
    S=c+u*(basis(u,DEG)@k)[:,None]; b=smoothstep(.55,.97,HEAD)
    eps=1e-3; n=np.zeros_like(V)
    a=np.cross(u,np.where(np.abs(u[:,[1]])<.9,[[0,1.,0]],[[1.,0,0]])); a/=np.linalg.norm(a,axis=1,keepdims=True); bb=np.cross(u,a)
    def surf(q): q=q/np.linalg.norm(q,axis=1,keepdims=True); return q*(basis(q,DEG)@k)[:,None]
    p0=surf(u); n=np.cross(surf(u+eps*a)-p0,surf(u+eps*bb)-p0); n/=np.linalg.norm(n,axis=1,keepdims=True); n*=np.sign((n*u).sum(1))[:,None]
    return V*(1-b)[:,None]+S*b[:,None],n,b
def mannequin(V):
    V=B.pose(V)[:NB].copy()
    V=patch(V,DETAIL); V=soften(V,np.clip(1-hand-HEAD,0,1),30); V=calm(V,.045)
    V,n,b=headless_face(V)
    return V,n,b
from scipy.spatial.distance import cdist
def dense(center,rad): return np.linalg.norm(REF-center,axis=1)<rad
_t=torso>.8; _front=_t&(REF[:,2]>0)
def spot(sel): # the tightest knot of small faces inside a region
    a=np.where(sel,AREA,9); a=L@(L@np.where(AREA>0,AREA,0)); a[~sel]=9; return REF[a.argmin()]
H0=np.ptp(REF[:,1]); y0=(REF[:,1]-REF[:,1].min())/H0
nip=spot(_front&(REF[:,0]>.4)&(y0>.68)&(y0<.80)); nav=spot(_front&(np.abs(REF[:,0])<.3)&(y0>.55)&(y0<.66)); print("details",nip,nav)
DETAIL=dense(nip,.62)|dense(nip*[-1,1,1],.62)|dense(nav,.45)
CALM=diffuse(np.clip(torso+leg*smoothstep(.34,.48,y0),0,1)[:,None],.02)[:,0]*smoothstep(.0,.25,1-HEAD); CALM*=1-smoothstep(.79,.86,y0)
_seat=smoothstep(.36,.49,y0)*(1-smoothstep(.54,.60,y0))*(1-smoothstep(0,.3,arm))
def even(V,t):
    # keeps the volume: removes only what is finer than the smoothing width
    s1=diffuse(V,t); return 2*s1-diffuse(s1,t)
def calm(V,t):
    V=V+CALM[:,None]*(even(V,t*2.5)-V); return V+(_seat*.85)[:,None]*(even(V,.22)-V)
def fatten(V,amount):
    n=diffuse(normals(V,KEEP),.35); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    y=(V[:,1]-V[:,1].min())/np.ptp(V[:,1]); front=np.clip(n[:,2],0,1); back=np.clip(-n[:,2],0,1); side=np.abs(n[:,0])
    bell=lambda c,s:np.exp(-((y-c)/s)**2)
    g=torso*(bell(.595,.085)*(1.15*front+.85*side+.45*back)+bell(.72,.07)*(.45*front+.45*side+.35*back)+bell(.51,.05)*(.45*front+.55*side+.6*back))
    g+=leg*(1-shin)*.42+shin*(1-foot)*.18+arm*(1-fore)*.36+fore*(1-hand)*.17+HEAD*.03+torso*bell(.80,.03)*.2
    V=V+n*(amount*diffuse(g[:,None],.12)); return calm(V,.10)
def unit(V):
    lo=V[:,1].min(); H=np.ptp(V[:,1]); c=V.copy(); c[:,1]-=lo; return c/H
# --- which triangles are the outside
base0,_,bh=mannequin(B.raw("average"))
c,_k=egg(B.pose(B.raw("average"))[:NB])
fn=np.cross(base0[T[:,1]]-base0[T[:,0]],base0[T[:,2]]-base0[T[:,0]]); ctr=base0[T].mean(1)-c
inside=(bh[T].min(1)>.5)&((fn*ctr).sum(1)<=1e-9); KEEP=T[~inside]
def close(tri):
    from collections import defaultdict
    cnt={}
    for t in tri:
        for a,b in((t[0],t[1]),(t[1],t[2]),(t[2],t[0])): cnt[(a,b)]=cnt.get((a,b),0)+1
    nxt=defaultdict(list)
    for (a,b) in cnt:
        if (b,a) not in cnt: nxt[b].append(a)
    add=[];seen=set()
    for s in list(nxt):
        if s in seen: continue
        loop=[s];seen.add(s);cur=nxt[s][0]
        while cur!=s and cur not in seen and nxt[cur]: loop.append(cur);seen.add(cur);cur=nxt[cur][0]
        for i in range(1,len(loop)-1): add.append([loop[0],loop[i],loop[i+1]])
    return np.vstack([tri,add]) if add else tri
KEEP=close(KEEP)
def shape(V,fat=0):
    V,n,b=mannequin(V)
    if fat: V=fatten(V,fat)
    return V,n,b
avg=B.raw("average")
def mix(k,w): return avg+k*(B.raw(w)-avg)
S={"base":shape(avg),"thin":shape(mix(1.1,"min"),-.22),"heavy":shape(mix(1.2,"max"),.88),"tall":shape(B.raw("average","max",.28)),"short":shape(B.raw("average","min",.52))}
U={};Nn={}
for k,(V,n,b) in S.items():
    U[k]=unit(V); g=normals(U[k],KEEP); g=g*(1-b)[:,None]+n*b[:,None]; Nn[k]=g/np.linalg.norm(g,axis=1,keepdims=True)
    H=np.ptp(V[:,1]); print(k,"H %.1f"%(H*10),"kg@175 %.1f"%(B.volume(U[k],KEEP)*1010*1.75**3))
def used(): u=np.unique(KEEP); r=-np.ones(NB,int); r[u]=np.arange(len(u)); return u,r
u,remap=used(); I=remap[KEEP]
P={k:v[u] for k,v in U.items()}; Q={k:v[u] for k,v in Nn.items()}
D={"thin":(P["thin"]-P["base"],Q["thin"]-Q["base"]),"heavy":(P["heavy"]-P["base"],Q["heavy"]-Q["base"]),"tall":((P["tall"]-P["short"])/2,(Q["tall"]-Q["short"])/2)}
# --- soft contact shading: every vertex as a small disc hiding part of the sky
def occlusion(p,n,tri):
    area=np.zeros(len(p)); f=np.linalg.norm(np.cross(p[tri[:,1]]-p[tri[:,0]],p[tri[:,2]]-p[tri[:,0]]),axis=1)/6
    for k in range(3): np.add.at(area,tri[:,k],f)
    o=np.zeros(len(p))
    for s in range(0,len(p),400):
        d=p[None]-p[s:s+400,None]; r2=(d**2).sum(2)+1e-9; r=np.sqrt(r2); rec=np.clip((d*n[s:s+400,None]).sum(2)/r,0,1); em=np.clip(-(d*n[None]).sum(2)/r,0,1)
        x=area[None]*em*rec/(np.pi*r2+area[None]); x[r2<1.5e-5]=0; o[s:s+400]=x.sum(1)
    return o
ao=occlusion(P["base"],Q["base"],I); print("ao",np.percentile(ao,[5,50,95,99.5])); ao=np.clip(1-1.15*ao,0.12,1)
A=adjacency(I,len(u));
for _ in range(3): ao=A@ao*.5+ao*.5
print("verts",len(u),"tris",len(I),"symm",np.abs(P["base"][:,0].mean()))
