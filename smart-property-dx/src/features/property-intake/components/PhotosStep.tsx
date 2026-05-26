import { useCallback, useState } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PhotoFile, PhotoFlag } from "../types";
import { useIntakeStore } from "../intakeStore";
import {
  validateImageFile,
  validatePhotosCount,
  formatFileSize,
} from "../utils/fileValidation";

interface PhotosStepProps {
  onNext: () => void;
  onPrev: () => void;
}

type PhotoSection = {
  flag: PhotoFlag;
  label: string;
  description: string;
  multiple: boolean;
};

const PHOTO_SECTIONS: PhotoSection[] = [
  {
    flag: "main",
    label: "Main（外観）",
    description: "メイン外観写真 1枚（必須推奨）",
    multiple: false,
  },
  {
    flag: "sub",
    label: "Sub（室内等）",
    description: "室内写真・設備写真など 複数可",
    multiple: true,
  },
  {
    flag: "layout",
    label: "Layout（間取り図）",
    description: "間取り図 1枚",
    multiple: false,
  },
];

export function PhotosStep({ onNext, onPrev }: PhotosStepProps) {
  const { photos, addPhotos, removePhoto, keptAssets, removeKeptAsset } =
    useIntakeStore();
  const [errors, setErrors] = useState<string[]>([]);

  const handleFileSelect = useCallback(
    (files: FileList | null, flag: PhotoFlag, multiple: boolean) => {
      if (!files || files.length === 0) return;

      const newErrors: string[] = [];
      const newPhotos: PhotoFile[] = [];

      // 枚数チェック
      const currentCount = photos.length + keptAssets.length;
      const countValidation = validatePhotosCount(currentCount, files.length);
      if (!countValidation.valid) {
        setErrors([countValidation.error!]);
        return;
      }

      // 単一選択の場合、既存を削除
      if (!multiple) {
        const existingPhotos = photos.filter((p) => p.flag === flag);
        existingPhotos.forEach((p) => removePhoto(p.id));
      }

      Array.from(files).forEach((file) => {
        const validation = validateImageFile(file);
        if (!validation.valid) {
          newErrors.push(validation.error!);
          return;
        }

        const previewUrl = URL.createObjectURL(file);
        newPhotos.push({
          id: crypto.randomUUID(),
          file,
          flag,
          previewUrl,
        });
      });

      if (newPhotos.length > 0) {
        addPhotos(newPhotos);
      }
      setErrors(newErrors);
    },
    [photos, keptAssets, addPhotos, removePhoto],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent, flag: PhotoFlag, multiple: boolean) => {
      e.preventDefault();
      handleFileSelect(e.dataTransfer.files, flag, multiple);
    },
    [handleFileSelect],
  );

  const getPhotosForSection = (flag: PhotoFlag) =>
    photos.filter((p) => p.flag === flag);

  const getKeptAssetsForSection = (flag: PhotoFlag) =>
    keptAssets.filter((a) => a.flag === flag);

  const totalPhotos = photos.length + keptAssets.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-[#0b1c30]">
          <ImageIcon className="h-4 w-4" />
          物件写真
        </h3>
        <span className="text-sm text-gray-500">
          {totalPhotos} / 30 枚
        </span>
      </div>

      {errors.length > 0 && (
        <div className="rounded-md bg-red-50 p-3">
          {errors.map((error, i) => (
            <p key={i} className="text-sm text-red-600">
              {error}
            </p>
          ))}
        </div>
      )}

      <div className="space-y-4">
        {PHOTO_SECTIONS.map((section) => {
          const sectionPhotos = getPhotosForSection(section.flag);
          const sectionKeptAssets = getKeptAssetsForSection(section.flag);

          return (
            <div
              key={section.flag}
              className="rounded-lg border border-gray-200 bg-white p-4"
            >
              <div className="mb-3">
                <h4 className="text-sm font-medium text-[#0b1c30]">
                  {section.label}
                </h4>
                <p className="text-xs text-gray-500">{section.description}</p>
              </div>

              {/* サムネイルプレビュー */}
              {(sectionPhotos.length > 0 || sectionKeptAssets.length > 0) && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {/* 保持アセット（修正再提出用） */}
                  {sectionKeptAssets.map((asset) => (
                    <div
                      key={asset.assetKey}
                      className="relative h-20 w-20 rounded-md bg-gray-100"
                    >
                      <div className="flex h-full items-center justify-center text-xs text-gray-500">
                        {asset.fileName}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeKeptAsset(asset.assetKey)}
                        className="absolute -right-1 -top-1 rounded-full bg-red-500 p-0.5 text-white hover:bg-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <span className="absolute bottom-0 left-0 right-0 bg-blue-500 px-1 text-center text-[10px] text-white">
                        保持
                      </span>
                    </div>
                  ))}

                  {/* 新規写真 */}
                  {sectionPhotos.map((photo) => (
                    <div
                      key={photo.id}
                      className="relative h-20 w-20 overflow-hidden rounded-md"
                    >
                      <img
                        src={photo.previewUrl}
                        alt={photo.file.name}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(photo.id)}
                        className="absolute -right-1 -top-1 rounded-full bg-red-500 p-0.5 text-white hover:bg-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <span className="absolute bottom-0 left-0 right-0 truncate bg-black/60 px-1 text-[10px] text-white">
                        {formatFileSize(photo.file.size)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* ドロップエリア */}
              <div
                onDrop={(e) => handleDrop(e, section.flag, section.multiple)}
                onDragOver={(e) => e.preventDefault()}
                className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-4 transition-colors hover:border-gray-400"
              >
                <Upload className="mb-1 h-5 w-5 text-gray-400" />
                <p className="text-xs text-gray-500">
                  ドロップ または
                </p>
                <label className="mt-1 cursor-pointer">
                  <span className="text-xs font-medium text-[#131b2e] underline">
                    ファイル選択
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png"
                    multiple={section.multiple}
                    onChange={(e) =>
                      handleFileSelect(e.target.files, section.flag, section.multiple)
                    }
                    className="hidden"
                  />
                </label>
              </div>
              <p className="mt-1 text-xs text-gray-400">
                JPG / PNG、80MB以下
              </p>
            </div>
          );
        })}
      </div>

      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={onPrev}>
          戻る
        </Button>
        <Button
          type="button"
          onClick={onNext}
          className="bg-[#131b2e] hover:bg-[#0b1220]"
        >
          次へ: 関連文書
        </Button>
      </div>
    </div>
  );
}
