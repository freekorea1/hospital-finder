// 서울의 병원 데이터를 내려받아 data/hospitals.json 생성 (GitHub이 자동 실행)
import { mkdir, writeFile } from 'node:fs/promises';
const API = 'https://apis.data.go.kr/B551182/hospInfoServicev2/getHospBasisList';
const key = process.env.DATA_GO_KR_KEY?.trim();
if (!key) throw new Error('DATA_GO_KR_KEY Secret이 없습니다.');
// 서버가 바쁘면 잠시 기다렸다가 다시 요청 (최대 6번)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function request(q) {
  for (let attempt = 1; ; attempt++) {
    try {
      const reply = await fetch(`${API}?${q}`, { signal: AbortSignal.timeout(60000) });
      const text = await reply.text();
      let res;
      try { res = JSON.parse(text).response; } catch { throw new Error('API 응답 오류: ' + text.slice(0, 300)); }
      if (res?.header?.resultCode !== '00') throw new Error('API 오류: ' + JSON.stringify(res?.header));
      return res;
    } catch (e) {
      if (attempt === 6) throw e;
      console.log(`요청 실패(${attempt}/6), ${attempt * 10}초 후 재시도: ${e.message.slice(0, 120)}`);
      await sleep(attempt * 10000);
    }
  }
}
// 진료과 조건 조회가 0건이어서, 서울 전체를 받아 이름과 종류로 분류한다.
// 앱의 탭 순서: 내과, 치과, 이비인후과, 정형외과, 피부과, 안과, 소아청소년과, 산부인과
const NAMES = [/내과/, /치과/, /이비인후/, /정형외과/, /피부/, /안과/, /소아/, /산부인과|여성/];
function classify(name, kind) {
  if (kind.includes('치과')) return 1 << 1;
  if (kind.includes('한의') || kind.includes('한방')) return 0;
  let bits = 0;
  // 상급종합·종합병원은 치과를 뺀 모든 탭에 표시
  if (kind.includes('상급종합') || kind.includes('종합병원')) bits = 0b11111101;
  NAMES.forEach((re, i) => { if (re.test(name)) bits |= 1 << i; });
  return bits;
}
const map = new Map();
let received = 0;
for (let page = 1; ; page++) {
  const res = await request(new URLSearchParams({ serviceKey: key, sidoCd: '110000', pageNo: page, numOfRows: 1000, _type: 'json' }));
  const list = [res.body.items?.item ?? []].flat();
  received += list.length;
  for (const h of list) {
    const lat = Number(h.YPos), lng = Number(h.XPos);
    const bits = classify(String(h.yadmNm), String(h.clCdNm));
    if (!lat || !lng || !bits) continue;
    map.set(h.ykiho ?? h.yadmNm + h.addr, [h.yadmNm, lat, lng, h.addr, String(h.telno ?? ''), bits]);
  }
  console.log(`${received} / ${res.body.totalCount}곳 받음`);
  if (!list.length || received >= res.body.totalCount) break;
}
['내과', '치과', '이비인후과', '정형외과', '피부과', '안과', '소아청소년과', '산부인과'].forEach((label, i) => {
  const count = [...map.values()].filter((r) => r[5] & (1 << i)).length;
  console.log(`${label}: ${count}곳`);
  if (!count) throw new Error(`${label} 결과가 0건입니다.`);
});
await mkdir('data', { recursive: true });
const updated = new Date().toISOString().slice(0, 10);
await writeFile('data/hospitals.json', JSON.stringify({ updated, items: [...map.values()] }));
console.log(`총 ${map.size}곳 저장`);
