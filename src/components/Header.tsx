import type { AppTab } from '../types/meetup';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onShareRoom: () => void;
  hasRoom: boolean;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'create', label: '방 만들기' },
  { id: 'join', label: '일정·메뉴 입력' },
  { id: 'result', label: '조율 결과' },
  { id: 'calendar', label: '내 일정' },
];

export function Header({ activeTab, onSelectTab, onShareRoom, hasRoom }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:h-16">
        <button
          type="button"
          onClick={() => onSelectTab('create')}
          className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
        >
          만나요
        </button>

        <nav aria-label="주요 메뉴" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'text-blue-600'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-blue-600 lg:-bottom-[21px]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={hasRoom ? onShareRoom : () => onSelectTab('create')}
            className="min-h-[40px] rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-blue-700 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {hasRoom ? '링크 공유' : '새 모임 만들기'}
          </button>
        </div>
      </div>
    </header>
  );
}
