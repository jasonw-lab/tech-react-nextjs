import { Link } from "react-router-dom";
import { Building2, Heart, MapPin, TrainFront } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import type { PropertySummary } from "@/entities/property/model/propertyTypes";
import { areaLabels, formatPrice, typeLabels } from "@/shared/lib/propertyPresentation";

type PropertyCardProps = {
  property: PropertySummary;
};

export function PropertyCard({ property }: PropertyCardProps) {
  const { t } = useTranslation();

  return (
    <Link to={`/properties/${property.propertyKey}`} data-testid="property-card" className="block">
      <Card className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:shadow-md hover:border-gray-300">
        <div className="relative aspect-[16/10] overflow-hidden border-b border-gray-100 bg-[#d3e4fe]">
          {property.thumbnailUrl ? (
            <img src={property.thumbnailUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-slate-400">
              <Building2 className="h-8 w-8" aria-hidden="true" />
            </div>
          )}
          <div className="absolute left-2 top-2 flex gap-1">
            {property.priorityRank ? <span className="rounded-md bg-[#131b2e] px-2 py-1 text-[11px] font-semibold text-white">{t("common.rank", { rank: property.priorityRank })}</span> : null}
            <span className="rounded-md bg-white/90 px-2 py-1 text-[11px] font-medium text-[#0b1c30]">{property.scope === "published" ? t("common.published") : t("common.draft")}</span>
          </div>
          <button type="button" className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full border border-white/60 bg-white/90 text-[#0b1c30] transition-colors hover:bg-white" aria-label={t("common.favorite")}>
            <Heart className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <CardContent className="space-y-3 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#0b1c30]">{property.title ?? property.propertyKey}</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-[#45464d]">
                <MapPin className="h-3 w-3" aria-hidden="true" />
                {areaLabels[property.area] ?? property.area}
              </p>
            </div>
            <p className="shrink-0 text-sm font-bold text-[#0b1c30]">{formatPrice(property.priceJpy)}</p>
          </div>
          <div className="grid grid-cols-2 gap-2 border-t border-gray-100 pt-3 text-xs text-gray-500">
            <span>{typeLabels[property.propertyType] ?? property.propertyType}</span>
            <span className="flex items-center gap-1">
              <TrainFront className="h-3 w-3" aria-hidden="true" />
              {t("common.stationWalk", { minutes: property.stationWalkMin ?? "-" })}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
