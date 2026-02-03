import { useState } from "react";
import { FileCheck, FileExclamationPoint, FileInput, FileOutput } from "lucide-react";
import Button from "../components/Button";
import Footer from "../components/Footer";
import ProgressSteps from "../components/ProgressSteps";
import Header from "../components/Header";
import Modal from "../components/Modal";
import type { ReconRow, ReconSummary } from "../utils/reconcile";
import { downloadCsv } from "../utils/exportCsv";

interface ExportPageProps {
  onHome: () => void;
  onStepChange?: (step: number) => void;
  reconRows: ReconRow[];
  reconSummary: ReconSummary;
}

interface MetricCardProps {
  label: string;
  value: string;
  Icon: any;
}

function MetricCard({ label, value, Icon }: MetricCardProps) {
  return (
    <div className="border border-gray-200 rounded-lg p-4 sm:p-6">
      <div className="flex items-start gap-3 sm:gap-4">
        <Icon className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400 shrink-0" />
        <div className="grow">
          <div className="text-xs sm:text-sm text-gray-600 mb-1">{label}</div>
          <div className="text-2xl sm:text-3xl font-semibold text-green-700">{value}</div>
        </div>
      </div>
    </div>
  );
}

function makeExportMetrics(summary: ReconSummary) {
  return [
    { label: "Exact Matches", value: String(summary.matched), Icon: FileCheck },
    { label: "Mismatches", value: String(summary.mismatched), Icon: FileExclamationPoint  },
    { label: "Missing in Broker", value: String(summary.missing_in_broker), Icon: FileOutput },
    { label: "Missing in Internal", value: String(summary.missing_in_internal), Icon: FileInput  },
  ];
}

function MetricsGrid({ summary }: { summary: ReconSummary }) {
  const metrics = makeExportMetrics(summary);
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
      {metrics.map((metric, index) => (
        <MetricCard key={`metric-${index}-${metric.label}`} label={metric.label} value={metric.value} Icon={metric.Icon} />
      ))}
    </div>
  );
}

function ExportDescription() {
  return (
    <div>
      <h2 className="text-xl sm:text-2xl font-bold mb-2">Export Results</h2>
      <p className="text-sm sm:text-base text-gray-600 mb-6 sm:mb-8">
        This export is a comparison report derived from two uploaded CSVs (broker and internal). It is not the original source files and does not modify source data.
      </p>
    </div>
  );
}

interface ExportOption {
  title: string;
  description: string;
}

const EXPORT_OPTIONS: ExportOption[] = [
  {
    title: "Exceptions Only",
    description: "Exports rows where comparison result is Mismatch, Missing in Broker, Missing in Internal – for daily break review",
  },
  {
    title: "Full Comparison Report",
    description: "Exports all comparison rows including matched and unmatched trades – for audit review",
  },
];

interface ExportOptionsProps { 
  onDownload?: (mode: 'exceptions' | 'full') => void;
  onExitRequest?: () => void;
}

function ExportOptions({ onDownload, onExitRequest }: ExportOptionsProps) {
  const [mode, setMode] = useState<'exceptions' | 'full'>('exceptions');
  return (
    <div className="bg-white rounded-lg p-4 sm:p-6">
      <h3 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6">Export Options</h3>

      <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
        {EXPORT_OPTIONS.map((option, index) => (
          <label key={`option-${index}-${option.title}`} className="flex items-start gap-2 sm:gap-3 cursor-pointer">
            <input
              type="radio"
              name="exportType"
              className="mt-1 w-4 h-4 accent-green-600 shrink-0"
              checked={mode === (index === 0 ? 'exceptions' : 'full')}
              onChange={() => setMode(index === 0 ? 'exceptions' : 'full')}
            />
            <div>
              <div className="text-sm sm:text-base font-medium">{option.title}</div>
              <div className="text-xs sm:text-sm text-gray-600">{option.description}</div>
            </div>
          </label>
        ))}
      </div>

      <Button onClick={() => onDownload?.(mode)} className="w-full mb-3">Download Comparison CSV</Button>
      <Button onClick={onExitRequest} variant="secondary" className="w-full">I'm done here</Button>
    </div>
  );
}

export default function ExportPage({ onHome, onStepChange, reconRows, reconSummary }: ExportPageProps) {
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const handleDownload = (mode: 'exceptions' | 'full') => {
    const rows = mode === 'exceptions' ? reconRows.filter((r) => r.status !== 'matched') : reconRows;
    downloadCsv(`quickrecon-${mode}.csv`, rows);
  };

  const handleExitConfirm = () => {
    setShowExitConfirm(false);
    onHome();
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-green-50 to-green-100 flex flex-col">
      <Header onHome={onHome} />
      <ProgressSteps currentStep={4} onStepChange={onStepChange} />

      <div className="grow max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 md:py-8 w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div className="col-span-1 md:col-span-2 bg-white rounded-lg p-4 sm:p-6">
            <ExportDescription />
            <MetricsGrid summary={reconSummary} />
          </div>

          <ExportOptions onDownload={handleDownload} onExitRequest={() => setShowExitConfirm(true)} />
        </div>
      </div>

      <Footer />

      <Modal
        title="Exit to start?"
        isOpen={showExitConfirm}
        onClose={() => setShowExitConfirm(false)}
        footer={(
          <div className="flex flex-col sm:flex-row gap-3">
            <Button onClick={handleExitConfirm} className="w-full sm:w-auto">Yes, exit</Button>
            <Button onClick={() => setShowExitConfirm(false)} variant="secondary" className="w-full sm:w-auto">Stay here</Button>
          </div>
        )}
      >
        <p className="text-gray-800">Leaving will clear your uploaded files and reconciliation results. Do you want to go back to start?</p>
      </Modal>
    </div>
  );
}