export const propertyImages = [
  "https://www.figma.com/api/mcp/asset/3cecdf76-5c23-40f4-8253-4ccc117fbe95",
  "https://www.figma.com/api/mcp/asset/69bb1c57-b766-4bdf-ba6c-3f76a0f9359c",
  "https://www.figma.com/api/mcp/asset/d8405df6-87b4-4ae6-b379-10b8c7ccc25d",
  "https://www.figma.com/api/mcp/asset/5474ee5d-a21e-446a-b683-eab51f75c86d",
  "https://www.figma.com/api/mcp/asset/c3990b7e-765f-4443-9d3a-5866f45a8e26",
  "https://www.figma.com/api/mcp/asset/842a57b8-f1ff-47ed-9ab0-7845170efd1e",
];

export const areaLabels: Record<string, string> = {
  "tokyo-minato": "東京都港区",
  "tokyo-shibuya": "東京都渋谷区",
  "tokyo-meguro": "東京都目黒区",
  "tokyo-shinjuku": "東京都新宿区",
  "tokyo-chiyoda": "東京都千代田区",
};

export const typeLabels: Record<string, string> = {
  mansion: "マンション",
  house: "戸建",
  office: "オフィス",
  retail: "店舗",
  land: "土地",
};

export const jobs = [
  { ref: "bulk-20260428-0001", scope: "published", status: "SUCCESS", progress: "118/120", progressValue: 98, owner: "ops", time: "2時間前", errors: 0 },
  { ref: "bulk-20260427-0003", scope: "published", status: "PARTIAL", progress: "98/100", progressValue: 98, owner: "field", time: "昨日", errors: 2 },
  { ref: "single-20260428-8842", scope: "draft", status: "RUNNING", progress: "1/3", progressValue: 33, owner: "field", time: "進行中", errors: 0 },
  { ref: "bulk-20260426-0008", scope: "published", status: "FAILED", progress: "31/80", progressValue: 39, owner: "ops", time: "3日前", errors: 12 },
];

export const reviewItems = [
  { key: "REV-1042", title: "麻布台ヒルズ レジデンスA", status: "PENDING", rank: "S", age: "42h", assignee: "山田", channel: "媒介", updatedAt: "10:42", issueCount: 1 },
  { key: "REV-1038", title: "渋谷スカイロフト 12F", status: "PENDING", rank: "A", age: "18h", assignee: "佐藤", channel: "自社", updatedAt: "09:18", issueCount: 0 },
  { key: "REV-1029", title: "目黒グランドタワー 8F", status: "REJECTED", rank: "B", age: "2d", assignee: "山田", channel: "媒介", updatedAt: "昨日", issueCount: 3 },
];

export function formatPrice(value?: number) {
  if (!value) return "価格未定";
  return `${Math.round(value / 10000).toLocaleString("ja-JP")}万`;
}
