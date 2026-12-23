import sys; sys.argv=sys.argv[:1]+[a for a in sys.argv[1:]]
from lib import *
want=sys.argv[1].split(',') if len(sys.argv)>1 else None
def on(n): return want is None or n in want
sm=lambda a,b,k:(lambda h:b*(1-h)+a*h-k*h*(1-h))(np.clip(.5+.5*(b-a)/k,0,1))
ln=lambda v:np.sqrt((v**2).sum(-1))

if on('horn'):       # рупор: Nativno Lab
    ax=R(0,90,0); prof=[]
    N=22; x0,x1=-.42,.78; f=lambda t:.17+.66*(t**2.3)
    outer=[(f(i/N),x0+(x1-x0)*i/N) for i in range(N+1)]; inner=[(max(.02,f(i/N)-.045),x0+(x1-x0)*i/N) for i in range(N,-1,-1)]
    lathe(outer+[(f(1)+.02,x1+.012)],'milk',ax,96,flip=1); lathe([(f(1)-.02,x1+.012)]+inner,'red',ax,96,flip=-1)
    torus(f(1)-.002,.046,'black',T(x1+.012)@ax,110,20); torus(f(.42)+.012,.022,'chrome',T(x0+(x1-x0)*.42)@ax,80,14)
    lathe(rnd([(0,-.98),(.21,-.98),(.27,-.9),(.27,-.52),(.2,-.4),(0,-.4)],.04,5),'black',ax,72)
    for i in range(3): torus(.272,.012,'chrome',T(-.82+i*.11)@ax,72,10)
    lathe(rnd([(0,-1.2),(.13,-1.2),(.17,-1.16),(.09,-1.06),(.09,-.95),(0,-.95)],.03,4),'milk',ax,56)
    box(.2,.17,.62,'black',T(-.62,0,-.52)@R(0,14,0),.07,6); box(.07,.1,.17,'ice',T(-.47,0,-.36)@R(0,10,0),.03,4)
    lathe(rnd([(0,-.03),(.13,-.03),(.13,.03),(0,.03)],.02),'chrome',T(-.7,0,-.83)@R(0,14,0),40)
    core=lathe(rnd([(0,-.38),(.1,-.38),(.13,-.1),(.05,.14),(0,.17)],.04,5),'black',ax,48)
    for i,(r,a) in enumerate(((.42,46),(.66,42),(.9,38))): tube([(1.0+i*.17+.10*math.cos(math.radians(t))*0+r*.32*math.cos(math.radians(t)),0,r*math.sin(math.radians(t))) for t in np.linspace(-a,a,26)],.034-.004*i,'ice',k=12)
    finish('horn',.14)

if on('bulb'):       # лампочка: Spans Agency, вдохновитель
    g=[(0,1.02)]+[(.62*math.sin(a),.4+.62*math.cos(a)) for a in np.linspace(.12,2.05,26)]+[(.42,-.02),(.33,-.2),(.29,-.36)]
    lathe(g,'glass',None,96,80,flip=1)
    lathe(rnd([(0,-.36),(.33,-.36),(.33,-.44),(.3,-.47),(.3,-.86),(.2,-.95),(0,-.95)],.025,4),'chrome',None,72)
    tube([(.302*math.cos(t),.302*math.sin(t),-.5-.33*t/(2*pi*4)) for t in np.linspace(0,2*pi*4,190)],.033,'chrome',k=10)
    lathe(rnd([(0,-1.1),(.11,-1.1),(.18,-1.0),(.2,-.94),(0,-.94)],.03,4),'black',None,48)
    lathe(rnd([(0,-.36),(.12,-.36),(.1,-.2),(.05,.02),(0,.05)],.03,4),'milk',None,40)
    for s in(-1,1): tube([(s*.05,0,-.05),(s*.1,0,.12),(s*.21,0,.3),(s*.25,0,.42)],.014,'chrome',k=10)
    h=[]  # нить накала в форме улыбки-молнии
    for t in np.linspace(0,1,90): h.append((-.25+.5*t,.05*math.sin(t*2*pi*7),.42+.16*math.sin(pi*t)+.05*math.cos(t*2*pi*7)))
    tube(h,.021,'red',k=10)
    for i in range(7):
        a=math.radians(-60+20*i*1.0+0); a=math.radians(-78+26*i); d=V((math.sin(a),0,math.cos(a))); c=V((0,0,.4)); tube([c+d*.86,c+d*(1.02+.05*(i%2))],.036,'ice',k=12)
    finish('bulb',.2)

if on('map'):        # карта с меткой: 2ГИС
    zs=[-.99,-.33,.33,.99]; hh=[0,.15,0,.15]
    def P(x,y,o=0):
        i=min(2,max(0,int((x+.99)/.66))); t=(x-zs[i])/.66; return V((x,y,hh[i]*(1-t)+hh[i+1]*t+o))
    for i in range(3):
        a=math.atan2(hh[i+1]-hh[i],.66); L=math.hypot(.66,hh[i+1]-hh[i]); box(L-.004,1.36,.055,'milk',T((zs[i]+zs[i+1])/2,0,(hh[i]+hh[i+1])/2)@R(0,-math.degrees(a),0),.018,3)
    def road(pts,r,mat,o=.03):
        q=[]
        for a,b in zip(pts,pts[1:]):
            n=max(2,int(math.dist(a,b)/.05)); q+=[P(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,o) for k in range(n)]
        q.append(P(*pts[-1],o)); tube(q,r,mat,k=10,flat=.45)
    road([(-.93,-.3),(-.5,-.34),(-.1,-.1),(.4,-.18),(.93,-.02)],.05,'black'); road([(-.6,.62),(-.45,.2),(-.5,-.34),(-.7,-.62)],.034,'black'); road([(.25,.62),(.2,.2),(.4,-.18),(.5,-.62)],.034,'black'); road([(-.45,.2),(.2,.2),(.93,.36)],.034,'black')
    road([(-.7,-.62),(-.57,-.42),(-.5,-.335),(-.1,-.1),(.13,-.12)],.034,'red',.05)
    for x,y,w,d in((-.8,.12,.18,.3),(-.12,.44,.3,.22),(.68,.18,.22,.2),(-.18,-.44,.34,.26),(.74,-.4,.22,.34)): box(w,d,.09+.05*((x*10)%2),'ice',T(*P(x,y,.05)),.022,3)
    c=(.13,-.12); base=P(*c,.06); r=.36; H=1.02
    dome=[(r*math.sin(a),H+r*math.cos(a)) for a in np.linspace(0,1.95,24)]; e=dome[-1]
    lathe([(0,H+r)]+dome[1:]+[(e[0]*(1-t)**1.25+.012*t,e[1]*(1-t)+.02*t) for t in np.linspace(.08,1,14)]+[(0,0)],'red',T(*base),80,80)
    torus(.23,.05,'chrome',T(base.x,base.y-.3,base.z+H)@R(90),64,16); cyl(.235,.1,'milk',T(base.x,base.y-.31,base.z+H)@R(90),.03,56)
    finish('map',.13)

if on('phone'):      # телефон с роликом: VK Клипы
    slab(rrect(.98,2.0,.19,10),.15,'black',None,.05,5); slab(rrect(1.0,2.02,.2,10),.075,'chrome',None,.012,3)
    slab(rrect(.88,1.9,.14,10),.02,'screen',T(0,-.077,0),.006,2)
    tri=[(-.17,-.24),(.27,0),(-.17,.24)]
    def rpoly(p,r,n=8):
        o=[]; k=len(p)
        for i in range(k):
            a,b,c=(np.array(p[j%k],float) for j in(i-1,i,i+1)); u=(a-b)/np.linalg.norm(a-b); w=(c-b)/np.linalg.norm(c-b); d=r/math.tan(math.acos(np.clip(u@w,-1,1))/2); p0=b+u*d; p1=b+w*d
            for q in range(n+1): t=q/n; o.append(tuple((1-t)**2*p0+2*t*(1-t)*b+t*t*p1))
        return o
    slab(rpoly(tri,.075),.2,'milk',T(-.03,-.2,.08),.06,6)
    def heart(p):
        x,y,z=p[...,0]/.27,p[...,1]/.27*1.75,p[...,2]/.27+.12; q=x*x+2.25*y*y*.6+z*z-1; return (q**3-x*x*z**3-.1*y*y*z**3)*.045
    sdf(heart,(-.4,-.25,-.42),(.4,.25,.4),.02,'red',T(.58,-.3,.62)@R(0,14,-12),dec=.5)
    b=rrect(.62,.4,.15,8); slab(b,.12,'ice',T(-.55,-.26,-.5)@R(0,-8,8),.045,5)
    for i in range(3): ball(.042,'black',T(-.55-.15+.15*i,-.335+.0,-.5+.02*(1-i))@R(0,-8,8),20,12)
    tube([(-.36,-.12,-.86),(.36,-.12,-.86)],.018,'chrome',k=10); tube([(-.36,-.12,-.86),(.02,-.12,-.86)],.026,'red',k=12); ball(.05,'milk',T(.02,-.13,-.86),24,14)
    for z,l in((.42,.2),(.1,.13)): box(.03,.05,l,'chrome',T(.502,0,z+.1),.012,3)
    finish('phone',.17)
