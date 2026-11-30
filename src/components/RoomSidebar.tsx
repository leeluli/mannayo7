import { Check, Copy, MapPin, Users } from 'lucide-react';
import { findProvinceByRegion } from '../data/regions';
import type { AppTab, Room } from '../types/meetup';

interface RoomSidebarProps {
  room: Room;
  shareUrl: string;
  onCopyLink: () => void;
  onSelectTab: (tab: AppTab) => void;
  bestTimeText: string;
  bestTimeCount: number;
  bestMenuText: string;
}

export function RoomSidebar({
  room,
  shareUrl,
  onCopyLink,
  onSelectTab,
  bestTimeText,
  bestTimeCount,
  bestMenuText,
}: RoomSidebarProps) {
  const total = room.responses.length;
  const province = findProvinceByRegion(room.region);

  return (
    <aside className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-blue-600">
              {room.isDemo ? '체험용 샘플 방 · 바로 테스트 가능' : '활성 모임 방'}
            </p>
            <h2 className="mt-1 text-lg font-bold text-slate-900">{room.title}</h2>
            <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {province ? `${province} · ${room.region}` : room.region}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Users className="h-3.5 w-3.5 text-slate-400" />
                총 {total}명 참여
              </span>
            </p>
          </div>
          {room.confirmedSchedule && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap">
              <Check className="h-3.5 w-3.5" />
              일정 확정
            </span>
          )}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="text-[11px] font-semibold text-slate-500">현재 최적 시간</p>
            <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">{bestTimeText}</p>
            <p className="mt-0.5 text-xs font-medium text-blue-600 tabular-nums">
              {total > 0 ? `${bestTimeCount}/${total}명 가능` : '응답 대기 중'}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="text-[11px] font-semibold text-slate-500">선호 1위 메뉴</p>
            <p className="mt-1 text-sm font-bold text-slate-900">{bestMenuText}</p>
            <p className="mt-0.5 text-xs font-medium text-amber-700">
              {room.menus.length}개 후보 중
            </p>
          </div>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-700">참여자 현황</p>
            <button
              type="button"
              onClick={() => onSelectTab('join')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              내 일정 추가하기 →
            </button>
          </div>
          {total === 0 ? (
            <p className="mt-2 text-xs text-slate-400">
              아직 응답한 참여자가 없습니다. 링크를 공유해 첫 응답을 받아보세요.
            </p>
          ) : (
            <ul className="mt-2.5 space-y-2">
              {room.responses.map((person) => (
                <li
                  key={person.name}
                  className="flex items-center justify-between text-xs text-slate-600"
                >
                  <span className="font-semibold text-slate-800">{person.name}</span>
                  <span className="text-slate-400 tabular-nums">
                    가능 시간 {person.slots.length}개 · 메뉴 {person.menus.length}개
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="text-xs font-semibold text-slate-700">단톡방 공유 링크</p>
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label="공유 링크"
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600"
            />
            <button
              type="button"
              onClick={onCopyLink}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Copy className="h-3.5 w-3.5" />
              복사
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="text-sm font-bold text-slate-900">만나요 30초 진행 순서</h3>
        <ol className="mt-3 space-y-3 text-xs text-slate-600">
          <li>
            <span className="font-bold text-slate-900">01. 방 만들기</span> — 모임명, 희망 지역,
            후보 날짜와 메뉴를 골라 고유 링크를 생성합니다.
          </li>
          <li>
            <span className="font-bold text-slate-900">02. 링크 공유 및 입력</span> — 회원가입 없이
            닉네임과 가능한 시간·선호 메뉴만 탭합니다.
          </li>
          <li>
            <span className="font-bold text-slate-900">03. 교집합 &amp; 맛집 확정</span> — 전원
            가능 시간과 1위 메뉴를 자동 분석하고 주변 맛집 쿠폰까지 받습니다.
          </li>
        </ol>
      </div>
    </aside>
  );
}
