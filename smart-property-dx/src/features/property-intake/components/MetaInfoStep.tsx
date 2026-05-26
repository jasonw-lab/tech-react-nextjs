import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Upload, FileSpreadsheet, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  propertyMetaSchema,
  type PropertyMetaForm,
  AREA_OPTIONS,
  PROPERTY_TYPE_OPTIONS,
} from "../types";
import { useIntakeStore } from "../intakeStore";
import { parseLedgerFile } from "../utils/fileParser";
import { checkAddressForRoomNumber } from "../utils/fileValidation";

interface MetaInfoStepProps {
  onNext: () => void;
}

export function MetaInfoStep({ onNext }: MetaInfoStepProps) {
  const { meta, updateMeta, ledgerFile, setLedgerFile, fieldErrors } = useIntakeStore();
  const [parseWarning, setParseWarning] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PropertyMetaForm>({
    resolver: zodResolver(propertyMetaSchema),
    defaultValues: {
      area: meta.area || "",
      propertyType: meta.propertyType || "",
      price: meta.price ?? undefined,
      layout: meta.layout || "",
      exclusiveArea: meta.exclusiveArea ?? undefined,
      landArea: meta.landArea ?? undefined,
      walkingMinutes: meta.walkingMinutes ?? undefined,
      builtYearMonth: meta.builtYearMonth || "",
      listedYear: meta.listedYear ?? new Date().getFullYear(),
      address: meta.address || "",
    },
  });

  const address = watch("address");
  const hasRoomNumber = address ? checkAddressForRoomNumber(address) : false;

  const handleFileSelect = useCallback(
    async (file: File) => {
      setParseError(null);
      setParseWarning(null);

      try {
        const result = await parseLedgerFile(file);
        setLedgerFile(file);

        if (result.warnings.length > 0) {
          setParseWarning(result.warnings.join("\n"));
        }

        if (result.data.length > 0) {
          const firstRow = result.data[0];
          // フォームに反映
          Object.entries(firstRow).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
              setValue(key as keyof PropertyMetaForm, value as never, {
                shouldValidate: true,
              });
            }
          });
          updateMeta(firstRow);
        }
      } catch (error) {
        setParseError(
          error instanceof Error ? error.message : "ファイル解析に失敗しました",
        );
      }
    },
    [setLedgerFile, setValue, updateMeta],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) {
        handleFileSelect(file);
      }
    },
    [handleFileSelect],
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        handleFileSelect(file);
      }
    },
    [handleFileSelect],
  );

  const onSubmit = (data: PropertyMetaForm) => {
    updateMeta(data);
    onNext();
  };

  const getFieldError = (field: keyof PropertyMetaForm) =>
    errors[field]?.message || fieldErrors[field];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* CSV/Excel 取込 */}
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#0b1c30]">
          <FileSpreadsheet className="h-4 w-4" />
          物件台帳 (CSV/Excel)
        </h3>
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors ${
            isDragOver
              ? "border-[#131b2e] bg-blue-50"
              : "border-gray-300 hover:border-gray-400"
          }`}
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
              accept=".csv,.xlsx,.xls"
              onChange={handleFileInput}
              className="hidden"
            />
          </label>
          {ledgerFile && (
            <p className="mt-2 text-sm text-green-600">
              選択中: {ledgerFile.name}
            </p>
          )}
        </div>
        {parseWarning && (
          <div className="mt-2 flex items-start gap-2 rounded-md bg-yellow-50 p-2 text-sm text-yellow-800">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{parseWarning}</span>
          </div>
        )}
        {parseError && (
          <p className="mt-2 text-sm text-red-600">{parseError}</p>
        )}
      </div>

      <p className="text-center text-sm text-gray-500">または手入力で:</p>

      {/* メタ情報フォーム */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* エリア */}
        <div className="space-y-2">
          <Label htmlFor="area">
            エリア <span className="text-red-500">*</span>
          </Label>
          <Select
            value={watch("area")}
            onValueChange={(value) => {
              setValue("area", value, { shouldValidate: true });
            }}
          >
            <SelectTrigger
              id="area"
              className={getFieldError("area") ? "border-red-500" : ""}
            >
              <SelectValue placeholder="エリアを選択" />
            </SelectTrigger>
            <SelectContent>
              {AREA_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {getFieldError("area") && (
            <p className="text-xs text-red-500">{getFieldError("area")}</p>
          )}
        </div>

        {/* 物件種別 */}
        <div className="space-y-2">
          <Label htmlFor="propertyType">
            物件種別 <span className="text-red-500">*</span>
          </Label>
          <Select
            value={watch("propertyType")}
            onValueChange={(value) => {
              setValue("propertyType", value, { shouldValidate: true });
            }}
          >
            <SelectTrigger
              id="propertyType"
              className={getFieldError("propertyType") ? "border-red-500" : ""}
            >
              <SelectValue placeholder="物件種別を選択" />
            </SelectTrigger>
            <SelectContent>
              {PROPERTY_TYPE_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {getFieldError("propertyType") && (
            <p className="text-xs text-red-500">
              {getFieldError("propertyType")}
            </p>
          )}
        </div>

        {/* 価格 */}
        <div className="space-y-2">
          <Label htmlFor="price">
            価格(円) <span className="text-red-500">*</span>
          </Label>
          <Input
            id="price"
            type="number"
            placeholder="58000000"
            {...register("price", { valueAsNumber: true })}
            className={getFieldError("price") ? "border-red-500" : ""}
          />
          {getFieldError("price") && (
            <p className="text-xs text-red-500">{getFieldError("price")}</p>
          )}
        </div>

        {/* 間取り */}
        <div className="space-y-2">
          <Label htmlFor="layout">
            間取り <span className="text-red-500">*</span>
          </Label>
          <Input
            id="layout"
            placeholder="3LDK"
            {...register("layout")}
            className={getFieldError("layout") ? "border-red-500" : ""}
          />
          {getFieldError("layout") && (
            <p className="text-xs text-red-500">{getFieldError("layout")}</p>
          )}
        </div>

        {/* 専有面積 */}
        <div className="space-y-2">
          <Label htmlFor="exclusiveArea">専有面積(㎡)</Label>
          <Input
            id="exclusiveArea"
            type="number"
            step="0.1"
            placeholder="75.0"
            {...register("exclusiveArea", { valueAsNumber: true })}
            className={getFieldError("exclusiveArea") ? "border-red-500" : ""}
          />
          {getFieldError("exclusiveArea") && (
            <p className="text-xs text-red-500">
              {getFieldError("exclusiveArea")}
            </p>
          )}
        </div>

        {/* 土地面積 */}
        <div className="space-y-2">
          <Label htmlFor="landArea">土地面積(㎡)</Label>
          <Input
            id="landArea"
            type="number"
            step="0.1"
            placeholder="100.0"
            {...register("landArea", { valueAsNumber: true })}
            className={getFieldError("landArea") ? "border-red-500" : ""}
          />
          {getFieldError("landArea") && (
            <p className="text-xs text-red-500">{getFieldError("landArea")}</p>
          )}
        </div>

        {/* 駅徒歩 */}
        <div className="space-y-2">
          <Label htmlFor="walkingMinutes">駅徒歩(分)</Label>
          <Input
            id="walkingMinutes"
            type="number"
            placeholder="8"
            {...register("walkingMinutes", { valueAsNumber: true })}
            className={getFieldError("walkingMinutes") ? "border-red-500" : ""}
          />
          {getFieldError("walkingMinutes") && (
            <p className="text-xs text-red-500">
              {getFieldError("walkingMinutes")}
            </p>
          )}
        </div>

        {/* 築年月 */}
        <div className="space-y-2">
          <Label htmlFor="builtYearMonth">築年月</Label>
          <Input
            id="builtYearMonth"
            type="month"
            {...register("builtYearMonth")}
            className={getFieldError("builtYearMonth") ? "border-red-500" : ""}
          />
          {getFieldError("builtYearMonth") && (
            <p className="text-xs text-red-500">
              {getFieldError("builtYearMonth")}
            </p>
          )}
        </div>

        {/* 掲載年 */}
        <div className="space-y-2">
          <Label htmlFor="listedYear">
            掲載年 <span className="text-red-500">*</span>
          </Label>
          <Input
            id="listedYear"
            type="number"
            placeholder="2026"
            {...register("listedYear", { valueAsNumber: true })}
            className={getFieldError("listedYear") ? "border-red-500" : ""}
          />
          {getFieldError("listedYear") && (
            <p className="text-xs text-red-500">{getFieldError("listedYear")}</p>
          )}
        </div>

        {/* 所在地 */}
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="address">
            所在地（建物名まで） <span className="text-red-500">*</span>
          </Label>
          <Input
            id="address"
            placeholder="渋谷区xx 1-2-3 ○○マンション"
            {...register("address")}
            className={getFieldError("address") ? "border-red-500" : ""}
          />
          {getFieldError("address") && (
            <p className="text-xs text-red-500">{getFieldError("address")}</p>
          )}
          {hasRoomNumber && (
            <p className="flex items-center gap-1 text-xs text-yellow-600">
              <AlertTriangle className="h-3 w-3" />
              号室・ルーム番号が含まれているようです。個人情報保護のため、号室は記載しないでください。
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" className="bg-[#131b2e] hover:bg-[#0b1220]">
          次へ: 写真
        </Button>
      </div>
    </form>
  );
}
