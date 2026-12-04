'use client';

import { useMemo, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, Check, ShieldCheck, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

import { useSession } from '@/core/auth/client';
import { Link, useRouter } from '@/core/i18n/navigation';
import { PaymentType } from '@/core/payment/types';
import { pricingCatalog } from '@/config/pricing';
import { apiPost } from '@/lib/api-client';
import { currentPathWithQuery } from '@/lib/redirect';
import { m } from '@/paraglide/messages.js';
import { getLocale } from '@/paraglide/runtime.js';
import { usePublicConfig } from '@/hooks/use-public-config';
import { useRedeemedPlan } from '@/hooks/use-redeemed-plan';
import {
  PaymentProviderModal,
  type PaymentProvider,
} from '@/components/payment-provider-modal';
import { videoSite } from '@/content/video/config';

const ALL_PROVIDERS: PaymentProvider[] = [
  'stripe',
  'creem',
  'paypal',
  'alipay',
  'wechat',
];

function formatMoney(cents: number, currency: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

type Plan = {
  id: string;
  name: string;
  description: string;
  price: string;
  priceInCents: number;
  currency: string;
  credits: number;
  productId: string;
  productName: string;
};

export function Pricing({ title }: { title?: string } = {}) {
  const router = useRouter();
  const { data: session } = useSession();
  const redeemed = useRedeemedPlan(!!session?.user);

  const { data: configsData } = usePublicConfig();
  const configs = configsData ?? {};
  const [modalOpen, setModalOpen] = useState(false);
  const [pendingPlan, setPendingPlan] = useState<Plan | null>(null);
  const [loadingProvider, setLoadingProvider] =
    useState<PaymentProvider | null>(null);

  const enabledProviders = useMemo<PaymentProvider[]>(
    () => ALL_PROVIDERS.filter((p) => configs[`${p}_enabled`] === 'true'),
    [configs]
  );

  /**
   * Videos are sold one at a time. Products named `video_*` in
   * src/config/pricing.ts appear here; the catalog's `credits` field is only
   * the internal generation unit (1 = one video) and is never shown. The
   * checkout API reads the price from that same catalog, never this page.
   */
  const plans = useMemo<Plan[]>(
    () =>
      Object.values(pricingCatalog)
        .filter(
          (product) =>
            product.type === PaymentType.ONE_TIME &&
            product.kind !== 'guest_post' &&
            product.productId.startsWith('video_')
        )
        .map((product) => ({
          id: product.productId,
          name: product.planName,
          description: product.description,
          price: formatMoney(product.priceInCents, product.currency),
          priceInCents: product.priceInCents,
          currency: product.currency,
          credits: product.credits,
          productId: product.productId,
          productName: product.productName,
        })),
    []
  );

  const checkoutMutation = useMutation({
    mutationFn: ({
      plan,
      provider,
    }: {
      plan: Plan;
      provider: PaymentProvider;
    }) =>
      apiPost<{ checkout_url?: string }>('/api/payment/checkout', {
        product_id: plan.productId,
        product_name: plan.productName || plan.name,
        plan_name: plan.name,
        price: plan.priceInCents,
        currency: plan.currency || 'usd',
        type: 'one-time',
        description: plan.name,
        credits: plan.credits,
        payment_provider: provider,
        // Land on the order list so the user sees the payment they just made.
        redirect: '/settings/payments',
        locale: getLocale(),
      }),
    onSuccess: (data) => {
      if (!data?.checkout_url) {
        toast.error('Checkout failed');
        setLoadingProvider(null);
        return;
      }
      window.location.href = data.checkout_url;
    },
    onError: (err: any) => {
      toast.error(err?.message || 'Checkout failed');
      setLoadingProvider(null);
    },
  });

  function startCheckout(plan: Plan, provider: PaymentProvider) {
    setLoadingProvider(provider);
    checkoutMutation.mutate({ plan, provider });
  }

  async function handleCheckout(plan: Plan) {
    if (!session?.user) {
      const callbackUrl = encodeURIComponent(currentPathWithQuery('/pricing'));
      router.push(`/sign-in?callbackUrl=${callbackUrl}`);
      return;
    }

    const selectEnabled = configs.select_payment_enabled === 'true';
    const defaultProvider = (configs.default_payment_provider ||
      enabledProviders[0] ||
      'stripe') as PaymentProvider;

    if (selectEnabled && enabledProviders.length > 1) {
      setPendingPlan(plan);
      setModalOpen(true);
      return;
    }

    await startCheckout(plan, defaultProvider);
  }

  function handleProviderSelect(provider: PaymentProvider) {
    if (!pendingPlan) return;
    startCheckout(pendingPlan, provider);
  }

  return (
    <section
      id="pricing"
      className="huss-grain bg-huss-ink relative px-4 py-16 sm:px-6 sm:py-24"
    >
      <div
        aria-hidden
        className="bg-huss-lime/10 pointer-events-none absolute -top-24 left-1/2 size-[420px] -translate-x-1/2 rounded-full blur-[120px]"
      />
      <div className="relative mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-huss-dim flex items-center gap-2 font-mono text-[11px] tracking-[0.24em] uppercase">
            <span className="bg-huss-lime inline-block size-1.5" />
            Pricing
          </p>
          <h1 className="font-display mt-4 text-[clamp(2.8rem,7vw,5rem)] leading-[0.88] uppercase">
            {title ?? (
              <>
                One video.
                <br />
                <span className="text-huss-lime">One price.</span>
              </>
            )}
          </h1>
          <p className="text-huss-paper/65 mt-5 text-base leading-7">
            {videoSite.seo.pricingDescription}
          </p>
          {videoSite.previewBuild ? (
            <p className="border-huss-lime/40 bg-huss-lime/10 text-huss-paper/75 mt-5 max-w-2xl rounded-2xl border px-4 py-3 text-sm leading-6">
              <strong className="text-huss-lime">Early-access preview:</strong>{' '}
              generation currently returns the scene example while the
              production model is being connected. Please do not purchase
              expecting a custom render yet.
            </p>
          ) : null}
        </div>

        {redeemed && (
          <p className="border-huss-line bg-huss-paper/[0.03] text-huss-paper/70 mt-8 rounded-2xl border px-4 py-3 text-sm">
            {m['landing.pricing.redeemed_notice']({
              plan: redeemed.planName,
              date: new Date(redeemed.currentPeriodEnd).toLocaleDateString(),
            })}
          </p>
        )}

        <div className="mt-10 grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <div className="grid gap-4">
            {plans.length ? (
              plans.map((plan) => (
                <div
                  key={plan.id}
                  className="bg-huss-lime text-huss-ink relative rounded-[2rem] p-7 sm:p-9"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-[11px] font-semibold tracking-[0.2em] uppercase">
                      {plan.name}
                    </p>
                    <span className="bg-huss-ink text-huss-lime rounded-full px-3 py-1 font-mono text-[10px] tracking-[0.14em] uppercase">
                      Pay as you go
                    </span>
                  </div>
                  <p className="font-display mt-6 text-7xl leading-none tracking-tight sm:text-8xl">
                    {plan.price}
                  </p>
                  <p className="text-huss-ink/70 mt-2 text-sm">
                    {videoSite.previewBuild
                      ? 'launch price · preview is free'
                      : 'per video · one-time purchase'}
                  </p>

                  <div className="border-huss-ink/20 mt-7 space-y-2.5 border-t pt-5 text-sm">
                    {[
                      'Any scene — Mall Strut or Gym Grind',
                      '15-second 9:16 video with original sound',
                      'HD MP4, no watermark',
                      'Download from My Videos',
                      'Failed generations re-credited',
                    ].map((item) => (
                      <p key={item} className="flex items-center gap-2">
                        <Check className="size-4" />
                        {item}
                      </p>
                    ))}
                  </div>

                  {videoSite.previewBuild ? (
                    <Link
                      href="/#create"
                      className="bg-huss-ink text-huss-paper hover:bg-huss-ink/85 mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-colors"
                    >
                      Try the free preview
                      <ArrowRight className="size-4" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleCheckout(plan)}
                      className="bg-huss-ink text-huss-paper hover:bg-huss-ink/85 mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-colors"
                    >
                      Buy a video
                      <ArrowRight className="size-4" />
                    </button>
                  )}
                </div>
              ))
            ) : (
              <p className="border-huss-line text-huss-paper/60 rounded-2xl border p-6 text-sm">
                No video products are configured yet.
              </p>
            )}
          </div>

          <div className="border-huss-line bg-huss-paper/[0.02] rounded-[2rem] border p-7 sm:p-9">
            <div className="text-huss-lime flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase">
              <Sparkles className="size-3.5" />
              What you get
            </div>
            <h2 className="font-display mt-3 text-3xl uppercase">
              One photo in. One trend out.
            </h2>
            <ul className="text-huss-paper/65 mt-6 space-y-4 text-sm leading-6">
              {[
                {
                  title: 'A 15-second vertical video',
                  body: 'Native 9:16, cut to the original Huss Huss Huss audio — not a cropped landscape export.',
                },
                {
                  title: 'Lip-sync and the three-beat fist pump',
                  body: 'The uploaded face matches the line “in this town everybody goes out partying except me,” then hits the chant.',
                },
                {
                  title: 'A clean download',
                  body: 'HD MP4 (720×1280 in the current scenes) with no watermark, ready for TikTok, Reels, Shorts or anywhere else vertical lives.',
                },
                {
                  title: 'No subscription, no seats',
                  body: 'Buy one video when you need one. Nothing renews, nothing to cancel.',
                },
              ].map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="bg-huss-lime text-huss-ink mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full">
                    <Check className="size-3" />
                  </span>
                  <span>
                    <span className="text-huss-paper block font-semibold">
                      {item.title}
                    </span>
                    {item.body}
                  </span>
                </li>
              ))}
            </ul>

            <div className="border-huss-line text-huss-paper/55 mt-7 flex items-start gap-3 rounded-2xl border p-4 text-xs leading-5">
              <ShieldCheck className="text-huss-lime mt-0.5 size-4 shrink-0" />
              Payments are handled by the enabled checkout provider. A failed
              generation is re-credited to your video balance automatically.
            </div>
          </div>
        </div>
      </div>

      <PaymentProviderModal
        open={modalOpen}
        onOpenChange={(open) => {
          setModalOpen(open);
          if (!open) {
            setPendingPlan(null);
            setLoadingProvider(null);
          }
        }}
        providers={enabledProviders.length ? enabledProviders : ['stripe']}
        loadingProvider={loadingProvider}
        onSelect={handleProviderSelect}
        planName={pendingPlan?.name}
        price={pendingPlan?.price}
      />
    </section>
  );
}
