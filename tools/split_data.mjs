// 빌드 전에 자동 실행: hospitals.json 하나를 시·도별 파일로 나눈다
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
const { updated, items } = JSON.parse(await readFile('public/data/hospitals.json', 'utf8'));
const groups = Map.groupBy(items, (h) => h[7]);
await rm('public/data/regions', { recursive: true, force: true });
await mkdir('public/data/regions', { recursive: true });
const sidos = [];
for (const [name, rows] of groups) {
  const file = `r${sidos.length}.json`;
  // 병원이 있는 약 3km 격자 (현재 위치 주변 지역을 고르는 데 사용)
  const cells = [...new Set(rows.map((h) => `${Math.floor(h[1] / 0.03)},${Math.floor(h[2] / 0.03)}`))];
  sidos.push({ name, file, cells, sggs: [...new Set(rows.map((h) => h[8]))] });
  await writeFile(`public/data/regions/${file}`, JSON.stringify(rows));
}
await writeFile('public/data/regions/index.json', JSON.stringify({ updated, sidos }));
console.log(`${items.length}곳을 ${sidos.length}개 지역 파일로 나눔`);
