import Papa from "papaparse";
import * as XLSX from "xlsx";
import type { PropertyMetaForm } from "../types";

// CSVカラムマッピング
const COLUMN_MAP: Record<string, keyof PropertyMetaForm> = {
  エリア: "area",
  area: "area",
  物件種別: "propertyType",
  propertyType: "propertyType",
  property_type: "propertyType",
  価格: "price",
  price: "price",
  priceJpy: "price",
  price_jpy: "price",
  間取り: "layout",
  layout: "layout",
  専有面積: "exclusiveArea",
  exclusive_area: "exclusiveArea",
  exclusiveArea: "exclusiveArea",
  areaSqm: "exclusiveArea",
  土地面積: "landArea",
  land_area: "landArea",
  landArea: "landArea",
  駅徒歩: "walkingMinutes",
  walking_minutes: "walkingMinutes",
  walkingMinutes: "walkingMinutes",
  stationWalkMin: "walkingMinutes",
  築年月: "builtYearMonth",
  built_year_month: "builtYearMonth",
  builtYearMonth: "builtYearMonth",
  掲載年: "listedYear",
  listed_year: "listedYear",
  listedYear: "listedYear",
  所在地: "address",
  address: "address",
};

export interface ParseResult {
  data: Partial<PropertyMetaForm>[];
  warnings: string[];
}

export async function parseCSV(file: File): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const warnings: string[] = [];
        const data = results.data.map((row) => mapRowToMeta(row as Record<string, unknown>));

        if (data.length > 1) {
          warnings.push(
            `複数行（${data.length}件）が検出されました。個別登録は1物件単位です。1行目のみ反映されます。`,
          );
        }

        resolve({ data, warnings });
      },
      error: (error) => {
        reject(new Error(`CSV解析エラー: ${error.message}`));
      },
    });
  });
}

export async function parseExcel(file: File): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const firstSheet = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheet];
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as Record<string, unknown>[];

        const warnings: string[] = [];
        const parsedData = jsonData.map((row) => mapRowToMeta(row));

        if (parsedData.length > 1) {
          warnings.push(
            `複数行（${parsedData.length}件）が検出されました。個別登録は1物件単位です。1行目のみ反映されます。`,
          );
        }

        resolve({ data: parsedData, warnings });
      } catch (error) {
        reject(
          new Error(
            `Excel解析エラー: ${error instanceof Error ? error.message : "不明なエラー"}`,
          ),
        );
      }
    };
    reader.onerror = () => reject(new Error("ファイル読み込みエラー"));
    reader.readAsBinaryString(file);
  });
}

function mapRowToMeta(row: Record<string, unknown>): Partial<PropertyMetaForm> {
  const result: Partial<PropertyMetaForm> = {};

  for (const [key, value] of Object.entries(row)) {
    const mappedKey = COLUMN_MAP[key];
    if (mappedKey && value !== undefined && value !== null && value !== "") {
      // 型変換
      switch (mappedKey) {
        case "price":
        case "listedYear":
          result[mappedKey] = Number(value);
          break;
        case "exclusiveArea":
        case "landArea":
          result[mappedKey] = value ? Number(value) : undefined;
          break;
        case "walkingMinutes":
          result[mappedKey] = value ? Number(value) : undefined;
          break;
        case "builtYearMonth":
          result[mappedKey] = String(value);
          break;
        default:
          result[mappedKey] = String(value);
      }
    }
  }

  return result;
}

export function isCSVFile(file: File): boolean {
  return (
    file.type === "text/csv" ||
    file.name.toLowerCase().endsWith(".csv")
  );
}

export function isExcelFile(file: File): boolean {
  return (
    file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    file.type === "application/vnd.ms-excel" ||
    file.name.toLowerCase().endsWith(".xlsx") ||
    file.name.toLowerCase().endsWith(".xls")
  );
}

export async function parseLedgerFile(file: File): Promise<ParseResult> {
  if (isCSVFile(file)) {
    return parseCSV(file);
  } else if (isExcelFile(file)) {
    return parseExcel(file);
  } else {
    throw new Error("CSV または Excel ファイルを選択してください");
  }
}
