import { CheckCircle2, Info } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarView } from './components/CalendarView';
import { CreateRoomView } from './components/CreateRoomView';
import { Header } from './components/Header';
import { JoinRoomView } from './components/JoinRoomView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { CouponModal, ReservationModal } from './components/Modals';
import { ResultView } from './components/ResultView';
import { RoomSidebar } from './components/RoomSidebar';
import type { AppTab, ConfirmedSchedule, RecommendedPlace, Room } from './types/meetup';
import { getUpcomingDates } from './utils/dates';
import {
  confirmLocalRoomSchedule,
  createClientDemoRoom,
  createLocalRoom,
  encodeRoomToHash,
  getLocalRoom,
  removeLocalRoomResponse,
  upsertLocalRoomResponse,
} from './utils/localRoomStore';

const SCHEDULES_STORAGE_KEY = 'mannayo_schedules_v1';
const COUPONS_STORAGE_KEY = 'mannayo_coupons_v1';

function createInitialSchedules(): ConfirmedSchedule[] {
  const [firstDate] = getUpcomingDates(2);
  return [
    {
      id: 'sample-1',
      roomId: 'demo-gangnam',
      title: '동아리 정기 회식',
      region: '강남역',
      dateTime: `${firstDate} 19:00`,
      menu: '한식',
      participantCount: 2,
      participants: ['지훈(모임장)', '수빈'],
      confirmedAt: new Date().toISOString(),
    },
  ];
}

function loadStoredSchedules(): ConfirmedSchedule[] {
  try {
    const raw = localStorage.getItem(SCHEDULES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ConfirmedSchedule[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return createInitialSchedules();
}

function loadStoredCoupons(): string[] {
  try {
    const raw = localStorage.getItem(COUPONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as string[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

interface ToastState {
  message: string;
  tone: 'success' | 'info';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('create');
  const [room, setRoom] = useState<Room | null>(null);
  const [staticMode, setStaticMode] = useState<boolean>(false);
  const [loadingRoom, setLoadingRoom] = useState<boolean>(true);
  const [schedules, setSchedules] = useState<ConfirmedSchedule[]>(loadStoredSchedules);
  const [issuedCoupons, setIssuedCoupons] = useState<string[]>(loadStoredCoupons);
  const [toast, setToast] = useState<ToastState | null>(null);

  const [reservationTarget, setReservationTarget] = useState<{
    place: RecommendedPlace;
    bestTime: string;
  } | null>(null);
  const [couponTarget, setCouponTarget] = useState<RecommendedPlace | null>(null);

  const showToast = useCallback((message: string, tone: 'success' | 'info' = 'success') => {
    setToast({ message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem(SCHEDULES_STORAGE_KEY, JSON.stringify(schedules));
    } catch {
      // ignore storage errors
    }
  }, [schedules]);

  useEffect(() => {
    try {
      localStorage.setItem(COUPONS_STORAGE_KEY, JSON.stringify(issuedCoupons));
    } catch {
      // ignore storage errors
    }
  }, [issuedCoupons]);

  const fetchRoomById = useCallback(
    async (roomId: string, fallbackToDemo = false): Promise<Room | null> => {
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(roomId)}`);
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error('STATIC_HOSTING');
        }
        if (!res.ok) {
          if (fallbackToDemo && roomId !== 'demo-gangnam') {
            return fetchRoomById('demo-gangnam', false);
          }
          return null;
        }
        const data = (await res.json()) as { room: Room };
        return data.room;
      } catch {
        setStaticMode(true);
        const local = getLocalRoom(roomId);
        if (local) return local;
        if (fallbackToDemo) {
          return getLocalRoom('demo-gangnam') || createClientDemoRoom();
        }
        return null;
      }
    },
    []
  );

  useEffect(() => {
    let active = true;
    const init = async () => {
      const params = new URLSearchParams(window.location.search);
      const roomParam = params.get('room');
      const tabParam = params.get('tab') as AppTab | null;

      const targetId = roomParam || 'demo-gangnam';
      const loaded = await fetchRoomById(targetId, true);
      if (!active) return;

      if (loaded) {
        setRoom(loaded);
        if (roomParam) {
          setActiveTab(tabParam || 'join');
        }
      }
      setLoadingRoom(false);
    };
    init();
    return () => {
      active = false;
    };
  }, [fetchRoomById]);

  const shareUrl = useMemo(() => {
    const id = room?.id || 'demo-gangnam';
    const base = `${window.location.origin}${window.location.pathname}?room=${id}`;
    if (staticMode && room && !room.isDemo) {
      const encoded = encodeRoomToHash(room);
      return encoded ? `${base}#r=${encodeURIComponent(encoded)}` : base;
    }
    return base;
  }, [room, staticMode]);

  const copyToClipboard = useCallback(
    async (text: string, successMessage: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(successMessage, 'success');
      } catch {
        showToast('클립보드 복사를 지원하지 않는 환경입니다.', 'info');
      }
    },
    [showToast]
  );

  const handleCopyRoomLink = useCallback(() => {
    copyToClipboard(shareUrl, '단톡방 공유용 링크가 복사되었습니다.');
  }, [copyToClipboard, shareUrl]);

  const handleCreateRoom = async (payload: {
    title: string;
    region: string;
    dates: string[];
    times: string[];
    menus: string[];
  }): Promise<Room | null> => {
    try {
      if (staticMode) throw new Error('STATIC_HOSTING');
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('STATIC_HOSTING');
      }
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        showToast(err.error || '방 생성에 실패했습니다.', 'info');
        return null;
      }
      const data = (await res.json()) as { room: Room };
      setRoom(data.room);
      const nextUrl = `${window.location.pathname}?room=${data.room.id}`;
      window.history.replaceState(null, '', nextUrl);
      showToast('고유 조율 링크가 생성되었습니다.', 'success');
      return data.room;
    } catch {
      setStaticMode(true);
      const localRoom = createLocalRoom(payload);
      setRoom(localRoom);
      const encoded = encodeRoomToHash(localRoom);
      const nextUrl = `${window.location.pathname}?room=${localRoom.id}${encoded ? `#r=${encodeURIComponent(encoded)}` : ''}`;
      window.history.replaceState(null, '', nextUrl);
      showToast('고유 조율 링크가 생성되었습니다.', 'success');
      return localRoom;
    }
  };

  const handleSubmitResponse = async (payload: {
    name: string;
    slots: string[];
    menus: string[];
  }): Promise<boolean> => {
    if (!room) return false;
    try {
      if (staticMode) throw new Error('STATIC_HOSTING');
      const res = await fetch(`/api/rooms/${encodeURIComponent(room.id)}/responses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('STATIC_HOSTING');
      }
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        showToast(err.error || '응답 저장에 실패했습니다.', 'info');
        return false;
      }
      const data = (await res.json()) as { room: Room };
      setRoom(data.room);
      setActiveTab('result');
      showToast(`${payload.name}님의 일정이 반영되었습니다.`, 'success');
      return true;
    } catch {
      setStaticMode(true);
      const updated = upsertLocalRoomResponse(room, payload);
      setRoom(updated);
      setActiveTab('result');
      showToast(`${payload.name}님의 일정이 반영되었습니다.`, 'success');
      return true;
    }
  };

  const handleRemoveParticipant = async (name: string) => {
    if (!room) return;
    try {
      if (staticMode) throw new Error('STATIC_HOSTING');
      const res = await fetch(
        `/api/rooms/${encodeURIComponent(room.id)}/responses/${encodeURIComponent(name)}`,
        { method: 'DELETE' }
      );
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('STATIC_HOSTING');
      }
      if (!res.ok) return;
      const data = (await res.json()) as { room: Room };
      setRoom(data.room);
      showToast(`${name}님의 응답을 삭제했습니다.`, 'info');
    } catch {
      setStaticMode(true);
      const updated = removeLocalRoomResponse(room, name);
      setRoom(updated);
      showToast(`${name}님의 응답을 삭제했습니다.`, 'info');
    }
  };

  const saveConfirmedSchedule = async (
    dateTime: string,
    menu: string,
    placeName?: string,
    couponText?: string
  ) => {
    if (!room) return;
    try {
      if (staticMode) throw new Error('STATIC_HOSTING');
      const res = await fetch(`/api/rooms/${encodeURIComponent(room.id)}/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dateTime, menu, placeName, couponText }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('STATIC_HOSTING');
      }
      if (res.ok) {
        const data = (await res.json()) as { room: Room; confirmedSchedule: ConfirmedSchedule };
        setRoom(data.room);
        setSchedules((prev) => {
          const filtered = prev.filter((item) => item.roomId !== data.confirmedSchedule.roomId);
          return [data.confirmedSchedule, ...filtered];
        });
        setActiveTab('calendar');
        showToast('일정이 확정되어 [내 일정]에 저장되었습니다.', 'success');
      }
    } catch {
      setStaticMode(true);
      const { room: updated, confirmedSchedule } = confirmLocalRoomSchedule(room, {
        dateTime,
        menu,
        placeName,
        couponText,
      });
      setRoom(updated);
      setSchedules((prev) => {
        const filtered = prev.filter((item) => item.roomId !== confirmedSchedule.roomId);
        return [confirmedSchedule, ...filtered];
      });
      setActiveTab('calendar');
      showToast('일정이 확정되어 [내 일정]에 저장되었습니다.', 'success');
    }
  };

  const handleOpenRoomFromCalendar = async (roomId: string) => {
    const loaded = await fetchRoomById(roomId, false);
    if (loaded) {
      setRoom(loaded);
      window.history.replaceState(null, '', `${window.location.pathname}?room=${loaded.id}`);
      setActiveTab('result');
    } else {
      showToast('해당 조율 방이 만료되었거나 찾을 수 없습니다.', 'info');
    }
  };

  const handleDeleteSchedule = (scheduleId: string) => {
    setSchedules((prev) => prev.filter((s) => s.id !== scheduleId));
    showToast('일정이 목록에서 삭제되었습니다.', 'info');
  };

  const handleOpenCoupon = (place: RecommendedPlace) => {
    if (!issuedCoupons.includes(place.couponCode)) {
      setIssuedCoupons((prev) => [...prev, place.couponCode]);
    }
    setCouponTarget(place);
  };

  const handleConfirmReservation = async (details: {
    place: RecommendedPlace;
    partySize: number;
    seating: string;
    memo: string;
  }) => {
    if (!reservationTarget) return;
    const { place, bestTime } = reservationTarget;
    if (!issuedCoupons.includes(place.couponCode)) {
      setIssuedCoupons((prev) => [...prev, place.couponCode]);
    }
    setReservationTarget(null);
    await saveConfirmedSchedule(
      bestTime,
      place.category,
      `${place.name} (${details.partySize}명 · ${details.seating})`,
      place.couponTitle
    );
  };

  const sidebarMetrics = useMemo(() => {
    if (!room) {
      return { bestTimeText: '미정', bestTimeCount: 0, bestMenuText: '한식' };
    }
    const timeMap: Record<string, number> = {};
    const menuMap: Record<string, number> = {};
    room.responses.forEach((r) => {
      r.slots.forEach((s) => {
        timeMap[s] = (timeMap[s] || 0) + 1;
      });
      r.menus.forEach((m) => {
        menuMap[m] = (menuMap[m] || 0) + 1;
      });
    });
    const bestTime = Object.entries(timeMap).sort((a, b) => b[1] - a[1])[0];
    const bestMenu = Object.entries(menuMap).sort((a, b) => b[1] - a[1])[0];
    return {
      bestTimeText: bestTime ? bestTime[0] : `${room.dates[0] || ''} ${room.times[0] || '19:00'}`,
      bestTimeCount: bestTime ? bestTime[1] : 0,
      bestMenuText: bestMenu ? bestMenu[0] : room.menus[0] || '한식',
    };
  }, [room]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onShareRoom={handleCopyRoomLink}
        hasRoom={Boolean(room)}
      />

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 md:pb-14 lg:py-10">
        {loadingRoom ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-7" />
            <div className="hidden h-72 animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-5 lg:block" />
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              {activeTab === 'create' && (
                <CreateRoomView
                  onCreateRoom={handleCreateRoom}
                  createdRoom={room}
                  shareUrl={shareUrl}
                  onCopyLink={handleCopyRoomLink}
                  onGoToJoin={() => setActiveTab('join')}
                />
              )}

              {activeTab === 'join' && room && (
                <JoinRoomView room={room} onSubmitResponse={handleSubmitResponse} />
              )}

              {activeTab === 'result' && room && (
                <ResultView
                  room={room}
                  issuedCouponCodes={issuedCoupons}
                  onConfirmSchedule={(dateTime, menu) => saveConfirmedSchedule(dateTime, menu)}
                  onRemoveParticipant={handleRemoveParticipant}
                  onOpenReservation={(place, bestTime) =>
                    setReservationTarget({ place, bestTime })
                  }
                  onOpenCoupon={handleOpenCoupon}
                  onGoToJoin={() => setActiveTab('join')}
                />
              )}

              {activeTab === 'calendar' && (
                <CalendarView
                  schedules={schedules}
                  onOpenRoom={handleOpenRoomFromCalendar}
                  onDeleteSchedule={handleDeleteSchedule}
                  onGoToCreate={() => setActiveTab('create')}
                />
              )}
            </div>

            {room && (
              <div className="lg:sticky lg:top-24 lg:col-span-5">
                <RoomSidebar
                  room={room}
                  shareUrl={shareUrl}
                  onCopyLink={handleCopyRoomLink}
                  onSelectTab={setActiveTab}
                  bestTimeText={sidebarMetrics.bestTimeText}
                  bestTimeCount={sidebarMetrics.bestTimeCount}
                  bestMenuText={sidebarMetrics.bestMenuText}
                />
              </div>
            )}
          </div>
        )}
      </main>

      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        calendarCount={schedules.length}
      />

      <ReservationModal
        place={reservationTarget?.place || null}
        defaultDateTime={reservationTarget?.bestTime || ''}
        defaultPartySize={room?.responses.length || 4}
        onClose={() => setReservationTarget(null)}
        onConfirm={handleConfirmReservation}
      />

      <CouponModal
        place={couponTarget}
        onClose={() => setCouponTarget(null)}
        onCopyCode={(code) => copyToClipboard(code, `쿠폰 코드(${code})가 복사되었습니다.`)}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg md:bottom-6"
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          ) : (
            <Info className="h-4 w-4 text-blue-400 shrink-0" />
          )}
          <span className="whitespace-nowrap">{toast.message}</span>
        </div>
      )}
    </div>
  );
}
