import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import StatusButton from '../components/StatusButton';
import { useTimer } from '../hooks/useTimer';
import type { CommuteStore } from '../types';
import './TrackingPage.css';

interface TrackingPageProps {
  store: CommuteStore;
  onTransition: () => void;
  buttonConfig: { label: string; emoji: string; color: string; statusText: string };
  activeTimerStart: number | null;
}

function formatDuration(ms: number | null): string {
  if (!ms) return '—';
  const totalMin = Math.round(ms / 60000);
  if (totalMin < 60) return `${totalMin} dk`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h} sa ${m} dk`;
}

export default function TrackingPage({
  store,
  onTransition,
  buttonConfig,
  activeTimerStart,
}: TrackingPageProps) {
  const elapsed = useTimer(activeTimerStart);
  const isTimerActive = activeTimerStart !== null;

  const todayFormatted = format(new Date(), 'dd MMMM yyyy, EEEE', { locale: tr });

  const todayTrip = store.currentTrip;
  const showTodaySummary =
    store.currentState === 'idle' &&
    store.history.length > 0 &&
    store.history[0]?.date === format(new Date(), 'yyyy-MM-dd');
  const completedToday = showTodaySummary ? store.history[0] : null;

  return (
    <div className="page tracking-page" id="tracking-page">
      {/* Date header */}
      <div className="tracking-page__date">{todayFormatted}</div>

      {/* Status indicator */}
      <div className="tracking-page__status">
        <span className="tracking-page__status-dot" data-color={buttonConfig.color} />
        <span className="tracking-page__status-text">{buttonConfig.statusText}</span>
      </div>

      {/* Main action button */}
      <div className="tracking-page__button-area">
        <StatusButton
          label={buttonConfig.label}
          emoji={buttonConfig.emoji}
          color={buttonConfig.color as 'blue' | 'green' | 'orange' | 'purple'}
          onClick={onTransition}
        />
      </div>

      {/* Live timer */}
      {isTimerActive && (
        <div className="tracking-page__timer" id="live-timer">
          <span className="tracking-page__timer-label">Yolda geçen süre</span>
          <span className="tracking-page__timer-value">{elapsed}</span>
        </div>
      )}

      {/* Today's progress */}
      {todayTrip && (
        <div className="tracking-page__today glass-card" id="today-progress">
          <h3 className="tracking-page__today-title">Bugünün Özeti</h3>
          <div className="tracking-page__today-items">
            {todayTrip.leaveHome && (
              <div className="tracking-page__today-item">
                <span className="tracking-page__today-icon">🏠</span>
                <span>Evden çıkış: {format(new Date(todayTrip.leaveHome), 'HH:mm')}</span>
              </div>
            )}
            {todayTrip.arriveWork && (
              <div className="tracking-page__today-item">
                <span className="tracking-page__today-icon">💼</span>
                <span>
                  İşe varış: {format(new Date(todayTrip.arriveWork), 'HH:mm')}
                  {todayTrip.commuteToWork && (
                    <span className="tracking-page__today-duration">
                      {' '}({formatDuration(todayTrip.commuteToWork)})
                    </span>
                  )}
                </span>
              </div>
            )}
            {todayTrip.leaveWork && (
              <div className="tracking-page__today-item">
                <span className="tracking-page__today-icon">🚗</span>
                <span>İşten çıkış: {format(new Date(todayTrip.leaveWork), 'HH:mm')}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Completed today card */}
      {completedToday && (
        <div className="tracking-page__today glass-card" id="completed-today">
          <h3 className="tracking-page__today-title">✅ Bugün Tamamlandı</h3>
          <div className="tracking-page__today-items">
            <div className="tracking-page__today-item">
              <span className="tracking-page__today-icon">🔵</span>
              <span>İşe gidiş: {formatDuration(completedToday.commuteToWork)}</span>
            </div>
            <div className="tracking-page__today-item">
              <span className="tracking-page__today-icon">🟠</span>
              <span>Eve dönüş: {formatDuration(completedToday.commuteToHome)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
