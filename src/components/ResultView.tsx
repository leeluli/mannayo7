import { CalendarCheck, MapPin, Star, Ticket, Trash2, UtensilsCrossed } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getRecommendedPlaces } from '../data/places';
import { findProvinceByRegion } from '../data/regions';
import type { RecommendedPlace, Room } from '../types/meetup';

interface ResultViewProps {
  room: Room;
  issuedCouponCodes: string[];
  onConfirmSchedule: (dateTime: string, menu: string) => Promise<void>;
  onRemoveParticipant: (name: string) => Promise<void>;
  onOpenReservation: (place: RecommendedPlace, bestTime: string) => void;
  onOpenCoupon: (place: RecommendedPlace) => void;
  onGoToJoin: () => void;
}

export function ResultView({
  room,
  issuedCouponCodes,
  onConfirmSchedule,
  onRemoveParticipant,
  onOpenReservation,
  onOpenCoupon,
  onGoToJoin,
}: ResultViewProps) {
  const total = room.responses.length;
  const province = findProvinceByRegion(room.region);

  const analysis = useMemo(() => {
    const timeUsers: Record<string, string[]> = {};
    const menuCounts: Record<string, number> = {};

    room.dates.forEach((d) => {
      room.times.forEach((t) => {
        timeUsers[`${d} ${t}`] = [];
      });
    });
    room.menus.forEach((m) => {
      menuCounts[m] = 0;
    });

    room.responses.forEach((resp) => {
      resp.slots.forEach((slot) => {
        if (!timeUsers[slot]) timeUsers[slot] = [];
        timeUsers[slot].push(resp.name);
      });
      resp.menus.forEach((menu) => {
        menuCounts[menu] = (menuCounts[menu] || 0) + 1;
      });
    });

    const sortedTimes = Object.entries(timeUsers).sort((a, b) => b[1].length - a[1].length);
    const sortedMenus = Object.entries(menuCounts).sort((a, b) => b[1] - a[1]);

    const bestTimeEntry = sortedTimes[0] || [`${room.dates[0] || '미정'} ${room.times[0] || '19:00'}`, []];
    const bestMenuEntry = sortedMenus[0] || [room.menus[0] || '한식', 0];

    return {
      timeUsers,
      sortedMenus,
      bestTime: bestTimeEntry[0],
      bestTimeCount: bestTimeEntry[1].length,
      bestMenu: bestMenuEntry[0],
      bestMenuCount: bestMenuEntry[1],
    };
  }, [room]);

  const [focusedSlot, setFocusedSlot] = useState<string>(analysis.bestTime);
  const [activeCategory, setActiveCategory] = useState<string>(analysis.bestMenu);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setFocusedSlot(analysis.bestTime);
    setActiveCategory(analysis.bestMenu);
  }, [analysis.bestTime, analysis.bestMenu]);

  const places = useMemo(
    () => getRecommendedPlaces(room.region, activeCategory),
    [room.region, activeCategory]
  );

  const focusedUsers = analysis.timeUsers[focusedSlot] || [];
  const unavailableUsers = room.responses
    .map((r) => r.name)
    .filter((name) => !focusedUsers.includes(name));

  const handleConfirm = async () => {
    setConfirming(true);
    try {
      await onConfirmSchedule(analysis.bestTime, analysis.bestMenu);
    } finally {
      setConfirming(false);
    }
  };

  if (total === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h2 className="text-lg font-bold text-slate-900">아직 등록된 참여자 일정이 없습니다</h2>
        <p className="mt-2 text-sm text-slate-500">
          최소 1명 이상 시간과 메뉴를 입력하면 자동 교집합 분석 결과와 맛집 추천이 나타납니다.
        </p>
        <button
          type="button"
          onClick={onGoToJoin}
          className="mt-5 min-h-[44px] rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          첫 번째 일정 입력하기
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              자동 교집합 분석 결과
            </h1>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              총 {total}명 참여 · {room.responses.map((r) => r.name).join(', ')}
            </p>
          </div>
          <span className="text-xs font-semibold text-blue-600">
            {province ? `${province} · ${room.region}` : room.region} 기준 분석
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-blue-50/90 p-4 sm:p-5">
            <p className="text-xs font-bold text-blue-700">최적의 모임 시간</p>
            <p className="mt-1.5 text-lg font-extrabold text-slate-900 tabular-nums">
              {analysis.bestTime}
            </p>
            <p className="mt-1 text-xs font-semibold text-blue-800 tabular-nums">
              {analysis.bestTimeCount}/{total}명 가능 (
              {analysis.bestTimeCount === total ? '전원 일치' : '최다 일치'})
            </p>
          </div>

          <div className="rounded-2xl bg-amber-50/90 p-4 sm:p-5">
            <p className="text-xs font-bold text-amber-700">최다 득표 메뉴</p>
            <p className="mt-1.5 text-lg font-extrabold text-slate-900">{analysis.bestMenu}</p>
            <p className="mt-1 text-xs font-semibold text-amber-800 tabular-nums">
              {analysis.bestMenuCount}표 획득 · 전체 {total}명 중
            </p>
          </div>
        </div>

        {/* 시간대별 교집합 매트릭스 */}
        <div className="mt-6 border-t border-slate-100 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">시간대별 가능 인원 히트맵</h2>
            <span className="text-xs text-slate-500">시간 칸을 누르면 참여자를 확인할 수 있어요</span>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-semibold whitespace-nowrap">날짜</th>
                  {room.times.map((time) => (
                    <th key={time} className="px-1.5 py-2 text-center font-semibold tabular-nums">
                      {time}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {room.dates.map((date) => (
                  <tr key={date}>
                    <td className="py-2.5 pr-3 font-bold text-slate-800 whitespace-nowrap tabular-nums">
                      {date}
                    </td>
                    {room.times.map((time) => {
                      const slot = `${date} ${time}`;
                      const users = analysis.timeUsers[slot] || [];
                      const count = users.length;
                      const isBest = count === analysis.bestTimeCount && count > 0;
                      const isFocused = focusedSlot === slot;
                      const ratio = total > 0 ? count / total : 0;

                      let cellClass = 'bg-slate-50 text-slate-400';
                      if (ratio === 1) {
                        cellClass = 'bg-blue-600 text-white';
                      } else if (ratio >= 0.5) {
                        cellClass = 'bg-blue-100 text-blue-900';
                      } else if (count > 0) {
                        cellClass = 'bg-slate-100 text-slate-700';
                      }

                      return (
                        <td key={slot} className="px-1.5 py-1.5 text-center">
                          <button
                            type="button"
                            onClick={() => setFocusedSlot(slot)}
                            className={`min-h-[40px] w-full rounded-xl px-2 py-1.5 font-bold tabular-nums transition-all ${cellClass} ${
                              isFocused ? 'ring-2 ring-slate-900 ring-offset-1' : ''
                            }`}
                          >
                            {count}/{total}명
                            {isBest && ratio < 1 ? ' ★' : ''}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-xs">
            <div className="font-bold text-slate-800 tabular-nums">
              {focusedSlot} 선택 상세 ({focusedUsers.length}/{total}명 가능)
            </div>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-slate-600">
              <span>
                가능: {focusedUsers.length > 0 ? focusedUsers.join(', ') : '없음'}
              </span>
              {unavailableUsers.length > 0 && (
                <span className="text-slate-400">
                  어려움: {unavailableUsers.join(', ')}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 메뉴 투표 분포 */}
        <div className="mt-6 border-t border-slate-100 pt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">메뉴 선호도 투표 결과</h2>
            <span className="text-xs text-slate-500">메뉴를 눌러 추천 맛집 보기</span>
          </div>
          <div className="mt-3 space-y-2.5">
            {analysis.sortedMenus.map(([menu, votes]) => {
              const pct = total > 0 ? Math.round((votes / total) * 100) : 0;
              const isSelected = activeCategory === menu;
              return (
                <button
                  key={menu}
                  type="button"
                  onClick={() => setActiveCategory(menu)}
                  className={`block w-full rounded-xl p-2.5 text-left transition-colors ${
                    isSelected ? 'bg-slate-100' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{menu}</span>
                    <span className="font-semibold text-slate-600 tabular-nums">
                      {votes}표 ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        menu === analysis.bestMenu ? 'bg-amber-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${Math.max(pct, votes > 0 ? 8 : 0)}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 참여자 관리 */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-slate-700">참여자별 응답 내역</h2>
            <button
              type="button"
              onClick={onGoToJoin}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              + 참여자 추가 입력
            </button>
          </div>
          <div className="mt-2.5 divide-y divide-slate-100">
            {room.responses.map((resp) => (
              <div
                key={resp.name}
                className="flex items-center justify-between gap-3 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-bold text-slate-900">{resp.name}</span>
                  <p className="mt-0.5 truncate text-slate-500">
                    {resp.slots.join(', ')} · {resp.menus.join(', ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveParticipant(resp.name)}
                  aria-label={`${resp.name} 응답 삭제`}
                  className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          disabled={confirming}
          className="mt-6 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-black disabled:opacity-60"
        >
          <CalendarCheck className="h-4 w-4" />
          {confirming ? '일정 확정 중...' : '이 일정으로 확정 및 내 캘린더에 저장'}
        </button>
      </section>

      {/* 주변 추천 맛집 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
              <MapPin className="h-3.5 w-3.5" />
              {room.region} 제휴 맛집 큐레이션
            </p>
            <h2 className="mt-1 text-lg font-extrabold text-slate-900">
              {room.region} 추천 {activeCategory} 맛집
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {room.menus.map((menu) => (
              <button
                key={menu}
                type="button"
                onClick={() => setActiveCategory(menu)}
                className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeCategory === menu
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {menu}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {places.map((place) => {
            const isIssued = issuedCouponCodes.includes(place.couponCode);
            return (
              <div
                key={place.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900 sm:text-base">{place.name}</h3>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {place.rating.toFixed(1)}
                    </span>
                    <span className="text-xs text-slate-400 tabular-nums">
                      리뷰 {place.reviewCount}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{place.desc}</p>
                  <p className="mt-1.5 text-xs text-slate-500">
                    {place.distance} · {place.priceRange} · {place.features.join(' · ')}
                  </p>
                </div>

                <div className="flex shrink-0 gap-2 sm:flex-col">
                  <button
                    type="button"
                    onClick={() => onOpenReservation(place, analysis.bestTime)}
                    className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
                  >
                    <UtensilsCrossed className="h-3.5 w-3.5" />
                    제휴 예약
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCoupon(place)}
                    className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap ${
                      isIssued
                        ? 'bg-emerald-700 text-white'
                        : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    <Ticket className="h-3.5 w-3.5" />
                    {isIssued ? '쿠폰 발급됨' : '쿠폰 받기'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
