import { useTranslation } from "react-i18next";

type ErrorStateProps = {
  title?: string;
  message: string;
  testId?: string;
};

export function ErrorState({ title, message, testId = "error-state" }: ErrorStateProps) {
  const { t } = useTranslation();

  return (
    <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4" data-testid={testId}>
      <p className="font-medium text-destructive">{title ?? t("common.errorTitle")}</p>
      <p className="mt-1 text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
