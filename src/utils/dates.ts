const KOREAN_DAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

export function formatShortDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const weekday = KOREAN_DAYS[date.getDay()];
  return `${month}/${day}(${weekday})`;
}

export function formatIsoToShortDate(isoDate: string): string | null {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return null;
  }
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return formatShortDate(date);
}

export function getUpcomingDates(count = 6): string[] {
  const today = new Date();
  const result: string[] = [];
  for (let offset = 1; offset <= count; offset += 1) {
    const next = new Date(today);
    next.setDate(today.getDate() + offset);
    result.push(formatShortDate(next));
  }
  return result;
}
