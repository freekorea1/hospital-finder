import { ChangeDetectionStrategy, Component, computed, effect, signal, untracked } from '@angular/core';
import { D, Hospital, Lang, SIDO, T } from './data';
import { CATS, LEVEL, SINCE, SYMPTOMS, X } from './extra';
import { H, clock, koreaNow, range, today } from './hours';
import { SGG } from './districts';

function distance(a: number, b: number, c: number, d: number) {
  const r = (x: number) => (x * Math.PI) / 180;
  const h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(h));
}

// 검색 결과의 아이콘: 이름에 드러난 진료과를 먼저, 없으면 등록된 첫 진료과
const NAMES = [/내과/, /치과/, /이비인후/, /정형외과/, /피부/, /안과/, /소아/, /산부인과|여성/];
function iconOf(name: string, bits: number) {
  const byName = NAMES.findIndex((re, i) => re.test(name) && bits & (1 << i));
  return byName >= 0 ? byName : Math.max(0, NAMES.findIndex((_, i) => bits & (1 << i)));
}

function loadFavs(): string[] {
  try { return JSON.parse(localStorage.getItem('favs') ?? '[]'); } catch { return []; }
}

function firstVisit() {
  try { return !localStorage.getItem('noteSeen'); } catch { return true; }
}

type Region = { name: string; file: string; cells: string[]; sggs: string[] };

function loadRows(): Record<string, Hospital> {
  try { return JSON.parse(localStorage.getItem('favRows') ?? '{}'); } catch { return {}; }
}

function initialLang(): Lang {
  let saved: string | null = null;
  try { saved = localStorage.getItem('lang'); } catch {}
  const code = saved ?? navigator.language.slice(0, 2);
  return code === 'ko' || code === 'ja' || code === 'zh' ? code : 'en';
}

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
})
export class App {
  readonly depts = D;
  readonly lang = signal<Lang>(initialLang());
  readonly dept = signal(0);
  readonly query = signal('');
  readonly sido = signal('');
  readonly sgg = signal('');
  readonly picking = signal(false);
  readonly favs = signal<string[]>(loadFavs());
  readonly favOnly = signal(false);
  readonly card = signal(false);
  readonly chosen = signal<number[]>([]);
  readonly since = signal(-1);
  readonly toast = signal('');
  readonly symptoms = SYMPTOMS;
  readonly sinces = SINCE;
  readonly x = computed(() => X[this.lang()]);

  toggleFav(key: string) {
    this.favs.update((f) => (f.includes(key) ? f.filter((k) => k !== key) : [...f, key]));
    const row = this.favRows()[key] ?? this.data()?.items.find((h) => `${h[0]}|${h[3]}` === key);
    this.keepRows(row ? [row] : []);
    try { localStorage.setItem('favs', JSON.stringify(this.favs())); } catch {}
  }

  readonly cats = CATS;
  readonly langOpen = signal(false);
  readonly langs = [['ko', '한국어'], ['en', 'English'], ['ja', '日本語'], ['zh', '中文']];
  readonly langName = computed(() => this.langs.find((l) => l[0] === this.lang())![1]);
  // 휴대폰이 알려주는 위치 오차(m)
  readonly accuracy = signal<number | null>(null);
  // 오차가 1km를 넘으면 거리 표시를 믿기 어렵다
  readonly rough = computed(() => (this.accuracy() ?? 0) > 1000);
  readonly accuracyText = computed(() => {
    const a = this.accuracy();
    return a === null ? '' : a < 1000 ? `${Math.round(a)} m` : `${(a / 1000).toFixed(1)} km`;
  });
  readonly route = signal<{ name: string; lat: number; lng: number } | null>(null);
  readonly apps = computed(() => {
    const h = this.route();
    if (!h) return [];
    const x = this.x();
    const name = encodeURIComponent(h.name.replace(/,/g, ' '));
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    const android = /Android/.test(navigator.userAgent);
    const page = encodeURIComponent(location.origin + location.pathname);
    const nmap = `route/public?dlat=${h.lat}&dlng=${h.lng}&dname=${name}&appname=${page}`;
    const naver = android
      ? `intent://${nmap}#Intent;scheme=nmap;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;package=com.nhn.android.nmap;end`
      : ios ? `nmap://${nmap}` : `https://map.naver.com/p/search/${name}`;
    const list = [
      { label: x.kakao, href: `https://map.kakao.com/link/to/${name},${h.lat},${h.lng}` },
      { label: x.naver, href: naver },
      { label: x.google, href: `https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}` },
    ];
    // 휴대폰의 지도 앱: Android는 설치된 앱 중에서 선택, iPhone은 Apple 지도
    if (android) list.push({ label: x.device, href: `geo:${h.lat},${h.lng}?q=${h.lat},${h.lng}(${name})` });
    if (ios) list.push({ label: x.apple, href: `https://maps.apple.com/?daddr=${h.lat},${h.lng}` });
    return list;
  });
  // 1분마다 진료중 여부를 다시 계산한다
  private readonly tick = signal(0);
  private readonly timer = setInterval(() => this.tick.update((n) => n + 1), 60000);
  readonly custom = signal('');
  readonly noteOpen = signal(firstVisit());

  toggleNote() {
    this.noteOpen.update((v) => !v);
    try { localStorage.setItem('noteSeen', '1'); } catch {}
  }
  readonly hr = computed(() => H[this.lang()]);
  readonly range = range;
  // 한국 기준 오늘 요일 (월=0)
  readonly weekday = computed(() => (this.tick(), koreaNow().day));

  // 시간표 칸: 시작과 끝을 두 줄로
  span(v: number[] | number | undefined) {
    return Array.isArray(v) ? v.map(clock) : null;
  }
  readonly today = today;
  readonly levels = LEVEL;
  readonly cat = signal(0);
  readonly level = signal(-1);

  refresh() {
    this.setSido('');
    this.query.set('');
    this.favOnly.set(false);
    navigator.geolocation?.getCurrentPosition(
      (p) => {
        { this.pos.set([p.coords.latitude, p.coords.longitude]); this.accuracy.set(p.coords.accuracy); };
        this.denied.set(false);
        this.notify(this.x().located);
      },
      () => this.notify(this.t().deny),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  }

  private notify(message: string) {
    this.toast.set(message);
    setTimeout(() => this.toast.set(''), 2500);
  }

  resetCard() {
    this.level.set(-1);
    this.custom.set('');
    this.chosen.set([]);
    this.since.set(-1);
  }

  toggleSymptom(i: number) {
    this.chosen.update((c) => (c.includes(i) ? c.filter((n) => n !== i) : [...c, i]));
  }

  async share(h: { name: string; addr: string; tel: string; lat: number; lng: number }) {
    const text = [h.name, h.addr, h.tel, this.mapHref(h)].filter(Boolean).join('\n');
    try {
      if (navigator.share) return await navigator.share({ title: h.name, text });
      await navigator.clipboard.writeText(text);
      this.toast.set(this.x().copied);
      setTimeout(() => this.toast.set(''), 2000);
    } catch {}
  }
  readonly pos = signal<[number, number] | null>(null);
  readonly denied = signal(false);
  readonly failed = signal(false);
  private readonly index = signal<{ updated: string; sidos: Region[] } | null>(null);
  private readonly loaded = signal<Record<string, Hospital[]>>({});
  private readonly requested = new Set<string>();
  readonly everywhere = signal(false);
  private readonly favRows = signal<Record<string, Hospital>>(loadRows());

  // 받은 지역들을 합친 목록
  readonly data = computed(() => {
    const index = this.index();
    return index && { updated: index.updated, items: Object.values(this.loaded()).flat() };
  });

  // 지금 화면에 필요한 지역
  private readonly needed = computed(() => {
    const all = this.index()?.sidos ?? [];
    const pos = this.pos();
    const searching = !!this.query().trim();
    const missingFav = this.favOnly() && this.favs().some((k) => !this.favRows()[k]);
    if (missingFav || (searching && !this.sido() && (this.everywhere() || !pos))) return all;
    if (this.sido()) return all.filter((r) => r.name === this.sido());
    if (!pos) return [];
    const y = Math.floor(pos[0] / 0.03), x = Math.floor(pos[1] / 0.03);
    // 내 격자에서 n칸 안에 병원이 있는 지역
    const within = (n: number) => all.filter((r) => r.cells.some((c) => {
      const [a, b] = c.split(',').map(Number);
      return Math.abs(a - y) <= n && Math.abs(b - x) <= n;
    }));
    const near = within(1);
    return near.length ? near : within(10);
  });

  private readonly ready = computed(() => this.needed().every((r) => this.loaded()[r.name]));

  readonly canSearchAll = computed(() => !!this.query().trim() && !this.sido() && !this.favOnly() && !!this.pos() && !this.everywhere());

  readonly t = computed(() => T[this.lang()]);
  readonly li = computed(() => ({ ko: 0, en: 1, ja: 2, zh: 3 })[this.lang()]);

  readonly sidos = computed(() => {
    const names = new Set(this.index()?.sidos.map((r) => r.name));
    return Object.keys(SIDO).filter((n) => names.has(n));
  });

  readonly sggs = computed(() => {
    const names = this.index()?.sidos.find((r) => r.name === this.sido())?.sggs ?? [];
    return [...names].sort((a, b) => a.localeCompare(b, 'ko'));
  });

  private readonly area = computed(() => {
    const sido = this.sido();
    const sgg = this.sgg();
    const items = this.data()?.items ?? [];
    return sido ? items.filter((h) => h[7] === sido && (!sgg || h[8] === sgg)) : items;
  });

  // 선택한 지역 안에 있으면 내 위치, 밖이면 지역 중심을 기준으로 정렬한다
  private readonly origin = computed(() => {
    const pos = this.pos();
    const area = this.area();
    if (!this.sido() || !area.length) return { point: pos, mine: true };
    if (pos && area.some((h) => distance(pos[0], pos[1], h[1], h[2]) < 2000)) {
      return { point: pos, mine: true };
    }
    const middle = (i: 1 | 2) => area.map((h) => h[i]).sort((a, b) => a - b)[area.length >> 1];
    return { point: [middle(1), middle(2)] as [number, number], mine: false };
  });

  private readonly sorted = computed(() => {
    const words = this.query().trim().toLowerCase().split(/\s+/).filter(Boolean);
    const fav = this.favOnly();
    this.tick();
    const searching = !fav && words.length > 0;
    const { point, mine } = fav ? { point: this.pos(), mine: true } : this.origin();
    if (!this.data() || (!fav && !this.ready()) || (!point && !searching && !fav)) return null;
    const bit = 1 << this.dept();
    const saved = new Set(this.favs());
    return (fav ? Object.values(this.favRows()) : this.area())
      .filter((h) => fav
        ? saved.has(`${h[0]}|${h[3]}`)
        : searching
        ? words.every((w) => `${h[0]} ${h[3]}`.toLowerCase().includes(w))
        : h[5] & bit)
      .map((h) => {
        const d = point ? distance(point[0], point[1], h[1], h[2]) : 0;
        return {
          name: h[0], lat: h[1], lng: h[2], addr: h[3], tel: h[4],
          key: `${h[0]}|${h[3]}`,
          icon: searching || fav ? iconOf(h[0], h[5]) : this.dept(),
          subjects: D.map((_, i) => i).filter((i) => h[5] & (1 << i)),
          week: h[9] || undefined,
          hol: h[11],
          open: today(h[9] || undefined, 'ko', h[11]).open,
          lunch: h[10],
          specialist: !searching && !fav && (h[6] & bit) !== 0,
          d,
          m: point && mine ? d : null,
        };
      })
      .sort((a, b) => a.d - b.d);
  });

  private readonly browsing = computed(() => this.favOnly() || !!this.sido() || !!this.query().trim());

  readonly far = computed(() => {
    const all = this.sorted();
    return all !== null && !this.browsing() && (!all.length || all[0].d > 30000);
  });

  private readonly listed = computed(() => {
    const all = this.sorted();
    if (!all || this.far()) return [];
    if (this.browsing()) return all.slice(0, 50);
    const near = all.filter((h) => h.d <= 1000).slice(0, 50);
    return near.length ? near : all.slice(0, 1);
  });

// 거리를 알 수 있을 때는 진료중인 가장 가까운 곳을 맨 위로 올린다
  readonly shown = computed(() => {
    const list = this.listed();
    if (this.favOnly()) return list;
    const i = list.findIndex((h) => h.open && h.m !== null);
    return i > 0 ? [list[i], ...list.slice(0, i), ...list.slice(i + 1)] : list;
  });

  readonly status = computed(() => {
    const t = this.t();
    if (this.failed()) return t.fail;
    if (!this.sorted()) return this.denied() && this.data() ? t.deny : t.load;
    if (this.far()) return t.far;
    if (!this.shown().length) return this.favOnly() ? this.x().nofav : t.empty;
    if (this.favOnly()) return '';
    if (this.browsing()) return this.origin().mine ? '' : t.center;
    return this.listed()[0].d > 1000 ? t.none : '';
  });

  constructor() {
    effect(() => {
      document.documentElement.lang = this.lang() === 'zh' ? 'zh-CN' : this.lang();
      document.title = this.t().title;
    });
    // 다른 페이지의 하단 메뉴에서 돌아온 경우
    if (location.hash === '#card') this.card.set(true);
    if (location.hash === '#fav') this.favOnly.set(true);
    this.load();
    effect(() => {
      const needed = this.needed();
      untracked(() => needed.forEach((r) => this.loadRegion(r)));
    });
    this.locate();
  }

  setLang(value: string) {
    this.lang.set(value as Lang);
    try { localStorage.setItem('lang', value); } catch {}
  }

  sidoName(name: string) {
    return this.lang() === 'ko' ? name : SIDO[name][this.li() - 1];
  }

  // 데이터의 '부산강서구' 같은 이름에서 앞의 시·도 이름을 뺀다
  shortName(name: string) {
    const sido = this.sido();
    const translated = this.lang() === 'ko' ? undefined : SGG[`${sido}|${name}`];
    if (translated) return translated[this.li() - 1];
    if (name === '부산진구') return name;
    return name.startsWith(sido) && name.length > sido.length + 1 ? name.slice(sido.length) : name;
  }

  regionLabel() {
    const sido = this.sido();
    if (!sido) return this.t().here;
    return this.sgg() ? `${this.sidoName(sido)} ${this.shortName(this.sgg())}` : this.sidoName(sido);
  }

  pick(sgg: string) {
    this.sgg.set(sgg);
    this.picking.set(false);
  }

  setSido(value: string) {
    this.sido.set(value);
    this.sgg.set('');
  }

  select(index: number) {
    this.dept.set(index);
  }

  format(m: number) {
    return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;
  }

  telHref(tel: string) {
    return 'tel:' + tel.replace(/[^0-9+]/g, '');
  }

  mapHref(h: { name: string; lat: number; lng: number }) {
    return this.lang() === 'ko'
      ? `https://map.kakao.com/link/to/${encodeURIComponent(h.name.replace(/,/g, ' '))},${h.lat},${h.lng}`
      : `https://www.google.com/maps/search/?api=1&query=${h.lat},${h.lng}`;
  }

  private async load() {
    try {
      const res = await fetch('data/regions/index.json');
      if (!res.ok) throw new Error(String(res.status));
      this.index.set(await res.json());
    } catch {
      this.failed.set(true);
    }
  }

  private async loadRegion(region: Region) {
    if (this.requested.has(region.name)) return;
    this.requested.add(region.name);
    try {
      const res = await fetch(`data/regions/${region.file}`);
      if (!res.ok) throw new Error(String(res.status));
      const rows: Hospital[] = await res.json();
      this.loaded.update((all) => ({ ...all, [region.name]: rows }));
      this.failed.set(false);
      // 저장해 둔 즐겨찾기를 새 데이터로 갱신
      const saved = new Set(this.favs());
      this.keepRows(rows.filter((h) => saved.has(`${h[0]}|${h[3]}`)));
    } catch {
      this.requested.delete(region.name);
      this.failed.set(true);
    }
  }

  // 즐겨찾기한 병원 정보는 휴대폰에 저장해 다른 지역에서도 보이게 한다
  private keepRows(rows: Hospital[]) {
    const all = { ...this.favRows() };
    for (const h of rows) all[`${h[0]}|${h[3]}`] = h;
    const kept = Object.fromEntries(Object.entries(all).filter(([k]) => this.favs().includes(k)));
    this.favRows.set(kept);
    try { localStorage.setItem('favRows', JSON.stringify(kept)); } catch {}
  }

  private locate() {
    if (!navigator.geolocation) return this.denied.set(true);
    navigator.geolocation.getCurrentPosition(
      (p) => { this.pos.set([p.coords.latitude, p.coords.longitude]); this.accuracy.set(p.coords.accuracy); },
      () => this.denied.set(true),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }
}
