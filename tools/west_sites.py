"""North-west road clearings and the right bank above Krasnaya Gorka.

The work yard and the two overgrown pads are traced on GE01, 31 July 2023.
Two new light cuts farther north are on Sentinel-2 (September 2026), outside
that strip. Keep the old forest image there out of the equipment inventory.
All rings and distances are in local metres, positive z south.
"""
import json, math, random
from pathlib import Path
import numpy as np
import shapely as sh

ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/'src'
def read(p):return json.loads(p.read_bytes())
def save(p,d):
    p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'),allow_nan=False)+'\n','utf8')

def rect(x,z,w,d):
    return [[round(x+i*w*.5,2),round(z+j*d*.5,2)] for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]

def radial(x,z,rx,rz,n=15):
    return [[round(x+rx*math.cos(i*math.tau/n),2),round(z+rz*math.sin(i*math.tau/n),2)] for i in range(n)]

def run(width,*pts):
    return [width,pts,'d']

# The mown area meets a narrow dirt track before the river bluff.
field=[[-40547,9240],[-40474,9011],[-40402,8996],[-40212,9019],[-40122,9148],
       [-40046,9305],[-39822,9393],[-39704,9450],[-39580,9556],[-39460,9482],
       [-39329,9528],[-39364,9795],[-39315,9899],[-39351,10077],[-39415,10258],
       [-39555,10344],[-39713,10295],[-39988,9963],[-40121,9831],[-40170,9708],
       [-40453,9449],[-40486,9380],[-40524,9311]]
# Colour and plan of rough oblongs and a banked drainage basin.
pond=radial(-46316,-8272,5.8,7.5)
plant=[[-46609,-8540],[-46457,-8538],[-46337,-8532],[-46286,-8531],
       [-46284,-8489],[-46288,-8453],[-46275,-8433],[-46296,-8407],
       [-46292,-8342],[-46273,-8299],[-46321,-8231],[-46345,-8197],
       [-46382,-8247],[-46426,-8287],[-46494,-8274],[-46553,-8246],
       [-46579,-8247],[-46609,-8277],[-46601,-8323],[-46595,-8417]]
cleared=[[-46620,-8525],[-46510,-8547],[-46290,-8538],[-46277,-8525],
         [-46270,-8468],[-46276,-8410],[-46269,-8322],[-46261,-8296],[-46288,-8254],
         [-46338,-8193],[-46398,-8245],[-46436,-8256],[-46479,-8261],
         [-46517,-8256],[-46561,-8206],[-46609,-8199],[-46648,-8221],
         [-46672,-8296],[-46643,-8375],[-46608,-8394]]
west=[[-47917,-8279],[-47882,-8290],[-47811,-8284],[-47807,-8222],
      [-47827,-8190],[-47864,-8205],[-47904,-8237],[-47918,-8243]]
east=[[-45130,-8180],[-45113,-8220],[-45041,-8223],[-45025,-8155],
      [-45031,-8129],[-45066,-8140],[-45097,-8133],[-45124,-8136]]
# Only the low, partly grassy perimeter is visible. No drums on these pads.
banks=[
    (1.15,5.0,[[-45108,-8216],[-45079,-8215],[-45043,-8217],[-45035,-8187],[-45030,-8139]]),
    (.82,4.4,[[-45119,-8143],[-45115,-8160],[-45113,-8174]]),
    (.59,4.7,[[-47884,-8281],[-47843,-8276],[-47818,-8271],[-47814,-8241]]),
    (.36,3.7,[[-47835,-8259],[-47828,-8254],[-47847,-8241]]),
    (.81,4.7,radial(-46316,-8272,8.1,10.3)+[[-46307.9,-8272]]),
    (.68,3.9,radial(-46576,-8288,28,27,21)+[[-46548,-8288]])]

def tint(c,code,ox,oz,s):
    """At six metres retain contrasting edges instead of one sand rectangle."""
    for x0,z0,x1,z1 in [(-48000,-11075,-44420,-7930),(-40660,8950,-39260,10410)]:
        i,j=round((x0-ox)/s),round((z0-oz)/s)
        cut=np.s_[j:round((z1-oz)/s),i:round((x1-ox)/s)]
        rgb=c[cut];codes=code[cut];z,x=np.indices(rgb.shape[:2],dtype='f4')
        x=x*s+(i*s+ox);z=z*s+(j*s+oz)
        noise=np.sin(x*.094+z*.107)+np.sin(z*.19-x*.062)+np.cos(z*.32+x*.206)
        if x0<-44000:
            take=np.isin(codes,(18,8,21,29,9,7))
            for px,pz,dx,dz in [(-46472,-8375,222,201),(-45083,-8178,78,59),
                                (-47858,-8240,71,67),(-45042,-9640,85,95),(-44658,-10925,85,62)]:
                mask=take&(abs(x-px)<dx)&(abs(z-pz)<dz)
                bare=np.isin(codes,(21,29))&mask
                seed=noise[bare]+np.sin(.07*x[bare]-.05*z[bare])
                rgb[bare]=np.clip(np.asarray([169,149,114])+seed[:,None]*[12,11,8],0,255)
                mix=mask&~bare
                u=np.clip((.44+.23*noise[mix]),0,1)
                rgb[mix]=np.asarray([124,144,74])+u[:,None]*[40,4,27]
        else:
            take=sh.contains_xy(sh.Polygon(field),x,z)&np.isin(codes,(8,9,10,11,18))
            u=noise[take]+1.2*np.cos(.124*x[take]-.102*z[take])
            rgb[take]=np.array([157,163,86])+u[:,None]*[5,4,4]

def ripples(x,z,h,c,step):
    if x[0,0]>-44960 or z[0,0]>-8030 or x[-1,-1]<-47980 or z[-1,-1]<-8360:return
    for rise,width,line in banks:
        path=sh.LineString(line)
        a,b,d,e=path.bounds
        l,t=np.maximum(0,np.floor([(a-x[0,0]-width)/step,(b-z[0,0]-width)/step]).astype(int))
        r,m=np.ceil([(d-x[0,0]+width)/step,(e-z[0,0]+width)/step]).astype(int)+1
        if l>=r or t>=m or t>=x.shape[0] or l>=x.shape[1]:continue
        block=np.s_[t:m,l:r]
        v=np.clip(1-sh.distance(path,sh.points(x[block],z[block]))/width,0.,1.)
        k=v*v*(3-2*v)
        h[block]+=rise*k
        c[block]=(c[block]+k[...,None]*([178,151,106]-c[block])*.88).astype('u1')

def works(q):
    _,_,mid,north=read(ROOT/'tools/west_clearings.json')['pads']
    q['cover']=[
        [18,cleared],[21,plant],[29,rect(-46453,-8475,109,96)],
        [8,west],[18,east],[21,north],[21,mid],[10,field],
        [18,[[-46583,-8450],[-46545,-8444],[-46517,-8394],[-46526,-8352],[-46568,-8355]]],
        [9,[[-46486,-8420],[-46406,-8421],[-46415,-8405],[-46452,-8406]]],
        [18,[[-46399,-8368],[-46370,-8341],[-46356,-8277],[-46392,-8243],[-46409,-8291]]],
        [18,[[-46345,-8526],[-46301,-8521],[-46295,-8503],[-46359,-8464]]],
        [21,[[-47897,-8244],[-47837,-8258],[-47814,-8221],[-47860,-8204]]],
        [8,[[-45106,-8194],[-45054,-8184],[-45045,-8144],[-45099,-8149]]],
        [18,[[-45101,-9611],[-45056,-9634],[-45039,-9609],[-45055,-9566]]],
        [18,[[-44717,-10937],[-44693,-10955],[-44662,-10951],[-44689,-10910]]]]
    # The main turn from the south skirts the row of vessels on its west side.
    q['roads']=[
        ['',4.5,'d',[[-46361,-8442],[-46376,-8463],[-46393,-8497],[-46401,-8508],
                    [-46414,-8511],[-46430,-8511]]],
        ['',4.2,'d',[[-46522,-8477],[-46517,-8461],[-46514,-8428],[-46520,-8389],[-46536,-8358]]],
        ['',3.45,'d',[[-46562,-8494],[-46577,-8479],[-46575,-8462],[-46563,-8455],[-46544,-8452]]]]
    q['paths']=[
        run(2.7,[-46497,-8429],[-46481,-8423],[-46438,-8424],[-46404,-8424],[-46402,-8426],[-46402,-8457],[-46409,-8457]),
        run(2.5,[-46536,-8486],[-46533,-8497],[-46517,-8502]),
        run(2.2,[-46329,-8440],[-46333,-8416],[-46323,-8392]),
        run(2.4,[-45092,-8198],[-45074,-8186],[-45063,-8169],[-45062,-8157]),
        run(2.2,[-47882,-8258],[-47851,-8270],[-47823,-8268]),
        run(3.1,[-44988,-9634],[-45008,-9647],[-45046,-9669],[-45087,-9665]),
        run(2.4,[-45056,-9552],[-45064,-9571],[-45088,-9611],[-45092,-9641]),
        run(2.8,[-44644,-10926],[-44650,-10948],[-44677,-10958],[-44697,-10946])]
    q['grades']=[
        dict(p=rect(-46451,-8468,93,86),fade=26,dx=-.011,dz=-.013),
        dict(p=rect(-46544,-8512,56,23),fade=15,dx=-.01,dz=-.008),
        dict(p=radial(-46576,-8288,14,14),fade=14),
        dict(p=rect(-46418,-8449,20,26),fade=9)]
    q['plots']=[['gravel',rect(-46456,-8467,82,66)],['soil',rect(-46542,-8511,51,21)],
                ['soil',radial(-46577,-8288,24,23)],['soil',pond]]
    q['fences']=[['mesh',[[-46484,-8427],[-46424,-8427],[-46406,-8427],[-46406,-8454]],1.85],
                 ['mesh',[[-46406,-8460],[-46406,-8503]],1.85],
                 ['mesh',[[-46406,-8515],[-46447,-8515.5]],1.85],
                 ['mesh',[[-46451,-8515.5],[-46491,-8516],[-46499,-8509],[-46499,-8446]],1.85]]
    tanks=[[-46492.5+i*7.09,-8449.7,24.8,2.56] for i in range(5)]
    tanks+=[[-46481.7+i*6.15,-8496.5,13.6,2.08]for i in range(2)]
    tanks+=[[-46442+i*4.62,-8453.8,20.5,1.68]for i in range(3)]
    q['vessels']=tanks
    q['solids']+=[rect(x,z,2*r,d)for x,z,d,r in tanks]
    q['solids']+=[rect(-46576,-8288,2.8,2.8)]
    def building(x,z,w,d,kind,clr):
        q['buildings'].append(dict(id='worksite-'+str(len(q['buildings'])),p=rect(x,z,w,d),
             kind='shed',custom=kind,wall=clr,height=2.95 if kind=='cabin'else 3.9,front=0))
    for i in range(6):building(-46562.5+5.25*i,-8515.7,3.35,9.1,'cabin','#477468'if i%3 else '#71958a')
    for i in range(3):building(-46553+i*13.2,-8506.5,10.15,3.33,'cabin','#d6e0db')
    building(-46526,-8516,8.3,6.4,'shop','#396a66')
    building(-46437.1,-8486.4,5.5,14.1,'shop','#879996')
    building(-46400,-8474,3.55,11.6,'shop','#c8d2cf')
    building(-46559,-8465,11.8,4.2,'cabin','#b8b78c')
    building(-46375.5,-8413.7,7.6,11.5,'shop','#514c43')
    q['solids']+= [rect(-46414,-8455,7,16),rect(-46530,-8443,4.5,14)]
    q['works']=[[-46558,-8474,0],[-46572,-8450,1],[-46440,-8387,1],[-46338,-8398,0]]


    q['racks']=[
        [[-46495,-8463],[-46495,-8469],[-46444,-8468],[-46407,-8469],[-46407,-8482]],
        [[-46449,-8464],[-46449,-8495],[-46478,-8495]],
        [[-46449,-8495],[-46449,-8520],[-46514,-8520]],
        [[-46449,-8520],[-46401,-8520],[-46401,-8513]],
        [[-46401,-8501],[-46401,-8486]],
        [[-46494,-8435],[-46460,-8435],[-46460,-8469]],
        [[-46509,-8435],[-46511,-8357],[-46574.5,-8289.8]]]
    q['drops']=[[-46401,-8513],[-46401,-8501]]
    for v in q['vessels'][:5]:q['racks'].append([[v[0],-8469],[v[0],-8462]])
    # Surveyed bends. Character of timber, slash and temporary vehicle positions
    # within a clearing is an illustration of the cover, not a dated census.
    rng=random.Random(640974)
    axes=[sh.LineString(p).buffer(w*.5+1.9) for _,w,_,p,*t in
          read(SRC/'west_tracks_a.json')['roads']+q['roads'] if not t or -10108<=t[0]<=-10093]
    axes.extend(sh.LineString(p).buffer(w*.5+1)for w,p,k in q['paths'])
    blocked=sh.union_all(axes+ [sh.Polygon(b['p']).buffer(3)for b in q['buildings']]+
                         [sh.LineString(p).buffer(2)for p in q['racks']])
    sh.prepare(blocked)
    for n,p in enumerate((west,east,mid,north,cleared)):
        boundary=sh.Polygon(p);l,t,r,b=boundary.bounds
        inside=boundary.buffer(-7 if n!=4 else -17)
        for _ in range([155,108,188,136,690][n]):
            x,z=round(rng.uniform(l,r),2),round(rng.uniform(t,b),2)
            if not sh.contains_xy(boundary,x,z)or sh.contains_xy(blocked,x,z):continue
            if n==4 and (sh.contains_xy(sh.Polygon(plant),x,z)or x>-46537):continue
            deep=sh.contains_xy(inside,x,z)
            if n in (2,3,4) and not deep and rng.random()<.53:
                q['slash'].append([x,z,round(rng.uniform(1.3,6.4),2),round(rng.uniform(0,math.pi),2),round(rng.uniform(.15,.41),2)])
            elif not deep or n==0 and rng.random()<.25 or n==1 and rng.random()<.16:
                q['trees'].append([x,z,round(rng.uniform(.5,1.67 if deep else 4.4),1),6 if deep or rng.random()<.75 else 1,rng.randrange(6)])

def headland(q):
    rng=random.Random(1325)
    network=read(SRC/'west_roads.json')['roads']
    bank=next(p for _,_,_,p,i in network if i==-25010001)
    high=next(p for _,_,_,p,i in network if i==-25010002)
    track=sh.LineString(bank)
    row=sh.LineString(high)
    roads=sh.union_all([sh.LineString(p).buffer(w*.5+2.3) for _,w,k,p,i in network if
         any(-40700<x<-39000 and 8900<z<10400 for x,z in p)])
    treebelt=sh.Polygon([[-40564,9232],[-40537,9320],[-40501,9449],[-40454,9511],
       [-40221,9749],[-40117,9939],[-40022,10042],[-39893,10256],[-39963,10211],
       [-40035,10146],[-40135,10022],[-40279,9818],[-40388,9721],[-40541,9578],
       [-40593,9406],[-40589,9300]])
    mow=sh.Polygon(field)
    sh.prepare(treebelt);sh.prepare(roads)
    # Riparian willows below the track. Above it, lone firs and broken scrub.
    occupied=set()
    for _ in range(2800):
        d=rng.random()*track.length
        offset=rng.uniform(9,126);a=track.interpolate(d);b=track.interpolate(d+1)
        x=round(a.x-offset*(b.y-a.y)+rng.uniform(-1,1),2)
        z=round(a.y+offset*(b.x-a.x)+rng.uniform(-1,1),2)
        key=math.floor(x/5),math.floor(z/5)
        if key in occupied or not sh.contains_xy(treebelt,x,z) or sh.contains_xy(roads,x,z):continue
        if sh.contains_xy(mow,x,z):continue
        shade=math.sin(d*.065)+math.cos(offset*.12)
        if offset<39 and rng.random()>.06+max(0,shade)*.13:continue
        tall=(offset>58 or rng.random()<.17)
        pine=(offset<68 and d>430)or rng.random()<.12
        kind=0 if tall and pine else (rng.choice([1,1,2]) if tall else 6)
        h=rng.uniform(7.5,15.8) if tall else rng.uniform(1.3,4.2)
        q['trees'].append([x,z,round(h,2),kind,rng.randrange(6)]);occupied.add(key)
    # Parallel tyre tracks on the headland and two turnarounds at the end of
    # the cut, independently visible on the August aerial and the ground sphere.
    for trace in [
        [[-40436,9437],[-40375,9491],[-40287,9560],[-40119,9714],[-39965,9844],[-39827,9985],[-39705,10123]],
        [[-40103,9334],[-40057,9455],[-39972,9568],[-39875,9661],[-39739,9788],[-39634,9842]],
        [[-40214,9681],[-40182,9685],[-40132,9698],[-40036,9772],[-39932,9845],[-39885,9894]],
        [[-39828,9984],[-39781,10006],[-39766,10003],[-39759,9996],[-39763,9985],[-39893,9863]]]:
        lane=sh.LineString(trace)
        for s in (-.84,.84):
            q['paths'].append([.34,[[round(u,2),round(v,2)]for u,v in lane.offset_curve(s).coords],'d'])

def swath(x,z,c):
    mask=sh.contains_xy(sh.Polygon(field),x,z)
    if not mask.any():return
    xx=x[mask]+40000;zz=z[mask]-9590
    # Mower directions turn with the long N-W / S-E axis of the river.
    p=(xx-zz*.98+.00024*(zz-125)**2+np.sin(.012*zz)*1.1)*.706
    u=np.cos(p*.575)+.51*np.cos(p*.286)+.6*np.cos(.027*p)+.23*np.sin(zz*.28)
    crossed=np.clip((493.-np.abs(xx+235))*.09,0,1)*.56+.43
    color=np.array([144,153,79])+u[:,None]*[10,8,5]
    c[mask]=np.clip(c[mask]+crossed[:,None]*(color-c[mask]),0,255).astype('u1')

def old_crossings(q):
    """Bare ruts north of the railway and hedges in a former hayfield.
    Neither open area has reliable evidence of buildings on the surveyed image.
    """
    # Road markers follow the worn double junctions on both sides of the
    # main road. Leave the full width to the hard surface at each connection.
    paths=[
        (3.0,[(3057,1557),(3068,1574),(3094,1588),(3121,1592),(3153,1613),
              (3180,1631),(3220,1650),(3250,1665),(3285,1689),(3308,1711),
              (3321,1708),(3333,1711),(3349,1733),(3363,1740),(3374,1737),(3378,1706)]),
        (2.8,[(3153,1613),(3144,1631),(3141,1655),(3144,1679),(3128,1689),(3115,1689),(3086,1673),(3063,1662),(3052,1666)]),
        (2.6,[(3144,1679),(3188,1714),(3235,1742),(3259,1754),(3284,1736),(3305,1734),(3323,1743),(3338,1744),(3349,1733)]),
        (2.0,[(3188,1714),(3198,1700),(3214,1688),(3220,1666),(3220,1650)]),
        (3.2,[(3259,1754),(3262,1779)]),(3.05,[(3308,1711),(3305,1734)]),
        (2.5,[(3236,1613),(3231,1601),(3236,1572),(3252,1577),(3264,1594),(3270,1612),(3282,1627)]),
        (3.1,[(3289,1635),(3304,1614),(3304,1599),(3299,1577),(3279,1559),(3260,1548),(3236,1546)]),
        (2.05,[(3300,1579),(3285,1579),(3274,1584),(3271,1600)]),
        (1.65,[(3187,1534),(3196,1526),(3212,1535),(3236,1546)]),
        (2.7,[(-8636,3292),(-8570,3229),(-8501,3159),(-8436,3094)]),
        (2.0,[(-8642,3325),(-8579,3394),(-8560,3411)]),
        (1.8,[(-8581,3265),(-8515,3339),(-8464,3394)]),
        (1.5,[(-8459,3119),(-8385,3204),(-8310,3281)])]
    q['paths'] += [[w,p,'d'] for w,p in paths]
    # Distinct belts with gaps, rather than full tree cover between furrows.
    rng=random.Random(1516)
    for a,b,rate in [
        ((-8566,3276),(-8514,3332),.70),((-8543,3249),(-8478,3314),.50),
        ((-8506,3214),(-8390,3337),.28),((-8497,3187),(-8375,3326),.6),
        ((-8484,3156),(-8357,3302),.52),((-8428,3131),(-8381,3180),.34),
        ((-8414,3153),(-8336,3258),.29),((-8390,3146),(-8302,3247),.20)]:
        length=math.dist(a,b)
        for t in np.arange(0,length,2.82):
            if rng.random()>rate:continue
            x,z=[round(i+(j-i)*(t/length)+rng.uniform(-3.4,3.4),2) for i,j in zip(a,b)]
            if any(sh.LineString(p).distance(sh.Point(x,z))<w*.5+1.8 for w,p in paths[-4:]):continue
            kind=rng.choice([2,6,6,6,6])
            h=round(rng.uniform(3.8,8.7) if kind==2 else rng.uniform(1.1,3.25),2)
            q['trees'].append([x,z,h,kind,rng.randrange(6)])

def main():
    q={k:[]for k in ('buildings','fences','lamps','trees','roads','plots','solids','slash')}
    works(q);headland(q);old_crossings(q)
    save(SRC/'west_sites_plan.json',q)
    print({k:len(v)for k,v in q.items()})
if __name__=='__main__':main()
