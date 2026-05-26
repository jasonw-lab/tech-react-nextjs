type EmptyStateProps = {
  title: string;
  description?: string;
  testId?: string;
};

export function EmptyState({ title, description, testId = "empty-state" }: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed bg-background p-8 text-center" data-testid={testId}>
      <p className="font-medium">{title}</p>
      {description ? <p className="mt-2 text-sm text-muted-foreground">{description}</p> : null}
    </div>
  );
}
