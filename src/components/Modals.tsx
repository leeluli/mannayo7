import { Check, Copy, Ticket, UtensilsCrossed, X } from 'lucide-react';
import { useState } from 'react';
import type { RecommendedPlace } from '../types/meetup';

interface ReservationModalProps {
  place: RecommendedPlace | null;
  defaultDateTime: string;
  defaultPartySize: number;
  onClose: () => void;
  onConfirm: (details: {
    place: RecommendedPlace;
    partySize: number;
    seating: string;
    memo: string;
  }) => void;
}

export function ReservationModal({
  place,
  defaultDateTime,
  defaultPartySize,
  onClose,
  onConfirm,
}: ReservationModalProps) {
  const [partySize, setPartySize] = useState(Math.max(2, defaultPartySize));
  const [seating, setSeating] = useState('단체 테이블');
  const [memo, setMemo] = useState('');

  if (!place) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reserve-modal-title"
    >
      <div className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-600">제휴 간편 예약</p>
            <h3 id="reserve-modal-title" className="mt-1 text-lg font-bold text-slate-900">
              {place.name}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {defaultDateTime} · {place.distance}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">방문 인원</label>
            <div className="mt-2 grid grid-cols-5 gap-2">
              {[2, 3, 4, 6, 8].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setPartySize(count)}
                  className={`min-h-[44px] rounded-xl border text-xs font-semibold tabular-nums transition-colors ${
                    partySize === count
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {count}명
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">좌석 요청</label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {['단체 테이블', '프라이빗 룸', '창가/홀'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSeating(opt)}
                  className={`min-h-[44px] rounded-xl border text-xs font-semibold transition-colors ${
                    seating === opt
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="reserve-memo" className="block text-xs font-semibold text-slate-700">
              추가 요청사항 (선택)
            </label>
            <input
              id="reserve-memo"
              type="text"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="예: 조용한 자리로 부탁드립니다"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
            <span className="font-semibold">제휴 혜택 자동 적용:</span> {place.couponTitle}
          </div>
        </div>

        <div className="mt-6 flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            취소
          </button>
          <button
            type="button"
            onClick={() => onConfirm({ place, partySize, seating, memo })}
            className="flex min-h-[44px] flex-[1.6] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <UtensilsCrossed className="h-4 w-4" />
            예약 확정 및 일정 저장
          </button>
        </div>
      </div>
    </div>
  );
}

interface CouponModalProps {
  place: RecommendedPlace | null;
  onClose: () => void;
  onCopyCode: (code: string) => void;
}

export function CouponModal({ place, onClose, onCopyCode }: CouponModalProps) {
  const [copied, setCopied] = useState(false);

  if (!place) return null;

  const handleCopy = () => {
    onCopyCode(place.couponCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coupon-modal-title"
    >
      <div className="w-full max-w-sm rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2 text-emerald-700">
            <Ticket className="h-5 w-5" />
            <span className="text-xs font-bold">제휴 쿠폰 발급 완료</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h3 id="coupon-modal-title" className="mt-2 text-lg font-bold text-slate-900">
          {place.name}
        </h3>
        <p className="mt-1 text-sm font-semibold text-emerald-700">{place.couponTitle}</p>
        <p className="mt-1 text-xs text-slate-500">
          매장 방문 시 직원에게 아래 쿠폰 코드를 제시하거나 제휴 예약 시 자동 적용됩니다.
        </p>

        <div className="mt-5 flex items-center justify-between gap-2 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/70 px-4 py-3">
          <span className="font-mono text-sm font-bold tracking-wider text-emerald-900 tabular-nums">
            {place.couponCode}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? '복사됨' : '코드 복사'}
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 min-h-[44px] w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          확인
        </button>
      </div>
    </div>
  );
}
