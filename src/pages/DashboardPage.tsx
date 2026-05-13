import { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import MetricCard from '../components/MetricCard';
import type { DailyStats, SummaryMetrics } from '../types';
import './DashboardPage.css';

interface DashboardPageProps {
  getDailyStats: (days: number) => DailyStats[];
  getSummaryMetrics: (days: number) => SummaryMetrics;
}

type Period = 7 | 30;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip__label">{label}</div>
      {payload.map((entry: { name: string; value: number; color: string }, i: number) => (
        <div key={i} className="chart-tooltip__item">
          <span className="chart-tooltip__dot" style={{ background: entry.color }} />
          <span>{entry.name}: </span>
          <strong>{entry.value} dk</strong>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage({ getDailyStats, getSummaryMetrics }: DashboardPageProps) {
  const [period, setPeriod] = useState<Period>(7);

  const stats = useMemo(() => getDailyStats(period), [getDailyStats, period]);
  const metrics = useMemo(() => getSummaryMetrics(period), [getSummaryMetrics, period]);

  const hasData = stats.some((s) => s.commuteToWork !== null || s.commuteToHome !== null);

  return (
    <div className="page dashboard-page" id="dashboard-page">
      <div className="dashboard-page__header">
        <h1 className="page-title">Dashboard</h1>
        <div className="dashboard-page__period-toggle" id="period-toggle">
          <button
            className={`period-btn ${period === 7 ? 'active' : ''}`}
            onClick={() => setPeriod(7)}
            type="button"
          >
            7 Gün
          </button>
          <button
            className={`period-btn ${period === 30 ? 'active' : ''}`}
            onClick={() => setPeriod(30)}
            type="button"
          >
            30 Gün
          </button>
        </div>
      </div>

      {/* Metric cards */}
      <div className="dashboard-page__metrics" id="metric-cards">
        <MetricCard
          icon="⏱"
          label="Ortalama Süre"
          value={metrics.avgMinutes > 0 ? String(metrics.avgMinutes) : '—'}
          unit={metrics.avgMinutes > 0 ? 'dk' : ''}
          accentColor="blue"
        />
        <MetricCard
          icon="🚀"
          label="En Kısa"
          value={metrics.minMinutes > 0 ? String(metrics.minMinutes) : '—'}
          unit={metrics.minMinutes > 0 ? 'dk' : ''}
          accentColor="green"
        />
        <MetricCard
          icon="🐢"
          label="En Uzun"
          value={metrics.maxMinutes > 0 ? String(metrics.maxMinutes) : '—'}
          unit={metrics.maxMinutes > 0 ? 'dk' : ''}
          accentColor="orange"
        />
      </div>

      {/* Chart */}
      <div className="dashboard-page__chart glass-card" id="commute-chart">
        <h2 className="dashboard-page__chart-title">
          Yolculuk Süreleri
          <span className="dashboard-page__chart-subtitle">
            {metrics.totalTrips} yolculuk
          </span>
        </h2>
        {hasData ? (
          <div className="dashboard-page__chart-container">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={stats}
                margin={{ top: 8, right: 0, left: -20, bottom: 0 }}
                barCategoryGap="20%"
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.04)"
                  vertical={false}
                />
                <XAxis
                  dataKey="dayLabel"
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit=" dk"
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar
                  dataKey="commuteToWork"
                  name="İşe Gidiş"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={24}
                />
                <Bar
                  dataKey="commuteToHome"
                  name="Eve Dönüş"
                  fill="#f59e0b"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="dashboard-page__empty">
            <span className="dashboard-page__empty-icon">📊</span>
            <p>Henüz yeterli veri yok</p>
            <p className="dashboard-page__empty-hint">
              Yolculuklarınızı takip etmeye başlayın
            </p>
          </div>
        )}

        {/* Legend */}
        {hasData && (
          <div className="dashboard-page__legend">
            <div className="dashboard-page__legend-item">
              <span className="dashboard-page__legend-dot" style={{ background: '#3b82f6' }} />
              İşe Gidiş
            </div>
            <div className="dashboard-page__legend-item">
              <span className="dashboard-page__legend-dot" style={{ background: '#f59e0b' }} />
              Eve Dönüş
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
