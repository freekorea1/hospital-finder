# 사용법: python tools/build_data.py <심평원 CSV 폴더>
import csv,glob,json,collections,sys,os
SRC=sys.argv[1]
def read(prefix):
    return csv.DictReader(open(glob.glob(os.path.join(SRC,prefix+'*.csv'))[0],encoding='cp949'))
ORDER={'01':0,'13':2,'05':3,'14':4,'12':5,'11':6,'10':7}
def bit(code):
    if code.isdigit() and 49<=int(code)<=61: return 1
    return ORDER.get(code)
dep=collections.defaultdict(int); sp=collections.defaultdict(int)
for r in read('5_'):
    b=bit(r['진료과목코드'])
    if b is None: continue
    dep[r['암호화요양기호']]|=1<<b
    if int(r['과목별 전문의수'] or 0)>0: sp[r['암호화요양기호']]|=1<<b
DAYS='월 화 수 목 금 토 일'.split()
def num(v):
    v=v.strip(); return int(v) if v.isdigit() and 0<int(v)<=2400 else 0
hours={}
for r in read('4_'):
    w=[]
    for d in DAYS:
        a,b=num(r['진료시작시간_'+d+'요일']),num(r['진료종료시간_'+d+'요일'])
        w.append([a,b] if a and b>a else 0)
    if not w[6] and '휴' in r['휴진안내_일요일'] and '휴진' in r['휴진안내_일요일']+'휴진': w[6]=-1
    if any(isinstance(x,list) for x in w): hours[r['암호화요양기호']]=[w,r['점심시간_평일'].strip()[:30]]
items=[];total=0;nocoord=0;nodept=0
for h in read('1_'):
    sido=h['시도코드명'];sido='전남광주' if sido in ('광주','전남') else sido;sgg=h['시군구코드명']
    total+=1
    k=h['암호화요양기호']
    bits=dep.get(k,0)
    if h['종별코드명'].startswith('치과'): bits|=2
    if not bits: nodept+=1; continue
    try: lat,lng=float(h['좌표(Y)']),float(h['좌표(X)'])
    except ValueError: nocoord+=1; continue
    if not(33<lat<39 and 124<lng<132): nocoord+=1; continue
    items.append([h['요양기관명'],round(lat,6),round(lng,6),h['주소'],h['전화번호'],bits,sp.get(k,0),sido,sgg]+hours.get(k,[]))
print('진료시간 있음',sum(len(x)>9 for x in items))
json.dump({'updated':'2026-09','items':items},open('public/data/hospitals.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print('전국',total,'포함',len(items),'과목없음',nodept,'좌표없음',nocoord)
for i,n in enumerate('내과 치과 이비인후과 정형외과 피부과 안과 소아청소년과 산부인과'.split()):
    print(n,sum(x[5]>>i&1 for x in items),'전문의',sum(x[6]>>i&1 for x in items))
