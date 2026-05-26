import { ArrowUpRight, ClipboardList, FileCheck2, Search, UploadCloud } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PropertyCard } from "@/entities/property/components/PropertyCard";
import { mockProperties } from "@/shared/mocks/data/properties";
import { jobs, reviewItems } from "@/shared/mocks/data/phase0Ui";

export function DashboardPage() {
  const { t } = useTranslation();
  const cards = [
    { label: t("dashboard.monthlyRegistrations"), value: "142", description: t("dashboard.monthlyRegistrationsDescription"), icon: UploadCloud },
    { label: t("dashboard.pendingReviews"), value: "18", description: t("dashboard.pendingReviewsDescription"), icon: ClipboardList },
    { label: t("dashboard.searchFrequency"), value: "4.2k", description: t("dashboard.searchFrequencyDescription"), icon: Search },
  ];

  return (
    <section className="space-y-6" data-testid="dashboard-page">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal text-[#0b1c30]">{t("dashboard.title")}</h1>
          <p className="mt-1 text-sm text-[#45464d]">{t("dashboard.description")}</p>
        </div>
        <Link to="/intake" className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[#131b2e] px-4 text-xs font-semibold tracking-wide text-white">
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          {t("dashboard.newListing")}
        </Link>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {cards.map((card) => (
          <Card key={card.label} className="rounded-xl border border-gray-200 bg-white shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2">
              <CardTitle className="text-xs font-medium tracking-[0.05em] text-gray-500">{card.label}</CardTitle>
              <card.icon className="h-4 w-4 text-gray-400" aria-hidden="true" />
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-3xl font-extrabold tracking-tight text-[#0b1c30]">{card.value}</p>
              <p className="mt-1 text-xs text-gray-500">{card.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#0b1c30]">{t("dashboard.recentlyViewed")}</h2>
            <Link to="/properties" className="text-xs font-semibold text-[#7c839b]">{t("dashboard.viewAll")}</Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {mockProperties.slice(0, 2).map((property) => (
              <PropertyCard key={property.propertyKey} property={property} />
            ))}
          </div>
        </section>
        <aside className="space-y-5">
          <Card className="rounded-xl border border-gray-200 bg-white shadow-sm">
            <CardHeader className="border-b border-gray-100 p-4">
              <CardTitle className="text-lg text-[#0b1c30]">{t("dashboard.agentTodo")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-4">
              {reviewItems.map((item) => (
                <div key={item.key} className="flex items-start gap-3 rounded-sm p-2 text-sm">
                  <FileCheck2 className="mt-0.5 h-4 w-4 text-[#131b2e]" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-[#0b1c30]">{item.title}</p>
                    <p className="text-xs text-[#ba1a1a]">{item.status} / {t("dashboard.due", { age: item.age })}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="rounded-xl border border-gray-200 bg-white shadow-sm">
            <CardHeader className="border-b border-gray-100 p-4">
              <CardTitle className="text-lg text-[#0b1c30]">{t("dashboard.recentJobs")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-4">
              {jobs.slice(0, 3).map((job) => (
                <div key={job.ref} className="flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#0b1c30]">{job.ref}</p>
                    <p className="text-xs text-[#45464d]">{job.scope} / {job.time}</p>
                  </div>
                  <span className="rounded-sm bg-[#e5eeff] px-2 py-1 text-xs font-semibold text-[#0b1c30]">{job.progress}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </aside>
      </div>
    </section>
  );
}
