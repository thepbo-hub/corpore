import {
  BUSINESS_TIMEZONE,
  DailySchedule,
  businessHours,
  holidaySettings,
} from '../config/hours';
import { HolidayEntry } from './holidays';

export type BusinessStatusKind =
  | 'open'
  | 'closed_before_open'
  | 'closed_after_close'
  | 'closed_day_off'
  | 'closed_holiday';

export interface BusinessStatusResult {
  isOpen: boolean;
  kind: BusinessStatusKind;
  primaryText: string;
  secondaryText: string | null;
  ariaLabel: string;
  holidayName?: string;
}

const WEEKDAY_NAMES_PT: Record<number, string> = {
  0: 'domingo',
  1: 'segunda-feira',
  2: 'terça-feira',
  3: 'quarta-feira',
  4: 'quinta-feira',
  5: 'sexta-feira',
  6: 'sábado',
};

const WEEKDAY_MAP_EN: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export interface ZonedDateTimeParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  weekday: number;
  dateStr: string;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function getZonedParts(date: Date, timeZone = BUSINESS_TIMEZONE): ZonedDateTimeParts {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = part.value;
    }
  }

  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  const hour = Number(map.hour) % 24;
  const minute = Number(map.minute);
  const weekday = WEEKDAY_MAP_EN[map.weekday] ?? 0;

  return {
    year,
    month,
    day,
    hour,
    minute,
    weekday,
    dateStr: `${year}-${pad2(month)}-${pad2(day)}`,
  };
}

function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function addCalendarDays(
  year: number,
  month: number,
  day: number,
  offset: number,
): { dateStr: string; weekday: number } {
  const dt = new Date(Date.UTC(year, month - 1, day + offset, 12, 0, 0));
  const y = dt.getUTCFullYear();
  const m = dt.getUTCMonth() + 1;
  const d = dt.getUTCDate();
  return {
    dateStr: `${y}-${pad2(m)}-${pad2(d)}`,
    weekday: dt.getUTCDay(),
  };
}

function resolveScheduleForDate(
  dateStr: string,
  weekday: number,
  holidayMap: Map<string, HolidayEntry>,
): { schedule: DailySchedule | null; holiday: HolidayEntry | null } {
  const hasOverride = Object.prototype.hasOwnProperty.call(
    holidaySettings.customOverrides,
    dateStr,
  );

  const holiday = holidayMap.get(dateStr) ?? null;

  if (hasOverride) {
    return {
      schedule: holidaySettings.customOverrides[dateStr] ?? null,
      holiday,
    };
  }

  if (holiday && holidaySettings.defaultClosed) {
    return { schedule: null, holiday };
  }

  return {
    schedule: businessHours[weekday] ?? null,
    holiday,
  };
}

function findNextOpeningText(
  year: number,
  month: number,
  day: number,
  holidayMap: Map<string, HolidayEntry>,
): string | null {
  for (let offset = 1; offset <= 14; offset += 1) {
    const next = addCalendarDays(year, month, day, offset);
    const { schedule } = resolveScheduleForDate(next.dateStr, next.weekday, holidayMap);
    if (schedule) {
      if (offset === 1) {
        return `Abre amanhã às ${schedule.open}`;
      }
      const weekdayLabel = WEEKDAY_NAMES_PT[next.weekday] ?? 'em breve';
      return `Abre ${weekdayLabel} às ${schedule.open}`;
    }
  }
  return null;
}

export function evaluateBusinessStatusAt(
  now: Date,
  holidayMap: Map<string, HolidayEntry>,
): BusinessStatusResult {
  const parts = getZonedParts(now, BUSINESS_TIMEZONE);
  const { year, month, day, hour, minute, weekday, dateStr } = parts;
  const nowMinutes = hour * 60 + minute;

  const { schedule, holiday } = resolveScheduleForDate(dateStr, weekday, holidayMap);

  if (!schedule) {
    const nextOpening = findNextOpeningText(year, month, day, holidayMap);
    if (holiday) {
      return {
        isOpen: false,
        kind: 'closed_holiday',
        primaryText: 'Fechado hoje — feriado',
        secondaryText: nextOpening,
        ariaLabel: nextOpening
          ? `Fechado hoje, feriado (${holiday.name}). ${nextOpening}.`
          : `Fechado hoje, feriado (${holiday.name}).`,
        holidayName: holiday.name,
      };
    }

    return {
      isOpen: false,
      kind: 'closed_day_off',
      primaryText: 'Fechado hoje',
      secondaryText: nextOpening,
      ariaLabel: nextOpening ? `Fechado hoje. ${nextOpening}.` : 'Fechado hoje.',
    };
  }

  const openMinutes = parseTimeToMinutes(schedule.open);
  const closeMinutes = parseTimeToMinutes(schedule.close);

  if (nowMinutes >= openMinutes && nowMinutes < closeMinutes) {
    return {
      isOpen: true,
      kind: 'open',
      primaryText: 'Aberto agora',
      secondaryText: `Fecha às ${schedule.close}`,
      ariaLabel: `Aberto agora. Fecha às ${schedule.close}.`,
    };
  }

  if (nowMinutes < openMinutes) {
    return {
      isOpen: false,
      kind: 'closed_before_open',
      primaryText: `Abre hoje às ${schedule.open}`,
      secondaryText: `Atendimento até ${schedule.close}`,
      ariaLabel: `Fechado no momento. Abre hoje às ${schedule.open}.`,
    };
  }

  const nextOpening = findNextOpeningText(year, month, day, holidayMap);
  return {
    isOpen: false,
    kind: 'closed_after_close',
    primaryText: 'Fechado agora',
    secondaryText: nextOpening,
    ariaLabel: nextOpening ? `Fechado agora. ${nextOpening}.` : 'Fechado agora.',
  };
}
