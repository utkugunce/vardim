import { useState, useCallback, useMemo } from 'react';
import { format, subDays, isAfter, parseISO, startOfDay } from 'date-fns';
import { tr } from 'date-fns/locale';
import type {
  CommuteState,
  CommuteStore,
  Trip,
  DailyStats,
  SummaryMetrics,
} from '../types';

const STORAGE_KEY = 'commute-data';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function getToday(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

function loadStore(): CommuteStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CommuteStore;
      // If the current trip is from a previous day, auto-complete it
      if (parsed.currentTrip && parsed.currentTrip.date !== getToday()) {
        parsed.history.unshift(parsed.currentTrip);
        parsed.currentTrip = null;
        parsed.currentState = 'idle';
      }
      return parsed;
    }
  } catch {
    // corrupted data, start fresh
  }
  return { currentState: 'idle', currentTrip: null, history: [] };
}

function saveStore(store: CommuteStore): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function useCommuteStore() {
  const [store, setStore] = useState<CommuteStore>(loadStore);

  const updateStore = useCallback((updater: (prev: CommuteStore) => CommuteStore) => {
    setStore((prev) => {
      const next = updater(prev);
      saveStore(next);
      return next;
    });
  }, []);

  const transition = useCallback(() => {
    const now = Date.now();
    updateStore((prev) => {
      const next = { ...prev };

      switch (prev.currentState) {
        case 'idle': {
          // Evden çıktım
          const trip: Trip = {
            id: generateId(),
            date: getToday(),
            leaveHome: now,
            arriveWork: null,
            leaveWork: null,
            arriveHome: null,
            commuteToWork: null,
            commuteToHome: null,
          };
          next.currentState = 'going_to_work';
          next.currentTrip = trip;
          break;
        }
        case 'going_to_work': {
          // İşe vardım
          if (next.currentTrip) {
            next.currentTrip = {
              ...next.currentTrip,
              arriveWork: now,
              commuteToWork: now - (next.currentTrip.leaveHome ?? now),
            };
          }
          next.currentState = 'at_work';
          break;
        }
        case 'at_work': {
          // İşten çıktım
          if (next.currentTrip) {
            next.currentTrip = {
              ...next.currentTrip,
              leaveWork: now,
            };
          }
          next.currentState = 'going_home';
          break;
        }
        case 'going_home': {
          // Eve vardım
          if (next.currentTrip) {
            const completedTrip: Trip = {
              ...next.currentTrip,
              arriveHome: now,
              commuteToHome: now - (next.currentTrip.leaveWork ?? now),
            };
            next.history = [completedTrip, ...prev.history];
            next.currentTrip = null;
          }
          next.currentState = 'idle';
          break;
        }
        case 'at_home': {
          next.currentState = 'idle';
          break;
        }
      }

      return next;
    });
  }, [updateStore]);

  const deleteTrip = useCallback(
    (tripId: string) => {
      updateStore((prev) => ({
        ...prev,
        history: prev.history.filter((t) => t.id !== tripId),
      }));
    },
    [updateStore]
  );

  const getDailyStats = useCallback(
    (days: number): DailyStats[] => {
      const stats: DailyStats[] = [];
      const today = startOfDay(new Date());

      for (let i = days - 1; i >= 0; i--) {
        const date = subDays(today, i);
        const dateStr = format(date, 'yyyy-MM-dd');
        const dayLabel = format(date, 'EEE', { locale: tr });

        const trip = store.history.find((t) => t.date === dateStr);
        stats.push({
          date: dateStr,
          dayLabel: dayLabel.charAt(0).toUpperCase() + dayLabel.slice(1),
          commuteToWork: trip?.commuteToWork ? Math.round(trip.commuteToWork / 60000) : null,
          commuteToHome: trip?.commuteToHome ? Math.round(trip.commuteToHome / 60000) : null,
        });
      }
      return stats;
    },
    [store.history]
  );

  const getSummaryMetrics = useCallback(
    (days: number): SummaryMetrics => {
      const cutoff = subDays(new Date(), days);
      const recentTrips = store.history.filter((t) =>
        isAfter(parseISO(t.date), cutoff)
      );

      const allDurations: number[] = [];
      recentTrips.forEach((t) => {
        if (t.commuteToWork) allDurations.push(t.commuteToWork / 60000);
        if (t.commuteToHome) allDurations.push(t.commuteToHome / 60000);
      });

      if (allDurations.length === 0) {
        return { avgMinutes: 0, minMinutes: 0, maxMinutes: 0, totalTrips: 0 };
      }

      const sum = allDurations.reduce((a, b) => a + b, 0);
      return {
        avgMinutes: Math.round(sum / allDurations.length),
        minMinutes: Math.round(Math.min(...allDurations)),
        maxMinutes: Math.round(Math.max(...allDurations)),
        totalTrips: recentTrips.length,
      };
    },
    [store.history]
  );

  const getActiveTimerStart = useMemo((): number | null => {
    if (store.currentState === 'going_to_work' && store.currentTrip?.leaveHome) {
      return store.currentTrip.leaveHome;
    }
    if (store.currentState === 'going_home' && store.currentTrip?.leaveWork) {
      return store.currentTrip.leaveWork;
    }
    return null;
  }, [store.currentState, store.currentTrip]);

  const buttonConfig = useMemo(() => {
    const configs: Record<CommuteState, { label: string; emoji: string; color: string; statusText: string }> = {
      idle: { label: 'Evden Çıktım', emoji: '🏠', color: 'blue', statusText: 'Evdesiniz' },
      going_to_work: { label: 'İşe Vardım', emoji: '🚗', color: 'green', statusText: 'İşe Gidiyorsunuz' },
      at_work: { label: 'İşten Çıktım', emoji: '💼', color: 'orange', statusText: 'İştesiniz' },
      going_home: { label: 'Eve Vardım', emoji: '🏡', color: 'purple', statusText: 'Eve Dönüyorsunuz' },
      at_home: { label: 'Yeni Gün', emoji: '✅', color: 'blue', statusText: 'Gün Tamamlandı' },
    };
    return configs[store.currentState];
  }, [store.currentState]);

  return {
    store,
    transition,
    deleteTrip,
    getDailyStats,
    getSummaryMetrics,
    getActiveTimerStart,
    buttonConfig,
  };
}
