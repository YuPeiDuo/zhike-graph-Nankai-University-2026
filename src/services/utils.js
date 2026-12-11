/** 智课图谱 · 日期与文本工具函数 */

export function localDateString(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function datePeriod(dateStr, period, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let end;
  if (period === 'week') {
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    end = new Date(start);
    end.setDate(end.getDate() + 6);
  } else {
    start.setDate(1);
    end = new Date(start.getFullYear(), start.getMonth() + 1, 0);
  }
  return dateStr >= localDateString(start) && dateStr <= localDateString(end);
}

export function diffDays(dateStr) {
  const a = new Date(localDateString() + 'T00:00:00Z');
  const b = new Date(dateStr + 'T00:00:00Z');
  return Math.round((b - a) / 86400000);
}

export function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function formatCredits(value) {
  const num = Math.round((Number(value) || 0) * 10) / 10;
  return Number.isInteger(num) ? String(num) : num.toFixed(1);
}
