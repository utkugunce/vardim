import { useState } from 'react';
import BottomNav from './components/BottomNav';
import TrackingPage from './pages/TrackingPage';
import DashboardPage from './pages/DashboardPage';
import HistoryPage from './pages/HistoryPage';
import { useCommuteStore } from './hooks/useCommuteStore';
import type { PageId } from './components/BottomNav';

function App() {
  const [activePage, setActivePage] = useState<PageId>('tracking');
  const {
    store,
    transition,
    deleteTrip,
    getDailyStats,
    getSummaryMetrics,
    getActiveTimerStart,
    buttonConfig,
  } = useCommuteStore();

  return (
    <>
      {activePage === 'tracking' && (
        <TrackingPage
          store={store}
          onTransition={transition}
          buttonConfig={buttonConfig}
          activeTimerStart={getActiveTimerStart}
        />
      )}
      {activePage === 'dashboard' && (
        <DashboardPage
          getDailyStats={getDailyStats}
          getSummaryMetrics={getSummaryMetrics}
        />
      )}
      {activePage === 'history' && (
        <HistoryPage
          history={store.history}
          onDelete={deleteTrip}
        />
      )}
      <BottomNav activePage={activePage} onNavigate={setActivePage} />
    </>
  );
}

export default App;
