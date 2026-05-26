import {
  MAX_FILE_SIZE_BYTES,
  MAX_FILE_SIZE_MB,
  ALLOWED_IMAGE_TYPES,
  ALLOWED_DOC_TYPES,
  ALLOWED_DOC_EXTENSIONS,
  MAX_PHOTOS_COUNT,
  MAX_DOCS_COUNT,
} from "../types";

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateImageFile(file: File): ValidationResult {
  // サイズチェック
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `ファイルサイズが${MAX_FILE_SIZE_MB}MBを超えています: ${file.name}`,
    };
  }

  // MIMEタイプチェック
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `対応していない画像形式です: ${file.name}（JPG/PNG のみ）`,
    };
  }

  return { valid: true };
}

export function validateDocFile(file: File): ValidationResult {
  // サイズチェック
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `ファイルサイズが${MAX_FILE_SIZE_MB}MBを超えています: ${file.name}`,
    };
  }

  // MIMEタイプまたは拡張子チェック
  const ext = "." + file.name.split(".").pop()?.toLowerCase();
  const isValidType =
    ALLOWED_DOC_TYPES.includes(file.type) ||
    ALLOWED_DOC_EXTENSIONS.includes(ext);

  if (!isValidType) {
    return {
      valid: false,
      error: `対応していない文書形式です: ${file.name}`,
    };
  }

  return { valid: true };
}

export function validatePhotosCount(
  currentCount: number,
  addingCount: number,
): ValidationResult {
  const total = currentCount + addingCount;
  if (total > MAX_PHOTOS_COUNT) {
    return {
      valid: false,
      error: `写真は最大${MAX_PHOTOS_COUNT}枚までです（現在: ${currentCount}枚）`,
    };
  }
  return { valid: true };
}

export function validateDocsCount(
  currentCount: number,
  addingCount: number,
): ValidationResult {
  const total = currentCount + addingCount;
  if (total > MAX_DOCS_COUNT) {
    return {
      valid: false,
      error: `文書は最大${MAX_DOCS_COUNT}件までです（現在: ${currentCount}件）`,
    };
  }
  return { valid: true };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  } else if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  } else {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}

export function checkAddressForRoomNumber(address: string): boolean {
  // 号室やルーム番号を含むかチェック
  const roomPatterns = [
    /\d+号室/,
    /\d+号/,
    /ルーム\d+/,
    /Room\s*\d+/i,
    /\d+室/,
  ];
  return roomPatterns.some((pattern) => pattern.test(address));
}
