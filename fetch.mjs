// 서울의 병원 데이터를 내려받아 data/hospitals.json 생성 (GitHub이 자동 실행)
import { mkdir, writeFile } from 'node:fs/promises';
const API = 'https://apis.data.go.kr/B551182/hospInfoServicev2/getHospBasisList';
const key = process.env.DATA_GO_KR_KEY?.trim();
if (!key) throw new Error('DATA_GO_KR_KEY Secret이 없습니다.');
// 앱의 탭 순서와 같아야 함
const DEPTS = ['01', '49', '13', '05', '14', '12', '11', '10'];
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
const map = new Map();
for (const [bit, code] of DEPTS.entries()) {
  let count = 0;
  for (let page = 1; ; page++) {
    const q = new URLSearchParams({ serviceKey: key, sidoCd: '110000', dgsbjtCd: code, pageNo: page, numOfRows: 1000, _type: 'json' });
    const res = await request(q);
    const list = [res.body.items?.item ?? []].flat();
    for (const h of list) {
      const lat = Number(h.YPos), lng = Number(h.XPos);
      if (!lat || !lng) continue;
      const id = h.ykiho ?? h.yadmNm + h.addr;
      const row = map.get(id) ?? [h.yadmNm, lat, lng, h.addr, String(h.telno ?? ''), 0];
      row[5] |= 1 << bit;
      map.set(id, row);
      count++;
    }
    if (!list.length || page * 1000 >= res.body.totalCount) break;
  }
  console.log(`진료과 ${code}: ${count}곳`);
  if (!count) {
    // 원인 확인용 출력 (인증키는 출력하지 않음)
    const tests = {
      '서울+진료과': { sidoCd: '110000', dgsbjtCd: code },
      '서울만': { sidoCd: '110000' },
      '진료과만': { dgsbjtCd: code },
      '조건 없음': {},
    };
    for (const [name, cond] of Object.entries(tests)) {
      const r = await request(new URLSearchParams({ serviceKey: key, pageNo: 1, numOfRows: 1, _type: 'json', ...cond }));
      console.log(`[${name}] totalCount=${r.body?.totalCount} 첫 항목=${JSON.stringify(r.body?.items)?.slice(0, 700)}`);
    }
  }
  if (!count) throw new Error(`진료과 ${code} 결과가 0건입니다. 코드를 확인해야 합니다.`);
}
await mkdir('data', { recursive: true });
const updated = new Date().toISOString().slice(0, 10);
await writeFile('data/hospitals.json', JSON.stringify({ updated, items: [...map.values()] }));
console.log(`총 ${map.size}곳 저장`);
