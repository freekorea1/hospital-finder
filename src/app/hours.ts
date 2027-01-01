import { Lang } from './data';
type Key = 'open' | 'closed' | 'off' | 'holiday' | 'none' | 'lunch' | 'note' | 'pub';
export const H: Record<Lang, Record<Key, string> & { days: string[] }> = {
  ko: { pub: '공휴일', open: '진료시간 중', closed: '진료시간 아님', off: '오늘 휴진', holiday: '공휴일 · 전화 확인', none: '진료시간 정보 없음', lunch: '점심', note: '실제와 다를 수 있어요', days: ['월', '화', '수', '목', '금', '토', '일'] },
  en: { pub: 'Holiday', open: 'Within opening hours', closed: 'Closed now', off: 'Closed today', holiday: 'Holiday · call first', none: 'Hours not available', lunch: 'Lunch', note: 'Hours may differ', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
  ja: { pub: '祝日', open: '診療時間内', closed: '診療時間外', off: '本日休診', holiday: '祝日・電話で確認', none: '診療時間の情報なし', lunch: '昼休み', note: '実際と異なる場合があります', days: ['月', '火', '水', '木', '金', '土', '日'] },
  zh: { pub: '节假日', open: '门诊时间内', closed: '非门诊时间', off: '今日休诊', holiday: '节假日·请电话确认', none: '暂无门诊时间', lunch: '午休', note: '可能与实际不同', days: ['一', '二', '三', '四', '五', '六', '日'] },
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
export const range = (v: number[] | number) => (Array.isArray(v) ? `${clock(v[0])}~${clock(v[1])}` : v === -1 ? '×' : '-');

export function today(week: (number[] | number)[] | undefined, lang: Lang, hol?: number[]) {
  const t = H[lang];
  const now = koreaNow();
  if (now.holiday) {
    if (!hol) return { text: t.holiday, open: false, red: true };
    const open = now.time >= hol[0] && now.time < hol[1];
    return { text: `${t.pub} · ${open ? t.open : t.closed} · ${range(hol)}`, open, red: !open };
  }
  if (!week) return { text: t.none, open: false };
  const v = week[now.day];
  if (v === -1) return { text: t.off, open: false, red: true };
  if (!Array.isArray(v)) return { text: t.none, open: false };
  const open = now.time >= v[0] && now.time < v[1];
  return { text: `${open ? t.open : t.closed} · ${range(v)}`, open };
}
