import { createApiClient } from "@/lib/apiClient";
import { appConfig } from "@/lib/config";
import { SUBSCRIPTION_PLANS } from "@/features/onboarding/onboarding.data";
import type { BusinessRegistration, BusinessRegistrationInput, MockPaymentResult, OnboardingStatus } from "@/features/onboarding/onboarding.types";
import type { SubscriptionPlan } from "@/features/tenants/tenant.types";

function apiV1Url(baseUrl: string) {
  const normalized = baseUrl.replace(/\/+$/, "");
  if (normalized.endsWith("/api/v1")) return normalized;
  return `${normalized}/api/v1`;
}

const publicClient = createApiClient(apiV1Url(appConfig.VITE_API_BASE_URL));

export async function listSubscriptionPlans(): Promise<SubscriptionPlan[]> {
  return SUBSCRIPTION_PLANS;
}

export async function createBusinessRegistration(
  input: BusinessRegistrationInput
): Promise<BusinessRegistration> {
  const backendPayload = {
    businessName: input.businessName,
    websiteUrl: input.websiteUrl,
    businessEmail: input.businessEmail,
    phoneNumber: input.phoneNumber,
    industryCategory: input.industry,
    assistantName: input.assistantName,
    brandColor: input.brandColor || undefined,
    businessDescription: input.businessDescription,
    fallbackMessage: input.fallbackMessage,
    selectedPlanCode: input.selectedSubscriptionPlan,
  };
  const { data } = await publicClient.post<BusinessRegistration>("/onboarding/register", backendPayload);
  return {
    ...data,
    businessName: input.businessName,
    websiteUrl: input.websiteUrl,
    businessEmail: input.businessEmail,
    phoneNumber: input.phoneNumber,
    industry: input.industry,
    assistantName: input.assistantName,
    brandColor: input.brandColor,
    businessDescription: input.businessDescription,
    fallbackMessage: input.fallbackMessage,
    selectedSubscriptionPlan: input.selectedSubscriptionPlan,
    paymentStatus: "PENDING_PAYMENT",
    status: "PAYMENT_PENDING",
  };
}

export async function getOnboardingStatus(tenantId: string): Promise<OnboardingStatus> {
  const { data } = await publicClient.get<OnboardingStatus>(
    `/onboarding/status/${tenantId}`
  );
  return data;
}

export async function completeMockPayment(tenantId: string, subscriptionId: string): Promise<MockPaymentResult> {
  const initResponse = await publicClient.post<{ mockPaymentSessionId: string }>(
    "/payments/mock/initiate",
    { tenantId, subscriptionId }
  );
  const { mockPaymentSessionId } = initResponse.data;

  await publicClient.post(
    "/payments/mock/confirm",
    { tenantId, subscriptionId, mockPaymentSessionId }
  );

  return {
    tenantId,
    subscriptionId,
    paymentStatus: "PAID",
  };
}

export { SUBSCRIPTION_PLANS };
