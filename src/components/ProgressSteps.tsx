import { FileText, Upload, Download, TextSearch } from "lucide-react";

interface ProgressStepsProps {
  currentStep: number;
  onStepChange?: (step: number) => void;
}

interface Step {
  id: number;
  label: string;
  icon: React.ComponentType<{ className: string }>;
}

const STEPS: Step[] = [
  { id: 1, label: "Upload", icon: Upload },
  { id: 2, label: "Normalize", icon: FileText },
  { id: 3, label: "Reconciliation", icon: TextSearch },
  { id: 4, label: "Export", icon: Download },
];

function StepCircle({
  step,
  isActive,
  isCompleted,
  canNavigate,
  onClick,
}: {
  step: Step;
  isActive: boolean;
  isCompleted: boolean;
  canNavigate: boolean;
  onClick?: () => void;
}) {
  const Icon = step.icon;
  const bgColor = isActive ? "bg-green-600" : isCompleted ? "bg-green-500" : "bg-gray-300";
  const textColor = isActive ? "text-green-700" : "text-gray-500";
  const ring = canNavigate ? "hover:ring-2 hover:ring-green-200 cursor-pointer" : "cursor-not-allowed";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!canNavigate}
      className="flex flex-col items-center gap-1 sm:gap-2 shrink-0 bg-transparent border-0 p-0"
    >
      <div className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center transition-colors shadow-md ${ring} ${bgColor}`}>
        <Icon className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-white" />
      </div>
      <span className={`text-xs sm:text-sm font-medium text-center whitespace-nowrap ${textColor}`}>
        {step.label}
      </span>
    </button>
  );
}

function Connector({ isCompleted }: { isCompleted: boolean }) {
  const bgColor = isCompleted ? "bg-green-500" : "bg-gray-300";
  return <div className={`w-8 sm:w-12 md:w-16 h-1 shrink-0 ${bgColor}`} />;
}

export default function ProgressSteps({ currentStep, onStepChange }: ProgressStepsProps) {
  return (
    <div className="w-full flex justify-center items-center gap-2 sm:gap-3 md:gap-4 py-4 sm:py-6 md:py-8 px-3 sm:px-4 bg-green-50 flex-wrap">
      {STEPS.map((step, index) => {
        const isActive = currentStep === step.id;
        const isCompleted = currentStep > step.id;
        const canNavigate = Boolean(onStepChange) && step.id <= currentStep;

        return (
          <div key={`step-${step.id}`} className="flex items-center gap-4">
            <StepCircle
              step={step}
              isActive={isActive}
              isCompleted={isCompleted}
              canNavigate={canNavigate}
              onClick={canNavigate ? () => onStepChange?.(step.id) : undefined}
            />
            {index < STEPS.length - 1 && <Connector isCompleted={isCompleted} />}
          </div>
        );
      })}
    </div>
  );
}
