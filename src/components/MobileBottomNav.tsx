import { CalendarCheck, Link2, Sparkles, UserCheck } from 'lucide-react';
import type { AppTab } from '../types/meetup';

interface MobileBottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  calendarCount: number;
}

const MOBILE_TABS: { id: AppTab; label: string; icon: typeof Link2 }[] = [
  { id: 'create', label: '방 만들기', icon: Link2 },
  { id: 'join', label: '일정·메뉴', icon: UserCheck },
  { id: 'result', label: '조율 결과', icon: Sparkles },
  { id: 'calendar', label: '내 일정', icon: CalendarCheck },
];

export function MobileBottomNav({ activeTab, onSelectTab, calendarCount }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="하단 내비게이션"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
    >
      <div className="grid h-16 grid-cols-4 items-center">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                isActive ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 1.8} />
              <span>
                {tab.label}
                {tab.id === 'calendar' && calendarCount > 0 ? ` (${calendarCount})` : ''}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
