export type Lang = 'ko' | 'en' | 'ja' | 'zh';
export type Hospital = [string, number, number, string, string, number, number, string, string, (number[] | number)[]?, string?, number[]?];
export const T={
ko:{close:'닫기',region:'지역 선택',here:'현재 위치',all:'전체',center:'지역 중심에서 가까운 순이에요.',search:'병원 이름 또는 동네 검색',empty:'검색 결과가 없어요.',clear:'지우기',title:'병원 찾기',load:'위치를 확인하고 있어요…',deny:'위치를 사용할 수 없어요. 위에서 지역을 선택해 주세요.',fail:'병원 데이터를 불러오지 못했어요.',none:'1km 안에 없어 가장 가까운 곳을 보여드려요.',far:'주변에 병원 정보가 없어요. 위에서 지역을 선택해 주세요.',call:'전화',map:'길찾기',near:'가장 가까움',sp:'전문의',note:'진료과는 심평원에 등록된 진료과목 기준입니다. 방문 전에 진료 여부를 전화로 확인하세요. 위치는 휴대폰 안에서만 사용합니다.',upd:'데이터 기준일'},
en:{close:'Close',region:'Select Region',here:'My Location',all:'All',center:'Sorted by distance from the centre of the area.',search:'Search by hospital name or area (in Korean)',empty:'No results found.',clear:'Clear',title:'Find a Hospital',load:'Finding your location…',deny:'Location unavailable. Please select a region above.',fail:'Could not load hospital data.',none:'No hospitals within 1 km. Showing the nearest one.',far:'No hospital information nearby. Please select a region above.',call:'Call',map:'Directions',near:'Closest',sp:'Specialist',note:'Departments are listed as registered with the Health Insurance Review & Assessment Service (HIRA). Call ahead to confirm that the department or service you need is available. Your location is used only on your phone. Hospital names and addresses are in Korean.',upd:'Data updated'},
ja:{close:'閉じる',region:'地域を選択',here:'現在地',all:'すべて',center:'地域の中心から近い順に表示しています。',search:'病院名・地域名で検索（韓国語）',empty:'検索結果がありません。',clear:'消去',title:'病院を探す',load:'現在地を確認しています…',deny:'位置情報を利用できません。上で地域を選択してください。',fail:'病院データを読み込めませんでした。',none:'1km以内に病院がないため、最も近い病院を表示しています。',far:'近くに病院情報がありません。上で地域を選択してください。',call:'電話',map:'道順',near:'最も近い',sp:'専門医',note:'診療科は健康保険審査評価院（HIRA）の登録情報に基づいています。受診前に電話で希望する診療を行っているかご確認ください。位置情報は端末内でのみ使用されます。病院名と住所は韓国語で表示されます。',upd:'データ更新日'},
zh:{close:'关闭',region:'选择地区',here:'当前位置',all:'全部',center:'按距离地区中心由近到远排列。',search:'按医院名称或地区搜索（韩语）',empty:'没有搜索结果。',clear:'清除',title:'查找医院',load:'正在获取您的位置…',deny:'无法使用位置信息，请在上方选择地区。',fail:'无法加载医院数据。',none:'1公里内没有医院，显示距离最近的一家。',far:'附近没有医院信息，请在上方选择地区。',call:'电话',map:'导航',near:'最近',sp:'专科医师',note:'诊疗科目以健康保险审查评价院（HIRA）的登记信息为准。就诊前请电话确认是否提供您需要的诊疗服务。位置信息仅在您的手机上使用。医院名称和地址以韩语显示。',upd:'数据更新日期'}};
export const D=[
['내과','Internal Medicine','内科','内科','감기·배탈·열','colds, stomachaches, fever','かぜ・腹痛・発熱','感冒·腹痛·发烧'],
['치과','Dentistry','歯科','牙科','치아·잇몸','teeth, gums','歯・歯ぐき','牙齿·牙龈'],
['이비인후과','ENT','耳鼻咽喉科','耳鼻喉科','귀·코·목','ears, nose, throat','耳・鼻・のど','耳·鼻·喉'],
['정형외과','Orthopedics','整形外科','骨科','뼈·관절·허리','bones, joints, back','骨・関節・腰','骨骼·关节·腰'],
['피부과','Dermatology','皮膚科','皮肤科','피부·두드러기','skin, hives','皮膚・じんましん','皮肤·荨麻疹'],
['안과','Ophthalmology','眼科','眼科','눈','eyes','目','眼睛'],
['소아청소년과','Pediatrics','小児科','儿科','어린이','children','子ども','儿童'],
['산부인과','Obstetrics & Gynecology','産婦人科','妇产科','임신·여성 건강','pregnancy, women’s health','妊娠・女性の健康','怀孕·女性健康']];
// 데이터의 시·도 이름: [영어, 일본어, 중국어]
export const SIDO: Record<string, [string, string, string]> = {
  서울: ['Seoul', 'ソウル', '首尔'], 부산: ['Busan', '釜山', '釜山'], 대구: ['Daegu', '大邱', '大邱'],
  인천: ['Incheon', '仁川', '仁川'], 전남광주: ['South Jeolla–Gwangju', '全南光州', '全南光州'], 대전: ['Daejeon', '大田', '大田'],
  울산: ['Ulsan', '蔚山', '蔚山'], 세종시: ['Sejong', '世宗', '世宗'], 경기: ['Gyeonggi-do', '京畿', '京畿'],
  강원: ['Gangwon', '江原', '江原'], 충북: ['Chungbuk', '忠北', '忠北'], 충남: ['Chungnam', '忠南', '忠南'],
  전북: ['Jeonbuk', '全北', '全北'], 경북: ['Gyeongbuk', '慶北', '庆北'],
  경남: ['Gyeongnam', '慶南', '庆南'], 제주: ['Jeju', '済州', '济州'],
};
