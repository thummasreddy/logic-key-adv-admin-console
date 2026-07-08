import { useMutation, useQuery } from "@tanstack/react-query";
import { CheckCircle2, CreditCard, LockKeyhole, ReceiptText } from "lucide-react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatPlanPrice, getSubscriptionPlan } from "@/features/onboarding/onboarding.data";
import { completeMockPayment, getOnboardingStatus } from "@/features/onboarding/onboarding.api";
import { useAuthStore } from "@/features/auth/auth.store";
import { PublicNav } from "@/public/pages/PublicLandingPage";
import type { BusinessRegistration } from "@/features/onboarding/onboarding.types";

function getRegistrationData(): BusinessRegistration | null {
  try {
    const raw = localStorage.getItem("myra-registration-data");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function MockPaymentPage() {
  const { tenantId = "" } = useParams();
  const [searchParams] = useSearchParams();
  const subscriptionId = searchParams.get("subscriptionId") ?? "";
  const navigate = useNavigate();
  const setSelectedTenantId = useAuthStore((state) => state.setSelectedTenantId);

  const registrationData = getRegistrationData();

  const statusQuery = useQuery({
    queryKey: ["onboarding-status", tenantId],
    queryFn: () => getOnboardingStatus(tenantId),
    enabled: Boolean(tenantId)
  });

  const paymentMutation = useMutation({
    mutationFn: () => completeMockPayment(tenantId, subscriptionId),
    onSuccess: (result) => {
      toast({
        title: "Payment successful",
        description: "Admin approval is now pending.",
        variant: "success"
      });
      setSelectedTenantId(result.tenantId);
      navigate(`/onboarding-success/${tenantId}`, { replace: true });
    },
    onError: () => toast({ title: "Mock payment failed", description: "Please try again.", variant: "error" })
  });

  if (statusQuery.isLoading) return <LoadingSpinner label="Loading payment details" />;
  if (!statusQuery.data && !registrationData) {
    return (
      <main className="min-h-screen bg-background">
        <PublicNav />
        <section className="mx-auto max-w-3xl px-4 py-12">
          <Card className="public-card">
            <CardHeader>
              <CardTitle>Registration not found</CardTitle>
            </CardHeader>
          </Card>
        </section>
      </main>
    );
  }

  const businessName = registrationData?.businessName ?? tenantId;
  const businessEmail = registrationData?.businessEmail ?? "";
  const websiteUrl = registrationData?.websiteUrl ?? "";
  const planId = registrationData?.selectedSubscriptionPlan;
  const plan = planId ? getSubscriptionPlan(planId) : null;
  const paymentStatus = statusQuery.data?.paymentStatus ?? registrationData?.paymentStatus ?? "PENDING_PAYMENT";

  return (
    <main className="min-h-screen bg-background text-foreground">
      <PublicNav />
      <section className="public-pricing-hero border-b px-4 py-12 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-white/10">
              <CreditCard className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-4xl font-semibold tracking-normal sm:text-5xl">Complete your mock payment</h1>
              <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
                This MVP step creates the subscription and payment records so your assistant can move into admin review.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="public-section mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
        <div>
          <Card className="public-card">
            <CardHeader>
              <CardTitle>Payment Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <SummaryItem label="Business" value={businessName} />
                <SummaryItem label="Business email" value={businessEmail} />
                <SummaryItem label="Website" value={websiteUrl} />
                {plan && <SummaryItem label="Plan" value={plan.name} />}
                {plan && <SummaryItem label="Duration" value={`${plan.durationMonths} month${plan.durationMonths > 1 ? "s" : ""}`} />}
              </div>
              <div className="rounded-md border border-[var(--color-warning)]/30 bg-[var(--color-warning-bg)] px-4 py-3 text-sm font-medium text-[var(--color-warning)]">
                Payment integration is currently in test mode. This screen will later connect to Stripe, Razorpay, or another payment provider.
              </div>
              <div className="rounded-md border border-primary/15 bg-primary/5 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total due today</p>
                    <p className="text-4xl font-semibold">{plan ? formatPlanPrice(plan) : "$0"}</p>
                  </div>
                  <StatusBadge status={paymentStatus} />
                </div>
              </div>
              <Button className="w-full bg-accent text-accent-foreground shadow-[0_12px_28px_rgba(200,154,75,0.24)] hover:bg-accent/90 hover:shadow-[0_16px_36px_rgba(200,154,75,0.28)]" size="lg" onClick={() => paymentMutation.mutate()} disabled={paymentMutation.isPending}>
                {paymentMutation.isPending ? "Processing..." : "Test Payment Success"}
              </Button>
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-4">
          <Card className="public-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <LockKeyhole className="h-5 w-5 text-[var(--color-success)]" />
                What happens next
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" />
                <p>Subscription and payment records are created.</p>
              </div>
              <div className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" />
                <p>Tenant onboarding status becomes PENDING_ADMIN_APPROVAL.</p>
              </div>
              <div className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" />
                <p>You will see an onboarding success page with instructions to log in and upload knowledge documents.</p>
              </div>
            </CardContent>
          </Card>

          <Card className="public-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ReceiptText className="h-5 w-5 text-primary" />
                Email notifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>Registration received</p>
              <p>Payment successful</p>
              <p>Admin approval pending</p>
            </CardContent>
          </Card>
        </aside>
      </section>
    </main>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-primary/15 bg-card p-3">
      <p className="text-xs font-medium uppercase text-muted-foreground">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}
