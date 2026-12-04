import { useEffect, useRef, useState } from 'react';
import { BUSINESS_TIMEZONE } from '../config/hours';
import {
  BusinessStatusResult,
  evaluateBusinessStatusAt,
  getZonedParts,
} from '../utils/businessStatus';
import {
  HolidayEntry,
  getFallbackHolidaysForYear,
  loadHolidayMapForYears,
} from '../utils/holidays';

function buildFallbackMap(years: number[]): Map<string, HolidayEntry> {
  const map = new Map<string, HolidayEntry>();
  for (const y of years) {
    for (const entry of getFallbackHolidaysForYear(y)) {
      map.set(entry.date, entry);
    }
  }
  return map;
}

export function useBusinessStatus(): BusinessStatusResult {
  const initialYear = getZonedParts(new Date(), BUSINESS_TIMEZONE).year;
  const holidayMapRef = useRef<Map<string, HolidayEntry>>(
    buildFallbackMap([initialYear, initialYear + 1]),
  );

  const [status, setStatus] = useState<BusinessStatusResult>(() =>
    evaluateBusinessStatusAt(new Date(), holidayMapRef.current),
  );

  useEffect(() => {
    let isMounted = true;
    let loadedForYear = -1;

    const refreshStatus = () => {
      if (!isMounted) return;
      setStatus(evaluateBusinessStatusAt(new Date(), holidayMapRef.current));
    };

    const syncHolidaysIfNeeded = async () => {
      const currentYear = getZonedParts(new Date(), BUSINESS_TIMEZONE).year;
      if (loadedForYear === currentYear) return;
      loadedForYear = currentYear;

      const map = await loadHolidayMapForYears([currentYear, currentYear + 1]);
      if (!isMounted) return;
      holidayMapRef.current = map;
      refreshStatus();
    };

    void syncHolidaysIfNeeded();

    const intervalId = window.setInterval(() => {
      const currentYear = getZonedParts(new Date(), BUSINESS_TIMEZONE).year;
      if (currentYear !== loadedForYear) {
        void syncHolidaysIfNeeded();
      } else {
        refreshStatus();
      }
    }, 60_000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const currentYear = getZonedParts(new Date(), BUSINESS_TIMEZONE).year;
        if (currentYear !== loadedForYear) {
          void syncHolidaysIfNeeded();
        } else {
          refreshStatus();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', refreshStatus);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', refreshStatus);
    };
  }, []);

  return status;
}
