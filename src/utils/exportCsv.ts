import type { ReconRow } from './reconcile';

export function downloadCsv(filename: string, rows: ReconRow[]) {
  const cols = [
    'Break Type',
    'Instrument Identifier',
    'Trade Date (Broker)',
    'Trade Date (Internal)',
    'Side (Broker)',
    'Side (Internal)',
    'Quantity (Broker)',
    'Quantity (Internal)',
    'Price (Broker)',
    'Price (Internal)',
    'Differences',
    'Broker Raw JSON',
    'Internal Raw JSON',
  ];

  const csvRows = [cols.join(',')];

  for (const r of rows) {
    const type =
      r.status === 'matched' ? 'Matched' :
      r.status === 'value_mismatch' ? 'Value Mismatch' :
      r.status === 'missing_in_broker' ? 'Missing in Broker' :
      r.status === 'missing_in_internal' ? 'Missing in Internal' : 'Unknown';

    const b = r.broker;
    const i = r.internal;

    const quote = (v: string) => '"' + v.replaceAll('"', '""') + '"';

    const line = [
      type,
      b?.instrument_id || i?.instrument_id || '',
      b?.trade_date || '',
      i?.trade_date || '',
      b?.side || '',
      i?.side || '',
      b?.quantity || '',
      i?.quantity || '',
      b?.price || '',
      i?.price || '',
      r.differences?.join('; ') || '',
      quote(JSON.stringify(b?.__raw ?? {})),
      quote(JSON.stringify(i?.__raw ?? {})),
    ].join(',');
    csvRows.push(line);
  }

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
