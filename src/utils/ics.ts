import type { ConfirmedSchedule } from '../types/meetup';

function parseKoreanSlotToDate(slot: string): Date {
  const match = slot.match(/(\d{1,2})\/(\d{1,2})\([^)]+\)\s+(\d{1,2}):(\d{2})/);
  const now = new Date();
  if (!match) {
    const fallback = new Date(now);
    fallback.setDate(now.getDate() + 1);
    fallback.setHours(19, 0, 0, 0);
    return fallback;
  }

  const month = Number(match[1]);
  const day = Number(match[2]);
  const hour = Number(match[3]);
  const minute = Number(match[4]);

  let year = now.getFullYear();
  const candidate = new Date(year, month - 1, day, hour, minute, 0, 0);
  if (candidate.getTime() < now.getTime() - 1000 * 60 * 60 * 24 * 60) {
    year += 1;
  }
  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

function toIcsTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
}

export function downloadScheduleIcs(schedule: ConfirmedSchedule): void {
  const start = parseKoreanSlotToDate(schedule.dateTime);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const location = schedule.placeName
    ? `${schedule.region} ${schedule.placeName}`
    : schedule.region;

  const descriptionParts = [
    `메뉴: ${schedule.menu}`,
    schedule.participants.length > 0 ? `참여자: ${schedule.participants.join(', ')}` : '',
    schedule.couponText ? `적용 쿠폰: ${schedule.couponText}` : '',
  ].filter(Boolean);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mannayo//Meetup Scheduler//KO',
    'BEGIN:VEVENT',
    `UID:${schedule.id}@mannayo`,
    `DTSTAMP:${toIcsTimestamp(new Date())}`,
    `DTSTART:${toIcsTimestamp(start)}`,
    `DTEND:${toIcsTimestamp(end)}`,
    `SUMMARY:${schedule.title}`,
    `LOCATION:${location}`,
    `DESCRIPTION:${descriptionParts.join('\\n')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${schedule.title.replace(/\s+/g, '_')}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
