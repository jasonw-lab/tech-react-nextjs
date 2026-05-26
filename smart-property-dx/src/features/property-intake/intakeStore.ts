import { create } from "zustand";
import type {
  PropertyMetaForm,
  PhotoFile,
  DocumentFile,
  IntakeStep,
  PropertyCreateResponse,
  KeptAsset,
  KeptDoc,
  IntakeDraft,
} from "./types";
import { INTAKE_DRAFT_KEY } from "./types";

interface IntakeState {
  // モード
  isResubmitMode: boolean;
  resubmitPropertyKey: string | null;
  resubmitVersion: number | null;

  // ステップ
  step: IntakeStep;

  // メタデータ
  meta: Partial<PropertyMetaForm>;

  // 台帳ファイル
  ledgerFile: File | null;

  // 写真
  photos: PhotoFile[];

  // 文書
  documents: DocumentFile[];

  // 保持アセット（修正再提出用）
  keptAssets: KeptAsset[];
  keptDocs: KeptDoc[];

  // 送信状態
  isSubmitting: boolean;
  uploadProgress: number;

  // 結果
  result: PropertyCreateResponse | null;

  // エラー
  error: string | null;
  fieldErrors: Record<string, string>;

  // 確認チェック
  privacyConfirmed: boolean;

  // 最終保存日時
  lastSavedAt: string | null;

  // アクション
  setResubmitMode: (
    propertyKey: string,
    version: number,
    existingAssets?: KeptAsset[],
    existingDocs?: KeptDoc[],
  ) => void;
  clearResubmitMode: () => void;
  setStep: (step: IntakeStep) => void;
  nextStep: () => void;
  prevStep: () => void;
  updateMeta: (meta: Partial<PropertyMetaForm>) => void;
  setLedgerFile: (file: File | null) => void;
  addPhotos: (photos: PhotoFile[]) => void;
  removePhoto: (id: string) => void;
  addDocuments: (docs: DocumentFile[]) => void;
  removeDocument: (id: string) => void;
  removeKeptAsset: (assetKey: string) => void;
  removeKeptDoc: (docKey: string) => void;
  setSubmitting: (isSubmitting: boolean) => void;
  setUploadProgress: (progress: number) => void;
  setResult: (result: PropertyCreateResponse | null) => void;
  setError: (error: string | null) => void;
  setFieldErrors: (errors: Record<string, string>) => void;
  setPrivacyConfirmed: (confirmed: boolean) => void;
  saveDraft: () => void;
  loadDraft: () => void;
  clearDraft: () => void;
  reset: () => void;
}

const initialState = {
  isResubmitMode: false,
  resubmitPropertyKey: null,
  resubmitVersion: null,
  step: 1 as IntakeStep,
  meta: {},
  ledgerFile: null,
  photos: [],
  documents: [],
  keptAssets: [],
  keptDocs: [],
  isSubmitting: false,
  uploadProgress: 0,
  result: null,
  error: null,
  fieldErrors: {},
  privacyConfirmed: false,
  lastSavedAt: null,
};

export const useIntakeStore = create<IntakeState>((set, get) => ({
  ...initialState,

  setResubmitMode: (propertyKey, version, existingAssets = [], existingDocs = []) =>
    set({
      isResubmitMode: true,
      resubmitPropertyKey: propertyKey,
      resubmitVersion: version,
      keptAssets: existingAssets,
      keptDocs: existingDocs,
    }),

  clearResubmitMode: () =>
    set({
      isResubmitMode: false,
      resubmitPropertyKey: null,
      resubmitVersion: null,
      keptAssets: [],
      keptDocs: [],
    }),

  setStep: (step) => set({ step }),

  nextStep: () => {
    const { step } = get();
    if (step < 4) {
      set({ step: (step + 1) as IntakeStep });
    }
  },

  prevStep: () => {
    const { step } = get();
    if (step > 1) {
      set({ step: (step - 1) as IntakeStep });
    }
  },

  updateMeta: (meta) =>
    set((state) => ({ meta: { ...state.meta, ...meta } })),

  setLedgerFile: (file) => set({ ledgerFile: file }),

  addPhotos: (newPhotos) =>
    set((state) => ({ photos: [...state.photos, ...newPhotos] })),

  removePhoto: (id) =>
    set((state) => {
      const photo = state.photos.find((p) => p.id === id);
      if (photo) {
        URL.revokeObjectURL(photo.previewUrl);
      }
      return { photos: state.photos.filter((p) => p.id !== id) };
    }),

  addDocuments: (newDocs) =>
    set((state) => ({ documents: [...state.documents, ...newDocs] })),

  removeDocument: (id) =>
    set((state) => ({ documents: state.documents.filter((d) => d.id !== id) })),

  removeKeptAsset: (assetKey) =>
    set((state) => ({
      keptAssets: state.keptAssets.filter((a) => a.assetKey !== assetKey),
    })),

  removeKeptDoc: (docKey) =>
    set((state) => ({
      keptDocs: state.keptDocs.filter((d) => d.docKey !== docKey),
    })),

  setSubmitting: (isSubmitting) => set({ isSubmitting }),

  setUploadProgress: (uploadProgress) => set({ uploadProgress }),

  setResult: (result) => set({ result }),

  setError: (error) => set({ error }),

  setFieldErrors: (fieldErrors) => set({ fieldErrors }),

  setPrivacyConfirmed: (privacyConfirmed) => set({ privacyConfirmed }),

  saveDraft: () => {
    const { meta, photos, documents } = get();
    const draft: IntakeDraft = {
      meta,
      photoRefs: photos.map((p) => ({
        name: p.file.name,
        size: p.file.size,
        flag: p.flag,
      })),
      docRefs: documents.map((d) => ({
        name: d.file.name,
        size: d.file.size,
        docType: d.docType,
      })),
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem(INTAKE_DRAFT_KEY, JSON.stringify(draft));
    set({ lastSavedAt: draft.savedAt });
  },

  loadDraft: () => {
    try {
      const saved = localStorage.getItem(INTAKE_DRAFT_KEY);
      if (saved) {
        const draft: IntakeDraft = JSON.parse(saved);
        set({
          meta: draft.meta,
          lastSavedAt: draft.savedAt,
        });
      }
    } catch {
      // ignore parse errors
    }
  },

  clearDraft: () => {
    localStorage.removeItem(INTAKE_DRAFT_KEY);
    set({ lastSavedAt: null });
  },

  reset: () => {
    const { photos } = get();
    photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    set(initialState);
  },
}));
