from sympy import *
from math import dist
x,y,z,w,a=symbols('x y z w a',real=True); ok=0
def t(n,c):
    global ok
    if not bool(c): print('خطأ',n)
    else: ok+=1
def orth(A,B,C):
    A,B,C=map(Point,(A,B,C)); return Triangle(A,B,C).orthocenter
def cen(*p): return Point(sum(Rational(str(q[0])) for q in p)/3,sum(Rational(str(q[1])) for q in p)/3)
S=lambda e,v:solve(e,v,dict=True)[0]
def rng(ineqs,lo,hi): 
    r=reduce_inequalities(ineqs,x).as_set(); return r==Interval.open(lo,hi)
# الفصل 4
t('228-4',orth((-2,4),(4,4),(1,-2))==Point(1,Rational(5,2)));t('229-تحقق4',orth((4,0),(-2,4),(0,6))==Point(Rational(-4,5),Rational(24,5)));t('229-4',orth((-3,3),(-1,7),(3,3))==Point(-1,5));t('230-12',orth((3,-2),(5,6),(9,-2))==Point(5,-1))
t('226',cen((1,10),(5,0),(9,5))==Point(5,5));t('227',cen((0,4),(6,11.5),(12,1))==Point(6,Rational(11,2)));t('229-3',cen((3,6),(5,2),(7,10))==Point(5,6));t('230-11',cen((0,8),(6,4),(3,0))==Point(3,4))
t('222-31',Segment((-3,1),(4,3)).perpendicular_bisector().contains(Point(Rational(15,14),0)));t('222-33',Triangle((0,0),(0,6),(10,0)).circumcenter==Point(5,3))
t('229 مركز خارجي',Triangle((-3,3),(-1,7),(3,3)).circumcenter==Point(0,4));t('229b',Triangle((4,0),(-2,4),(0,6)).circumcenter==Point(Rational(7,5),Rational(13,5)))
t('232-29',sqrt(36+(25-9))==sqrt(52))
def tri(p,q,r): return [p+q>r,p+r>q,q+r>p,p>0,q>0,r>0]
t('252-16',rng(tri(2*x+22,5*x-7,x+5),6,17));t('252-17',rng(tri(x+13,4*x-1,2*x+7),Rational(7,5),21));t('253-20',rng(tri(x,4,6),2,10));t('253-22',rng(tri(x+1,5,7),1,11));t('253-23',reduce_inequalities(tri(x+2,x+4,x+6),x).as_set()==Interval.open(0,oo))
t('258-3',rng([6*x+15>65,6*x+15<180],Rational(25,3),Rational(55,2)));t('258-ت3',rng([5*x+2<47,5*x+2>0],Rational(-2,5),9));t('260-4',rng([2*x-7<41,2*x-7>0],Rational(7,2),24));t('260-5',rng([3*x-5<2*x+3,3*x-5>0],Rational(5,3),8));t('260-12',rng([3*x-6<12,3*x-6>0],2,6));t('262-25',rng([5*x-14<46,5*x-14>0],Rational(14,5),12))
X,Y,Z=(1,-3),(6,1),(2,2); t('253-27',dist(Y,Z)+dist(X,Z)>dist(X,Y))
# فحص هندسي بأشكال حقيقية: متباينات الزوايا
import random,math
def ang(P,Q,R): u=(P[0]-Q[0],P[1]-Q[1]);v=(R[0]-Q[0],R[1]-Q[1]); return math.degrees(math.acos((u[0]*v[0]+u[1]*v[1])/math.hypot(*u)/math.hypot(*v)))
def sup(names,cond):
    s=None
    for _ in range(4000):
        v=names(); r={k for k in v if cond(v,k)}; s=r if s is None else s&r
    return s
def f1(): # ص 237 تمارين 1-4
    A=(random.uniform(-1,3),random.uniform(1,4));L=(0,0);R=(random.uniform(2,5),0);u=random.uniform(.1,.9);P=(A[0]+(R[0]-A[0])*u,A[1]+(R[1]-A[1])*u)
    d={1:ang(L,A,R),2:ang(A,L,P),7:ang(P,L,R),8:ang(L,R,A)}; d[3]=180-d[1]-d[2]; d[6]=180-d[3]; d[4]=d[6]; d[5]=d[3]; d[9]=180-d[8]; return d
e=1e-6
t('237-1',sup(f1,lambda v,k:v[k]<v[4]-e)=={1,2});t('237-2',sup(f1,lambda v,k:v[k]>v[7]+e)=={3,5,9});t('237-3',sup(f1,lambda v,k:v[k]>v[2]+e)=={4,6,9});t('237-4',sup(f1,lambda v,k:v[k]<v[9]-e)=={1,2,4,6,7})
def f2():
    A=(random.uniform(-2,6),random.uniform(.5,4));L=(0,0);R=(4,0);D=(random.uniform(.3,3.7),0)
    d={1:ang(A,L,R),3:ang(L,A,D),2:ang(L,D,A),6:ang(D,A,R),8:ang(D,R,A)}; d[7]=180-d[2];d[9]=180-d[8];d[4]=180-d[3];d[5]=180-d[6];return d
t('237-8',sup(f2,lambda v,k:v[k]>v[2]+e)=={4});t('237-9',sup(f2,lambda v,k:v[k]<v[4]-e)=={1,2,6,8});t('237-10',sup(f2,lambda v,k:v[k]<v[9]-e)=={1,3,6,7});t('237-11',sup(f2,lambda v,k:v[k]>v[8]+e)=={2,4,5})
def f3(): # 234 تحقق1
    P=(0,0);R=(5,0);Q=(random.uniform(-4,9),random.uniform(.5,5));u,v=sorted((random.random(),random.random()));u,v,w=u,v-u,1-v;Sx=(P[0]*u+Q[0]*v+R[0]*w,P[1]*u+Q[1]*v+R[1]*w)
    d={8:ang(Q,P,R),3:ang(P,Q,Sx),4:ang(Sx,Q,R),5:ang(Q,R,Sx),6:ang(Sx,R,P),7:ang(Q,Sx,R)};d[1]=180-d[8];d[2]=180-d[3]-d[4];return d
t('234-1A',sup(f3,lambda v,k:v[k]<v[1]-e)=={3,4,5,6});t('234-1B',sup(f3,lambda v,k:v[k]>v[8]+e)=={2,7})
def f4():
    J=(0,0);K=(3,0);Lp=(random.uniform(1,5),-random.uniform(1,5));u=random.uniform(.1,.9);Mm=(Lp[0]*u,Lp[1]*u)
    d={1:ang(K,J,Lp),2:ang(J,K,Mm),4:ang(Mm,K,Lp),3:ang(J,Mm,K),5:ang(K,Mm,Lp),6:ang(K,Lp,Mm)};d[7]=180-d[6];d[8]=180-d[2]-d[4];return d
t('234-ex1a',sup(f4,lambda v,k:v[k]<v[7]-e)=={1,2,4,5});t('234-ex1b',sup(f4,lambda v,k:v[k]>v[6]+e)=={3,8})
c=lambda p,q,r:math.degrees(math.acos((p*p+q*q-r*r)/(2*p*q))); a1,a2,a3=c(17,12,11),c(17,11,12),c(12,11,17);b4,b5,b6=c(11,8,10),c(11,10,8),c(10,8,11); print('239-34',[round(k,1) for k in(a1,a2,b5,b4,b6,a3)]); t('239-34',a1<min(a2,b5)and max(a2,b5)<b4<b6<a3)
# الفصل 3
D=lambda p,q:round(dist(p,q)**2)
t('175-8',sorted([D((2,5),(5,2)),D((5,2),(1,1)),D((2,5),(1,1))])==sorted([D((-4,4),(-7,1)),D((-7,1),(-3,0)),D((-4,4),(-3,0))]));t('175-9',D((0,-1),(-1,-4))==10 and D((3,-3),(4,-4))==2);t('171',[D((1,1),(0,3)),D((0,3),(2,5)),D((1,1),(2,5))]==[5,8,17] and [D((2,-5),(4,-4)),D((1,-1),(2,-5)),D((1,-1),(4,-4))]==[5,17,18]);t('174-2',D((-3,-5),(-1,-1))==D((5,-5),(3,-1))==20)
R,Yy,T=(24.15,46.72),(24.63,38.07),(28.37,36.6);t('198-4',[round(dist(*k),2) for k in((R,Yy),(R,T),(Yy,T))]==[8.66,10.96,4.02]);print('198-ت4',[round(dist(*k),2) for k in(((28.37,36.6),(30.9,41.13)),((28.37,36.6),(27.43,41.68)),((30.9,41.13),(27.43,41.68)))],'200-14',[round(dist(*k),2) for k in(((16.9,42.58),(17.5,44.16)),((17.5,44.16),(18.3,42.8)),((16.9,42.58),(18.3,42.8)))])
t('166-15',S([3*x+y-14,5*x-y-18],[x,y])=={x:4,y:2});t('166-16',S([15*x-8*y-52,6*x+14*y-38],[x,y])=={x:4,y:1});t('168-27',S([x-2*y,2*x-3*y-8],[x,y])=={x:16,y:8});t('193-26',solve(y**2-62+2*(2*y-5)-180,y)==[-18,14]);t('190-3',S([4*y-2-2*y-2,2*(6*x+8)+80-180],[x,y])=={x:7,y:2})
print('نجح',ok)
print(sup(f3,lambda v,k:v[k]<v[1]-e),sup(f3,lambda v,k:v[k]>v[8]+e))
