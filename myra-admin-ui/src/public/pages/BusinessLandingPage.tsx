import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { MessageCircle, Sparkles } from "lucide-react";
import { useParams, useSearchParams } from "react-router-dom";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { appConfig } from "@/lib/config";
import { getPublicTenantConfig } from "@/public/publicTenant.api";

const WIDGET_ROOT_SELECTOR = "[data-myra-widget-root]";
const WIDGET_SCRIPT_ID = "myra-embed-script";

// The widget appends its own `/widget/...` paths, so it needs the gateway
// root rather than the `/api/v1` base the admin app talks to.
function gatewayRootUrl(): string {
  return appConfig.VITE_API_BASE_URL.replace(/\/+$/, "").replace(/\/api\/v1$/, "");
}

export function BusinessLandingPage() {
  const { tenantId = "" } = useParams();
  const [searchParams] = useSearchParams();
  const source = searchParams.get("source") || "website";
  const mountedRef = useRef(false);

  const configQuery = useQuery({
    queryKey: ["public-tenant-config", tenantId],
    queryFn: () => getPublicTenantConfig(tenantId),
    enabled: Boolean(tenantId),
    retry: false
  });

  const config = configQuery.data;

  useEffect(() => {
    if (!config || mountedRef.current) return;
    mountedRef.current = true;

    const script = document.createElement("script");
    script.id = WIDGET_SCRIPT_ID;
    script.src = appConfig.VITE_WIDGET_SCRIPT_URL;
    script.async = true;
    script.dataset.tenantId = config.tenantId;
    script.dataset.apiBaseUrl = gatewayRootUrl();
    script.dataset.apiKey = config.apiKey;
    script.dataset.source = source;
    document.body.appendChild(script);

    return () => {
      document.getElementById(WIDGET_SCRIPT_ID)?.remove();
      document.querySelectorAll(WIDGET_ROOT_SELECTOR).forEach((node) => node.remove());
      document.querySelectorAll("style[data-myra-widget-styles]").forEach((node) => node.remove());
      mountedRef.current = false;
    };
  }, [config, source]);

  if (configQuery.isLoading) return <LoadingSpinner label="Loading assistant" />;

  if (configQuery.isError || !config) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-6 text-center text-foreground">
        <h1 className="text-2xl font-semibold">Assistant unavailable</h1>
        <p className="max-w-md text-muted-foreground">
          We couldn't load this business assistant. The link may be invalid or the business is not active yet.
        </p>
      </main>
    );
  }

  const brand = config.brandColor || "#2563EB";

  return (
    <main
      className="min-h-screen bg-background text-foreground"
      style={{ ["--business-brand" as string]: brand }}
    >
      <section
        className="border-b px-6 py-16 text-white"
        style={{ background: `linear-gradient(135deg, ${brand} 0%, #001235 100%)` }}
      >
        <div className="mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium uppercase tracking-wide">
            <Sparkles className="h-3.5 w-3.5" /> Powered by Myra
          </span>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">{config.tenantName}</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/85">
            Chat with {config.assistantName}, our virtual assistant. Ask a question and get an instant answer, or share
            your details and our team will follow up.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-md bg-white/10 px-4 py-2 text-sm">
            <MessageCircle className="h-4 w-4" />
            Tap the chat bubble in the corner to start.
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-12">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Welcome</h2>
          <p className="mt-2 text-muted-foreground">
            {config.assistantIntro || `${config.assistantName} is here to help you with anything you need.`}
          </p>
          {config.enableLeadCapture ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Looking for more? Start a chat and share your contact details so we can reach out.
            </p>
          ) : null}
        </div>
      </section>
    </main>
  );
}
