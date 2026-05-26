import { useState } from "react";
import { AlertTriangle, CheckCircle, FileText, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useIntakeStore } from "../intakeStore";
import { AREA_OPTIONS, PROPERTY_TYPE_OPTIONS, DOC_TYPE_OPTIONS } from "../types";
import type { PropertyMetaForm } from "../types";
import { submitProperty } from "../intakeApi";
import { ApiError } from "@/shared/api/apiError";

interface ConfirmStepProps {
  onPrev: () => void;
  onSuccess: () => void;
}

export function ConfirmStep({ onPrev, onSuccess }: ConfirmStepProps) {
  const {
    meta,
    photos,
    documents,
    keptAssets,
    keptDocs,
    isResubmitMode,
    resubmitPropertyKey,
    resubmitVersion,
    privacyConfirmed,
    setPrivacyConfirmed,
    isSubmitting,
    setSubmitting,
    uploadProgress,
    setUploadProgress,
    setResult,
    setError,
    setFieldErrors,
  } = useIntakeStore();

  const [localError, setLocalError] = useState<string | null>(null);

  const areaLabel =
    AREA_OPTIONS.find((a) => a.value === meta.area)?.label || meta.area;
  const propertyTypeLabel =
    PROPERTY_TYPE_OPTIONS.find((p) => p.value === meta.propertyType)?.label ||
    meta.propertyType;

  const mainPhotos = photos.filter((p) => p.flag === "main").length +
    keptAssets.filter((a) => a.flag === "main").length;
  const subPhotos = photos.filter((p) => p.flag === "sub").length +
    keptAssets.filter((a) => a.flag === "sub").length;
  const layoutPhotos = photos.filter((p) => p.flag === "layout").length +
    keptAssets.filter((a) => a.flag === "layout").length;
  const totalPhotos = photos.length + keptAssets.length;
  const totalDocs = documents.length + keptDocs.length;

  // 文書種別ごとのカウント
  const docTypeCounts = [...documents, ...keptDocs].reduce(
    (acc, doc) => {
      const type = doc.docType;
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );
  const docTypeLabels = Object.entries(docTypeCounts)
    .map(([type, count]) => {
      const label = DOC_TYPE_OPTIONS.find((o) => o.value === type)?.label || type;
      return `${label}${count > 1 ? ` x${count}` : ""}`;
    })
    .join(" / ");

  const handleSubmit = async () => {
    if (!privacyConfirmed) return;

    setLocalError(null);
    setError(null);
    setFieldErrors({});
    setSubmitting(true);
    setUploadProgress(0);

    try {
      const response = await submitProperty({
        meta: meta as PropertyMetaForm,
        photos,
        documents,
        resubmitPropertyKey,
        resubmitVersion,
        keptAssets,
        keptDocs,
        onProgress: setUploadProgress,
      });

      setResult(response);
      onSuccess();
    } catch (error) {
      console.error("Submit error:", error);

      if (error instanceof ApiError) {
        const status = error.status;
        const errorCode = error.errorCode;

        switch (status) {
          case 400:
            if (errorCode === "INVALID_CSV_SCHEMA") {
              setLocalError("入力データの形式が正しくありません。");
            } else if (errorCode === "INVALID_MIME") {
              setLocalError("対応していないファイル形式が含まれています。");
            } else {
              setLocalError(error.message || "入力内容にエラーがあります。");
            }
            break;
          case 401:
            setLocalError("認証が切れました。再度ログインしてください。");
            // ローカル保存してリダイレクト
            useIntakeStore.getState().saveDraft();
            window.location.href = "/login";
            return;
          case 403:
            setLocalError("個別登録権限がありません。");
            break;
          case 409:
            if (errorCode === "VERSION_MISMATCH") {
              // VERSION_MISMATCH は ResultModal で処理
              setError("VERSION_MISMATCH");
            } else if (errorCode === "INVALID_STATE_TRANSITION") {
              setLocalError("この物件は現在の状態では更新できません。");
            } else {
              setLocalError("他のユーザーが更新中です。しばらく待ってから再試行してください。");
            }
            break;
          case 413:
            setLocalError("ファイルサイズが大きすぎます。80MB以下のファイルを使用してください。");
            break;
          case 429:
            setLocalError("短時間に登録が集中しています。しばらくお待ちください。");
            break;
          case 500:
          default:
            setLocalError("サーバーエラーが発生しました。再試行してください。");
        }
      } else {
        setLocalError("ネットワークエラーが発生しました。接続を確認してください。");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const formatPrice = (price?: number) => {
    if (!price) return "-";
    return new Intl.NumberFormat("ja-JP").format(price) + "円";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <CheckCircle className="h-5 w-5 text-[#131b2e]" />
        <h3 className="text-lg font-semibold text-[#0b1c30]">確認</h3>
      </div>

      <p className="text-sm text-gray-600">
        以下の内容で{isResubmitMode ? "修正再提出" : "個別登録"}します（下書きインデックスへ投入されます）
      </p>

      {/* サマリ */}
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-gray-500">エリア</p>
            <p className="text-sm text-[#0b1c30]">{areaLabel || "-"}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">物件種別</p>
            <p className="text-sm text-[#0b1c30]">{propertyTypeLabel || "-"}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">価格</p>
            <p className="text-sm text-[#0b1c30]">{formatPrice(meta.price)}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">間取り</p>
            <p className="text-sm text-[#0b1c30]">{meta.layout || "-"}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">専有面積</p>
            <p className="text-sm text-[#0b1c30]">
              {meta.exclusiveArea ? `${meta.exclusiveArea}㎡` : "-"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">駅徒歩</p>
            <p className="text-sm text-[#0b1c30]">
              {meta.walkingMinutes ? `${meta.walkingMinutes}分` : "-"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">築年月</p>
            <p className="text-sm text-[#0b1c30]">{meta.builtYearMonth || "-"}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">掲載年</p>
            <p className="text-sm text-[#0b1c30]">{meta.listedYear || "-"}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs font-medium text-gray-500">所在地</p>
            <p className="text-sm text-[#0b1c30]">{meta.address || "-"}</p>
          </div>
        </div>
      </div>

      {/* 写真・文書カウント */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4">
          <ImageIcon className="h-5 w-5 text-gray-400" />
          <div>
            <p className="text-sm font-medium text-[#0b1c30]">
              写真: {totalPhotos}件
            </p>
            <p className="text-xs text-gray-500">
              Main {mainPhotos} / Sub {subPhotos} / Layout {layoutPhotos}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4">
          <FileText className="h-5 w-5 text-gray-400" />
          <div>
            <p className="text-sm font-medium text-[#0b1c30]">
              文書: {totalDocs}件
            </p>
            <p className="text-xs text-gray-500">
              {docTypeLabels || "なし"}
            </p>
          </div>
        </div>
      </div>

      {/* 投入先 */}
      <div className="rounded-lg bg-blue-50 p-3">
        <p className="text-sm text-blue-800">
          投入先: <span className="font-medium">下書き (Draft)</span>
        </p>
      </div>

      {/* ブラウザ閉じるとファイル選択は失われる注意 */}
      <div className="flex items-start gap-2 rounded-md bg-gray-50 p-3 text-sm text-gray-600">
        <AlertTriangle className="h-4 w-4 shrink-0 text-gray-400 mt-0.5" />
        <span>
          ブラウザを閉じるとファイル選択は失われます。再度ファイルを選び直してください。
        </span>
      </div>

      {/* 個人情報確認チェック */}
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0 text-yellow-600" />
          <div className="space-y-2">
            <p className="text-sm font-medium text-yellow-800">
              個人情報（所有者情報・連絡先等）は登録しないでください
            </p>
            <div className="flex items-center gap-2">
              <Checkbox
                id="privacy-confirm"
                checked={privacyConfirmed}
                onCheckedChange={(checked) =>
                  setPrivacyConfirmed(checked === true)
                }
              />
              <Label
                htmlFor="privacy-confirm"
                className="text-sm text-yellow-800 cursor-pointer"
              >
                上記を確認しました
              </Label>
            </div>
          </div>
        </div>
      </div>

      {/* エラー表示 */}
      {localError && (
        <div className="rounded-md bg-red-50 p-3">
          <p className="text-sm text-red-600">{localError}</p>
        </div>
      )}

      {/* アップロード進捗 */}
      {isSubmitting && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">アップロード中...</span>
            <span className="font-medium text-[#131b2e]">{uploadProgress}%</span>
          </div>
          <Progress value={uploadProgress} className="h-2" />
        </div>
      )}

      {/* アクションボタン */}
      <div className="flex justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={onPrev}
          disabled={isSubmitting}
        >
          戻って修正
        </Button>
        <Button
          type="button"
          onClick={handleSubmit}
          disabled={!privacyConfirmed || isSubmitting}
          className="bg-[#131b2e] hover:bg-[#0b1220] disabled:opacity-50"
        >
          {isSubmitting ? "送信中..." : "登録実行"}
        </Button>
      </div>
    </div>
  );
}
