import { createApiClient } from "@/lib/apiClient";
import { appConfig } from "@/lib/config";

export type TenantPublicConfig = {
  tenantId: string;
  tenantName: string;
  assistantName: string;
  assistantIntro: string;
  brandColor: string;
  fallbackMessage: string;
  responseStyle: string;
  suggestedPrompts: string[];
  enableWebSearch: boolean;
  enableLeadCapture: boolean;
  enableSuggestedPrompts: boolean;
  status: string;
  apiKey: string;
};

function apiV1Url(baseUrl: string) {
  const normalized = baseUrl.replace(/\/+$/, "");
  if (normalized.endsWith("/api/v1")) return normalized;
  return `${normalized}/api/v1`;
}

const publicClient = createApiClient(apiV1Url(appConfig.VITE_API_BASE_URL));

export async function getPublicTenantConfig(tenantId: string): Promise<TenantPublicConfig> {
  const { data } = await publicClient.get<TenantPublicConfig>(`/public/tenants/${tenantId}/config`);
  return data;
}
