import { Navigation, BarChart3, Clock } from 'lucide-react';
import './BottomNav.css';

export type PageId = 'tracking' | 'dashboard' | 'history';

interface BottomNavProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

const tabs: { id: PageId; label: string; Icon: typeof Navigation }[] = [
  { id: 'tracking', label: 'Takip', Icon: Navigation },
  { id: 'dashboard', label: 'Dashboard', Icon: BarChart3 },
  { id: 'history', label: 'Geçmiş', Icon: Clock },
];

export default function BottomNav({ activePage, onNavigate }: BottomNavProps) {
  return (
    <nav className="bottom-nav" id="bottom-navigation">
      {tabs.map(({ id, label, Icon }) => (
        <button
          key={id}
          id={`nav-${id}`}
          className={`nav-item ${activePage === id ? 'active' : ''}`}
          onClick={() => onNavigate(id)}
          aria-current={activePage === id ? 'page' : undefined}
        >
          <Icon size={22} strokeWidth={activePage === id ? 2.2 : 1.8} />
          <span className="nav-label">{label}</span>
        </button>
      ))}
    </nav>
  );
}
