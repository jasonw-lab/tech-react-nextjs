import { useTranslation } from "react-i18next";

type LoadingStateProps = {
  label?: string;
  testId?: string;
};

export function LoadingState({ label, testId = "loading-state" }: LoadingStateProps) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-3 rounded-lg border bg-background p-4 text-sm" data-testid={testId}>
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-r-transparent" />
      {label ?? t("common.loading")}
    </div>
  );
}
