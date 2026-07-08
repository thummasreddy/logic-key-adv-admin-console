import type { SubscriptionPlanId } from "@/features/tenants/tenant.types";

export type BusinessRegistrationInput = {
  businessName: string;
  websiteUrl: string;
  businessEmail: string;
  phoneNumber: string;
  industry: string;
  assistantName: string;
  brandColor: string;
  businessDescription: string;
  fallbackMessage: string;
  selectedSubscriptionPlan: SubscriptionPlanId;
};

export type BusinessRegistration = {
  tenantId: string;
  subscriptionId: string;
  paymentRedirectUrl: string;
  apiKey: string;
  businessName: string;
  websiteUrl: string;
  businessEmail: string;
  phoneNumber: string;
  industry: string;
  assistantName: string;
  brandColor: string;
  businessDescription: string;
  fallbackMessage: string;
  selectedSubscriptionPlan: SubscriptionPlanId;
  paymentStatus: string;
  status: string;
};

export type OnboardingStatus = {
  tenantId: string;
  tenantStatus: string;
  approvalStatus: string;
  paymentStatus: string | null;
  documentStatus: string;
  subscriptionPlan: string | null;
  embedCodeGenerated: boolean;
  createdAt: string;
  updatedAt: string;
};

export type MockPaymentResult = {
  tenantId: string;
  subscriptionId: string;
  paymentStatus: string;
};
