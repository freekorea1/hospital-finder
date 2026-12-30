import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import { D, Hospital, Lang, P, T } from './data';

function distance(a: number, b: number, c: number, d: number) {
  const r = (x: number) => (x * Math.PI) / 180;
  const h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(h));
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
  readonly starts = P;
  readonly lang = signal<Lang>(initialLang());
  readonly dept = signal(0);
  readonly query = signal('');
  readonly pos = signal<[number, number] | null>(null);
  readonly denied = signal(false);
  readonly failed = signal(false);
  readonly data = signal<{ updated: string; items: Hospital[] } | null>(null);

  readonly t = computed(() => T[this.lang()]);
  readonly li = computed(() => ({ ko: 0, en: 1, ja: 2, zh: 3 })[this.lang()]);

  private readonly sorted = computed(() => {
    const pos = this.pos();
    const data = this.data();
    const words = this.query().trim().toLowerCase().split(/\s+/).filter(Boolean);
    const searching = words.length > 0;
    if (!data || (!pos && !searching)) return null;
    const bit = 1 << this.dept();
    // 검색 중에는 진료과 구분 없이 이름과 주소에서 찾는다
    return data.items
      .filter((h) => searching
        ? words.every((w) => `${h[0]} ${h[3]}`.toLowerCase().includes(w))
        : h[5] & bit)
      .map(([name, lat, lng, addr, tel, , sp]) => ({
        name, lat, lng, addr, tel,
        specialist: !searching && (sp & bit) !== 0,
        m: pos ? distance(pos[0], pos[1], lat, lng) : null,
      }))
      .sort((a, b) => (a.m ?? 0) - (b.m ?? 0));
  });

  readonly far = computed(() => {
    const all = this.sorted();
    if (all === null || this.query().trim()) return false;
    return !all.length || all[0].m! > 5000;
  });

  readonly shown = computed(() => {
    const all = this.sorted();
    if (!all || this.far()) return [];
    if (this.query().trim()) return all.slice(0, 50);
    const near = all.filter((h) => h.m! <= 1000).slice(0, 50);
    return near.length ? near : all.slice(0, 1);
  });

  readonly status = computed(() => {
    const t = this.t();
    if (this.failed()) return t.fail;
    if (!this.sorted()) return this.denied() ? t.deny : t.load;
    if (this.far()) return t.far;
    if (this.query().trim()) return this.shown().length ? '' : t.empty;
    return this.shown()[0].m! > 1000 ? t.none : '';
  });

  constructor() {
    effect(() => {
      document.documentElement.lang = this.lang();
      document.title = this.t().title;
    });
    this.load();
    this.locate();
  }

  setLang(value: string) {
    this.lang.set(value as Lang);
    try { localStorage.setItem('lang', value); } catch {}
  }

  select(index: number) {
    this.dept.set(index);
    scrollTo(0, 0);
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
      const res = await fetch('data/hospitals.json');
      if (!res.ok) throw new Error(String(res.status));
      this.data.set(await res.json());
    } catch {
      this.failed.set(true);
    }
  }

  private locate() {
    if (!navigator.geolocation) return this.denied.set(true);
    navigator.geolocation.getCurrentPosition(
      (p) => this.pos.set([p.coords.latitude, p.coords.longitude]),
      () => this.denied.set(true),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }
}
