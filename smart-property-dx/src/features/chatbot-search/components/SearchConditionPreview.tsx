import { MapPin, Banknote, Home, Train } from "lucide-react";
import type { SearchCondition } from "../types/chatbotTypes";
import { testIds } from "@/shared/constants/testIds";
import { areaLabels, typeLabels, formatPrice } from "@/shared/lib/propertyPresentation";

type SearchConditionPreviewProps = {
  condition: SearchCondition;
};

export function SearchConditionPreview({ condition }: SearchConditionPreviewProps) {
  const items = condition.searchItems;
  if (!items && !condition.keyword) {
    return null;
  }

  const badges: Array<{ icon: typeof MapPin; label: string }> = [];

  // エリア
  if (items?.area && items.area.length > 0) {
    const areaNames = items.area
      .map((code) => areaLabels[code] ?? code)
      .join(", ");
    badges.push({ icon: MapPin, label: areaNames });
  }

  // 価格
  if (items?.priceJpyMin || items?.priceJpyMax) {
    let priceLabel = "";
    if (items.priceJpyMin && items.priceJpyMax) {
      priceLabel = `${formatPrice(items.priceJpyMin)}〜${formatPrice(items.priceJpyMax)}`;
    } else if (items.priceJpyMax) {
      priceLabel = `${formatPrice(items.priceJpyMax)}以下`;
    } else if (items.priceJpyMin) {
      priceLabel = `${formatPrice(items.priceJpyMin)}以上`;
    }
    if (priceLabel) {
      badges.push({ icon: Banknote, label: priceLabel });
    }
  }

  // 物件種別
  if (items?.propertyType && items.propertyType.length > 0) {
    const typeNames = items.propertyType
      .map((type) => typeLabels[type] ?? type)
      .join(", ");
    badges.push({ icon: Home, label: typeNames });
  }

  // 駅徒歩
  if (items?.stationWalkMax) {
    badges.push({ icon: Train, label: `徒歩${items.stationWalkMax}分以内` });
  }

  // キーワード（間取りなど）
  if (condition.keyword) {
    badges.push({ icon: Home, label: condition.keyword });
  }

  if (badges.length === 0) {
    return null;
  }

  return (
    <div
      className="mt-1 flex flex-wrap gap-1"
      data-testid={testIds.chatSearchConditionPreview}
    >
      {badges.map((badge, index) => {
        const Icon = badge.icon;
        return (
          <span
            key={index}
            className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700"
          >
            <Icon className="h-3 w-3" aria-hidden="true" />
            {badge.label}
          </span>
        );
      })}
    </div>
  );
}
