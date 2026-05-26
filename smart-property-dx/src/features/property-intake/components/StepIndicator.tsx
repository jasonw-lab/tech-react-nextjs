import { Check } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { IntakeStep } from "../types";

interface Step {
  id: IntakeStep;
  label: string;
}

const STEPS: Step[] = [
  { id: 1, label: "メタ情報" },
  { id: 2, label: "写真" },
  { id: 3, label: "関連文書" },
  { id: 4, label: "確認" },
];

interface StepIndicatorProps {
  currentStep: IntakeStep;
  onStepClick?: (step: IntakeStep) => void;
  completedSteps?: IntakeStep[];
}

export function StepIndicator({
  currentStep,
  onStepClick,
  completedSteps = [],
}: StepIndicatorProps) {
  return (
    <nav aria-label="ステップナビゲーション">
      <ol className="flex items-center justify-between md:justify-start md:gap-8">
        {STEPS.map((step, index) => {
          const isActive = step.id === currentStep;
          const isCompleted = completedSteps.includes(step.id) || step.id < currentStep;
          const isClickable = step.id <= currentStep || completedSteps.includes(step.id);

          return (
            <li key={step.id} className="flex items-center">
              <button
                type="button"
                onClick={() => isClickable && onStepClick?.(step.id)}
                disabled={!isClickable}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive && "bg-[#131b2e] text-white",
                  !isActive && isCompleted && "text-[#131b2e] hover:bg-gray-100",
                  !isActive && !isCompleted && "text-gray-400 cursor-not-allowed",
                )}
                aria-current={isActive ? "step" : undefined}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold",
                    isActive && "bg-white text-[#131b2e]",
                    !isActive && isCompleted && "bg-[#131b2e] text-white",
                    !isActive && !isCompleted && "border border-gray-300 text-gray-400",
                  )}
                >
                  {isCompleted && !isActive ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    step.id
                  )}
                </span>
                <span className="hidden sm:inline">{step.label}</span>
              </button>
              {index < STEPS.length - 1 && (
                <div
                  className={cn(
                    "mx-2 hidden h-px w-8 md:block",
                    step.id < currentStep ? "bg-[#131b2e]" : "bg-gray-200",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
