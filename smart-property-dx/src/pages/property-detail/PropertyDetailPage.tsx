import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Download,
  FileText,
  Image,
  Lock,
  MapPin,
  Pencil,
  Search,
  X,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { discardProperty } from "@/entities/property/api/propertyApi";
import type { DocType, PropertyAsset, PropertyDetail, PropertyDocument, PropertyScope } from "@/entities/property/model/propertyTypes";
import { propertyDetailQuery, propertyListQuery } from "@/entities/property/query/propertyQueries";
import { propertyKeys } from "@/entities/property/query/propertyQueryKeys";
import { ErrorState } from "@/shared/components/ErrorState";
import { LoadingState } from "@/shared/components/LoadingState";
import { testIds } from "@/shared/constants/testIds";
import { areaLabels, formatPrice, typeLabels } from "@/shared/lib/propertyPresentation";

const SENSITIVE_DOC_TYPES: DocType[] = ["important", "contract", "valuation"];

function isSensitiveDoc(docType: DocType): boolean {
  return SENSITIVE_DOC_TYPES.includes(docType);
}

function getDocTypeLabel(docType: DocType): string {
  const labels: Record<DocType, string> = {
    introduction: "紹介ページ",
    summary: "物件票",
    important: "重説",
    contract: "契約書",
    valuation: "査定書",
  };
  return labels[docType] || docType;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("ja-JP", { year: "numeric", month: "2-digit", day: "2-digit" });
}

function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function PropertyDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { propertyKey } = useParams();
  const [searchParams] = useSearchParams();
  const scope = (searchParams.get("scope") as Exclude<PropertyScope, "all">) || "published";

  const detailQuery = useQuery(propertyDetailQuery(propertyKey ?? "", scope));
  const property = detailQuery.data;

  if (detailQuery.isLoading) {
    return <LoadingState label={t("detail.loading")} testId={testIds.propertyDetailLoading} />;
  }

  if (detailQuery.isError || !property) {
    return (
      <ErrorState
        message={detailQuery.error?.message || t("detail.fetchError")}
        testId={testIds.propertyDetailError}
      />
    );
  }

  return (
    <section className="space-y-6" data-testid={testIds.propertyDetailPage}>
      <PropertyDetailHeader property={property} onClose={() => navigate(-1)} />
      <PropertyDetailSummary property={property} />
      <PropertyDetailTabs property={property} />
      <PropertyDetailActionBar property={property} propertyKey={propertyKey ?? ""} />
    </section>
  );
}

function PropertyDetailHeader({
  property,
  onClose,
}: {
  property: PropertyDetail;
  onClose: () => void;
}) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-between border-b border-gray-200 pb-4">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onClose} data-testid={testIds.propertyDetailCloseButton}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-semibold text-foreground">{t("detail.overview")}</h1>
      </div>
    </div>
  );
}

function PropertyDetailSummary({ property }: { property: PropertyDetail }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const handleCopyKey = async () => {
    await navigator.clipboard.writeText(property.propertyKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const stats = [
    [t("detail.layout"), property.meta.layout],
    [t("detail.size"), `${property.meta.areaSqm} m²`],
    [t("detail.stationWalk"), property.meta.stationWalkMin ? `${property.meta.stationWalkMin}分` : "-"],
    [t("detail.built"), property.meta.builtYearMonth || "-"],
  ];

  return (
    <div className="space-y-4" data-testid={testIds.propertyDetailSummary}>
      {/* Rejection Banner */}
      {property.scope === "draft" &&
        property.review?.status === "REJECTED" &&
        property.permissions.canResubmit && (
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
            <AlertTriangle className="h-5 w-5 flex-shrink-0 text-red-600" />
            <div>
              <p className="font-medium text-red-800">{t("detail.rejectionBanner")}</p>
              <p className="mt-1 text-sm text-red-700">{property.review.comment}</p>
            </div>
          </div>
        )}

      {/* Scope Badge & Listing Key */}
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant={property.scope === "published" ? "default" : "secondary"}>
          {property.scope === "published" ? t("common.published") : t("common.draft")}
        </Badge>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="font-mono">{property.propertyKey.slice(0, 16)}...</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={handleCopyKey}
            data-testid={testIds.propertyDetailCopyKeyButton}
          >
            {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
          </Button>
        </div>
        {property.meta.priorityRank && (
          <Badge variant="outline" className="ml-auto">
            {t("detail.priorityRank", { rank: property.meta.priorityRank })}
          </Badge>
        )}
      </div>

      {/* Address & Price */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">{property.meta.address}</h2>
        <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {areaLabels[property.meta.area] ?? property.meta.area}
          </span>
          <span>{typeLabels[property.meta.propertyType] ?? property.meta.propertyType}</span>
          <span>{t("common.stationWalk", { minutes: property.meta.stationWalkMin ?? "-" })}</span>
        </div>
        <p className="mt-3 text-3xl font-extrabold">{formatPrice(property.meta.priceJpy)}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("detail.listedDate")}: {formatDate(property.meta.listedDate)}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid rounded-xl border border-gray-200 bg-white shadow-sm md:grid-cols-4">
        {stats.map(([label, value], index) => (
          <div
            key={label}
            className={index === 3 ? "p-4" : "border-b border-gray-200 p-4 md:border-b-0 md:border-r"}
          >
            <p className="text-xs font-medium tracking-wide text-muted-foreground">{label}</p>
            <p className="mt-1 text-lg font-semibold text-foreground">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PropertyDetailTabs({ property }: { property: PropertyDetail }) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("overview");

  const mainAsset = property.assets.find((a) => a.flag === "main");
  const subAssets = property.assets.filter((a) => a.flag === "sub");
  const layoutAssets = property.assets.filter((a) => a.flag === "layout");

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} data-testid={testIds.propertyDetailTabs}>
      <TabsList className="w-full justify-start overflow-x-auto bg-transparent p-0">
        <TabsTrigger value="overview" data-testid={testIds.propertyDetailTabOverview}>
          {t("detail.overview")}
        </TabsTrigger>
        <TabsTrigger value="photos" data-testid={testIds.propertyDetailTabPhotos}>
          {t("detail.photos")}
        </TabsTrigger>
        <TabsTrigger value="layout" data-testid={testIds.propertyDetailTabLayout}>
          {t("detail.floorPlanTab")}
        </TabsTrigger>
        <TabsTrigger value="documents" data-testid={testIds.propertyDetailTabDocuments}>
          {t("detail.documents")}
        </TabsTrigger>
        {property.permissions.canViewReviewMemo && (
          <TabsTrigger value="review" data-testid={testIds.propertyDetailTabReview}>
            {t("detail.reviewMemo")}
          </TabsTrigger>
        )}
        <TabsTrigger value="similar" data-testid={testIds.propertyDetailTabSimilar}>
          {t("detail.similar")}
        </TabsTrigger>
        {property.permissions.canViewReviewMemo && (
          <TabsTrigger value="history" data-testid={testIds.propertyDetailTabHistory}>
            {t("detail.history")}
          </TabsTrigger>
        )}
      </TabsList>

      <TabsContent value="overview">
        <OverviewPanel property={property} />
      </TabsContent>

      <TabsContent value="photos">
        <PhotoGalleryPanel
          mainAsset={mainAsset}
          subAssets={subAssets}
          propertyKey={property.propertyKey}
        />
      </TabsContent>

      <TabsContent value="layout">
        <LayoutPanel layoutAssets={layoutAssets} propertyKey={property.propertyKey} />
      </TabsContent>

      <TabsContent value="documents">
        <DocumentsPanel
          documents={property.documents}
          permissions={property.permissions}
          propertyKey={property.propertyKey}
        />
      </TabsContent>

      {property.permissions.canViewReviewMemo && (
        <TabsContent value="review">
          <ReviewMemoPanel property={property} />
        </TabsContent>
      )}

      <TabsContent value="similar">
        <SimilarPanel propertyKey={property.propertyKey} mainAssetKey={mainAsset?.assetKey} />
      </TabsContent>

      {property.permissions.canViewReviewMemo && (
        <TabsContent value="history">
          <HistoryPanel auditSummary={property.auditSummary} />
        </TabsContent>
      )}
    </Tabs>
  );
}

function OverviewPanel({ property }: { property: PropertyDetail }) {
  const { t } = useTranslation();

  const rows = [
    [t("detail.address"), property.meta.address],
    [t("detail.propertyType"), typeLabels[property.meta.propertyType] ?? property.meta.propertyType],
    [t("detail.price"), formatPrice(property.meta.priceJpy)],
    [t("detail.layout"), property.meta.layout],
    [t("detail.areaSqm"), `${property.meta.areaSqm} m²`],
    [t("detail.builtYearMonth"), property.meta.builtYearMonth || "-"],
    [t("detail.stationWalk"), property.meta.stationWalkMin ? `${property.meta.stationWalkMin}分` : "-"],
    [t("detail.priorityRank", { rank: "" }), property.meta.priorityRank || "-"],
    [t("detail.listedDate"), formatDate(property.meta.listedDate)],
    [t("detail.registrant"), property.registrant.displayName],
    [t("detail.registeredAt"), formatDateTime(property.registeredAt)],
    [t("detail.updatedAt"), formatDateTime(property.updatedAt)],
  ];

  return (
    <Card className="mt-4">
      <CardHeader className="border-b border-gray-100 p-4">
        <CardTitle className="text-sm">{t("detail.overview")}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <dl className="divide-y divide-gray-100">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between px-4 py-3">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="text-sm font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

function PhotoGalleryPanel({
  mainAsset,
  subAssets,
  propertyKey,
}: {
  mainAsset?: PropertyAsset;
  subAssets: PropertyAsset[];
  propertyKey: string;
}) {
  const { t } = useTranslation();
  const allPhotos = mainAsset ? [mainAsset, ...subAssets] : subAssets;

  if (allPhotos.length === 0) {
    return (
      <Card className="mt-4">
        <CardContent className="flex min-h-[200px] items-center justify-center p-8 text-muted-foreground">
          <Image className="mr-2 h-5 w-5" />
          {t("detail.noAssets")}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mt-4 space-y-4" data-testid={testIds.propertyDetailPhotoGallery}>
      <p className="text-sm font-medium text-muted-foreground">
        {t("detail.photoCount", { count: allPhotos.length })}
      </p>
      <div className="grid gap-4 md:grid-cols-4 md:grid-rows-2">
        {mainAsset && (
          <div className="relative min-h-[280px] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:col-span-3 md:row-span-2">
            <AssetImage assetKey={mainAsset.assetKey} propertyKey={propertyKey} />
            <Badge className="absolute left-3 top-3 bg-black/70">Main</Badge>
            <Button
              variant="secondary"
              size="sm"
              className="absolute bottom-3 right-3"
            >
              <Search className="mr-1 h-3.5 w-3.5" />
              {t("detail.searchSimilarImages")}
            </Button>
          </div>
        )}
        {subAssets.slice(0, mainAsset ? 3 : 4).map((asset, index) => (
          <div
            key={asset.assetKey}
            className="relative min-h-36 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
          >
            <AssetImage assetKey={asset.assetKey} propertyKey={propertyKey} />
            <Badge variant="outline" className="absolute left-2 top-2 bg-white/90">
              Sub {index + 1}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}

function AssetImage({ assetKey, propertyKey }: { assetKey: string; propertyKey: string }) {
  // 実際の実装では assetPreviewQuery を使用してサムネイルURLを取得
  // モック環境では直接 Unsplash の画像を使用
  return (
    <img
      src={`https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&h=600&fit=crop&q=80&sig=${assetKey}`}
      alt=""
      className="h-full w-full object-cover"
      loading="lazy"
    />
  );
}

function LayoutPanel({
  layoutAssets,
  propertyKey,
}: {
  layoutAssets: PropertyAsset[];
  propertyKey: string;
}) {
  const { t } = useTranslation();

  if (layoutAssets.length === 0) {
    return (
      <Card className="mt-4">
        <CardContent className="flex min-h-[300px] items-center justify-center p-8">
          <div className="flex flex-col items-center text-muted-foreground">
            <Image className="mb-2 h-10 w-10" />
            <p>{t("detail.noAssets")}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      {layoutAssets.map((asset) => (
        <Card key={asset.assetKey} className="overflow-hidden">
          <CardHeader className="p-3">
            <CardTitle className="text-sm">{t("detail.floorPlan")}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <AssetImage assetKey={asset.assetKey} propertyKey={propertyKey} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function DocumentsPanel({
  documents,
  permissions,
  propertyKey,
}: {
  documents: PropertyDocument[];
  permissions: PropertyDetail["permissions"];
  propertyKey: string;
}) {
  const { t } = useTranslation();

  if (documents.length === 0) {
    return (
      <Card className="mt-4">
        <CardContent className="flex min-h-[200px] items-center justify-center p-8 text-muted-foreground">
          <FileText className="mr-2 h-5 w-5" />
          {t("detail.noDocuments")}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-4" data-testid={testIds.propertyDetailDocumentList}>
      <CardHeader className="border-b border-gray-100 p-4">
        <CardTitle className="text-sm">
          {t("detail.docCount", { count: documents.length })}
        </CardTitle>
      </CardHeader>
      <CardContent className="divide-y divide-gray-100 p-0">
        {documents.map((doc) => {
          const isLocked = isSensitiveDoc(doc.docType) && !permissions.canViewSensitiveDocs;

          return (
            <div key={doc.docKey} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <FileText className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{doc.fileName}</p>
                  <p className="text-xs text-muted-foreground">
                    {getDocTypeLabel(doc.docType)} · {formatFileSize(doc.sizeBytes)}
                  </p>
                </div>
                {isLocked && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <Lock className="h-4 w-4 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{t("detail.sensitiveDocLock")}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isLocked}
                >
                  {t("detail.preview")}
                </Button>
                {permissions.canDownloadRaw && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isLocked}
                  >
                    <Download className="mr-1 h-3.5 w-3.5" />
                    {t("detail.download")}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

function ReviewMemoPanel({ property }: { property: PropertyDetail }) {
  const { t } = useTranslation();
  const review = property.review;

  if (!review) {
    return (
      <Card className="mt-4">
        <CardContent className="p-4 text-sm text-muted-foreground">
          {t("detail.noReviewMemo")}
        </CardContent>
      </Card>
    );
  }

  const statusVariant =
    review.status === "APPROVED" ? "success" : review.status === "REJECTED" ? "destructive" : "warning";

  return (
    <Card className="mt-4" data-testid={testIds.propertyDetailReviewMemo}>
      <CardHeader className="border-b border-gray-100 p-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">{t("detail.reviewMemo")}</CardTitle>
          {property.permissions.canEditReviewMemo && (
            <Button variant="outline" size="sm">
              <Pencil className="mr-1 h-3.5 w-3.5" />
              {t("detail.editReview")}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={statusVariant}>{review.status}</Badge>
          {review.priorityRank && (
            <Badge variant="outline">{t("common.rank", { rank: review.priorityRank })}</Badge>
          )}
        </div>

        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">{t("detail.reviewerName")}</dt>
            <dd>{review.reviewerName || "-"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">{t("detail.reviewedAt")}</dt>
            <dd>{review.reviewedAt ? formatDateTime(review.reviewedAt) : "-"}</dd>
          </div>
        </dl>

        {review.comment && (
          <div className="rounded-lg bg-muted p-3">
            <p className="text-sm">{review.comment}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function SimilarPanel({
  propertyKey,
  mainAssetKey,
}: {
  propertyKey: string;
  mainAssetKey?: string;
}) {
  const { t } = useTranslation();
  const similarQuery = useQuery(
    propertyListQuery({
      scope: "published",
      page: 0,
      size: 10,
      sortBy: "priorityRank",
      orderBy: "desc",
    }),
  );

  const similarProperties = (similarQuery.data?.records ?? similarQuery.data?.list ?? [])
    .filter((item) => item.propertyKey !== propertyKey)
    .slice(0, 5);

  if (similarQuery.isLoading) {
    return (
      <div className="mt-4 space-y-3">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (similarProperties.length === 0) {
    return (
      <Card className="mt-4">
        <CardContent className="p-4 text-sm text-muted-foreground">
          {t("detail.noSimilar")}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-4">
      <CardHeader className="border-b border-gray-100 p-4">
        <CardTitle className="text-sm">{t("detail.similarProperties")}</CardTitle>
      </CardHeader>
      <CardContent className="divide-y divide-gray-100 p-0">
        {similarProperties.map((item) => (
          <Link
            key={item.propertyKey}
            to={`/properties/${item.propertyKey}?scope=${item.scope}`}
            className="flex gap-3 p-3 transition-colors hover:bg-muted"
          >
            <img
              src={item.thumbnailUrl || "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=100"}
              alt=""
              className="h-16 w-16 flex-shrink-0 rounded-md border object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{item.title || item.propertyKey.slice(0, 16)}</p>
              <p className="text-sm font-semibold">{formatPrice(item.priceJpy)}</p>
              <p className="text-xs text-muted-foreground">
                {t("common.rank", { rank: item.priorityRank || "-" })}
              </p>
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}

function HistoryPanel({ auditSummary }: { auditSummary: PropertyDetail["auditSummary"] }) {
  const { t } = useTranslation();

  return (
    <Card className="mt-4">
      <CardHeader className="border-b border-gray-100 p-4">
        <CardTitle className="text-sm">{t("detail.history")}</CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        {auditSummary.totalEntries === 0 ? (
          <p className="text-sm text-muted-foreground">{t("detail.noHistory")}</p>
        ) : (
          <p className="text-sm text-muted-foreground">
            {auditSummary.totalEntries} 件の履歴があります
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function PropertyDetailActionBar({
  property,
  propertyKey,
}: {
  property: PropertyDetail;
  propertyKey: string;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteReason, setDeleteReason] = useState("");

  const deleteMutation = useMutation({
    mutationFn: () => discardProperty(propertyKey, deleteReason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: propertyKeys.all });
      navigate("/properties");
    },
  });

  const handleResubmit = () => {
    navigate(`/listings/intake?mode=resubmit&propertyKey=${propertyKey}&version=${property.version}`);
  };

  const isDeleteReasonValid = deleteReason.length >= 5 && deleteReason.length <= 500;

  return (
    <>
      <div
        className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4"
        data-testid={testIds.propertyDetailActionBar}
      >
        {property.permissions.canResubmit && (
          <Button
            variant="outline"
            onClick={handleResubmit}
            data-testid={testIds.propertyDetailResubmitButton}
          >
            <Clock className="mr-2 h-4 w-4" />
            {t("detail.resubmit")}
          </Button>
        )}
        {property.permissions.canDeleteDraft && (
          <Button
            variant="destructive"
            onClick={() => setShowDeleteDialog(true)}
            data-testid={testIds.propertyDetailDeleteButton}
          >
            <X className="mr-2 h-4 w-4" />
            {t("detail.delete")}
          </Button>
        )}
        <Button variant="outline" onClick={() => navigate(-1)}>
          {t("detail.close")}
        </Button>
      </div>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("detail.delete")}</AlertDialogTitle>
            <AlertDialogDescription>{t("detail.confirmDelete")}</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <label className="text-sm font-medium">{t("detail.deleteReason")}</label>
            <Textarea
              className="mt-2"
              placeholder={t("detail.deleteReasonPlaceholder")}
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              rows={3}
            />
            <p className="mt-1 text-xs text-muted-foreground">{deleteReason.length} / 500</p>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("detail.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate()}
              disabled={!isDeleteReasonValid || deleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t("detail.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
