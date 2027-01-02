import { Lang } from './data';
type Key = 'open' | 'before' | 'after' | 'off' | 'pub' | 'unknown' | 'call' | 'today' | 'lunch' | 'note' | 'none';
export const H: Record<Lang, Record<Key, string> & { days: string[] }> = {
  ko: { open: '진료중', before: '진료전', after: '마감', off: '휴진', pub: '공휴일', unknown: '미확인', call: '전화 확인', today: '오늘', lunch: '점심', note: '실제와 다를 수 있어요', none: '정보 없음', days: ['월', '화', '수', '목', '금', '토', '일'] },
  en: { open: 'Open', before: 'Not yet', after: 'Closed', off: 'Closed', pub: 'Holiday', unknown: 'Unknown', call: 'Call to check', today: 'Today', lunch: 'Lunch', note: 'Hours may differ', none: 'No info', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
  ja: { open: '診療中', before: '診療前', after: '終了', off: '休診', pub: '祝日', unknown: '未確認', call: '電話で確認', today: '本日', lunch: '昼休み', note: '実際と異なる場合があります', none: '情報なし', days: ['月', '火', '水', '木', '金', '土', '日'] },
  zh: { open: '接诊中', before: '未开诊', after: '已结束', off: '休诊', pub: '节假日', unknown: '未确认', call: '请电话确认', today: '今日', lunch: '午休', note: '可能与实际不同', none: '暂无信息', days: ['一', '二', '三', '四', '五', '六', '日'] },
};
// 2027년은 월력요항의 공휴일·대체공휴일 전체. 매년 새 날짜를 추가해야 한다
const DAYS_2027 = ['01-01', '02-06', '02-07', '02-08', '02-09', '03-01', '05-01', '05-03', '05-05', '05-13', '06-06', '07-17', '07-19', '08-15', '08-16', '09-14', '09-15', '09-16', '10-03', '10-04', '10-09', '10-11', '12-25', '12-27'];
// 목록이 없는 해에는 날짜가 고정된 공휴일만 처리한다
const FIXED = ['01-01', '03-01', '05-01', '05-05', '06-06', '07-17', '08-15', '10-03', '10-09', '12-25'];

export function koreaNow() {
  const d = new Date(Date.now() + 9 * 3600_000);
  return {
    day: (d.getUTCDay() + 6) % 7,
    time: d.getUTCHours() * 100 + d.getUTCMinutes(),
    holiday: (d.getUTCFullYear() === 2027 ? DAYS_2027 : FIXED).includes(d.toISOString().slice(5, 10)),
  };
}

export const clock = (n: number) => `${String(Math.floor(n / 100)).padStart(2, '0')}:${String(n % 100).padStart(2, '0')}`;
export const range = (v: number[] | number | undefined, lang: Lang) =>
  Array.isArray(v) ? `${clock(v[0])}~${clock(v[1])}` : v === -1 ? H[lang].off : H[lang].none;

// '13:00~14:00', '13시~14시', '1300-1400'처럼 제각각인 점심시간을 같은 모양으로 바꾼다
export function lunchText(raw: string) {
  const times = [...raw.matchAll(/(\d{1,2})\s*(?:[:시]\s*(\d{2})?|(\d{2}))/g)].map((m) => [Number(m[1]), Number(m[2] ?? m[3] ?? 0)]);
  if (times.length !== 2 || times.some(([h, min]) => h > 24 || min > 59)) return raw;
  return times.map(([h, min]) => clock((h < 8 ? h + 12 : h) * 100 + min)).join('~');
}

// 모든 병원을 '상태 + 시간' 한 가지 형식으로 보여준다
export function today(week: (number[] | number)[] | undefined, lang: Lang, hol?: number[]) {
  const t = H[lang];
  const now = koreaNow();
  const v = now.holiday ? hol : week?.[now.day];
  const result = (kind: 'open' | 'wait' | 'off' | 'unknown', label: string, time: string) =>
    ({ kind, label, time, open: kind === 'open' });
  if (Array.isArray(v)) {
    const time = `${now.holiday ? t.pub : t.today} ${range(v, lang)}`;
    if (now.time < v[0]) return result('wait', t.before, time);
    return now.time < v[1] ? result('open', t.open, time) : result('wait', t.after, time);
  }
  if (now.holiday) return result('off', t.pub, t.call);
  if (v === -1) return result('off', t.off, t.today);
  return result('unknown', t.unknown, t.call);
}
