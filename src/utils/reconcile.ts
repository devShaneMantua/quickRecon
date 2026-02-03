import type { ComparisonResult, FieldMapping } from '../types';
import { normalizeIdentifier, normalizeDate, normalizeSide, normalizeDecimal } from './normalize';

export interface CanonicalRow {
  instrument_id: string;
  trade_date: string; // yyyy-MM-dd
  side: string; // BUY/SELL/...
  quantity: string; // normalized decimal string
  price: string; // normalized decimal string
  __raw?: Record<string, unknown>;
}

export function toCanonicalRows(rows: any[], mapping: FieldMapping, sideMap?: Record<string, string>): CanonicalRow[] {
  return rows.map((r) => ({
    instrument_id: normalizeIdentifier(r[mapping.identifier]),
    trade_date: normalizeDate(r[mapping.tradeDate]),
    side: normalizeSide(r[mapping.side], sideMap),
    quantity: normalizeDecimal(r[mapping.quantity]),
    price: normalizeDecimal(r[mapping.price]),
    __raw: r,
  }));
}

function makeMatchKey(row: CanonicalRow): string {
  return row.instrument_id;
}

export interface ReconRow {
  key: string;
  broker?: CanonicalRow;
  internal?: CanonicalRow;
  status: ComparisonResult['status'];
  differences?: string[];
}

export interface ReconSummary {
  matched: number;
  mismatched: number;
  missing_in_broker: number;
  missing_in_internal: number;
}

export function reconcile(broker: CanonicalRow[], internal: CanonicalRow[]): { rows: ReconRow[]; summary: ReconSummary } {
  const bMap = new Map<string, CanonicalRow[]>();
  const iMap = new Map<string, CanonicalRow[]>();

  for (const r of broker) {
    const k = makeMatchKey(r);
    const arr = bMap.get(k) || [];
    arr.push(r);
    bMap.set(k, arr);
  }
  for (const r of internal) {
    const k = makeMatchKey(r);
    const arr = iMap.get(k) || [];
    arr.push(r);
    iMap.set(k, arr);
  }

  const keys = new Set<string>([...bMap.keys(), ...iMap.keys()]);
  const rows: ReconRow[] = [];
  let matched = 0, mismatched = 0, missing_in_broker = 0, missing_in_internal = 0;

  for (const key of keys) {
    const bs = bMap.get(key) || [];
    const is = iMap.get(key) || [];

    const maxLen = Math.max(bs.length, is.length);
    for (let idx = 0; idx < maxLen; idx++) {
      const b = bs[idx];
      const i = is[idx];
      if (b && i) {
        const diffs: string[] = [];
        
        if (b.trade_date !== i.trade_date) diffs.push('trade_date');
        if (b.side !== i.side) diffs.push('side');
        if (b.quantity !== i.quantity) diffs.push('quantity');
        if (b.price !== i.price) diffs.push('price');
        
        const status: ReconRow['status'] = diffs.length === 0 ? 'matched' : 'value_mismatch';
        if (status === 'matched') matched++; else mismatched++;
        
        rows.push({ key, broker: b, internal: i, status, differences: diffs });
      } else if (b && !i) {
        missing_in_internal++;
        rows.push({ key, broker: b, status: 'missing_in_internal' });
      } else if (!b && i) {
        missing_in_broker++;
        rows.push({ key, internal: i, status: 'missing_in_broker' });
      }
    }
  }

  return { rows, summary: { matched, mismatched, missing_in_broker, missing_in_internal } };
}
