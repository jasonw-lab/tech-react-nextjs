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
  "tokyo-chuo": "東京都中央区",
  "tokyo-setagaya": "東京都世田谷区",
  "tokyo-ota": "東京都大田区",
  "tokyo-shinagawa": "東京都品川区",
  "osaka-kita": "大阪市北区",
  "kanagawa-yokohama": "神奈川県横浜市",
};

export const typeLabels: Record<string, string> = {
  mansion: "マンション",
  house: "戸建",
  office: "オフィス",
  retail: "店舗",
  land: "土地",
};

export function formatPrice(value?: number) {
  if (!value) return "価格未定";
  return `${Math.round(value / 10000).toLocaleString("ja-JP")}万`;
}
