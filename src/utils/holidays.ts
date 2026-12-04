export interface HolidayEntry {
  date: string; // YYYY-MM-DD
  name: string;
  scope: 'national' | 'state_rj' | 'municipal_rio';
}

interface CachedHolidays {
  year: number;
  fetchedAt: number;
  entries: HolidayEntry[];
}

const CACHE_PREFIX = 'corpore_holidays_v1_';
const CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 dias
const FETCH_TIMEOUT_MS = 4000;

const inFlightRequests = new Map<number, Promise<HolidayEntry[]>>();
const memoryCache = new Map<number, HolidayEntry[]>();

/**
 * Reservado exclusivamente para futura inclusão de feriados municipais
 * da cidade do Rio de Janeiro (ex: 20 de janeiro - São Sebastião),
 * mantendo separação clara em relação aos feriados estaduais.
 */
export const municipalHolidaysRioConfig: Array<{ monthDay: string; name: string }> = [
  // Exemplo futuro: { monthDay: '01-20', name: 'Dia de São Sebastião' }
];

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function formatDate(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

function addDaysToUtcDate(year: number, month: number, day: number, delta: number): string {
  const dt = new Date(Date.UTC(year, month - 1, day + delta, 12, 0, 0));
  return formatDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

/**
 * Algoritmo gregoriano anônimo para calcular o domingo de Páscoa.
 */
export function getEasterSunday(year: number): { month: number; day: number } {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { month, day };
}

/**
 * Calendário determinístico validado com feriados nacionais do Brasil
 * e feriados estaduais do Rio de Janeiro (inclui datas móveis).
 */
export function getFallbackHolidaysForYear(year: number): HolidayEntry[] {
  const easter = getEasterSunday(year);
  const goodFriday = addDaysToUtcDate(year, easter.month, easter.day, -2);
  const carnivalTuesday = addDaysToUtcDate(year, easter.month, easter.day, -47);

  const nationalFixed: Array<{ md: string; name: string }> = [
    { md: '01-01', name: 'Confraternização Universal' },
    { md: '04-21', name: 'Tiradentes' },
    { md: '05-01', name: 'Dia do Trabalhador' },
    { md: '09-07', name: 'Independência do Brasil' },
    { md: '10-12', name: 'Nossa Senhora Aparecida' },
    { md: '11-02', name: 'Finados' },
    { md: '11-15', name: 'Proclamação da República' },
    { md: '11-20', name: 'Dia Nacional de Zumbi e da Consciência Negra' },
    { md: '12-25', name: 'Natal' },
  ];

  // Feriados estaduais oficiais do Rio de Janeiro
  const rjStateFixed: Array<{ md: string; name: string }> = [
    { md: '04-23', name: 'Dia de São Jorge (RJ)' }, // Lei Estadual RJ nº 5.198/2008
    { md: '11-20', name: 'Dia da Consciência Negra (RJ)' }, // Lei Estadual RJ nº 4.007/2002
  ];

  const map = new Map<string, HolidayEntry>();

  for (const item of nationalFixed) {
    const date = `${year}-${item.md}`;
    map.set(date, { date, name: item.name, scope: 'national' });
  }

  // Sexta-feira Santa (Paixão de Cristo) — feriado nacional móvel
  map.set(goodFriday, {
    date: goodFriday,
    name: 'Sexta-feira Santa',
    scope: 'national',
  });

  // Terça-feira de Carnaval — feriado estadual oficial no RJ (Lei Estadual RJ nº 5.243/2008)
  map.set(carnivalTuesday, {
    date: carnivalTuesday,
    name: 'Carnaval (Feriado Estadual RJ)',
    scope: 'state_rj',
  });

  for (const item of rjStateFixed) {
    const date = `${year}-${item.md}`;
    if (!map.has(date)) {
      map.set(date, { date, name: item.name, scope: 'state_rj' });
    }
  }

  for (const item of municipalHolidaysRioConfig) {
    const date = `${year}-${item.monthDay}`;
    if (!map.has(date)) {
      map.set(date, { date, name: item.name, scope: 'municipal_rio' });
    }
  }

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

function mergeHolidayLists(
  fallback: HolidayEntry[],
  externalNational: Array<{ date: string; name: string }>,
): HolidayEntry[] {
  const map = new Map<string, HolidayEntry>();

  for (const entry of fallback) {
    map.set(entry.date, entry);
  }

  for (const item of externalNational) {
    if (!item?.date || !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) continue;
    // Ignora Carnaval caso alguma API liste como nacional genérico apenas se não for terça-feira estadual;
    // como terça-feira de Carnaval é feriado estadual oficial no RJ, mantemos sempre garantido pelo fallback RJ.
    if (!map.has(item.date)) {
      map.set(item.date, {
        date: item.date,
        name: item.name || 'Feriado Nacional',
        scope: 'national',
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

function readLocalCache(year: number): HolidayEntry[] | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${year}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedHolidays;
    if (
      parsed &&
      parsed.year === year &&
      Array.isArray(parsed.entries) &&
      Date.now() - parsed.fetchedAt < CACHE_TTL_MS
    ) {
      return parsed.entries;
    }
  } catch {
    // Falha silenciosa em ambientes sem localStorage acessível
  }
  return null;
}

function writeLocalCache(year: number, entries: HolidayEntry[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const payload: CachedHolidays = {
      year,
      fetchedAt: Date.now(),
      entries,
    };
    window.localStorage.setItem(`${CACHE_PREFIX}${year}`, JSON.stringify(payload));
  } catch {
    // Falha silenciosa se quota de armazenamento estiver cheia
  }
}

export async function getHolidaysForYear(year: number): Promise<HolidayEntry[]> {
  const memHit = memoryCache.get(year);
  if (memHit) return memHit;

  const localHit = readLocalCache(year);
  if (localHit) {
    const merged = mergeHolidayLists(getFallbackHolidaysForYear(year), localHit);
    memoryCache.set(year, merged);
    return merged;
  }

  const existingPromise = inFlightRequests.get(year);
  if (existingPromise) return existingPromise;

  const fallback = getFallbackHolidaysForYear(year);

  const requestPromise = (async () => {
    const controller = new AbortController();
    const timeoutId = globalThis.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      const response = await fetch(`https://brasilapi.com.br/api/feriados/v1/${year}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`Holiday API returned ${response.status}`);
      }

      const data = (await response.json()) as Array<{ date: string; name: string; type?: string }>;
      const externalNational = Array.isArray(data)
        ? data
            .filter((item) => item.type === 'national' || !item.type)
            .map((item) => ({ date: item.date, name: item.name }))
        : [];

      const merged = mergeHolidayLists(fallback, externalNational);
      memoryCache.set(year, merged);
      writeLocalCache(year, merged);
      return merged;
    } catch {
      // Em indisponibilidade da API, usa o calendário determinístico validado (nunca assume ausência de feriados)
      memoryCache.set(year, fallback);
      return fallback;
    } finally {
      globalThis.clearTimeout(timeoutId);
      inFlightRequests.delete(year);
    }
  })();

  inFlightRequests.set(year, requestPromise);
  return requestPromise;
}

export async function loadHolidayMapForYears(years: number[]): Promise<Map<string, HolidayEntry>> {
  const uniqueYears = Array.from(new Set(years));
  const lists = await Promise.all(uniqueYears.map((y) => getHolidaysForYear(y)));
  const map = new Map<string, HolidayEntry>();
  for (const list of lists) {
    for (const entry of list) {
      map.set(entry.date, entry);
    }
  }
  return map;
}
