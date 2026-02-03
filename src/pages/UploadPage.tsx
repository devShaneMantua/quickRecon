import { ShieldQuestionMark, FileUp } from "lucide-react";
import { useRef, useState } from "react";
import type { CSVFile } from "../types";
import { parseCsvFile } from "../utils/parseCsv";
import quickReconLogo from "../assets/quickReconLogo.png";
import Button from "../components/Button";
import Footer from "../components/Footer";
import Header from "../components/Header";

interface UploadPageProps {
  onNext: () => void;
  onHome: () => void;
  setBrokerCsv: (csv: CSVFile) => void;
  setInternalCsv: (csv: CSVFile) => void;
}

interface UploadAreaProps {
  type: "broker" | "internal";
  dragOver: string | null;
  onBrowseClick: (type: "broker" | "internal") => void;
  onDragOver: (e: React.DragEvent, type: string) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent, type: "broker" | "internal") => void;
  inputRef: React.RefObject<HTMLInputElement>;
  onFileSelect: (type: "broker" | "internal", files: FileList) => void;
  fileName?: string | null;
}

function UploadArea({
  type,
  dragOver,
  onBrowseClick,
  onDragOver,
  onDragLeave,
  onDrop,
  inputRef,
  onFileSelect,
  fileName,
}: UploadAreaProps) {
  const title = type === "broker" ? "Broker CSV File" : "Internal CSV File";
  const isDragOver = dragOver === type;

  return (
    <div
      className={`border-2 border-dashed rounded-lg p-6 sm:p-8 md:p-12 text-center bg-white cursor-pointer transition-all ${
        isDragOver
          ? "border-green-500 bg-green-50 ring-2 ring-green-300"
          : "border-gray-300 hover:border-green-400"
      }`}
      onClick={() => onBrowseClick(type)}
      onDragOver={(e) => onDragOver(e, type)}
      onDragLeave={onDragLeave}
      onDrop={(e) => onDrop(e, type)}
    >
      <FileUp className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 text-gray-400 mx-auto mb-3 sm:mb-4" strokeWidth={1} />
      <h3 className="text-lg sm:text-xl font-semibold mb-2">{title}</h3>
      {fileName ? (
        <p className="text-gray-700 text-xs sm:text-sm mb-4 sm:mb-6 break-all px-2">Selected: <span className="font-medium">{fileName}</span></p>
      ) : (
        <p className="text-gray-500 text-xs sm:text-sm mb-4 sm:mb-6">Drag CSV here or click to upload</p>
      )}
      <Button variant="secondary">{fileName ? 'Change File' : 'Browse Files'}</Button>
      <input
        ref={inputRef as React.RefObject<HTMLInputElement>}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => e.target.files && onFileSelect(type, e.target.files)}
      />
    </div>
  );
}

function InfoSection() {
  return (
    <div className="bg-white rounded-lg p-4 sm:p-6 mb-4 sm:mb-6">
      <div className="flex items-start gap-2 sm:gap-3">
        <ShieldQuestionMark className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500 shrink-0 mt-1" strokeWidth={1.5} />
        <div>
          <p className="text-sm sm:text-base text-gray-700">
            <span className="font-semibold">
              QuickRecon is a{" "}
              <span className="text-green-600">trade comparison tool</span>
            </span>{" "}
            that highlights differences between broker and internal trade files.
          </p>
          <p className="text-gray-600 text-xs sm:text-sm mt-2">
            Your file data is processed locally in your browser's RAM. If browser
            is refreshed, everything disappears. Files remain entirely private and
            secure.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function UploadPage({ onNext, onHome, setBrokerCsv, setInternalCsv }: UploadPageProps) {
  const brokerInputRef = useRef<HTMLInputElement>(null);
  const internalInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [haveBroker, setHaveBroker] = useState(false);
  const [haveInternal, setHaveInternal] = useState(false);
  const [brokerFileName, setBrokerFileName] = useState<string | null>(null);
  const [internalFileName, setInternalFileName] = useState<string | null>(null);

  const handleFileSelect = async (type: "broker" | "internal", files: FileList) => {
    const file = files[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv')) {
      alert('Please upload a CSV file only (.csv extension required)');
      return;
    }

    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      alert('File size exceeds 50MB limit. Please upload a smaller file.');
      return;
    }

    try {
      const parsed = await parseCsvFile(file);
      
      if (!parsed.headers || parsed.headers.length === 0) {
        alert('CSV file must contain header row');
        return;
      }
      
      if (!parsed.data || parsed.data.length === 0) {
        alert('CSV file must contain at least one data row');
        return;
      }

      if (type === "broker") {
        setBrokerCsv(parsed);
        setHaveBroker(true);
        setBrokerFileName(file.name);
      } else {
        setInternalCsv(parsed);
        setHaveInternal(true);
        setInternalFileName(file.name);
      }
    } catch (e) {
      console.error("Failed to parse CSV", e);
      alert("Failed to parse CSV. Please ensure it's a valid CSV file with proper formatting.");
    }
  };

  const handleBrowseClick = (type: "broker" | "internal") => {
    const ref = type === "broker" ? brokerInputRef : internalInputRef;
    ref.current?.click();
  };

  const handleDragOver = (e: React.DragEvent, type: string) => {
    e.preventDefault();
    setDragOver(type);
  };

  const handleDragLeave = () => {
    setDragOver(null);
  };

  const handleDrop = (e: React.DragEvent, type: "broker" | "internal") => {
    e.preventDefault();
    setDragOver(null);
    if (e.dataTransfer.files.length > 0) {
      handleFileSelect(type, e.dataTransfer.files);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-green-50 to-green-100 flex flex-col w-full">
      <Header onHome={onHome} />

      <div className="grow mx-auto px-4 sm:px-6 py-4 sm:py-6 md:py-8 w-full max-w-4xl">
        <div className="text-center mb-6 sm:mb-8 flex justify-center">
          <button
            onClick={onHome}
            className="cursor-pointer hover:opacity-80 transition-opacity"
          >
            <img src={quickReconLogo} alt="QuickRecon" className="h-16 sm:h-20" />
          </button>
        </div>

        <InfoSection />

        <div className="grid grid-cols-2 gap-6 mb-8">
          <UploadArea
            type="broker"
            dragOver={dragOver}
            onBrowseClick={handleBrowseClick}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            inputRef={brokerInputRef as React.RefObject<HTMLInputElement>}
            onFileSelect={handleFileSelect}
            fileName={brokerFileName}
          />

          <UploadArea
            type="internal"
            dragOver={dragOver}
            onBrowseClick={handleBrowseClick}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            inputRef={internalInputRef as React.RefObject<HTMLInputElement>}
            onFileSelect={handleFileSelect}
            fileName={internalFileName}
          />
        </div>

        <div className="text-center">
          <Button onClick={onNext} disabled={!(haveBroker && haveInternal)}>
            {haveBroker && haveInternal ? "Proceed to Mapping" : "Upload both CSVs to continue"}
          </Button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
