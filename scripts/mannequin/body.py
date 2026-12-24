"""The MakeHuman base body: mesh, body-shape targets, skeleton and the relaxed standing pose."""
import json, sys, os
import numpy as np
from scipy import sparse
SRC=sys.argv[1]
NB=13380
def load_obj():
    V=[];F=[];g=None
    for l in open(os.path.join(SRC,"base.obj")):
        if l.startswith("v "): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith("g "): g=l[2:].strip()
        elif l.startswith("f ") and g=="body":
            f=[int(x.split("/")[0])-1 for x in l.split()[1:]]
            F.append(f)
    return np.array(V),F
def target(name,n):
    D=np.zeros((n,3))
    for l in open(os.path.join(SRC,name+".target")):
        p=l.split()
        if len(p)==4 and p[0].isdigit(): D[int(p[0])]=[float(x) for x in p[1:]]
    return D
V0,QUADS=load_obj(); N=len(V0)
T=[]
for f in QUADS:
    T.append(f[:3])
    if len(f)==4 and f[3]!=f[0]: T.append([f[0],f[2],f[3]])
T=np.array(T)
m="male-young-averagemuscle-"
race=target("caucasian-male-young",N); ideal=target(m+"averageweight-idealproportions",N)
uni={w:target(f"universal-{m}{w}weight",N) for w in("average","min","max")}
hei={(w,h):target(f"{m}{w}weight-{h}height",N) for w in("average","min","max") for h in("min","max")}
def raw(w,h=None,amount=1.0):
    return V0+race+0.5*ideal+uni[w]+(amount*hei[(w,h)] if h else 0)
SK=json.load(open(os.path.join(SRC,"default.mhskel"))); WT=json.load(open(os.path.join(SRC,"default_weights.mhw")))["weights"]
BONES=SK["bones"]
def below(root):
    out={root}
    grew=True
    while grew:
        grew=False
        for b,d in BONES.items():
            if d["parent"] in out and b not in out: out.add(b); grew=True
    return out
def weight_of(bones):
    w=np.zeros(N)
    for b in bones:
        for i,x in WT.get(b,[]): w[i]+=x
    return w
total=np.maximum(weight_of(BONES),1e-6)
def W(root): return np.clip(weight_of(below(root))/total,0,1)
HEAD=W("head")
def joint(V,b,end): return V[SK["joints"][f"{b}____{end}"]].mean(0)
def rot(axis,a):
    axis=axis/np.linalg.norm(axis); K=np.array([[0,-axis[2],axis[1]],[axis[2],0,-axis[0]],[-axis[1],axis[0],0]])
    return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def turn(V,root,R,w=None):
    c=joint(V,root,"head"); w=W(root) if w is None else w
    # joint helpers follow the limb so the next joint is found where it moved
    out=V.copy(); out+=(w[:,None])*((V-c)@R.T-(V-c)); return out
JOINTS={}
def with_joint_weights():
    global W
    base=W
    owners={}
    for b in BONES:
        for e in("head","tail"):
            for i in SK["joints"][f"{b}____{e}"]:
                if i>=NB: owners.setdefault(i,b)
    def Wj(root):
        w=base(root); s=below(root)
        for i,b in owners.items():
            if b in s: w[i]=1.0
        return w
    W=Wj
with_joint_weights()
def toward(V,root,frm,to,want,k):
    a=joint(V,*frm); b=joint(V,*to); d=(b-a)/np.linalg.norm(b-a); want=np.array(want,float); want/=np.linalg.norm(want)
    ax=np.cross(d,want)
    return V if np.linalg.norm(ax)<1e-6 else turn(V,root,rot(ax,k*np.arccos(np.clip(d@want,-1,1))))
def pose(V):
    for s,q in((1,"L"),(-1,"R")):
        a=joint(V,f"upperarm01.{q}","head"); b=joint(V,f"lowerarm01.{q}","head")
        d=(b-a)/np.linalg.norm(b-a); want=np.array([s*0.17,-1,-0.02]); want/=np.linalg.norm(want); ang=np.arccos(d@want); ax=np.cross(d,want)
        V=turn(V,f"clavicle.{q}",rot(ax,ang*0.08)); V=turn(V,f"shoulder01.{q}",rot(ax,ang*0.2)); V=turn(V,f"upperarm01.{q}",rot(ax,ang*0.72))
        V=toward(V,f"lowerarm01.{q}",(f"lowerarm01.{q}","head"),(f"wrist.{q}","head"),[s*0.07,-1,0.20],1)
        mid=(f"finger3-1.{q}","head"); V=toward(V,f"wrist.{q}",(f"wrist.{q}","head"),mid,[s*0.02,-1,0.16],1)
        for f,splay in((2,.045),(3,0.0),(4,-.045),(5,-.09)):
            V=toward(V,f"finger{f}-1.{q}",(f"finger{f}-1.{q}","head"),(f"finger{f}-2.{q}","head"),[-s*0.10,-1,0.13+splay],.95)
            V=toward(V,f"finger{f}-2.{q}",(f"finger{f}-2.{q}","head"),(f"finger{f}-3.{q}","head"),[-s*0.30,-1,0.10+splay],.9)
            V=toward(V,f"finger{f}-3.{q}",(f"finger{f}-3.{q}","head"),(f"finger{f}-3.{q}","tail"),[-s*0.45,-1,0.08+splay],.9)
        V=toward(V,f"finger1-2.{q}",(f"finger1-2.{q}","head"),(f"finger1-3.{q}","head"),[-s*0.12,-1,0.34],.85)
        V=toward(V,f"finger1-3.{q}",(f"finger1-3.{q}","head"),(f"finger1-3.{q}","tail"),[-s*0.16,-1,0.18],.8)
        V=toward(V,f"upperleg01.{q}",(f"upperleg01.{q}","head"),(f"foot.{q}","head"),[s*0.035,-1,-0.03],1)
        V=turn(V,f"foot.{q}",rot(np.array([0,0,1.]),0.0))
    return V
def volume(V,tri): a,b,c=V[tri[:,0]],V[tri[:,1]],V[tri[:,2]]; return np.einsum("ij,ij->",a,np.cross(b,c))/6
if __name__=="__main__":
    print("tri",len(T),"head verts",(HEAD[:NB]>.5).sum())
    for w in("min","average","max"):
        for h in("min",None,"max"):
            V=raw(w,h)[:NB]; H=np.ptp(V[:,1]); v=volume(V,T); print(w,h,"H %.1f cm"%(H*10),"vol %.1f L"%v,"kg@175 %.1f"%(v*(17.5/H)**3*1.01), "BMI %.1f"%(v*1.01/(H/10)**2))
