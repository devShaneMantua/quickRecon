import { parse, isValid, format } from 'date-fns';

export function normalizeIdentifier(value: unknown): string {
  const s = String(value ?? '').trim();
  return s;
}

function parseToDate(value: string): Date | null {
  const trimmed = value.trim();
  const formats = ['yyyyMMdd', 'MM/dd/yyyy', "yyyy-MM-dd", 'MM-dd-yyyy'];
  for (const f of formats) {
    const d = parse(trimmed, f, new Date());
    if (isValid(d)) return d;
  }
  const iso = new Date(trimmed);
  if (isValid(iso)) return iso;
  return null;
}

export function normalizeDate(value: unknown): string {
  const s = String(value ?? '').trim();
  const d = parseToDate(s);
  if (!d) return '';
  return format(d, 'yyyy-MM-dd');
}

const DEFAULT_SIDE_MAP: Record<string, string> = {
  B: 'BUY',
  BUY: 'BUY',
  S: 'SELL',
  SELL: 'SELL',
  SS: 'SELL_SHORT',
  SELL_SHORT: 'SELL_SHORT',
  C: 'BUY_TO_COVER',
  BC: 'BUY_TO_COVER',
  BUY_TO_COVER: 'BUY_TO_COVER',
};

export function normalizeSide(value: unknown, customMap?: Record<string, string>): string {
  const s = String(value ?? '').trim().toUpperCase().replace(/\s+/g, '_');
  const map = customMap || DEFAULT_SIDE_MAP;
  return map[s] || s;
}

// Normalize decimals without floating point errors.
export function normalizeDecimal(value: unknown): string {
  let s = String(value ?? '').trim();
  if (!s) return '';
  s = s.replace(/,/g, '');
  // If scientific notation, let Number convert then back to string with full precision? Avoid FP: fallback to as-is.
  if (/e/i.test(s)) return s;
  // Remove leading zeros from integer part but preserve single zero
  const m = s.match(/^(?<sign>-?)(?<int>\d*)(?:\.(?<frac>\d+))?$/);
  if (!m || !m.groups) return s;
  const sign = m.groups.sign || '';
  let int = (m.groups.int || '').replace(/^0+(?=\d)/, '') || '0';
  let frac = (m.groups.frac || '').replace(/0+$/, '');
  return frac ? `${sign}${int}.${frac}` : `${sign}${int}`;
}
