import { ArrowRight, CalendarPlus, Check, Copy, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PROVINCE_REGIONS } from '../data/regions';
import type { Room } from '../types/meetup';
import { formatIsoToShortDate, getUpcomingDates } from '../utils/dates';

interface CreateRoomViewProps {
  onCreateRoom: (payload: {
    title: string;
    region: string;
    dates: string[];
    times: string[];
    menus: string[];
  }) => Promise<Room | null>;
  createdRoom: Room | null;
  shareUrl: string;
  onCopyLink: () => void;
  onGoToJoin: () => void;
}

const TIME_PRESETS = ['12:00', '13:00', '18:00', '19:00', '20:00', '21:00'];
const MENU_PRESETS = ['한식', '양식', '일식', '중식', '카페/디저트', '고기/구이', '호프/이자카야'];

export function CreateRoomView({
  onCreateRoom,
  createdRoom,
  shareUrl,
  onCopyLink,
  onGoToJoin,
}: CreateRoomViewProps) {
  const initialDates = useMemo(() => getUpcomingDates(5), []);
  const [title, setTitle] = useState('동아리 정기 회식');
  const [selectedProvinceId, setSelectedProvinceId] = useState<string>('all');
  const [regionQuery, setRegionQuery] = useState('');
  const [region, setRegion] = useState('강남역');
  const [availableDates, setAvailableDates] = useState<string[]>(initialDates);
  const [selectedDates, setSelectedDates] = useState<string[]>(initialDates.slice(0, 2));
  const [selectedTimes, setSelectedTimes] = useState<string[]>(['18:00', '19:00', '20:00']);
  const [availableMenus, setAvailableMenus] = useState<string[]>(MENU_PRESETS);
  const [selectedMenus, setSelectedMenus] = useState<string[]>(['한식', '양식', '일식']);
  const [customDateIso, setCustomDateIso] = useState('');
  const [customMenu, setCustomMenu] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const visibleProvinceGroups = useMemo(() => {
    const query = regionQuery.trim().toLowerCase();
    const baseGroups =
      selectedProvinceId === 'all'
        ? PROVINCE_REGIONS
        : PROVINCE_REGIONS.filter((g) => g.id === selectedProvinceId);

    if (!query) return baseGroups;

    return baseGroups
      .map((group) => ({
        ...group,
        regions: group.regions.filter(
          (r) =>
            r.label.toLowerCase().includes(query) ||
            r.value.toLowerCase().includes(query) ||
            group.label.toLowerCase().includes(query)
        ),
      }))
      .filter((group) => group.regions.length > 0);
  }, [selectedProvinceId, regionQuery]);

  const toggleItem = (value: string, list: string[], setter: (next: string[]) => void) => {
    setError(null);
    if (list.includes(value)) {
      setter(list.filter((item) => item !== value));
    } else {
      setter([...list, value]);
    }
  };

  const handleAddCustomDate = () => {
    if (!customDateIso) return;
    const formatted = formatIsoToShortDate(customDateIso);
    if (!formatted) return;
    if (!availableDates.includes(formatted)) {
      setAvailableDates((prev) => [...prev, formatted]);
    }
    if (!selectedDates.includes(formatted)) {
      setSelectedDates((prev) => [...prev, formatted]);
    }
    setCustomDateIso('');
    setError(null);
  };

  const handleAddCustomMenu = () => {
    const trimmed = customMenu.trim();
    if (!trimmed) return;
    if (!availableMenus.includes(trimmed)) {
      setAvailableMenus((prev) => [...prev, trimmed]);
    }
    if (!selectedMenus.includes(trimmed)) {
      setSelectedMenus((prev) => [...prev, trimmed]);
    }
    setCustomMenu('');
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDates.length === 0) {
      setError('후보 날짜를 최소 1개 이상 선택해주세요.');
      return;
    }
    if (selectedTimes.length === 0) {
      setError('후보 시간대를 최소 1개 이상 선택해주세요.');
      return;
    }
    if (selectedMenus.length === 0) {
      setError('후보 메뉴 카테고리를 최소 1개 이상 선택해주세요.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onCreateRoom({
        title: title.trim() || '우리 모임',
        region: region.trim() || '강남역',
        dates: selectedDates,
        times: selectedTimes,
        menus: selectedMenus,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
      <div className="border-b border-slate-100 pb-5">
        <p className="text-xs font-semibold text-blue-600">
          앱 설치 · 회원가입 ZERO · 전국 17개 시·도 30초 모임 조율
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          새 모임 조율 방 만들기
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          전국 모든 시·군·구 지역과 날짜, 메뉴를 골라 링크를 공유하면 시간·메뉴 교집합을 자동으로 찾아드립니다.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div>
          <label htmlFor="roomTitle" className="block text-xs font-bold text-slate-700">
            모임 이름
          </label>
          <input
            id="roomTitle"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="예: 대학 동기 모임, 팀플 회의, 주말 부산 번개"
            className="mt-2 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="roomRegion" className="text-xs font-bold text-slate-700">
              희망 지역 (전국 모든 지역 선택 또는 직접 입력)
            </label>
            <span className="text-xs text-slate-500">
              선택 중: <strong className="text-slate-800">{region || '미입력'}</strong>
            </span>
          </div>

          <input
            id="roomRegion"
            type="text"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            placeholder="예: 부산 서면, 대전 유성구, 강원 강릉시, 제주 애월읍"
            className="mt-2 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />

          {/* 전국 도별 / 시·군·구 전체 선택 */}
          <div className="mt-3 rounded-xl bg-slate-50 p-3.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={regionQuery}
                onChange={(e) => setRegionQuery(e.target.value)}
                aria-label="전국 지역명 검색"
                placeholder="지역 검색 (예: 포항, 강릉, 수원, 제주, 강남)"
                className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5" role="tablist" aria-label="전국 시·도 필터">
              <button
                type="button"
                role="tab"
                aria-selected={selectedProvinceId === 'all'}
                onClick={() => setSelectedProvinceId('all')}
                className={`min-h-[34px] rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedProvinceId === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                전체
              </button>
              {PROVINCE_REGIONS.map((group) => {
                const isTabActive = group.id === selectedProvinceId;
                return (
                  <button
                    key={group.id}
                    type="button"
                    role="tab"
                    aria-selected={isTabActive}
                    onClick={() => setSelectedProvinceId(group.id)}
                    className={`min-h-[34px] rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      isTabActive
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {group.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 max-h-72 space-y-3.5 overflow-y-auto border-t border-slate-200/70 pt-3 pr-1">
              {visibleProvinceGroups.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-500">
                  일치하는 지역이 없습니다. 위 입력창에 원하는 지역명을 직접 입력하셔도 됩니다.
                </p>
              ) : (
                visibleProvinceGroups.map((group) => (
                  <div key={group.id}>
                    <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-slate-500">
                      <span>{group.label}</span>
                      <span className="tabular-nums">{group.regions.length}개 지역</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {group.regions.map((item) => {
                        const isSelected = region === item.value;
                        return (
                          <button
                            key={item.value}
                            type="button"
                            onClick={() => setRegion(item.value)}
                            className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                              isSelected
                                ? 'border-slate-900 bg-slate-900 text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold text-slate-700">
              후보 날짜 선택 (복수 선택 · {selectedDates.length}개 선택됨)
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                aria-label="직접 날짜 추가"
                value={customDateIso}
                onChange={(e) => setCustomDateIso(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCustomDate}
                disabled={!customDateIso}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 whitespace-nowrap"
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                날짜 추가
              </button>
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-5">
            {availableDates.map((date) => {
              const active = selectedDates.includes(date);
              return (
                <button
                  key={date}
                  type="button"
                  onClick={() => toggleItem(date, selectedDates, setSelectedDates)}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold tabular-nums transition-colors whitespace-nowrap ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {date}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700">
            후보 시간대 선택 ({selectedTimes.length}개 선택됨)
          </label>
          <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {TIME_PRESETS.map((time) => {
              const active = selectedTimes.includes(time);
              return (
                <button
                  key={time}
                  type="button"
                  onClick={() => toggleItem(time, selectedTimes, setSelectedTimes)}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold tabular-nums transition-colors whitespace-nowrap ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {time}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold text-slate-700">
              후보 메뉴 카테고리 ({selectedMenus.length}개 선택됨)
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={customMenu}
                onChange={(e) => setCustomMenu(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomMenu();
                  }
                }}
                placeholder="직접 메뉴 추가 (예: 브런치)"
                className="h-9 w-40 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCustomMenu}
                disabled={!customMenu.trim()}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                추가
              </button>
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {availableMenus.map((menu) => {
              const active = selectedMenus.includes(menu);
              return (
                <button
                  key={menu}
                  type="button"
                  onClick={() => toggleItem(menu, selectedMenus, setSelectedMenus)}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {menu}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[48px] w-full rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white transition-colors duration-150 hover:bg-blue-700 active:scale-[0.99] disabled:opacity-60"
        >
          {submitting ? '조율 방 생성 중...' : '고유 조율 링크 생성하기'}
        </button>
      </form>

      {createdRoom && !createdRoom.isDemo && (
        <div className="mt-6 rounded-2xl bg-blue-50/80 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-blue-900">
            <Check className="h-4 w-4 text-blue-600" />
            <span>&ldquo;{createdRoom.title}&rdquo; 모임 방이 생성되었습니다</span>
          </div>
          <p className="mt-1 text-xs text-blue-800/80">
            아래 실제 공유 링크를 단톡방에 붙여넣으면 모임원들이 가입 없이 바로 일정을 입력할 수 있습니다.
          </p>

          <div className="mt-3.5 flex gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label="생성된 모임 공유 링크"
              className="min-w-0 flex-1 rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-xs text-slate-700"
            />
            <button
              type="button"
              onClick={onCopyLink}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Copy className="h-3.5 w-3.5" />
              링크 복사
            </button>
          </div>

          <button
            type="button"
            onClick={onGoToJoin}
            className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
          >
            모임원 화면으로 이동해 내 일정 바로 입력하기
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
