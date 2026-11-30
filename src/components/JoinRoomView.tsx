import { CheckCircle2, MapPin, Users } from 'lucide-react';
import { useState } from 'react';
import { findProvinceByRegion } from '../data/regions';
import type { Room } from '../types/meetup';

interface JoinRoomViewProps {
  room: Room;
  onSubmitResponse: (payload: {
    name: string;
    slots: string[];
    menus: string[];
  }) => Promise<boolean>;
}

export function JoinRoomView({ room, onSubmitResponse }: JoinRoomViewProps) {
  const [name, setName] = useState('');
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [selectedMenus, setSelectedMenus] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const province = findProvinceByRegion(room.region);

  const toggleSlot = (val: string) => {
    setError(null);
    setSelectedSlots((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  };

  const toggleDateAll = (date: string) => {
    setError(null);
    const dateSlots = room.times.map((time) => `${date} ${time}`);
    const allSelected = dateSlots.every((slot) => selectedSlots.includes(slot));
    if (allSelected) {
      setSelectedSlots((prev) => prev.filter((slot) => !dateSlots.includes(slot)));
    } else {
      setSelectedSlots((prev) => Array.from(new Set([...prev, ...dateSlots])));
    }
  };

  const toggleMenu = (menu: string) => {
    setError(null);
    setSelectedMenus((prev) =>
      prev.includes(menu) ? prev.filter((item) => item !== menu) : [...prev, menu]
    );
  };

  const handleLoadParticipant = (existingName: string) => {
    const found = room.responses.find((r) => r.name === existingName);
    if (!found) return;
    setName(found.name);
    setSelectedSlots(found.slots);
    setSelectedMenus(found.menus);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('이름 또는 닉네임을 입력해주세요.');
      return;
    }
    if (selectedSlots.length === 0) {
      setError('가능한 시간대를 최소 1개 이상 선택해주세요.');
      return;
    }
    if (selectedMenus.length === 0) {
      setError('선호하는 메뉴를 최소 1개 이상 선택해주세요.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const ok = await onSubmitResponse({
        name: trimmedName,
        slots: selectedSlots,
        menus: selectedMenus,
      });
      if (ok) {
        setName('');
        setSelectedSlots([]);
        setSelectedMenus([]);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
      <div className="rounded-2xl bg-slate-100/90 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-blue-700">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {province ? `${province} · ${room.region}` : room.region}
          </span>
          <span aria-hidden="true" className="text-slate-400">
            ·
          </span>
          <span className="inline-flex items-center gap-1 text-slate-600 tabular-nums">
            <Users className="h-3.5 w-3.5" />
            현재 {room.responses.length}명 응답 완료
          </span>
        </div>
        <h1 className="mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">{room.title}</h1>
        <p className="mt-1 text-xs text-slate-600">
          로그인이나 회원가입 없이 닉네임과 가능한 시간, 먹고 싶은 메뉴만 선택해 제출하세요.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div>
          <label htmlFor="userName" className="block text-xs font-bold text-slate-700">
            이름 / 닉네임 (가입 없이 입력)
          </label>
          <input
            id="userName"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            placeholder="예: 김민수"
            className="mt-2 min-h-[44px] w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />

          {room.responses.length > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
              <span>기존 응답 수정:</span>
              {room.responses.map((person) => (
                <button
                  key={person.name}
                  type="button"
                  onClick={() => handleLoadParticipant(person.name)}
                  className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                >
                  {person.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700">
              가능한 시간대 선택 (클릭 · {selectedSlots.length}개 선택됨)
            </label>
          </div>
          <div className="mt-2.5 space-y-2.5">
            {room.dates.map((date) => {
              const dateSlots = room.times.map((t) => `${date} ${t}`);
              const allDateSelected = dateSlots.every((s) => selectedSlots.includes(s));
              return (
                <div
                  key={date}
                  className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center justify-between gap-3 sm:w-36">
                    <span className="text-xs font-bold text-slate-800 tabular-nums">{date}</span>
                    <button
                      type="button"
                      onClick={() => toggleDateAll(date)}
                      className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
                    >
                      {allDateSelected ? '해제' : '전체 선택'}
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {room.times.map((time) => {
                      const val = `${date} ${time}`;
                      const active = selectedSlots.includes(val);
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => toggleSlot(val)}
                          className={`min-h-[44px] min-w-[68px] rounded-xl border px-3.5 py-2 text-xs font-semibold tabular-nums transition-colors whitespace-nowrap ${
                            active
                              ? 'border-blue-600 bg-blue-600 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {time}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700">
            선호하는 메뉴 선택 (중복 가능 · {selectedMenus.length}개 선택됨)
          </label>
          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {room.menus.map((menu) => {
              const active = selectedMenus.includes(menu);
              return (
                <button
                  key={menu}
                  type="button"
                  onClick={() => toggleMenu(menu)}
                  className={`min-h-[44px] rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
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
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white transition-colors duration-150 hover:bg-blue-700 active:scale-[0.99] disabled:opacity-60"
        >
          <CheckCircle2 className="h-4 w-4" />
          {submitting ? '응답 저장 중...' : '입력 완료 및 결과 보기'}
        </button>
      </form>
    </div>
  );
}
