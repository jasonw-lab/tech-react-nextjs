import { AlertTriangle, CheckCircle2, DatabaseZap, Download, Loader2, RefreshCw, UploadCloud, XCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { jobs } from "@/shared/mocks/data/phase0Ui";

const statusIcon = {
  SUCCESS: CheckCircle2,
  PARTIAL: AlertTriangle,
  RUNNING: Loader2,
  FAILED: XCircle,
};

const statusStyle = {
  SUCCESS: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]",
  PARTIAL: "border-[#fde68a] bg-[#fffbeb] text-[#b45309]",
  RUNNING: "border-gray-100 bg-[#eff6ff] text-[#1d4ed8]",
  FAILED: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]",
};

const metrics = [
  ["PENDING", "0"],
  ["RUNNING", "1"],
  ["PARTIAL", "4"],
  ["FAILED", "1"],
];

export function BulkJobsPage() {
  const { t } = useTranslation();

  return (
    <section className="mx-auto max-w-[1280px] space-y-5" data-testid="bulk-jobs-page">
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-[0.05em] text-gray-500">{t("jobs.eyebrow")}</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-normal text-[#0b1c30]">{t("jobs.title")}</h1>
            <p className="mt-1 text-sm text-[#45464d]">{t("jobs.description")}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="h-9 rounded-md border-gray-200 bg-white px-3 text-xs font-semibold text-[#0b1c30]">
              <Download className="h-4 w-4" aria-hidden="true" />
              {t("jobs.export")}
            </Button>
            <Button className="h-9 rounded-md bg-[#131b2e] px-3 text-xs font-semibold text-white hover:bg-[#0b1220]">
              <UploadCloud className="h-4 w-4" aria-hidden="true" />
              {t("jobs.newImport")}
            </Button>
          </div>
        </div>
        <div className="grid gap-px bg-gray-100 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map(([label, value]) => (
            <div key={label} className="bg-[#f8f9ff] p-4">
              <p className="text-xs font-medium tracking-[0.05em] text-gray-500">{label}</p>
              <p className="mt-2 text-3xl font-extrabold tracking-normal text-[#0b1c30]">{value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-gray-100 p-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#0b1c30]">{t("jobs.processingHistory")}</h2>
              <p className="mt-1 text-xs text-[#45464d]">{t("jobs.refreshNote")}</p>
            </div>
            <Button variant="outline" className="h-8 w-fit rounded-sm border-gray-200 bg-white px-3 text-xs font-semibold text-[#0b1c30]">
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              {t("jobs.refresh")}
            </Button>
          </div>

          <div className="grid grid-cols-[1fr_7rem_7rem_9rem_5rem] gap-3 border-b border-gray-100 bg-[#f8f9ff] px-4 py-3 text-xs font-medium tracking-[0.05em] text-gray-500 max-lg:hidden">
            <span>{t("jobs.job")}</span>
            <span>{t("jobs.status")}</span>
            <span>{t("jobs.scope")}</span>
            <span>{t("jobs.progress")}</span>
            <span>{t("jobs.errors")}</span>
          </div>

          {jobs.map((job) => {
            const Icon = statusIcon[job.status as keyof typeof statusIcon];
            return (
              <article key={job.ref} className="grid gap-3 border-b border-gray-100 px-4 py-4 text-sm last:border-b-0 hover:bg-[#f8f9ff] lg:grid-cols-[1fr_7rem_7rem_9rem_5rem] lg:items-center">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#0b1c30]">{job.ref}</p>
                  <p className="mt-1 text-xs text-[#45464d]">{t("jobs.owner", { owner: job.owner })} / {job.time}</p>
                </div>
                <span className={`flex w-fit items-center gap-1.5 rounded-sm border px-2 py-1 text-xs font-semibold ${statusStyle[job.status as keyof typeof statusStyle]}`}>
                  <Icon className={job.status === "RUNNING" ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} aria-hidden="true" />
                  {job.status}
                </span>
                <span className="text-[#45464d]">{job.scope}</span>
                <span>
                  <span className="mb-1 block text-xs font-semibold text-[#0b1c30]">{job.progress}</span>
                  <span className="block h-2 rounded-full bg-gray-100">
                    <span className="block h-2 rounded-full bg-[#131b2e]" style={{ width: `${job.progressValue}%` }} />
                  </span>
                </span>
                <span className={job.errors > 0 ? "font-semibold text-[#b91c1c]" : "text-[#45464d]"}>{job.errors}</span>
              </article>
            );
          })}
        </section>

        <aside className="space-y-5">
          <section className="rounded-xl border border-gray-200 bg-white shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#131b2e] text-white">
                <DatabaseZap className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium tracking-[0.05em] text-gray-500">{t("jobs.pipelineHealth")}</p>
                <p className="text-lg font-semibold text-[#0b1c30]">{t("jobs.stable")}</p>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {[
                ["Upload queue", "0 waiting"],
                ["OCR extraction", "1 running"],
                ["Search index", "98% synced"],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between rounded-sm border border-gray-100 bg-[#f8f9ff] px-3 py-2 text-sm">
                  <span className="text-[#45464d]">{label}</span>
                  <span className="font-semibold text-[#0b1c30]">{value}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white shadow-sm p-4">
            <p className="text-xs font-medium tracking-[0.05em] text-gray-500">{t("jobs.latestEvents")}</p>
            {["single-20260428-8842 started", "bulk-20260427-0003 completed with warnings", "bulk-20260426-0008 failed validation"].map((event) => (
              <div key={event} className="mt-3 border-l-2 border-gray-100 pl-3 text-sm leading-6 text-[#0b1c30]">
                {event}
              </div>
            ))}
          </section>
        </aside>
      </div>
    </section>
  );
}
