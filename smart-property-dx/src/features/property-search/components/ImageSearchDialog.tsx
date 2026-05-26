import { Image, Upload, X } from "lucide-react";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createEmbedding } from "@/entities/property/api/propertyApi";
import type { EmbeddingFlag, PropertySearchParams } from "@/entities/property/model/propertyTypes";

type ImageSearchDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSearch: (params: Partial<PropertySearchParams>) => void;
};

const flagOptions: Array<{ label: string; value: EmbeddingFlag }> = [
  { label: "Main 外観", value: "main" },
  { label: "Sub 室内", value: "sub" },
  { label: "Layout 間取り", value: "layout" },
];

const topKOptions = [20, 50, 100];

const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png"];
const MAX_FILE_SIZE = 80 * 1024 * 1024; // 80MB

export function ImageSearchDialog({ open, onOpenChange, onSearch }: ImageSearchDialogProps) {
  const [flag, setFlag] = useState<EmbeddingFlag>("main");
  const [topK, setTopK] = useState(50);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [referenceAsset, setReferenceAsset] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetState = useCallback(() => {
    setFlag("main");
    setTopK(50);
    setFile(null);
    setPreview(null);
    setReferenceAsset("");
    setError(null);
    setIsLoading(false);
  }, []);

  function handleClose() {
    resetState();
    onOpenChange(false);
  }

  function validateFile(f: File): string | null {
    if (!ACCEPTED_TYPES.includes(f.type)) {
      return "JPG / JPEG / PNG のみ対応しています";
    }
    if (f.size > MAX_FILE_SIZE) {
      return "ファイルサイズは80MB以下にしてください";
    }
    return null;
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;

    const validationError = validateFile(selected);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setFile(selected);
    setReferenceAsset(""); // ファイル選択時は参照アセットをクリア

    // プレビュー生成
    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target?.result as string);
    };
    reader.readAsDataURL(selected);
  }

  function handleReferenceAssetChange(value: string) {
    setReferenceAsset(value);
    if (value) {
      // 参照アセット入力時はファイルをクリア
      setFile(null);
      setPreview(null);
    }
  }

  function clearFile() {
    setFile(null);
    setPreview(null);
    setError(null);
  }

  async function handleSearch() {
    setError(null);

    // 排他チェック
    if (!file && !referenceAsset) {
      setError("画像をアップロードするか、既存物件画像のアセットキーを入力してください");
      return;
    }

    if (file && referenceAsset) {
      setError("アップロード画像と参照アセットは同時に指定できません");
      return;
    }

    setIsLoading(true);

    try {
      if (file) {
        // ケースB: アップロード画像からembeddingRefを取得
        const response = await createEmbedding(file, flag);
        onSearch({
          embeddingRef: response.embeddingRef,
          referenceAsset: undefined,
          topK,
          page: 0,
        });
      } else if (referenceAsset) {
        // ケースA: 既存物件画像から検索
        onSearch({
          referenceAsset,
          embeddingRef: undefined,
          topK,
          page: 0,
        });
      }
      handleClose();
    } catch (err) {
      if (err instanceof Error) {
        // API エラーハンドリング
        const message = err.message || "エラーが発生しました";
        if (message.includes("ASSET_TOO_LARGE")) {
          setError("画像サイズが大きすぎます");
        } else if (message.includes("INVALID_MIME")) {
          setError("対応していないファイル形式です");
        } else if (message.includes("VECTOR_NOT_READY")) {
          setError("ベクトル検索の準備ができていません。しばらくお待ちください");
        } else {
          setError(message);
        }
      } else {
        setError("エラーが発生しました");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]" data-testid="image-search-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Image className="h-5 w-5" />
            類似画像検索
          </DialogTitle>
          <DialogDescription>
            画像をアップロードするか、既存物件の画像を指定して類似物件を検索します
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* 画像種別選択 */}
          <div className="space-y-2">
            <Label>画像種別</Label>
            <div className="flex gap-2">
              {flagOptions.map((option) => (
                <Button
                  key={option.value}
                  type="button"
                  variant={flag === option.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFlag(option.value)}
                  data-testid={`image-flag-${option.value}`}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>

          {/* 画像アップロードエリア */}
          <div className="space-y-2">
            <Label>画像をアップロード</Label>
            {preview ? (
              <div className="relative">
                <img
                  src={preview}
                  alt="プレビュー"
                  className="h-48 w-full rounded-lg border object-cover"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute right-2 top-2 h-8 w-8"
                  onClick={clearFile}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <label
                className="flex h-32 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 transition-colors hover:bg-gray-100"
                data-testid="image-upload-area"
              >
                <Upload className="mb-2 h-8 w-8 text-gray-400" />
                <span className="text-sm text-gray-500">
                  クリックまたはドラッグ&ドロップ
                </span>
                <span className="text-xs text-gray-400">JPG / PNG, 最大80MB</span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  className="hidden"
                  onChange={handleFileChange}
                  data-testid="image-file-input"
                />
              </label>
            )}
          </div>

          {/* 区切り */}
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-xs text-gray-400">または</span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          {/* 既存物件画像から検索 */}
          <div className="space-y-2">
            <Label htmlFor="reference-asset">既存物件画像のアセットキー</Label>
            <Input
              id="reference-asset"
              value={referenceAsset}
              onChange={(e) => handleReferenceAssetChange(e.target.value)}
              placeholder="ASSET-0001"
              disabled={!!file}
              data-testid="reference-asset-input"
            />
            <p className="text-xs text-gray-500">
              物件詳細画面から画像のアセットキーを取得できます
            </p>
          </div>

          {/* 取得件数 */}
          <div className="space-y-2">
            <Label>上位取得件数 (topK)</Label>
            <div className="flex gap-2">
              {topKOptions.map((option) => (
                <Button
                  key={option}
                  type="button"
                  variant={topK === option ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTopK(option)}
                  data-testid={`topk-${option}`}
                >
                  {option}件
                </Button>
              ))}
            </div>
          </div>

          {/* エラー表示 */}
          {error && (
            <div
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              data-testid="image-search-error"
            >
              {error}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isLoading}
          >
            キャンセル
          </Button>
          <Button
            type="button"
            onClick={handleSearch}
            disabled={isLoading || (!file && !referenceAsset)}
            data-testid="image-search-submit"
          >
            {isLoading ? (
              <>
                <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent" />
                {file ? "類似度解析中..." : "検索中..."}
              </>
            ) : (
              "検索"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
