"""Writes public/media/size-check/mannequin.bin, read by lib/mannequin.ts. See README.md."""
import gzip
from pathlib import Path
import numpy as np
import shape as M
OUT=Path(__file__).resolve().parents[2]/"public/media/size-check/mannequin.bin"
P,N,I,ao=M.P["base"],M.Q["base"],M.I,M.ao; T,H,L=(M.D[k][0] for k in("thin","heavy","tall"))
# renumber the vertices in drawing order so that neighbours sit side by side in the file
I=I[np.argsort(I.min(1),kind="stable")]; order=np.unique(I.ravel(),return_index=True); order=order[0][np.argsort(order[1])]; new=np.empty(len(P),int); new[order]=np.arange(len(order)); I=new[I]
pick=lambda a:a[order]
def vol(V): a,b,c=V[I[:,0]],V[I[:,1]],V[I[:,2]]; return np.einsum("ij,ij->",a,np.cross(b,c))/6
P,N,ao,T,H,L=map(pick,(P,N,ao,T,H,L)); n={k:pick(M.D[k][1]) for k in("thin","heavy","tall")}
BUILDS=np.linspace(-1.2,1.2,13); TALL=(-1,0,1)
table=np.array([[vol(P+T*max(-b,0)+H*max(b,0)+L*t) for b in BUILDS] for t in TALL])
print(np.round(table*1010*1.75**3,1))
def q(a,kind):
    m=float(np.abs(a).max()); k={"i2":32767,"i1":127}[kind]; return np.round(a/m*k).astype("<"+kind),m
parts=[];scales=[]
for a,k in((P,"i2"),(N,"i2"),(T,"i1"),(H,"i1"),(L,"i1"),(n["thin"],"i1"),(n["heavy"],"i1"),(n["tall"],"i1")):
    x,m=q(a,k); parts.append(x); scales.append(m)
def deltas(x): # column by column, each value as the difference with the one before
    x=x.T.astype(np.int64); d=np.diff(x,axis=1,prepend=0); return d
def bytes_of(x,kind):
    d=deltas(x)
    if kind=="i1": return (d&255).astype("u1").tobytes()
    d=np.ascontiguousarray(d&65535).astype("<u2",order="C"); b=d.view("u1").reshape(d.shape+(2,)); return b[...,0].tobytes()+b[...,1].tobytes()
head=np.array([len(P),I.size],"<u4").tobytes()+np.array(scales,"<f4").tobytes()+table.astype("<f4").tobytes()
data=head+b"".join(bytes_of(x,"i2" if i<2 else "i1") for i,x in enumerate(parts))+bytes_of(np.round(ao*127).astype("i1")[:,None],"i1")+bytes_of(I.reshape(-1,1),"i2")
g=gzip.compress(data,9,mtime=0); OUT.write_bytes(g); print("raw",len(data),"gz",len(g),"verts",len(P),"head",len(head))
