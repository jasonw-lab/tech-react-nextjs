import { z } from "zod";

// エリアリスト
export const AREA_OPTIONS = [
  { value: "tokyo-chiyoda", label: "東京都千代田区" },
  { value: "tokyo-chuo", label: "東京都中央区" },
  { value: "tokyo-minato", label: "東京都港区" },
  { value: "tokyo-shinjuku", label: "東京都新宿区" },
  { value: "tokyo-shibuya", label: "東京都渋谷区" },
  { value: "tokyo-meguro", label: "東京都目黒区" },
  { value: "tokyo-setagaya", label: "東京都世田谷区" },
  { value: "tokyo-ota", label: "東京都大田区" },
  { value: "tokyo-shinagawa", label: "東京都品川区" },
  { value: "osaka-kita", label: "大阪府北区" },
  { value: "osaka-chuo", label: "大阪府中央区" },
] as const;

// 物件種別
export const PROPERTY_TYPE_OPTIONS = [
  { value: "mansion", label: "マンション" },
  { value: "house", label: "戸建て" },
  { value: "land", label: "土地" },
  { value: "office", label: "オフィス" },
] as const;

// 文書種別
export const DOC_TYPE_OPTIONS = [
  { value: "introduction", label: "物件紹介ページ" },
  { value: "summary", label: "物件票" },
  { value: "important", label: "重要事項説明書" },
  { value: "contract", label: "売買・賃貸借契約書" },
  { value: "valuation", label: "価格査定書" },
] as const;

// 機微文書種別（警告対象）
export const SENSITIVE_DOC_TYPES = ["important", "contract"] as const;

// ファイル制約
export const MAX_FILE_SIZE_MB = 80;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
export const MAX_PHOTOS_COUNT = 30;
export const MAX_DOCS_COUNT = 20;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png"];
export const ALLOWED_DOC_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel.sheet.macroEnabled.12",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-powerpoint",
  "text/html",
  "text/plain",
];
export const ALLOWED_DOC_EXTENSIONS = [
  ".pdf",
  ".docx",
  ".doc",
  ".xlsx",
  ".xlsm",
  ".xls",
  ".pptx",
  ".ppt",
  ".html",
  ".htm",
  ".txt",
];

// メタデータバリデーションスキーマ
const currentYear = new Date().getFullYear();

export const propertyMetaSchema = z.object({
  area: z.string().min(1, "エリアを選択してください"),
  propertyType: z.string().min(1, "物件種別を選択してください"),
  price: z
    .number({ error: "価格を入力してください" })
    .int("価格は整数で入力してください")
    .min(0, "価格は0以上です")
    .max(1_000_000_000, "価格は10億以下です"),
  layout: z
    .string()
    .min(1, "間取りを入力してください")
    .max(16, "間取りは16文字以内です"),
  exclusiveArea: z
    .union([
      z.number().min(0, "専有面積は0以上です").max(10000, "専有面積は10000以下です"),
      z.nan().transform(() => undefined),
      z.undefined(),
    ])
    .optional(),
  landArea: z
    .union([
      z.number().min(0, "土地面積は0以上です").max(10000, "土地面積は10000以下です"),
      z.nan().transform(() => undefined),
      z.undefined(),
    ])
    .optional(),
  walkingMinutes: z
    .union([
      z.number().int().min(0, "駅徒歩は0以上です").max(60, "駅徒歩は60以下です"),
      z.nan().transform(() => undefined),
      z.undefined(),
    ])
    .optional(),
  builtYearMonth: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "YYYY-MM形式で入力してください")
    .refine(
      (val) => {
        if (!val) return true;
        const [year, month] = val.split("-").map(Number);
        const inputDate = new Date(year, month - 1);
        const minDate = new Date(1900, 0);
        const maxDate = new Date();
        return inputDate >= minDate && inputDate <= maxDate;
      },
      { message: `1900-01から${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}までで入力してください` },
    )
    .optional()
    .or(z.literal("")),
  listedYear: z
    .number({ error: "掲載年を入力してください" })
    .int()
    .min(2000, "掲載年は2000以上です")
    .max(currentYear, `掲載年は${currentYear}以下です`),
  address: z
    .string()
    .min(1, "所在地を入力してください")
    .max(200, "所在地は200文字以内です"),
});

export type PropertyMetaForm = z.infer<typeof propertyMetaSchema>;

// 写真データ型
export type PhotoFlag = "main" | "sub" | "layout";
export interface PhotoFile {
  id: string;
  file: File;
  flag: PhotoFlag;
  previewUrl: string;
}

// 文書データ型
export type DocType =
  | "introduction"
  | "summary"
  | "important"
  | "contract"
  | "valuation";
export interface DocumentFile {
  id: string;
  file: File;
  docType: DocType;
}

// 修正再提出で保持するアセット
export interface KeptAsset {
  assetKey: string;
  flag: PhotoFlag;
  fileName: string;
}
export interface KeptDoc {
  docKey: string;
  docType: DocType;
  fileName: string;
}

// ステップ定義
export type IntakeStep = 1 | 2 | 3 | 4;

// APIレスポンス型
export interface PropertyCreateResponse {
  jobRef: string;
  scope: "draft";
  propertyKey: string;
  newVersion?: number;
  stateTransition?: {
    from: string;
    to: string;
  };
  receivedCount: {
    records: number;
    photos: number;
    docs: number;
  };
}

// エラーレスポンス型
export interface PropertyCreateErrorResponse {
  errorCode: string;
  message: string;
  traceId?: string;
  fieldErrors?: Record<string, string>;
}

// localStorage保存用型
export interface IntakeDraft {
  meta: Partial<PropertyMetaForm>;
  photoRefs: Array<{ name: string; size: number; flag: PhotoFlag }>;
  docRefs: Array<{ name: string; size: number; docType: DocType }>;
  savedAt: string;
}

export const INTAKE_DRAFT_KEY = "property-intake-draft";
