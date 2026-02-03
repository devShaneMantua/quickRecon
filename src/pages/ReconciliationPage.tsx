import { Search } from "lucide-react";
import Button from "../components/Button";
import Footer from "../components/Footer";
import ProgressSteps from "../components/ProgressSteps";
import Header from "../components/Header";
import { useEffect, useMemo, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { reconcile, type CanonicalRow, type ReconRow, type ReconSummary } from "../utils/reconcile";

interface ReconciliationPageProps {
  onNext: () => void;
  onHome: () => void;
  onStepChange?: (step: number) => void;
  brokerCanonical: CanonicalRow[];
  internalCanonical: CanonicalRow[];
  onSetRecon: (rows: ReconRow[], summary: ReconSummary) => void;
}

interface StatCardProps {
  label: string;
  value: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
}

function statusLabel(s: ReconRow['status']): string {
  switch (s) {
    case 'matched': return 'Matched';
    case 'value_mismatch': return 'Value Mismatch';
    case 'missing_in_broker': return 'Missing in Broker';
    case 'missing_in_internal': return 'Missing in Internal';
  }
}

function StatCard({ label, value, bgColor, textColor, borderColor }: StatCardProps) {
  return (
    <div className={`${bgColor} border ${borderColor} rounded-lg p-4`}>
      <div className="text-sm text-gray-600 mb-1">{label}</div>
      <div className={`text-3xl font-bold ${textColor}`}>{value}</div>
    </div>
  );
}

function StatsSection({ summary }: { summary: ReconSummary }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
      <StatCard label="Exact Matches" value={String(summary.matched)} bgColor="bg-cyan-50" textColor="text-cyan-700" borderColor="border-cyan-200" />
      <StatCard label="Mismatches" value={String(summary.mismatched)} bgColor="bg-pink-50" textColor="text-pink-700" borderColor="border-pink-200" />
      <StatCard label="Missing in Broker" value={String(summary.missing_in_broker)} bgColor="bg-purple-50" textColor="text-purple-700" borderColor="border-purple-200" />
      <StatCard label="Missing in Internal" value={String(summary.missing_in_internal)} bgColor="bg-orange-50" textColor="text-orange-700" borderColor="border-orange-200" />
    </div>
  );
}

function ReconciliationTable({ rows, onNext }: { rows: ReconRow[]; onNext: () => void }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | ReconRow['status']>('all');
  const [showOnlyBreaks, setShowOnlyBreaks] = useState(false);
  const parentRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (status !== 'all' && r.status !== status) return false;
      if (showOnlyBreaks && r.status === 'matched') return false;
      if (!query) return true;
      const id = r.broker?.instrument_id || r.internal?.instrument_id || '';
      return id.toLowerCase().includes(query.toLowerCase());
    });
  }, [rows, query, status, showOnlyBreaks]);

  const virtualizer = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 45,
    overscan: 10,
  });

  return (
    <div className="bg-white rounded-lg p-4 sm:p-6">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 mb-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 lg:gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full sm:w-48 md:w-64 text-sm"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select className="px-3 sm:px-4 py-2 border border-gray-300 rounded-lg bg-white text-sm" value={status} onChange={(e) => setStatus(e.target.value as any)}>
            <option value="all">All Status</option>
            <option value="matched">Matched</option>
            <option value="value_mismatch">Value Mismatch</option>
            <option value="missing_in_broker">Missing in Broker</option>
            <option value="missing_in_internal">Missing in Internal</option>
          </select>
          <label className="flex items-center gap-2 px-2">
            <input 
              type="checkbox" 
              className="w-4 h-4 accent-green-600" 
              checked={showOnlyBreaks} 
              onChange={(e) => setShowOnlyBreaks(e.target.checked)} 
            />
            <span className="text-sm whitespace-nowrap">Show only breaks</span>
          </label>
        </div>
        <Button onClick={onNext} className="w-full lg:w-auto">EXPORT</Button>
      </div>

      <div ref={parentRef} className="overflow-auto border border-gray-200 rounded-lg" style={{ height: '400px', maxHeight: '60vh' }}>
        <table className="text-xs sm:text-sm table-fixed" style={{ minWidth: '800px', width: '100%' }}>
          <colgroup>
            <col style={{ width: '17%' }} />
            <col style={{ width: '11%' }} />
            <col style={{ width: '8%' }} />
            <col style={{ width: '10%' }} />
            <col style={{ width: '10%' }} />
            <col style={{ width: '10%' }} />
            <col style={{ width: '10%' }} />
            <col style={{ width: '12%' }} />
          </colgroup>
          <thead className="bg-green-700 text-white sticky top-0 z-10">
            <tr>
              <th className="py-2 sm:py-3 px-2 sm:px-4 text-left whitespace-nowrap text-xs sm:text-sm">Identifier</th>
              <th className="py-2 sm:py-3 px-2 sm:px-4 text-left whitespace-nowrap text-xs sm:text-sm">Trade Date</th>
              <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm">Side</th>
              <th className="py-2 sm:py-3 px-2 sm:px-4 text-left whitespace-nowrap text-xs sm:text-sm">Quantity - B </th>
              <th className="py-2 sm:py-3 px-2 sm:px-4 text-left whitespace-nowrap text-xs sm:text-sm">Quantity - I </th>
              <th className="py-2 sm:py-3 px-2 sm:px-4 text-left whitespace-nowrap text-xs sm:text-sm">Price - B </th>
              <th className="py-2 sm:py-3 px-2 sm:px-4 text-left whitespace-nowrap text-xs sm:text-sm">Price - I </th>
              <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm">Status</th>
            </tr>
          </thead>
          <tbody style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const r = filtered[virtualRow.index];
              const hlQty = r.differences?.includes('quantity');
              const hlPrice = r.differences?.includes('price');
              const hlDate = r.differences?.includes('trade_date');
              const hlSide = r.differences?.includes('side');
              const identifier = r.broker?.instrument_id || r.internal?.instrument_id || '';
              const brokerQty = String(r.broker?.quantity ?? '-');
              const internalQty = String(r.internal?.quantity ?? '-');
              const brokerPrice = String(r.broker?.price ?? '-');
              const internalPrice = String(r.internal?.price ?? '-');
              return (
                <tr
                  key={virtualRow.index}
                  className="border-t border-gray-200 absolute top-0 left-0 w-full flex"
                  style={{
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <td className="py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm truncate overflow-hidden" style={{ width: '20%' }}>{identifier}</td>
                  <td className={`py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm ${hlDate ? 'bg-yellow-100' : ''}`} style={{ width: '12%' }}>
                    {r.broker?.trade_date && r.internal?.trade_date && hlDate ? (
                      <div className="flex flex-col gap-0.5 overflow-hidden">
                        <span className="text-orange-700 truncate text-[10px] sm:text-xs">{r.broker.trade_date}</span>
                        <span className="text-purple-700 truncate text-[10px] sm:text-xs">{r.internal.trade_date}</span>
                      </div>
                    ) : (
                      <span>{r.broker?.trade_date || r.internal?.trade_date}</span>
                    )}
                  </td>
                  <td className={`py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm ${hlSide ? 'bg-yellow-100' : ''}`} style={{ width: '10%' }}>
                    {r.broker?.side && r.internal?.side && hlSide ? (
                      <div className="flex flex-col gap-0.5 overflow-hidden">
                        <span className="text-orange-700 truncate text-[10px] sm:text-xs">{r.broker.side}</span>
                        <span className="text-purple-700 truncate text-[10px] sm:text-xs">{r.internal.side}</span>
                      </div>
                    ) : (
                      <span>{r.broker?.side || r.internal?.side}</span>
                    )}
                  </td>
                  <td className={`py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm truncate overflow-hidden ${hlQty ? 'bg-pink-100' : ''}`} style={{ width: '11%' }}>{brokerQty}</td>
                  <td className={`py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm truncate overflow-hidden ${hlQty ? 'bg-pink-100' : ''}`} style={{ width: '11%' }}>{internalQty}</td>
                  <td className={`py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm truncate overflow-hidden ${hlPrice ? 'bg-pink-100' : ''}`} style={{ width: '11%' }}>{brokerPrice}</td>
                  <td className={`py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm truncate overflow-hidden ${hlPrice ? 'bg-pink-100' : ''}`} style={{ width: '11%' }}>{internalPrice}</td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm" style={{ width: '15%' }}>
                    <span className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-xs ${
                      r.status === 'matched' ? 'bg-cyan-100 text-cyan-700' :
                      r.status === 'value_mismatch' ? 'bg-pink-100 text-pink-700' :
                      r.status === 'missing_in_broker' ? 'bg-purple-100 text-purple-700' :
                      'bg-orange-100 text-orange-700'
                    }`}>
                      {statusLabel(r.status)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      <div className="text-right text-xs sm:text-sm text-gray-600 mt-2">Showing {filtered.length.toLocaleString()} rows</div>
    </div>
  );
}

export default function ReconciliationPage({ onNext, onHome, onStepChange, brokerCanonical, internalCanonical, onSetRecon }: ReconciliationPageProps) {
  const { rows, summary } = useMemo(() => reconcile(brokerCanonical, internalCanonical), [brokerCanonical, internalCanonical]);
  useEffect(() => {
    onSetRecon(rows, summary);
  }, [rows, summary, onSetRecon]);

  return (
    <div className="min-h-screen bg-green-50 flex flex-col">
      <Header onHome={onHome} />
      <ProgressSteps currentStep={3} onStepChange={onStepChange} />

      <div className="grow flex flex-col w-full">
        <div className="px-3 sm:px-6 py-4 sm:py-6 md:py-8 lg:px-0" style={{ width: '100%', maxWidth: '90vw', marginLeft: 'auto', marginRight: 'auto' }}>
          <StatsSection summary={summary} />
          <ReconciliationTable rows={rows} onNext={onNext} />
        </div>
      </div>

      <Footer />
    </div>
  );
}