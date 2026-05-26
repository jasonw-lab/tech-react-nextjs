import { useCallback, useState } from "react";
import { Upload, X, FileText, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DocumentFile, DocType } from "../types";
import { DOC_TYPE_OPTIONS, SENSITIVE_DOC_TYPES } from "../types";
import { useIntakeStore } from "../intakeStore";
import {
  validateDocFile,
  validateDocsCount,
  formatFileSize,
} from "../utils/fileValidation";

interface DocumentsStepProps {
  onNext: () => void;
  onPrev: () => void;
}

export function DocumentsStep({ onNext, onPrev }: DocumentsStepProps) {
  const { documents, addDocuments, removeDocument, keptDocs, removeKeptDoc } =
    useIntakeStore();
  const [errors, setErrors] = useState<string[]>([]);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [selectedDocType, setSelectedDocType] = useState<DocType>("summary");
  const [showSensitiveWarning, setShowSensitiveWarning] = useState(false);

  const handleFileSelect = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;

      const newErrors: string[] = [];
      const validFiles: File[] = [];

      // 件数チェック
      const currentCount = documents.length + keptDocs.length;
      const countValidation = validateDocsCount(currentCount, files.length);
      if (!countValidation.valid) {
        setErrors([countValidation.error!]);
        return;
      }

      Array.from(files).forEach((file) => {
        const validation = validateDocFile(file);
        if (!validation.valid) {
          newErrors.push(validation.error!);
          return;
        }
        validFiles.push(file);
      });

      setErrors(newErrors);
      setPendingFiles(validFiles);
    },
    [documents, keptDocs],
  );

  const handleAddPendingFiles = () => {
    if (pendingFiles.length === 0) return;

    // 機微文書警告チェック
    if (SENSITIVE_DOC_TYPES.includes(selectedDocType as typeof SENSITIVE_DOC_TYPES[number])) {
      setShowSensitiveWarning(true);
    }

    const newDocs: DocumentFile[] = pendingFiles.map((file) => ({
      id: crypto.randomUUID(),
      file,
      docType: selectedDocType,
    }));

    addDocuments(newDocs);
    setPendingFiles([]);
  };

  const handleDocTypeChange = (id: string, newType: DocType) => {
    // 既存の文書の種別変更は、一度削除して追加し直す
    const doc = documents.find((d) => d.id === id);
    if (doc) {
      removeDocument(id);
      addDocuments([{ ...doc, docType: newType }]);

      if (SENSITIVE_DOC_TYPES.includes(newType as typeof SENSITIVE_DOC_TYPES[number])) {
        setShowSensitiveWarning(true);
      }
    }
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      handleFileSelect(e.dataTransfer.files);
    },
    [handleFileSelect],
  );

  const totalDocs = documents.length + keptDocs.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-[#0b1c30]">
          <FileText className="h-4 w-4" />
          関連文書
        </h3>
        <span className="text-sm text-gray-500">{totalDocs} / 20 件</span>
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

      {showSensitiveWarning && (
        <div className="flex items-start gap-2 rounded-md bg-yellow-50 p-3">
          <AlertTriangle className="h-5 w-5 shrink-0 text-yellow-600" />
          <div>
            <p className="text-sm font-medium text-yellow-800">
              個人情報を含む書面の取扱いに注意してください
            </p>
            <p className="text-xs text-yellow-700">
              重要事項説明書・契約書には所有者情報や連絡先が含まれている場合があります。
              必要に応じてマスキング処理を行ってください。
            </p>
          </div>
        </div>
      )}

      {/* ファイル選択エリア */}
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-6 transition-colors hover:border-gray-400"
        >
          <Upload className="mb-2 h-8 w-8 text-gray-400" />
          <p className="mb-2 text-sm text-gray-600">
            ファイルをドロップ または
          </p>
          <label className="cursor-pointer">
            <span className="rounded-md bg-[#131b2e] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#0b1220]">
              ファイル選択
            </span>
            <input
              type="file"
              accept=".pdf,.docx,.doc,.xlsx,.xlsm,.xls,.pptx,.ppt,.html,.htm,.txt"
              multiple
              onChange={(e) => handleFileSelect(e.target.files)}
              className="hidden"
            />
          </label>
        </div>
        <p className="mt-2 text-xs text-gray-400">
          PDF / DOCX / DOC / XLSX / XLSM / XLS / PPTX / PPT / HTML / HTM / TXT、80MB以下
        </p>

        {/* 追加待ちファイル */}
        {pendingFiles.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-sm font-medium text-gray-700">
              追加するファイル:
            </p>
            <div className="space-y-1">
              {pendingFiles.map((file, i) => (
                <div key={i} className="text-sm text-gray-600">
                  {file.name} ({formatFileSize(file.size)})
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Select
                value={selectedDocType}
                onValueChange={(v) => setSelectedDocType(v as DocType)}
              >
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DOC_TYPE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                size="sm"
                onClick={handleAddPendingFiles}
                className="bg-[#131b2e] hover:bg-[#0b1220]"
              >
                追加
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setPendingFiles([])}
              >
                キャンセル
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* 登録済み文書一覧 */}
      {(documents.length > 0 || keptDocs.length > 0) && (
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h4 className="mb-3 text-sm font-medium text-gray-700">登録済み文書</h4>
          <div className="space-y-2">
            {/* 保持文書（修正再提出用） */}
            {keptDocs.map((doc) => (
              <div
                key={doc.docKey}
                className="flex items-center justify-between rounded-md bg-blue-50 p-2"
              >
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-blue-600" />
                  <span className="text-sm text-gray-700">{doc.fileName}</span>
                  <span className="rounded bg-blue-100 px-1.5 py-0.5 text-xs text-blue-700">
                    保持
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">
                    {DOC_TYPE_OPTIONS.find((o) => o.value === doc.docType)?.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeKeptDoc(doc.docKey)}
                    className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-500"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}

            {/* 新規文書 */}
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between rounded-md bg-gray-50 p-2"
              >
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-gray-600" />
                  <span className="text-sm text-gray-700">{doc.file.name}</span>
                  <span className="text-xs text-gray-500">
                    ({formatFileSize(doc.file.size)})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    value={doc.docType}
                    onValueChange={(v) => handleDocTypeChange(doc.id, v as DocType)}
                  >
                    <SelectTrigger className="h-7 w-36 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DOC_TYPE_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <button
                    type="button"
                    onClick={() => removeDocument(doc.id)}
                    className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-500"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={onPrev}>
          戻る
        </Button>
        <Button
          type="button"
          onClick={onNext}
          className="bg-[#131b2e] hover:bg-[#0b1220]"
        >
          次へ: 確認
        </Button>
      </div>
    </div>
  );
}
