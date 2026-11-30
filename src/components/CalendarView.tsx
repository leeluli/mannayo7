import { Calendar, Download, ExternalLink, MapPin, Trash2 } from 'lucide-react';
import type { ConfirmedSchedule } from '../types/meetup';
import { downloadScheduleIcs } from '../utils/ics';

interface CalendarViewProps {
  schedules: ConfirmedSchedule[];
  onOpenRoom: (roomId: string) => void;
  onDeleteSchedule: (scheduleId: string) => void;
  onGoToCreate: () => void;
}

export function CalendarView({
  schedules,
  onOpenRoom,
  onDeleteSchedule,
  onGoToCreate,
}: CalendarViewProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-5">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            내 모임 및 확정 일정
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            확정한 모임과 제휴 예약 내역을 한눈에 확인하고 캘린더(.ics)로 내보낼 수 있습니다.
          </p>
        </div>
        <span className="text-xs font-semibold text-blue-600 tabular-nums">
          총 {schedules.length}건 저장됨
        </span>
      </div>

      {schedules.length === 0 ? (
        <div className="py-12 text-center">
          <Calendar className="mx-auto h-9 w-9 text-slate-300" />
          <p className="mt-3 text-sm font-bold text-slate-800">저장된 확정 일정이 없습니다</p>
          <p className="mt-1 text-xs text-slate-500">
            모임 조율 결과에서 일정을 확정하거나 새 모임을 만들어보세요.
          </p>
          <button
            type="button"
            onClick={onGoToCreate}
            className="mt-5 min-h-[44px] rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            새 모임 만들기
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {schedules.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-blue-700">
                    확정된 모임 · {item.dateTime}
                  </p>
                  <h2 className="mt-1 text-base font-extrabold text-slate-900">{item.title}</h2>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {item.region}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.menu}</span>
                    {item.placeName && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-800">예약: {item.placeName}</span>
                      </>
                    )}
                  </p>
                  {item.participants.length > 0 && (
                    <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                      참여자 ({item.participantCount}명): {item.participants.join(', ')}
                    </p>
                  )}
                  {item.couponText && (
                    <p className="mt-1.5 text-xs font-semibold text-emerald-700">
                      혜택: {item.couponText}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteSchedule(item.id)}
                  aria-label={`${item.title} 일정 삭제`}
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200/70 pt-3.5">
                <button
                  type="button"
                  onClick={() => downloadScheduleIcs(item)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  캘린더 저장 (.ics)
                </button>
                <button
                  type="button"
                  onClick={() => onOpenRoom(item.roomId)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  조율 결과 다시 보기
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
