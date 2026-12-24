"""Regenerate only the two groups of gardens beside the Maydan.

    python -X utf8 tools/east_allotments.py [--install]

Trace frame: 2 px/m, x=0, z=5400 at the NW corner. Reference mosaics:
https://www.google.com/maps/@58.2417055,57.8175967,680m/data=!3m1!1e3
https://www.google.com/maps/@58.2392187,57.8256593,480m/data=!3m1!1e3
https://yandex.ru/maps/?ll=57.8200000%2C58.2406000&z=17&l=sat,skl
Entrance junctions use the existing paved road vertices shared with
OpenStreetMap ways 232949327 and 232949329. The alleys, rows and roof
positions are estimated from orthophotos. No parcel numbers are inferred.
"""
from pathlib import Path
from collections import Counter
import argparse,json,math,random
import numpy as np
import shapely as sh
from shapely.geometry import Point,LineString,Polygon
from shapely.ops import nearest_points
R=next(d for d in Path(__file__).resolve().parents if (d/'src/city_allotments_plan.json').is_file())
S=R/'src';D=R/'.build/dec24-glades/gardens'
D.mkdir(parents=True,exist_ok=True)
def j(p):return json.loads(p.read_bytes())
def text(q):return json.dumps(q,ensure_ascii=False,separators=(',',':'))
def rounded(q):return np.asarray(q).round(2).tolist()
def geo(p):return np.asarray(p,dtype='d')*.5+[0,5400]
def traced(s):return geo(np.fromstring(s,sep=' ').reshape(-1,2))
def polygon(s):
 p=Polygon(traced(s))
 assert p.is_valid
 return p
ORB='СНТ Орбита'
ZHE='СНТ Железнодорожник'
regions={
ORB:polygon('153 849 176 822 255 793 327 771 323 711 401 663 459 644 507 589 561 566 548 508 568 501 580 477 616 461 575 388 632 356 668 347 687 317 773 299 890 256 1009 245 1086 249 1168 222 1234 217 1255 188 1309 178 1347 214 1381 198 1449 206 1497 228 1519 314 1526 344 1585 324 1626 256 1668 251 1710 275 1706 359 1691 383 1697 434 1740 474 1739 587 1706 691 1650 685 1615 705 1546 703 1517 742 1443 770 1373 768 1350 743 1355 709 1297 704 1251 678 1222 715 1155 765 1102 748 951 785 918 796 879 849 826 881 790 806 688 822 657 855 484 896 366 924 284 904 209 906 165 897'),
ZHE:polygon('1667 773 1677 692 1700 689 1746 695 1774 701 1818 716 1848 734 1835 784 1922 802 1944 775 1996 789 2056 808 2099 832 2164 844 2269 853 2301 864 2291 1049 2276 1153 2248 1190 2266 1296 2221 1321 2082 1329 2034 1357 1956 1360 1842 1351 1801 1323 1679 1300 1665 1263 1686 1130 1672 1061 1710 933 1711 909 1650 907')
}
# End gardens north of the main clearing, kept separate from the intervening forest.
ends=[polygon('998 31 1069 23 1092 35 1079 107 1053 149 1012 152'),
 polygon('1592 -13 1647 -12 1705 -2 1699 93 1594 83'),
 polygon('1720 4 1772 14 1785 75 1872 98 1873 166 1776 159 1702 131')]
# Axes in the city data. Retaining them outside plan.paths avoids duplicates.
trunk=[
 (8.1,[(1248.8,5177.3),(1202.3,5696.6),(1199.6,5726),(1197.6,5748),(1189.3,5847),(1177.8,5958.2),(1133.4,6386)]),
 (3.8,[(878.7,5153.4),(858,5366.9),(851.1,5426.4)]),
 (4.4,[(543.4,5450.6),(553.3,5398.3),(556.4,5335.1)])]
public=[LineString(q).buffer(w/2)for w,q in trunk]
axes={};names={};sizes={}
def lane(key,w,s,name=''):
 axes[key]=LineString(traced(s))
 assert axes[key].is_simple
 sizes[key]=w
 if name:names[key]=name
# Each key represents one continuous centreline. Shared vertices are explicit.
lane('approach',4.6,'2378.6 894 2359 884 2337 879 2316 865 2301 852 2278 844 2241 840 2155 833 2104 811 2042 792 1995 775 1956 765 1900 753 1847 734 1818 716 1774 702 1746 695 1700 687 1659 686 1605 691 1572 691 1549 686 1517 673 1484 650 1462 639 1392 620 1363 608 1335 590 1312 583 1297 581 1234 569 1223 565')
lane('tip',1.12,'309 852 284 855 250 858 205 859 172 861')
lane('south',3.3,'1223 565 1189 569 1090 582 1062 585 978 602 928 615 862 638 797 665 739 693 687 718 602 757 555 780 518 801 475 829 436 856 397 876 374 884 336 885 319 878 312 866 309 852 310 816 314 795 321 785')
lane('flower',3.25,'321 785 368 758 428 727 506 689 590 636 651 611 735 578 803 555 909 516 993 491 1064 478 1146 466 1215 456 1300 447 1366 441 1379 437 1385 428 1386 385 1385 335 1391 316 1412 308 1434 303','Цветочная улица')
lane('north',2.92,'590 636 585 616 585 550 591 536 603 528 655 509 709 487 740 476 764 455 785 443 868 414 947 388 1013 370 1097 357 1187 344 1200 348 1205 359 1215 456 1223 551 1223 565')
lane('barn',2.55,'1297 581 1278 602 1263 623 1241 656 1224 672 1161 687 1068 698 1009 715 944 733 922 734 907 718')
lane('well',1.12,'922 734 895 760 863 814 843 854')
lane('corner',2.52,'1386 385 1373 381 1314 376 1299 371 1293 360 1290 337')
lane('orchard',1.35,'1290 337 1287 307 1269 236 1265 206')
lane('middle',1.44,'1385 428 1412 425 1467 442 1504 451')
lane('diagonal',3.12,'1462 639 1468 623 1494 571 1518 526 1541 482 1566 432 1596 374')
lane('fork',2.82,'1572 691 1575 661 1598 615 1637 538 1669 477 1698 452')
lane('northway',1.58,'1596 374 1619 315 1642 257 1668 221 1687 195 1691 159 1695 107 1702.2 52.8')
lane('grove',1.4,'1695 107 1749 119 1804 129 1832 132 1855 136')

lane('rail',3.34,'2355.6 1116.4 2336 1104 2314 1093 2288 1087 2210 1084 2121 1078 2031 1075 1940 1070 1849 1065 1758 1059 1692 1056')
lane('top',2.12,'1790 828 1806 827 1880 839 1950 847 1972 850 2048 857 2061 867')
lane('lane1',2.3,'2241 840 2231 916 2223 985 2210 1084 2197 1195 2183 1310')
lane('lane2',2.15,'2155 833 2142 932 2121 1078 2109 1209 2095 1311')
lane('lane3',2.12,'2061 867 2047 969 2031 1075 2016 1192 1997 1327')
lane('lane4',2.48,'1956 765 1950 799 1972 850 1958 945 1940 1070 1923 1186 1903 1304')
lane('lane5',2.23,'1880 839 1861 970 1849 1065 1832 1187 1815 1314')
lane('lane6',2.12,'1847 734 1810 783 1790 828 1778 915 1758 1059 1744 1174 1726 1276')
roads=[*[(w,LineString(p))for w,p in trunk],*[(sizes[k],v)for k,v in axes.items()]]
road_outline=sh.union_all([q.buffer(w*.5)for w,q in roads])
clearances=[p.buffer(w/2+.53)for w,p in roads]
keepout=sh.union_all(clearances)
areas={k:p.difference(keepout)for k,p in regions.items()}
def clearing_rings():
 zones=[*regions.values(),*ends,*[v.buffer(.5*sizes[k]+2.75,quad_segs=3)for k,v in axes.items()]]
 # Keep the two distinct clearings and the connecting lanes. In particular,
 # the forest south of the northern lane belongs between the gardens.
 return [rounded(np.array(p.exterior.coords)[:-1])for p in zones]
def save_clear():
 (D/'east_clear.json').write_text(text(clearing_rings()),'utf8')


# A marker is the approximate roof centre in the trace frame. Lower case
# denotes a single-storey garden house, upper case a taller attic. Roof
# finishes are slate, dark metal, red, blue, oxide, green, zinc and brown.
# A dash is an open plot, + indicates a greenhouse, * a small outbuilding.
roof_codes='sdrbogwt'
records=[]
def row(key,side,depth,step,marks,site=ORB):
    cells=[]
    for m in marks.split():
        x,z,k=m.split(',')
        cells.append((geo([int(x),int(z)]),k))
    records.append((site,key,side,depth,step,cells))

row('tip',1,22,15,'183,844,s 211,839,s+ 248,829,-+ 286,821,W*')
row('tip',-1,18,17,'187,877,- 222,882,- 255,881,- 281,890,w')
# The western lower loop, including the irregular tip and the two bends.
row('south',1,25,18,'351,879,t 395,862,t 421,837,o* 458,821,t+ 493,811,d 534,767,w 599,749,s 639,732,s+ 679,705,t* 744,686,d+ 766,671,w 806,648,s+ 848,627,- 883,624,r+ 925,602,d 968,596,r 1011,583,d* 1077,568,D+ 1114,572,r* 1151,562,d+ 1185,553,t')
row('south',-1,36,18,'438,878,T 461,851,d 493,836,t 519,819,t 550,814,w+ 595,793,d 642,806,r+ 670,759,s+ 710,726,d 754,706,D+ 785,748,-* 819,708,s 869,706,S* 985,614,t 1027,609,t')
row('flower',-1,32,18,'354,749,w 397,675,w+ 439,681,- 489,680,s+ 533,647,S* 572,615,- 618,619,s 658,599,d 697,575,-* 727,561,t+ 754,561,t 789,541,S+ 836,525,R*+ 867,511,s 902,496,t+ 940,480,S 991,470,-+ 1039,466,s* 1090,456,t 1133,438,s 1176,442,t+ 1245,425,s* 1272,438,r+ 1307,432,t 1336,401,-+ 1366,421,s+')
row('flower',1,27,18,'328,813,s 360,790,s 393,766,b+ 430,748,w 475,733,s 499,718,-+ 536,689,d 577,670,- 616,647,T* 651,634,s 691,608,t* 759,582,s+ 786,563,s 836,548,d+ 867,544,t 908,528,t 952,507,D* 1046,499,B* 1131,473,d 1176,469,d 1238,465,o 1260,490,s 1309,458,-+ 1353,452,d 1382,460,s*')
# Long north edge and descending road beside the park of trees.
row('north',-1,47,19,'565,592,- 571,505,s+ 611,458,- 648,464,S++ 686,444,-+ 718,380,d* 736,433,t+ 756,427,t+ 795,418,S+ 829,407,T+ 852,358,D* 884,355,B+ 930,332,d* 962,366,S+ 1007,328,S+ 1058,307,s+ 1101,330,D 1155,315,S+ 1187,284,d*')
row('north',1,24,18,'613,559,- 653,526,s 692,523,D* 730,499,- 772,481,d 808,450,t+ 852,429,t+ 897,418,d 938,405,R+ 970,386,w 1012,378,t+ 1050,372,d 1096,363,r 1132,364,s+ 1172,360,d+')
row('north',-1,34,18,'1244,348,-+ 1262,367,d 1245,541,d 1279,538,R*')
row('corner',1,35,16,'1361,320,T+ 1336,301,-+ 1305,346,t')
row('orchard',-1,34,18,'1260,304,w+ 1214,248,d 1252,205,s+')
row('orchard',1,33,18,'1293,247,S+ 1298,196,s')
row('flower',1,38,17,'1404,387,s* 1414,322,S+ 1447,329,W+')
row('flower',-1,37,16,'1369,277,-+ 1408,289,s+ 1451,261,t')
row('middle',1,32,18,'1422,479,r+ 1448,483,- 1489,463,d')
row('barn',1,23,18,'951,715,- 998,707,t 1044,691,t+ 1105,676,t 1140,665,d 1172,668,w+ 1233,637,S*')
row('barn',-1,25,17,'1267,665,W* 946,743,w 977,744,t 1005,737,t* 1041,716,s 1078,709,s+ 1123,715,w 1160,713,-+ 1211,687,-')
row('well',1,23,18,'880,758,- 854,802,-')
# Diagonal access lanes near the entrance. The large storage yard sits
# between the southern lane and the first bend of the entrance road.
row('approach',-1,39,22,'1310,652,W* 1355,630,-* 1414,682,- 1445,682,- 1474,690,S+ 1519,711,-')
row('approach',1,36,21,'1394,552,W 1407,599,D+ 1496,645,T 1557,644,S 1596,648,d 1657,650,s+ 1694,659,s')
row('diagonal',-1,25,18,'1466,580,R+ 1485,547,r+ 1518,482,B+ 1539,450,d 1553,417,R* 1570,390,s+')
row('diagonal',1,23,17,'1523,543,R* 1544,504,w+ 1567,474,s 1592,435,s+ 1612,377,t')
row('fork',-1,19,17,'1577,613,d 1594,586,s+ 1622,510,d 1645,465,r+')
row('fork',1,51,18,'1634,579,w+ 1679,559,-+ 1718,578,r+ 1689,517,D* 1702,483,W')
row('northway',1,30,18,'1645,274,w++ 1679,296,-+')
row('northway',-1,20,17,'1594,339,t*')
# The small gardens at the ends of the two pre-existing streets.
# Use separate plot boundaries so no part of the intervening wood is cleared.
row('westTail',1,35,26,'1057,86,s*')
row('ermTail',1,46,35,'1663,44,R*')
row('grove',-1,34,27,'1747,61,- 1846,122,D*')


# Twelve oriented strips. Each has four plots on either side of the main
# lateral lane. Retain gaps at the south edge and around the central glade.
def cross(key,east,west):
    row(key,-1,22,27,east,ZHE)
    row(key, 1,22,27,west,ZHE)
cross('lane1',
 '2279,880,- 2281,939,s 2277,984,- 2228,1060,R* 2232,1092,d+ 2229,1151,- 2241,1212,- 2215,1281,r*',
 '2215,912,R+ 2210,949,d 2208,987,s 2192,1055,w+ 2172,1100,B+ 2160,1149,d 2157,1208,- 2160,1261,t+')
cross('lane2',
 '2188,897,-+ 2161,956,s 2177,982,w 2174,1045,t 2148,1105,t* 2126,1142,r+ 2123,1198,t+ 2112,1253,D*',
 '2113,878,s 2102,943,- 2077,1002,d+ 2083,1046,t 2079,1095,B 2078,1147,r 2060,1193,- 2060,1246,w+')
cross('lane3',
 '2067,889,w 2069,943,d+ 2076,975,-+ 2049,1048,d 2044,1089,t 2033,1145,r+ 2044,1197,- 2022,1249,s',
 '2024,880,d 2024,944,R*+ 2021,985,-+ 1999,1050,s 1993,1107,d+ 1981,1154,s+ 1970,1195,S+ 1976,1257,s')
cross('lane4',
 '1985,866,T+ 1971,946,r+ 1984,1009,R+ 1952,1053,s 1945,1097,t* 1934,1155,t++ 1932,1196,-+ 1922,1248,t*',
 '1935,876,d*+ 1911,928,S 1914,1002,r+ 1898,1047,D+ 1898,1092,t* 1886,1156,t+ 1882,1192,s+ 1874,1249,b+')
cross('lane5',
 '1891,873,S*+ 1886,931,D+ 1871,991,R* 1868,1043,t 1850,1090,s+ 1856,1142,d 1841,1191,r+ 1830,1252,r+',
 '1839,864,G*+ 1829,921,d 1828,982,t+ 1817,1043,r*+ 1811,1078,t* 1802,1132,b+ 1797,1191,t+ 1788,1248,s*')
cross('lane6',
 '1797,873,d+ 1791,905,s* 1783,966,- 1781,1016,R+ 1773,1085,B+ 1757,1141,d 1747,1182,t+ 1746,1250,s',
 '1731,897,d+ 1756,923,T* 1730,987,d 1724,1043,o+ 1705,1075,S+ 1714,1116,w 1697,1168,r* 1687,1263,s+')
row('lane6',1,45,18,'1823,752,D++ 1801,803,t+',ZHE)
row('approach',-1,59,20,'1705,786,T* 1747,766,-+',ZHE)
row('top',-1,20,20,'1848,819,b++ 1889,806,s+ 1941,796,d+ 1980,818,w+ 2033,813,-',ZHE)


def source_terrain():
    """Read only the existing 18 m grid, without rebuilding any map layer."""
    from mmap import mmap
    from base64 import b64decode
    with (R/'.build/city.json').open('rb')as fd,mmap(fd.fileno(),0,access=1)as m:
        start=m.find(b'"terrain":')
        i=m.find(b'"height":"',start)+10
        n,mz=json.loads(m[start+10:i-11]+b'}')['size']
        return np.frombuffer(b64decode(m[i:m.find(b'"',i)]),'<i2').reshape(mz,n)*.1

def altitude(points):
    p=(np.asarray(points)-[-9628.65,-11140.10075])/18
    i,j=p.astype(int).T
    u,v=(p-np.floor(p)).T
    a,b,d,e=height[j,i],height[j,i+1],height[j+1,i],height[j+1,i+1]
    return np.where(u+v<=1,a+u*(b-a)+v*(d-a),e+(1-u)*(d-e)+(1-v)*(b-e))

def clip(a,l,h):return min(h,max(l,a))
def spans(s,minlen=.2):
    return [g for g in sh.get_parts(s)if g.geom_type=='LineString' and g.length>=minlen]
def closest(p,q):
    polys=[g for g in sh.get_parts(p)if g.geom_type=='Polygon']
    return min(polys,key=lambda g:g.distance(q)-min(.5,g.area*.001))if polys else Polygon()

# Index markers along the real curved street. On the regular square grid,
# the common east-west lane divides the plots into four lots on each side.
def strips():
    groups={}
    for site,key,sign,d,pitch,marks in records:
        if key=='ermTail':w,q=trunk[1];line=LineString(q)
        elif key=='westTail':w,q=trunk[2];line=LineString(q[::-1])
        else:line=axes[key];w=sizes[key]
        fix=key.startswith('lane')and len(marks)==8
        positions=[]
        if fix:
            cuts=line.project(line.intersection(axes['rail']))
            start=0 if key not in ('lane4','lane6') else line.project(line.intersection(axes['top']))
            positions=np.r_[np.linspace(start,cuts,5),np.linspace(cuts,line.length,5)[1:]]
            # A few gates near the highway stand farther along the lane.
            # Align the shared side fence to the gap between those houses.
            for k in (1,2,3,5,6,7):
                mid=sum(line.project(Point(m[0]))for m in marks[k-1:k+1])*.5
                positions[k]+=clip(mid-positions[k],-8.5,8.5)
        group=groups.setdefault((key,sign),[])
        for i,(mark,t) in enumerate(marks):
            v=line.project(Point(mark))
            ends=(positions[i],positions[i+1])if fix else None
            center=.5*sum(ends)if ends else v
            group.append((center,site,d,pitch,mark,t,ends,line,w))
    for (key,side),rows in groups.items():
        rows.sort(key=lambda r:r[0])
        length=rows[0][-2].length
        s=np.array([r[0]for r in rows])
        sep=min(8,length/len(s))
        s=np.maximum.accumulate(s-sep*np.arange(len(s)))+sep*np.arange(len(s))
        s=np.minimum(s,length-sep*(len(s)-.5-np.arange(len(s))))
        s=np.maximum(s,sep*(.5+np.arange(len(s))))
        for i,(q,site,d,pitch,mark,t,ends,line,w)in enumerate(rows):
            if ends:a,b=ends
            else:
                a=max(s[i]-.66*pitch,.5*(s[i]+s[i-1])if i else -99)
                b=min(s[i]+.66*pitch,.5*(s[i]+s[i+1])if i+1<len(s)else length+99)
            if key=='flower'and side<0 and mark[0]>722:b+=14
            u=clip(.5*(a+b),0,length)
            point=lambda d:np.array(line.interpolate(clip(d,0,length)).coords[0])
            along=point(u+5.2)-point(u-5.2)
            along*=side/np.linalg.norm(along)
            theta=round(math.degrees(math.atan2(along[1],along[0])),4)
            yield (key,site,mark,t,theta,point(u),w,b-a,d)

class Plot:
    def __init__(self,args):
        self.key,self.site,self.mark,self.finish,self.angle,p,rw,self.w,self.d=args
        self.rng=random.Random(761241+int(self.mark[0]*2)*32771+int(self.mark[1]*2))
        a=np.radians(self.angle)
        self.A=np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])
        self.origin=np.round(p+(rw*.5+self.rng.uniform(.9,1.5))*self.A[1],2)
        self.shape=self.rect(0,0,self.w,self.d)
        boundary={'westTail':ends[0],'ermTail':ends[1],'grove':ends[2]}.get(self.key,regions[self.site])
        self.shape=closest(self.shape.intersection(boundary).difference(keepout),Point(self.mark))
        self.target=self.local(self.mark)
        self.roofs=[];self.fields=[];self.fences=[];self.path=[]
        self.used=[];self.approach=None
    def xy(self,pts):return self.origin+np.array(pts)@self.A
    def local(self,pts):return (np.array(pts)-self.origin)@self.A.T
    def line(self,u,v,x,z):return LineString(self.xy([[u,v],[x,z]]))
    def rect(self,u,v,w,d):
        return Polygon(self.xy([[u-.5*w,v],[u+.5*w,v],[u+.5*w,v+d],[u-.5*w,v+d]]))
    def row(self):
        return [*self.origin.tolist(),self.angle,self.roofs,self.fields,self.fences,self.path]

def parcel_shapes():
    cs=[Plot(v)for v in strips()]
    tree=sh.STRtree([c.shape for c in cs])
    for i,c in enumerate(cs):
        for k in sorted(tree.query(c.shape,predicate='intersects')):
            if k<=i:continue
            b=cs[k]
            area=c.shape.intersection(b.shape)
            if area.area<.0001:continue
            # Angled rows converge at the turns. Assign the shared area
            # at the bisector of the two measured roof positions.
            def anchor(t):
                x,y=t.target
                return t.xy([clip(x,-.24*t.w,.24*t.w),clip(y,4,t.d-.7)])
            v,w=anchor(c),anchor(b)
            m=(v+w)*.5
            e=w-v
            if np.linalg.norm(e)<.01:
                b.shape=b.shape.difference(area)
                continue
            e*=160/np.linalg.norm(e)
            n=np.array([-e[1],e[0]])
            right=Polygon([m+n,m-n,m-n+e,m+n+e])
            c.shape=c.shape.difference(area.intersection(right))
            b.shape=b.shape.difference(area.difference(right))
    for c in cs:
        c.shape=closest(c.shape,Point(c.xy([0,3])))
        if c.shape.area<47:continue
        sh.prepare(c.shape)
        yield c

def door(c,target,goal,front,house):
    """Reserve a straight corridor from the road edge to the actual porch."""
    road=road_outline
    a=c.line(-c.w*.5,.2,c.w*.5,.2).intersection(c.shape)
    for segment in sorted(spans(a,2.8),key=lambda s:s.distance(Point(c.xy([target,.2])))):
        lo,hi=sorted(c.local(segment.coords)[[0,-1],0])
        span=hi-lo
        gap=round(min(c.gap,span-.75),2)
        if gap<1.65:continue
        for trial in (target,0,.5*(lo+hi)):
            x=round(clip(trial,lo+.5*gap+.31,hi-.5*gap-.31),2)
            if not house:goal=x
            inner=c.line(x,.2,goal,front)
            walk=Polygon(c.xy([[x-.62,.2],[x+.62,.2],[goal+.62,front],[goal-.62,front]]))
            if not c.shape.contains(walk):continue
            across=min(.59,gap*.26)
            def to_edge(u):
                gate=Point(c.xy([u,0]))
                end=c.line(u,0,u,-4.6).intersection(road)
                return None if end.is_empty else -round(max(.02,gate.distance(end)-.032),2)
            l,r=to_edge(x-across),to_edge(x+across)
            if l is None or r is None or abs(l-r)>1.:continue
            c.path=[x,l,round(float(goal),2),front,gap]
            if abs(l-r)>.045:c.path.append(r)
            c.approach=inner.buffer(.8)
            c.used.append(c.approach)
            c.entry=(x,lo,hi,gap)
            return True
    return False

def residence(c):
    u,v=c.target
    r=c.rng
    c.gap=round(r.uniform(2.89,3.52)if r.random()<.38 else r.uniform(1.86,2.36),2)
    style=c.finish[0]
    if style!='-':
        code=roof_codes.index(style.lower())+(8 if style.isupper()else 0)
        w=r.uniform(5.8,7.2)if code>=8 else r.uniform(3.6,5.03)
        d=w*r.uniform(.90,1.21)
        if c.key=='ermTail':w,d=10.6,13.4
        if c.key=='grove':w,d=7.2,8.7
        for scale in (1,.84,.69):
            dx,dz=rounded([w*scale,d*scale])
            if min(dx,dz)<2.45 or c.w<dx+1.28:continue
            limit=(c.w-dx)*.5-.73
            tx=clip(u,-limit,limit);tz=clip(v-dz*.5,1.92,c.d-dz-.8)
            candidates=[(tx,tz),(tx,tz-1.8),(tx,tz+1.8),(tx*.47,tz),(0,tz),
                        (tx,2.65),(0,3.5),(0,7.2),(0,10.3)]
            for x,y in candidates:
                x,y=rounded([x,y])
                if y<1.8:continue
                free=c.rect(x,y-.58,dx+1.34,dz+1.26)
                if not c.shape.contains(free):continue
                corners=np.array(c.rect(x,y,dx,dz).exterior.coords)
                if np.ptp(altitude(corners))>(1.27 if code>=8 else 1.0):continue
                goal=x-.225*dx
                if not door(c,goal,goal,y,True):continue
                c.roofs.append([x,y,dx,dz,code]);c.used.append(free)
                return True
    return door(c,0,0,1.9,False)


def canopy_correction(raw):
    """Limit DSM canopy rises inside the observed clearings, feathering
    smoothly into the surrounding forest. Retain the existing highway."""
    from scipy.ndimage import grey_erosion,gaussian_filter
    iz=np.arange(902,970);ix=np.arange(530,608)
    x=-9628.65+ix*18;z=-11140.10075+iz*18
    a,b=np.meshgrid(x,z);points=sh.points(a,b)
    base=raw[np.ix_(iz,ix)]
    mask=sh.union_all([*regions.values(),axes['approach'],axes['rail'],axes['tip']])
    def smooth(t):
        r=np.clip(t,0.,1.)
        return r*r*(3.-2.*r)
    w=smooth((128-sh.distance(points,mask))/99)
    roadx,roadz=np.asarray(trunk[0][1]).T
    w*=smooth((np.interp(b,roadz,roadx)-a-15)/42)
    w*=smooth((b-5390)/54)
    # A 1:9 garden bank is still a strong local slope. A steeper forest
    # fringe (up to 2 m of relief on one shed) is excluded at the border.
    dy,dx=np.mgrid[-7:8,-7:8]
    floor=grey_erosion(base,structure=-np.hypot(dx,dy)*18*.111,mode='nearest')
    target=gaussian_filter(floor,.86,mode='nearest')
    target=np.round(np.minimum(base+.4,target),3)
    h=raw.copy()
    h[np.ix_(iz,ix)]=base+w*(target-base)
    np.savez_compressed(D/'east_height.npz',x=x,z=z,h=target,w=w)
    return h


def populate(c):
    """Place typified ancillary structures and planting inside the traced
    parcel, keeping the route from gate to door unobstructed."""
    r=c.rng
    boundary=Polygon(c.local(c.shape.exterior.coords),[c.local(ring.coords)for ring in c.shape.interiors])
    sh.prepare(boundary)
    def box(u,v,w,d):return sh.box(u-w/2,v,u+w/2,v+d)
    occupied=[]
    if c.roofs:
        u,v,w,d,_=c.roofs[0]
        occupied.append(box(u,v-.72,w+1.46,d+1.49))
    u,_,a,v,*_=c.path
    occupied.append(LineString([(u,0),(u,.2),(a,v)]).buffer(.88))
    def fit(dims,style,aim,margin,plant=False):
        for w,d in dims:
            w,d=rounded([w,d])
            if w+2*margin>=c.w or d+2*margin>=c.d:continue
            xs=np.linspace((w-c.w)/2+margin+.10,(c.w-w)/2-margin-.10,14)
            ys=np.linspace(.52+margin,c.d-d-margin-.25,14)
            u,v=[np.round(q.ravel(),2)for q in np.meshgrid(xs,ys)]
            pieces=sh.box(u-w*.5-margin,v-margin,u+w*.5+margin,v+d+margin)
            legal=sh.contains(boundary,pieces)
            for obstacle in occupied:legal&=~sh.intersects(pieces,obstacle)
            ix=np.flatnonzero(legal)
            score=np.abs(u[ix]-aim[0])+.76*np.abs(v[ix]+d*.5-aim[1])
            for k in ix[np.argsort(score)[:18]]:
                if not plant:
                    corners=np.asarray(c.rect(u[k],v[k],w,d).exterior.coords)
                    if np.ptp(altitude(corners))>(.83 if style>=24 else .73):continue
                (c.fields if plant else c.roofs).append([float(u[k]),float(v[k]),w,d,style])
                occupied.append(pieces[k])
                return True
        return False
    side=-1 if r.random()<.5 else 1
    if '*'in c.finish:
        dims=[(r.uniform(2.84,3.8),r.uniform(3.2,4.8)),(2.73,3.25),(2.4,2.46)]
        fit(dims,16+r.choice([0,1,2,4,5,6]),(side*.36*c.w,.84*c.d),.54)
    for i in range(c.finish.count('+')):
        w=r.uniform(2.58,3.18);d=r.choice([4.35,5.2,6.15,7.3])
        across=c.w>c.d*.84 and r.random()<.5
        dims=[(w,d),(2.48,4.31),(2.28,3.63)]
        if across:dims=[(y,x)for x,y in dims]
        fit(dims,24+2*int(across)+int(r.random()<.3),(-side*.31*c.w,(.77-.34*i)*c.d),.53)
    n=3 if c.shape.area>530 else 2 if c.shape.area>237 else 1
    if c.finish.startswith('-'):n+=1
    for i in range(n):
        w=min(16,c.w*r.uniform(.4,.72))
        d=min(18,c.d*r.uniform(.32,.52))
        dims=[(w,d),(.78*w,.78*d),(.63*w,.72*d),(4.26,5.78),(3.29,4.03)]
        aim=[(.12,.76),(-.30,.52),(.34,.36),(-.22,.19)][i]
        style=r.choice([0,1])if i==0 and r.random()<.52 else r.randint(2,7)
        if not fit(dims,style,(side*aim[0]*c.w,aim[1]*c.d),.36,True):break

def features(c):
    for u,v,w,d,s in c.roofs:
        yield ('houses'if s<16 else 'sheds'if s<24 else 'glass'),c.rect(u,v,w,d)
    for u,v,w,d,s in c.fields:yield 'beds',c.rect(u,v,w,d)
    for a,b,u,v,*_ in c.fences:yield 'fence',c.line(a,b,u,v)
    u,v,a,b,gap,*r=c.path
    yield 'walk',LineString(c.xy([[u,min([v,*r])],[u,.2],[a,b]]))

def fences(cs):
    objects=[p for c in cs for t,p in features(c)]
    idx=sh.STRtree(objects)
    spatial={}
    for c in cs:
        x,lo,hi,gap=c.entry
        tone=c.rng.choice([0,0,1,1,2,3,4,5,6,7])
        def add(m,style,leaf=False):
            a,b,u,v=rounded(c.local([m.coords[0],m.coords[-1]]).ravel())
            g=c.line(a,b,u,v)
            if g.length<.37 or len(idx.query(g,predicate='dwithin',distance=.205)):return False
            if g.distance(road_outline)<.33:return False
            x1,z1,x2,z2=g.bounds
            cells=[(i,k)for i in range(math.floor((x1-.69)/10),math.floor((x2+.69)/10)+1)
                        for k in range(math.floor((z1-.69)/10),math.floor((z2+.69)/10)+1)]
            if not leaf:
                nearby={q for p in cells for q in spatial.get(p,[])}
                for q in nearby:
                    if q.distance(g)>.57:continue
                    if q.crosses(g)or q.buffer(.57).intersection(g).length>2.1:return False
            for p in cells:spatial.setdefault(p,[]).append(g)
            c.fences.append([a,b,u,v,style]+([1]if leaf else []))
            return True
        swing=c.rng.choice([-1,1])
        for a,b,sign in [(lo+.09,x-gap*.5,-1),(x+gap*.5,hi-.09,1)]:
            if b-a<.38:continue
            if not add(c.line(a,.2,b,.2),tone):continue
            if sign!=swing and gap<2.45:continue
            pivot=a if sign>0 else b
            end=min(c.path[3]-.44,gap*.47 if gap>2.45 else gap*.8,1.57)
            if end<.76:continue
            turn=c.line(pivot,.241,pivot+sign*c.rng.uniform(.10,.31),.2+end)
            if c.shape.contains(turn):add(turn,tone,True)
        for u in (c.w*.5-.09,-c.w*.5+.09):
            pieces=spans(c.line(u,.34,u,c.d-.09).intersection(c.shape),3.8)
            if pieces:add(max(pieces,key=lambda q:q.length),-c.rng.choice([1,1,1,2,3]))
        rear=c.line(-.5*c.w+.1,c.d-.14,.5*c.w-.1,c.d-.14)
        if c.rng.random()<.73:
            pieces=spans(rear.intersection(c.shape),3.8)
            if pieces:add(max(pieces,key=lambda q:q.length),-1)

def orchard(cs):
    stand={'houses':2.05,'sheds':1.68,'glass':1.64,'beds':.89,'fence':.9,'walk':1.58}
    obstacles=[p.buffer(stand[t],quad_segs=4)for c in cs for t,p in features(c)]
    obstacles.extend([p.buffer(w*.5+1.53)for w,p in roads])
    idx=sh.STRtree(obstacles)
    used={};trees=[]
    for c in cs:
        r=c.rng
        n=clip(round(c.shape.area/140)+r.randint(-1,1),1,7)
        for _ in range(95):
            x,z=rounded(c.xy([c.w*r.uniform(-.47,.47),c.d*r.uniform(.03,.97)]))
            p=Point(x,z)
            if not c.shape.contains(p)or len(idx.query(p,predicate='intersects')):continue
            i,k=math.floor(x/4),math.floor(z/4)
            if any((a-x)**2+(b-z)**2<10 for u in range(i-1,i+2)
                   for v in range(k-1,k+2)for a,b in used.get((u,v),[])):continue
            bush=r.random()<.42
            h=r.uniform(.94,1.83)if bush else r.uniform(2.74,4.68)
            trees.append([x,z,round(h,1),6 if bush else 5,r.randrange(6)])
            used.setdefault((i,k),[]).append((x,z))
            n-=1
            if n<=0:break
    return trees

def paved_paths():
    paths=[]
    busy=sh.union_all(public)
    for key,axis in axes.items():
        runs=[]
        for part in spans(axis.difference(busy),.38):
            pts=rounded(np.array(part.coords))
            if np.linalg.norm(np.diff(pts,axis=0),axis=1).min()<.05:continue
            runs.append(np.ravel(pts).tolist())
        surface='trail'if sizes[key]<1.8 else 'chippings'if key in ('rail','north','approach','flower','south')else 'earth'
        paths.append([sizes[key],rounded(np.ravel(axis.coords)),runs,surface,names.get(key,'')])
        busy=sh.union_all([busy,axis.buffer(sizes[key]*.5,cap_style='flat')])
    return paths

def create():
    global height
    save_clear()
    height=canopy_correction(source_terrain())
    cs=[c for c in parcel_shapes()if residence(c)]
    for c in cs:populate(c)
    cs=[c for c in cs if c.roofs or c.fields]
    fences(cs)
    crop=orchard(cs)
    paths=paved_paths()
    kinds=('houses','sheds','glass')
    shapes={k:[rounded(np.asarray(p.exterior.coords)[:-1])for c in cs for t,p in features(c)if t==k]for k in kinds}
    shapes['roads']=[[sizes[k],rounded(v.coords)]for k,v in axes.items()]
    (D/'east_shapes.json').write_text(text(shapes),'utf8')
    plan={'paths':paths,'gardens':{name:[c.row()for c in cs if c.site==name]for name in (ORB,ZHE)}}
    (D/'plan.json').write_text(text(plan),'utf8')
    (D/'trees.json').write_text(text(crop),'utf8')
    print('plots',Counter(c.site for c in cs),'plots with cottages',Counter(c.site for c in cs if c.roofs and c.roofs[0][-1]<16))
    print('features',Counter(t for c in cs for t,p in features(c)),'trees',len(crop),
          'lanes',len(paths),'metres',round(sum(p.length for p in axes.values())))
    return cs,plan,crop


def verify(cs,crop):
    """Check the constructed geometry, including the route through each gate."""
    objects=[(i,k,p) for i,c in enumerate(cs) for k,p in features(c)]
    tree=sh.STRtree([p for _,_,p in objects])
    for u,v in zip(*tree.query(tree.geometries,predicate='intersects')):
        if u>=v:continue
        i,t,p=objects[u];j,s,q=objects[v]
        if i==j and {s,t}=={'houses','walk'}:continue
        if t==s=='fence' and p.intersection(q).length<.15:continue
        raise ValueError(f'plot {i} {t} intersects plot {j} {s}')
    for i,t,p in objects:
        if t!='walk' and p.intersects(road_outline):
            raise ValueError(f'plot {i} {t} overlaps the road')
    mask=sh.union_all([Polygon(ring) for ring in clearing_rings()])
    pts=sh.points(np.array(crop)[:,:2])
    if not np.all(sh.contains(mask,pts)) or np.any(sh.intersects(road_outline,pts)):
        raise ValueError('tree outside a garden or in the street')
    # A lane must reach a road via the drawn navigation vertices.
    seen={pt for _,line in trunk for pt in line}
    pending=set(axes)
    while pending:
        peers={k for k in pending if not seen.isdisjoint(axes[k].coords)}
        if not peers:raise ValueError(f'disconnected lanes {pending}')
        for k in peers:seen.update(axes[k].coords)
        pending-=peers


def install(plan,crop):
    """Replace just the two Maydan groups. Keep all other rows in their order."""
    target=S/'city_allotments_plan.json';treefile=S/'city_allotments_trees.json'
    full=j(target);trees=j(treefile)
    # Only the new paths in this area carry an explicit surface and street name.
    def near(x,z):return 50<x<1210 and 5380<z<6090
    if ORB in full['gardens'] or ZHE in full['gardens']:
        full['paths']=[p for p in full['paths'] if not (len(p)>=5 and near(*p[1][:2]))]
        trees['put']=[p for p in trees['put'] if not near(*p[:2])]
    full['paths'].extend(plan['paths'])
    full['gardens'].update(plan['gardens'])
    trees['put'].extend(crop)
    def block(seq):return '[\n    '+',\n    '.join(map(text,seq))+'\n  ]'
    def group(k):return '    '+text(k)+': [\n      '+',\n      '.join(map(text,full['gardens'][k]))+'\n    ]'
    raw='{\n  "paths": '+block(full['paths'])+',\n  "lanes": '+block(full['lanes'])+',\n  "gardens": {\n'
    raw+=',\n'.join(map(group,full['gardens']))+'\n  }\n}\n'
    if json.loads(raw)!=full:raise ValueError('unrecognised plan fields')
    if b'\r\n' in target.read_bytes():raw=raw.replace('\n','\r\n')
    target.write_bytes(raw.encode('utf8'))
    treefile.write_bytes(text(trees).encode('utf8'))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--install',action='store_true',help='also update the two src/city_allotments JSON files')
    args=parser.parse_args()
    plots,plan,trees=create()
    verify(plots,trees)
    if args.install:install(plan,trees)
