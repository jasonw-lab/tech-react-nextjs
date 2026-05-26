import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Save, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useIntakeStore,
  StepIndicator,
  MetaInfoStep,
  PhotosStep,
  DocumentsStep,
  ConfirmStep,
  ResultModal,
} from "@/features/property-intake";

const AUTO_SAVE_INTERVAL = 30000; // 30秒

export function PropertyIntakePage() {
  const [searchParams] = useSearchParams();
  const [showResultModal, setShowResultModal] = useState(false);

  const {
    step,
    setStep,
    nextStep,
    prevStep,
    isResubmitMode,
    setResubmitMode,
    loadDraft,
    saveDraft,
    lastSavedAt,
    result,
    error,
  } = useIntakeStore();

  const autoSaveRef = useRef<NodeJS.Timeout | null>(null);

  // 修正再提出モードの初期化
  useEffect(() => {
    const mode = searchParams.get("mode");
    const propertyKey = searchParams.get("propertyKey");
    const version = searchParams.get("version");

    if (mode === "resubmit" && propertyKey && version) {
      setResubmitMode(propertyKey, parseInt(version, 10));
      // TODO: 既存データの読み込み（API連携時に実装）
    } else {
      // 新規登録モード: ローカルドラフトを読み込む
      loadDraft();
    }
  }, [searchParams, setResubmitMode, loadDraft]);

  // 自動保存
  useEffect(() => {
    autoSaveRef.current = setInterval(() => {
      saveDraft();
    }, AUTO_SAVE_INTERVAL);

    return () => {
      if (autoSaveRef.current) {
        clearInterval(autoSaveRef.current);
      }
    };
  }, [saveDraft]);

  // 離脱防止
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  // 結果モーダル表示
  useEffect(() => {
    if (result || error === "VERSION_MISMATCH") {
      setShowResultModal(true);
    }
  }, [result, error]);

  const handleStepClick = (targetStep: 1 | 2 | 3 | 4) => {
    // 現在のステップ以前のみクリック可能
    if (targetStep <= step) {
      setStep(targetStep);
    }
  };

  const handleManualSave = () => {
    saveDraft();
  };

  const formatLastSaved = () => {
    if (!lastSavedAt) return null;
    const saved = new Date(lastSavedAt);
    const now = new Date();
    const diffMs = now.getTime() - saved.getTime();
    const diffMin = Math.floor(diffMs / 60000);

    if (diffMin < 1) return "たった今";
    if (diffMin < 60) return `${diffMin}分前`;
    return saved.toLocaleTimeString("ja-JP", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <section className="space-y-6" data-testid="property-intake-page">
      {/* ヘッダー */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-gray-500">
            {isResubmitMode ? "物件登録 / 修正再提出" : "物件登録（個別）"}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-normal text-[#0b1c30]">
            {isResubmitMode ? "修正再提出" : "不動産登録"}
          </h1>
          <p className="mt-1 text-sm text-[#45464d]">
            {isResubmitMode
              ? "差し替えデータを入力して再審査を依頼します"
              : "物件メタデータ・写真・関連文書を入力し、下書きインデックスへ登録します"}
          </p>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <div className="space-y-6">
          {/* ステップナビ */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <StepIndicator
              currentStep={step}
              onStepClick={handleStepClick}
              completedSteps={[]}
            />
          </div>

          {/* ステップコンテンツ */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            {step === 1 && <MetaInfoStep onNext={nextStep} />}
            {step === 2 && <PhotosStep onNext={nextStep} onPrev={prevStep} />}
            {step === 3 && <DocumentsStep onNext={nextStep} onPrev={prevStep} />}
            {step === 4 && (
              <ConfirmStep
                onPrev={prevStep}
                onSuccess={() => setShowResultModal(true)}
              />
            )}
          </div>
        </div>

        {/* サイドパネル */}
        <aside className="space-y-5">
          <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 p-4">
              <h2 className="text-lg font-semibold text-[#0b1c30]">ステータス</h2>
            </div>
            <div className="space-y-4 p-4">
              <div className="flex flex-col gap-3">
                <span className="flex items-center gap-2 text-sm text-[#45464d]">
                  <Clock className="h-4 w-4" />
                  下書き保存: {formatLastSaved() || "未保存"}
                </span>
                <Button
                  variant="outline"
                  onClick={handleManualSave}
                  className="w-full bg-[#f8f9ff] hover:bg-[#e5eeff]"
                >
                  <Save className="mr-2 h-4 w-4" />
                  下書きを保存する
                </Button>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 p-4">
              <h2 className="text-lg font-semibold text-[#0b1c30]">注意事項</h2>
            </div>
            <div className="space-y-3 p-4 text-sm text-[#45464d]">
              <p>・<span className="text-red-500">*</span>は必須項目です。</p>
              <p>・物件台帳（CSV/Excel）をアップロードすると、一部の項目が自動入力されます。</p>
              <p>・定期的に自動保存されますが、離席時などは手動で保存をおすすめします。</p>
            </div>
          </div>
        </aside>
      </div>

      {/* 結果モーダル */}
      <ResultModal
        open={showResultModal}
        onClose={() => setShowResultModal(false)}
      />
    </section>
  );
}
