import { ChevronRight } from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import Button from "../components/Button";
import Footer from "../components/Footer";
import ProgressSteps from "../components/ProgressSteps";
import Header from "../components/Header";
import type { CSVFile, FieldMapping } from "../types";
import { toCanonicalRows } from "../utils/reconcile";

interface NormalizePageProps {
  onNext: () => void;
  onHome: () => void;
  onStepChange?: (step: number) => void;
  brokerCsv: CSVFile | null;
  internalCsv: CSVFile | null;
  onNormalized: (mapping: FieldMapping, broker: ReturnType<typeof toCanonicalRows>, internal: ReturnType<typeof toCanonicalRows>) => void;
}

const CANONICAL_FIELDS = [
  { key: "identifier", label: "Identifier" },
  { key: "tradeDate", label: "Trade Date" },
  { key: "side", label: "Side" },
  { key: "quantity", label: "Quantity" },
  { key: "price", label: "Price" },
] as const;

// Previews derived from actual CSVs

function SideTranslationMap({ sideMap, setSideMap }: { sideMap: Record<string, string>; setSideMap: (m: Record<string, string>) => void }) {
  const entries = Object.entries(sideMap);
  
  const handleChange = (oldCode: string, field: 'code' | 'value', newVal: string) => {
    const updated = { ...sideMap };
    if (field === 'code') {
      delete updated[oldCode];
      updated[newVal.toUpperCase()] = sideMap[oldCode];
    } else {
      updated[oldCode] = newVal.toUpperCase();
    }
    setSideMap(updated);
  };

  return (
    <div className="mb-6">
      <h4 className="font-semibold mb-3 text-sm">Side Translation Map</h4>
      <p className="text-xs text-gray-600 mb-2">Customize how side codes are interpreted:</p>
      <div className="space-y-2 text-xs">
        {entries.map(([code, value]) => (
          <div key={code} className="flex items-center gap-2">
            <input
              type="text"
              value={code}
              onChange={(e) => handleChange(code, 'code', e.target.value)}
              className="bg-white px-3 py-1 rounded text-center min-w-10 border border-gray-300 focus:border-green-500 focus:outline-none"
            />
            <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
            <input
              type="text"
              value={value}
              onChange={(e) => handleChange(code, 'value', e.target.value)}
              className="bg-white px-3 py-1 rounded flex-1 text-center border border-gray-300 focus:border-green-500 focus:outline-none"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function FieldMappingPanel({ onNormalize, canNormalize, sideMap, setSideMap }: { onNormalize: () => void; canNormalize: boolean; sideMap: Record<string, string>; setSideMap: (m: Record<string, string>) => void }) {
  return (
    <div className="bg-white rounded-lg p-4 sm:p-6">
      <h3 className="font-semibold text-lg mb-2 text-green-700">Field Mapping</h3>
      <p className="text-sm text-gray-600 mb-6">
        Map your uploaded CSV headers to the required canonical fields for reconciliation.
      </p>

      <SideTranslationMap sideMap={sideMap} setSideMap={setSideMap} />

      <div className="mb-4 flex items-center gap-2 text-sm">
        <span className="font-semibold whitespace-nowrap">Date Format:</span>
        <span className="text-gray-600">Auto-detected to YYYY-MM-DD</span>
      </div>

      <div className="mb-6 text-sm text-gray-600">
        Quantity and Price are compared using exact string-normalized decimals (no rounding).
      </div>

      <Button onClick={onNormalize} disabled={!canNormalize} className="w-full">
        NORMALIZE
      </Button>
    </div>
  );
}

function MappingTable({
  brokerHeaders,
  internalHeaders,
  mappingBroker,
  setMappingBroker,
  mappingInternal,
  setMappingInternal,
}: {
  brokerHeaders: string[];
  internalHeaders: string[];
  mappingBroker: FieldMapping;
  setMappingBroker: (m: FieldMapping) => void;
  mappingInternal: FieldMapping;
  setMappingInternal: (m: FieldMapping) => void;
}) {
  const onChange = (key: keyof FieldMapping, value: string, side: 'broker' | 'internal') => {
    if (side === 'broker') {
      const next: FieldMapping = { ...mappingBroker };
      next[key] = value;
      setMappingBroker(next);
    } else {
      const next: FieldMapping = { ...mappingInternal };
      next[key] = value;
      setMappingInternal(next);
    }
  };

  return (
    <div className="col-span-1 lg:col-span-3 bg-white rounded-lg p-4 sm:p-6">
      <div className="hidden lg:grid grid-cols-3 gap-4 lg:gap-8 mb-6">
        <h4 className="font-semibold text-sm text-green-700">Canonical Fields</h4>
        <h4 className="font-semibold text-sm text-green-700">Broker Headers</h4>
        <h4 className="font-semibold text-sm text-green-700">Internal Headers</h4>
      </div>

      <div className="space-y-0">
        {CANONICAL_FIELDS.map((f) => (
          <div key={`field-${f.key}`} className="grid grid-cols-1 lg:grid-cols-3 gap-2 lg:gap-8 py-3 border-b border-gray-200">
            <div className="text-sm font-semibold lg:font-medium text-gray-700 mb-1 lg:mb-0">{f.label}</div>
            <div className="space-y-2 lg:space-y-0 lg:contents">
              <div>
                <label className="text-xs text-gray-500 block lg:hidden mb-1">Broker</label>
                <select
                  className="text-sm py-2 px-3 border border-gray-300 rounded bg-white cursor-pointer text-gray-600 w-full"
                  value={mappingBroker[f.key]}
                  onChange={(e) => onChange(f.key as keyof FieldMapping, e.target.value, 'broker')}
                >
                  <option value="">Select broker header</option>
                  {brokerHeaders.map((h) => (
                    <option key={`b-${h}`} value={h}>{h}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 block lg:hidden mb-1">Internal</label>
                <select
                  className="text-sm py-2 px-3 border border-gray-300 rounded bg-white cursor-pointer text-gray-600 w-full"
                  value={mappingInternal[f.key]}
                  onChange={(e) => onChange(f.key as keyof FieldMapping, e.target.value, 'internal')}
                >
                  <option value="">Select internal header</option>
                  {internalHeaders.map((h) => (
                    <option key={`i-${h}`} value={h}>{h}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        ))}
        <div className="py-3 border-b border-gray-200">
          <p className="text-xs sm:text-sm text-gray-500 rounded p-2">Ensure all Broker and Internal headers are correctly paired before clicking NORMALIZE to guarantee proper reconciliation.</p>
        </div>
      </div>
    </div>
  );
}

interface DataTableProps {
  title: string;
  headers: string[];
  data: string[][];
}

function DataTable({ title, headers, data }: DataTableProps) {
  return (
    <div>
      <h4 className="font-semibold mb-2 sm:mb-3 text-center text-xs sm:text-sm">{title}</h4>
      <div className="border border-gray-200 rounded overflow-hidden overflow-x-auto">
        <table className="w-full text-xs min-w-[500px]">
          <thead className="bg-green-700 text-white">
            <tr>
              {headers.map((header, index) => (
                <th key={`${header}-${index}`} className="py-2 px-2 text-left font-semibold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white">
            {data.map((row, rowIndex) => (
              <tr key={`row-${rowIndex}`} className="border-t border-gray-200">
                {row.map((cell, cellIndex) => (
                  <td key={`cell-${rowIndex}-${cellIndex}`} className="py-2 px-2">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PreviewSection({
  isNormalized,
  brokerCsv,
  internalCsv,
  mappingBroker,
  mappingInternal,
  sideMap,
}: {
  isNormalized: boolean;
  brokerCsv: CSVFile | null;
  internalCsv: CSVFile | null;
  mappingBroker: FieldMapping;
  mappingInternal: FieldMapping;
  sideMap: Record<string, string>;
}) {
  if (!isNormalized || !brokerCsv || !internalCsv) return null;

  const headers = ["Identifier", "Trade_Date", "Side", "Quantity", "Price"];

  const brokerRows = brokerCsv.data.slice(0, 4).map((r) => [
    String(r[mappingBroker.identifier] ?? ''),
    String(r[mappingBroker.tradeDate] ?? ''),
    String(r[mappingBroker.side] ?? ''),
    String(r[mappingBroker.quantity] ?? ''),
    String(r[mappingBroker.price] ?? ''),
  ]);
  const internalRows = internalCsv.data.slice(0, 4).map((r) => [
    String(r[mappingInternal.identifier] ?? ''),
    String(r[mappingInternal.tradeDate] ?? ''),
    String(r[mappingInternal.side] ?? ''),
    String(r[mappingInternal.quantity] ?? ''),
    String(r[mappingInternal.price] ?? ''),
  ]);

  // Normalized previews
  const brokerCanon = toCanonicalRows(brokerCsv.data.slice(0, 4), mappingBroker, sideMap).map((r) => [
    r.instrument_id,
    r.trade_date,
    r.side,
    r.quantity,
    r.price,
  ]);
  const internalCanon = toCanonicalRows(internalCsv.data.slice(0, 4), mappingInternal, sideMap).map((r) => [
    r.instrument_id,
    r.trade_date,
    r.side,
    r.quantity,
    r.price,
  ]);
  const brokerRawHeaders = [mappingBroker.identifier, mappingBroker.tradeDate, mappingBroker.side, mappingBroker.quantity, mappingBroker.price];
  const internalRawHeaders = [mappingInternal.identifier, mappingInternal.tradeDate, mappingInternal.side, mappingInternal.quantity, mappingInternal.price];

  return (
    <div className="space-y-4 sm:space-y-6 mb-4 sm:mb-6">
      <div className="bg-white rounded-lg p-4 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <DataTable title="Broker Raw Preview (Before)" headers={brokerRawHeaders} data={brokerRows} />
          <DataTable title="Internal Raw Preview (Before)" headers={internalRawHeaders} data={internalRows} />
        </div>
      </div>

      <div className="bg-white rounded-lg p-4 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <DataTable title="Broker (Normalization) Preview" headers={headers} data={brokerCanon} />
          <DataTable title="Internal (Normalization) Preview" headers={headers} data={internalCanon} />
        </div>
      </div>
    </div>
  );
}

export default function NormalizePage({ onNext, onHome, onStepChange, brokerCsv, internalCsv, onNormalized }: NormalizePageProps) {
  const [isNormalized, setIsNormalized] = useState(false);
  const brokerHeaders = useMemo(() => brokerCsv?.headers ?? [], [brokerCsv]);
  const internalHeaders = useMemo(() => internalCsv?.headers ?? [], [internalCsv]);

  const [mappingBroker, setMappingBroker] = useState<FieldMapping>({
    identifier: '',
    tradeDate: '',
    side: '',
    quantity: '',
    price: '',
  });
  const [mappingInternal, setMappingInternal] = useState<FieldMapping>({
    identifier: '',
    tradeDate: '',
    side: '',
    quantity: '',
    price: '',
  });
  const [sideMap, setSideMap] = useState<Record<string, string>>({
    B: 'BUY',
    S: 'SELL',
    SS: 'SELL_SHORT',
    CR: 'BUY_TO_COVER',
  });

  const canNormalize = !!brokerCsv && !!internalCsv &&
    Object.values(mappingBroker).every((v) => v && v.length > 0) &&
    Object.values(mappingInternal).every((v) => v && v.length > 0);

  const handleNormalize = () => {
    if (!brokerCsv || !internalCsv || !canNormalize) return;
    const b = toCanonicalRows(brokerCsv.data, mappingBroker, sideMap);
    const i = toCanonicalRows(internalCsv.data, mappingInternal, sideMap);
    onNormalized(mappingBroker, b, i);
    setIsNormalized(true);
  };

  // Auto-select headers in order
  useEffect(() => {
    const isEmpty = Object.values(mappingBroker).every((v) => !v);
    if (brokerHeaders.length > 0 && isEmpty) {
      setMappingBroker({
        identifier: brokerHeaders[0] ?? '',
        tradeDate: brokerHeaders[1] ?? '',
        side: brokerHeaders[2] ?? '',
        quantity: brokerHeaders[3] ?? '',
        price: '',
      });
    }
  }, [brokerHeaders]);

  useEffect(() => {
    const isEmpty = Object.values(mappingInternal).every((v) => !v);
    if (internalHeaders.length > 0 && isEmpty) {
      setMappingInternal({
        identifier: internalHeaders[0] ?? '',
        tradeDate: internalHeaders[1] ?? '',
        side: internalHeaders[2] ?? '',
        quantity: internalHeaders[3] ?? '',
        price: '',
      });
    }
  }, [internalHeaders]);

  return (
    <div className="min-h-screen bg-linear-to-b from-green-50 to-green-100 flex flex-col">
      <Header onHome={onHome} />
      <ProgressSteps currentStep={2} onStepChange={onStepChange} />

      <div className="grow max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 md:py-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 mb-4 sm:mb-6">
          <FieldMappingPanel onNormalize={handleNormalize} canNormalize={canNormalize} sideMap={sideMap} setSideMap={setSideMap} />
          <MappingTable
            brokerHeaders={brokerHeaders}
            internalHeaders={internalHeaders}
            mappingBroker={mappingBroker}
            setMappingBroker={setMappingBroker}
            mappingInternal={mappingInternal}
            setMappingInternal={setMappingInternal}
          />
        </div>

        <PreviewSection isNormalized={isNormalized} brokerCsv={brokerCsv} internalCsv={internalCsv} mappingBroker={mappingBroker} mappingInternal={mappingInternal} sideMap={sideMap} />

        {isNormalized && (
          <div className="text-center">
            <Button onClick={onNext} className="px-12">
              Run Reconciliation
            </Button>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}