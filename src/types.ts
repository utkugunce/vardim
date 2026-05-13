export type CommuteState =
  | 'idle'
  | 'going_to_work'
  | 'at_work'
  | 'going_home'
  | 'at_home';

export interface Trip {
  id: string;
  date: string; // YYYY-MM-DD
  leaveHome: number | null; // timestamp ms
  arriveWork: number | null;
  leaveWork: number | null;
  arriveHome: number | null;
  commuteToWork: number | null; // duration ms
  commuteToHome: number | null; // duration ms
}

export interface CommuteStore {
  currentState: CommuteState;
  currentTrip: Trip | null;
  history: Trip[];
}

export interface DailyStats {
  date: string;
  dayLabel: string;
  commuteToWork: number | null; // minutes
  commuteToHome: number | null; // minutes
}

export interface SummaryMetrics {
  avgMinutes: number;
  minMinutes: number;
  maxMinutes: number;
  totalTrips: number;
}
