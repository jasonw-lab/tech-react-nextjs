import { CheckCircle, AlertTriangle, ExternalLink, Plus, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useIntakeStore } from "../intakeStore";

interface ResultModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResultModal({ open, onClose }: ResultModalProps) {
  const navigate = useNavigate();
  const { result, error, isResubmitMode, resubmitPropertyKey, reset, clearDraft } =
    useIntakeStore();

  const isVersionMismatch = error === "VERSION_MISMATCH";

  const handleViewJobs = () => {
    if (result?.jobRef) {
      navigate(`/jobs?jobRef=${result.jobRef}`);
    } else {
      navigate("/jobs");
    }
    onClose();
  };

  const handleNewRegistration = () => {
    reset();
    clearDraft();
    onClose();
  };

  const handleReload = () => {
    // 最新版を再読込（修正再提出ページへリダイレクト）
    if (resubmitPropertyKey) {
      window.location.href = `/properties/${resubmitPropertyKey}`;
    }
  };

  // VERSION_MISMATCH エラーモーダル
  if (isVersionMismatch) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              <DialogTitle>更新の競合</DialogTitle>
            </div>
            <DialogDescription className="text-left">
              他のユーザーが先にこの物件を更新しました。
              最新版を確認してから再度編集してください。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col gap-2 sm:flex-row">
            <Button variant="outline" onClick={onClose}>
              キャンセル
            </Button>
            <Button
              onClick={handleReload}
              className="bg-[#131b2e] hover:bg-[#0b1220]"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              最新版を再読込
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  // 成功モーダル
  if (!result) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <DialogTitle>登録を受け付けました</DialogTitle>
          </div>
          <DialogDescription className="text-left">
            {isResubmitMode
              ? "再審査依頼として送信されました。"
              : "非同期で処理されます。進捗は「ジョブ進捗」画面で確認できます。"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 rounded-lg bg-gray-50 p-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">jobRef:</span>
            <span className="font-mono text-[#0b1c30]">{result.jobRef}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">scope:</span>
            <span className="text-[#0b1c30]">{result.scope}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">propertyKey:</span>
            <span className="font-mono text-[#0b1c30] text-xs break-all">
              {result.propertyKey}
            </span>
          </div>
          {result.newVersion && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">newVersion:</span>
              <span className="text-[#0b1c30]">{result.newVersion}</span>
            </div>
          )}
          {result.stateTransition && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">状態遷移:</span>
              <span className="text-[#0b1c30]">
                {result.stateTransition.from} → {result.stateTransition.to}
              </span>
            </div>
          )}
          <div className="border-t border-gray-200 pt-3 text-sm">
            <span className="text-gray-500">受付件数:</span>
            <div className="mt-1 space-y-1 text-[#0b1c30]">
              <p>records: {result.receivedCount.records}</p>
              <p>photos: {result.receivedCount.photos}</p>
              <p>docs: {result.receivedCount.docs}</p>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-row">
          <Button variant="outline" onClick={handleViewJobs}>
            <ExternalLink className="mr-2 h-4 w-4" />
            ジョブ進捗を見る
          </Button>
          <Button
            onClick={handleNewRegistration}
            className="bg-[#131b2e] hover:bg-[#0b1220]"
          >
            <Plus className="mr-2 h-4 w-4" />
            新規登録
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
