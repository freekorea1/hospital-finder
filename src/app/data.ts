export type Lang = 'ko' | 'en' | 'ja';
export type Hospital = [string, number, number, string, string, number, number];
export const T={
ko:{title:'주변 병원',load:'위치를 확인하고 있어요…',deny:'위치를 사용할 수 없어요. 기준 위치를 골라 주세요.',fail:'병원 데이터를 불러오지 못했어요.',none:'1km 안에 없어 가장 가까운 곳을 보여드려요.',far:'현재 서울 지역만 지원합니다.',call:'전화',map:'길찾기',near:'가장 가까움',sp:'전문의',note:'진료과는 심평원에 등록된 진료과목 기준입니다. 방문 전에 진료 여부를 전화로 확인하세요. 위치는 휴대폰 안에서만 사용합니다. 출처: 건강보험심사평가원',upd:'데이터 기준일',places:['서울시청','강남역','홍대입구']},
en:{title:'Clinics Nearby',load:'Finding your location…',deny:'Location unavailable. Choose a starting point.',fail:'Could not load hospital data.',none:'Nothing within 1 km. Showing the closest one.',far:'Only Seoul is supported for now.',call:'Call',map:'Directions',near:'Closest',sp:'Specialist',note:'Departments are as registered with HIRA. Call ahead to check opening hours. Your location stays on your phone. Names and addresses are in Korean. Source: HIRA',upd:'Data as of',places:['City Hall','Gangnam Stn.','Hongdae']},
ja:{title:'近くの病院',load:'現在地を確認しています…',deny:'位置情報を使えません。基準の場所を選んでください。',fail:'病院データを読み込めませんでした。',none:'1km以内にないため、一番近い病院を表示します。',far:'現在はソウルのみ対応しています。',call:'電話',map:'経路',near:'一番近い',sp:'専門医',note:'診療科は審査評価院の登録情報に基づきます。受診前に電話で診療時間を確認してください。位置情報は端末内でのみ使います。病院名と住所は韓国語です。出典：健康保険審査評価院',upd:'データ基準日',places:['ソウル市庁','江南駅','弘大入口']}};
export const D=[
['내과','Internal','内科','감기·배탈·열','cold, stomach, fever','かぜ・腹痛・発熱'],
['치과','Dental','歯科','치아·잇몸','teeth, gums','歯・歯ぐき'],
['이비인후과','ENT','耳鼻咽喉科','귀·코·목','ear, nose, throat','耳・鼻・のど'],
['정형외과','Orthopedics','整形外科','뼈·관절·허리','bones, joints, back','骨・関節・腰'],
['피부과','Dermatology','皮膚科','피부·두드러기','skin, rash','皮膚・じんましん'],
['안과','Eye','眼科','눈','eyes','目'],
['소아청소년과','Pediatrics','小児科','어린이','children','子ども'],
['산부인과','OB/GYN','産婦人科','임신·여성 건강','pregnancy, women’s health','妊娠・女性の健康']];
export const P: [number, number][]=[[37.5665,126.978],[37.4979,127.0276],[37.5572,126.9245]];
