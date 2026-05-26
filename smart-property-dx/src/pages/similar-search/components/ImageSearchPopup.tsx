import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Camera, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { testIds } from "@/shared/constants/testIds";
import type { DemoImage } from "@/entities/property/model/propertyTypes";

// Phase 1: DEMO用固定サンプル画像
export const DEMO_IMAGES: DemoImage[] = [
  {
    demoRef: "demo-highrise-001",
    thumbnailUrl: "/demo/image-search/demo-highrise-001.jpg",
    title: "高層マンション外観",
    description: "都心の高層マンション",
  },
  {
    demoRef: "demo-house-001",
    thumbnailUrl: "/demo/image-search/demo-house-001.jpg",
    title: "戸建住宅外観",
    description: "郊外の戸建住宅",
  },
  {
    demoRef: "demo-commercial-001",
    thumbnailUrl: "/demo/image-search/demo-commercial-001.jpg",
    title: "商業施設外観",
    description: "商業施設",
  },
];

type ImageSearchPopupProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSearch: (demoImage: DemoImage) => void;
};

export function ImageSearchPopup({
  open,
  onOpenChange,
  onSearch,
}: ImageSearchPopupProps) {
  const { t } = useTranslation();
  const [selectedDemoRef, setSelectedDemoRef] = useState<string | null>(null);

  const handleSearch = () => {
    if (selectedDemoRef) {
      const selectedImage = DEMO_IMAGES.find((img) => img.demoRef === selectedDemoRef);
      if (selectedImage) {
        onSearch(selectedImage);
        onOpenChange(false);
        setSelectedDemoRef(null);
      }
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setSelectedDemoRef(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[500px]"
        data-testid={testIds.imageSearchPopup}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            {t("similarSearch.imageSearch")}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <p className="text-sm text-muted-foreground">
            {t("similarSearch.imageSearchDesc")}
          </p>

          {/* Phase 1: 画像アップロードエリアは非表示 */}
          {/* Phase 2 で有効化予定 */}

          {/* DEMO サンプル画像 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">
                {t("similarSearch.demoSampleImages")}
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <div
              className="grid grid-cols-3 gap-3"
              data-testid={testIds.demoImageGrid}
            >
              {DEMO_IMAGES.map((image) => (
                <button
                  key={image.demoRef}
                  type="button"
                  onClick={() => setSelectedDemoRef(image.demoRef)}
                  className={`relative overflow-hidden rounded-lg border-2 transition-all ${
                    selectedDemoRef === image.demoRef
                      ? "border-primary ring-2 ring-primary/20"
                      : "border-border hover:border-primary/50"
                  }`}
                  data-testid={testIds.demoImageCard}
                >
                  <div className="aspect-[4/3] bg-muted">
                    <img
                      src={image.thumbnailUrl}
                      alt={image.title}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        // 画像読み込み失敗時はプレースホルダーを表示
                        (e.target as HTMLImageElement).style.display = "none";
                        (e.target as HTMLImageElement).nextElementSibling?.classList.remove("hidden");
                      }}
                    />
                    <div className="hidden h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
                      <Camera className="h-8 w-8 text-slate-400" />
                    </div>
                  </div>
                  <div className="p-2">
                    <p className="truncate text-xs font-medium">{image.title}</p>
                  </div>
                  {selectedDemoRef === image.demoRef && (
                    <div className="absolute right-1 top-1 rounded-full bg-primary p-1">
                      <Check className="h-3 w-3 text-primary-foreground" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={handleClose}
            data-testid={testIds.popupCloseButton}
          >
            {t("similarSearch.cancel")}
          </Button>
          <Button
            onClick={handleSearch}
            disabled={!selectedDemoRef}
            data-testid={testIds.searchSubmitButton}
          >
            {t("similarSearch.search")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
