import { ListFilter } from "lucide-react";
import { Link } from "react-router-dom";
import type { PropertySummary } from "@/entities/property/model/propertyTypes";

type PropertyMapPanelProps = {
  properties: PropertySummary[];
};

export function PropertyMapPanel({ properties }: PropertyMapPanelProps) {
  return (
    <aside className="min-h-[28rem] rounded-xl border border-gray-200 bg-white shadow-sm p-4 2xl:sticky 2xl:top-20">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#0b1c30]">Map Panel</h2>
        <ListFilter className="h-4 w-4 text-[#64748b]" aria-hidden="true" />
      </div>
      <div className="relative h-[24rem] overflow-hidden rounded-sm border border-gray-100 bg-[#e5eeff]">
        <div className="absolute inset-0 opacity-50 [background-image:linear-gradient(#c6c6cd_1px,transparent_1px),linear-gradient(90deg,#c6c6cd_1px,transparent_1px)] [background-size:36px_36px]" />
        {properties.slice(0, 4).map((property, index) => (
          <Link
            key={property.propertyKey}
            to={`/properties/${property.propertyKey}`}
            className="absolute rounded-md bg-[#131b2e] px-2 py-1 text-xs font-semibold text-white shadow"
            style={{ left: `${18 + index * 17}%`, top: `${22 + (index % 2) * 28}%` }}
          >
            {property.priorityRank ?? "-"}
          </Link>
        ))}
      </div>
    </aside>
  );
}
