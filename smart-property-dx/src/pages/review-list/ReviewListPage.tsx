import { CheckCircle2, Clock, FileCheck2, MessageSquareText, Search, ShieldAlert, XCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { reviewItems } from "@/shared/mocks/data/phase0Ui";

const statusClass = {
  PENDING: "border-[#fde68a] bg-[#fffbeb] text-[#b45309]",
  REJECTED: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]",
};

export function ReviewListPage() {
  const { t } = useTranslation();
  const activeItem = reviewItems[0];
  const reviewMetrics = [
    { label: t("reviews.pending"), value: "18", icon: Clock },
    { label: t("reviews.approvedThisMonth"), value: "24", icon: CheckCircle2 },
    { label: t("reviews.rejected"), value: "3", icon: XCircle },
  ];

  return (
    <section className="mx-auto max-w-[1280px] space-y-5" data-testid="review-list-page">
      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white shadow-sm p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-[0.05em] text-gray-500">{t("reviews.eyebrow")}</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-normal text-[#0b1c30]">{t("reviews.title")}</h1>
          <p className="mt-1 text-sm text-[#45464d]">{t("reviews.description")}</p>
        </div>
        <Button className="h-9 w-fit rounded-md bg-[#131b2e] px-3 text-xs font-semibold text-white hover:bg-[#0b1220]">
          <MessageSquareText className="h-4 w-4" aria-hidden="true" />
          {t("reviews.openMemo")}
        </Button>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {reviewMetrics.map((metric) => (
          <div key={metric.label} className="rounded-xl border border-gray-200 bg-white shadow-sm p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium tracking-[0.05em] text-gray-500">{metric.label}</p>
              <metric.icon className="h-4 w-4 text-[#64748b]" aria-hidden="true" />
            </div>
            <p className="mt-3 text-3xl font-extrabold tracking-normal text-[#0b1c30]">{metric.value}</p>
          </div>
        ))}
      </div>

      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="min-w-0 rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="grid gap-3 border-b border-gray-100 p-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
            <div className="flex min-w-0 items-center gap-2 rounded-sm border border-gray-200 bg-[#f8f9ff] px-3 py-2">
              <Search className="h-4 w-4 shrink-0 text-[#64748b]" aria-hidden="true" />
              <Input className="h-6 border-0 bg-transparent p-0 text-sm shadow-none focus-visible:ring-0" placeholder={t("reviews.searchPlaceholder")} />
            </div>
            <div className="flex flex-wrap gap-2">
              {["All", "Pending", "Rejected", "Rank S"].map((filter) => (
                <button key={filter} type="button" className="h-8 rounded-xl border border-gray-200 bg-white shadow-sm px-3 text-xs font-semibold text-[#0b1c30] hover:bg-[#f8f9ff]">
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-[1fr_6rem_5rem_5rem_7rem] gap-3 border-b border-gray-100 bg-[#f8f9ff] px-4 py-3 text-xs font-medium tracking-[0.05em] text-gray-500 max-lg:hidden">
            <span>{t("reviews.property")}</span>
            <span>{t("reviews.status")}</span>
            <span>{t("reviews.rank")}</span>
            <span>{t("reviews.age")}</span>
            <span>{t("reviews.assignee")}</span>
          </div>

          {reviewItems.map((item, index) => (
            <article key={item.key} className={index === 0 ? "grid gap-3 border-b border-gray-100 bg-[#f8f9ff] px-4 py-4 text-sm last:border-b-0 lg:grid-cols-[1fr_6rem_5rem_5rem_7rem] lg:items-center" : "grid gap-3 border-b border-gray-100 px-4 py-4 text-sm last:border-b-0 hover:bg-[#f8f9ff] lg:grid-cols-[1fr_6rem_5rem_5rem_7rem] lg:items-center"}>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-[#0b1c30]">{item.title}</p>
                  {item.issueCount > 0 && (
                    <span className="rounded-sm border border-[#fecaca] bg-[#fef2f2] px-1.5 py-0.5 text-[11px] font-semibold text-[#b91c1c]">
                      {t("reviews.issue", { count: item.issueCount })}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#45464d]">{item.key} / {item.channel} / {t("reviews.updated", { date: item.updatedAt })}</p>
              </div>
              <span className={`w-fit rounded-sm border px-2 py-1 text-xs font-semibold ${statusClass[item.status as keyof typeof statusClass] ?? "border-gray-100 bg-[#f8f9ff] text-[#0b1c30]"}`}>{item.status}</span>
              <span className="text-[#0b1c30]">Rank {item.rank}</span>
              <span className="text-[#45464d]">{item.age}</span>
              <span className="text-[#45464d]">{item.assignee}</span>
            </article>
          ))}
        </section>

        <aside className="space-y-5">
          <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 p-4">
              <p className="text-xs font-medium tracking-[0.05em] text-gray-500">{t("reviews.activeMemo")}</p>
              <h2 className="mt-2 text-lg font-semibold text-[#0b1c30]">{activeItem.title}</h2>
              <p className="mt-1 text-xs text-[#45464d]">{activeItem.key} / {t("reviews.assignedTo", { assignee: activeItem.assignee })}</p>
            </div>
            <div className="space-y-3 p-4">
              <div className="rounded-sm border border-[#fde68a] bg-[#fffbeb] p-3">
                <div className="flex items-start gap-2">
                  <ShieldAlert className="mt-0.5 h-4 w-4 text-[#b45309]" aria-hidden="true" />
                  <p className="text-sm leading-6 text-[#92400e]">{t("reviews.warning")}</p>
                </div>
              </div>
              {["価格根拠を確認", "添付PDFの抽出結果を確認", "公開範囲を営業部へ確認"].map((task) => (
                <div key={task} className="flex items-center gap-3 rounded-sm border border-gray-100 bg-[#f8f9ff] p-3 text-sm text-[#0b1c30]">
                  <FileCheck2 className="h-4 w-4 text-[#64748b]" aria-hidden="true" />
                  {task}
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white shadow-sm p-4">
            <p className="text-xs font-medium tracking-[0.05em] text-gray-500">{t("reviews.decision")}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="outline" className="h-9 rounded-md border-gray-200 text-xs font-semibold text-[#0b1c30]">{t("reviews.return")}</Button>
              <Button className="h-9 rounded-md bg-[#131b2e] text-xs font-semibold text-white hover:bg-[#0b1220]">{t("reviews.approve")}</Button>
            </div>
          </section>
        </aside>
      </div>
    </section>
  );
}
