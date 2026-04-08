const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;
const BUSINESS_DAY_START_HOUR = 6;
const BUSINESS_DAY_SHIFT_MS = BUSINESS_DAY_START_HOUR * 60 * 60 * 1000;

function toPkAdjustedDate(ts: number | Date = Date.now()) {
  const ms = ts instanceof Date ? ts.getTime() : ts;
  return new Date(ms + PKT_OFFSET_MS - BUSINESS_DAY_SHIFT_MS);
}

export function getBusinessDatePKT(ts: number | Date = Date.now()) {
  return toPkAdjustedDate(ts).toISOString().slice(0, 10);
}

export function getBusinessMonthKeyPKT(ts: number | Date = Date.now()) {
  return toPkAdjustedDate(ts).toISOString().slice(0, 7);
}

export function getBusinessDayBoundsPKT(dateStr?: string) {
  const base = dateStr ? new Date(`${dateStr}T00:00:00.000Z`) : toPkAdjustedDate();
  const year = base.getUTCFullYear();
  const month = base.getUTCMonth();
  const day = base.getUTCDate();

  const startUtcMs = Date.UTC(year, month, day, 1, 0, 0, 0); // 06:00 PKT = 01:00 UTC
  const endUtcMs = startUtcMs + 24 * 60 * 60 * 1000;

  return {
    businessDate: new Date(startUtcMs + PKT_OFFSET_MS).toISOString().slice(0, 10),
    start: new Date(startUtcMs),
    end: new Date(endUtcMs),
  };
}

export function getBusinessWeekKeyPKT(ts: number | Date = Date.now()) {
  const d = toPkAdjustedDate(ts);
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((utc.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}
