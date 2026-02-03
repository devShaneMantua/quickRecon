import { useState } from "react";
import type { CSVFile, FieldMapping } from "./types";
import type { CanonicalRow, ReconRow, ReconSummary } from "./utils/reconcile";
import UploadPage from "./pages/UploadPage";
import NormalizePage from "./pages/NormalizePage";
import ReconciliationPage from "./pages/ReconciliationPage";
import ExportPage from "./pages/ExportPage";

export default function App() {
  const [currentPage, setCurrentPage] = useState(1);
  const [brokerCsv, setBrokerCsv] = useState<CSVFile | null>(null);
  const [internalCsv, setInternalCsv] = useState<CSVFile | null>(null);
  const [brokerCanonical, setBrokerCanonical] = useState<CanonicalRow[]>([]);
  const [internalCanonical, setInternalCanonical] = useState<CanonicalRow[]>([]);
  const [reconRows, setReconRows] = useState<ReconRow[]>([]);
  const [reconSummary, setReconSummary] = useState<ReconSummary>({ matched: 0, mismatched: 0, missing_in_broker: 0, missing_in_internal: 0 });

  const handleGoHome = () => setCurrentPage(1);
  const handleNext = () => setCurrentPage(currentPage + 1);
  const handleStepChange = (step: number) => {
    if (step >= 1 && step <= currentPage) {
      setCurrentPage(step);
    }
  };

  const handleNormalized = (_m: FieldMapping, broker: CanonicalRow[], internal: CanonicalRow[]) => {
    setBrokerCanonical(broker);
    setInternalCanonical(internal);
  };

  const handleSetRecon = (rows: ReconRow[], summary: ReconSummary) => {
    setReconRows(rows);
    setReconSummary(summary);
  };

  const pages = {
    1: <UploadPage onNext={handleNext} onHome={handleGoHome} setBrokerCsv={setBrokerCsv} setInternalCsv={setInternalCsv} />,
    2: <NormalizePage onNext={handleNext} onHome={handleGoHome} brokerCsv={brokerCsv} internalCsv={internalCsv} onNormalized={handleNormalized} onStepChange={handleStepChange} />,
    3: <ReconciliationPage onNext={handleNext} onHome={handleGoHome} brokerCanonical={brokerCanonical} internalCanonical={internalCanonical} onSetRecon={handleSetRecon} onStepChange={handleStepChange} />,
    4: <ExportPage onHome={handleGoHome} reconRows={reconRows} reconSummary={reconSummary} onStepChange={handleStepChange} />,
  };

  return (
    <div className="font-sans">
      {pages[currentPage as keyof typeof pages] || pages[1]}
    </div>
  );
}