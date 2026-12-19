import { ArrowRight, ArrowUpRight, Check, Minus } from "lucide-react";
import { PLANS, type PlanDefinition } from "@/lib/plans";
import type { PlanType } from "@/types/database";
import { formatIDR } from "@/lib/utils";
import { MotionLiftCard } from "@/components/motion/interactive-primitives";
import { DemoLoadingLink } from "./demo-loading-link";
import { MascotFigure } from "./mascot-figure";

export function PricingSection({
  plans = PLANS,
}: {
  plans?: Record<PlanType, PlanDefinition>;
}) {
  const planList = [plans.WEDDING_ONLY, plans.COMPLETE_PASS];

  return (
    <section
      id="harga"
      className="scroll-mt-16 bg-[#f0f3ff] px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <div
          data-gsap="reveal"
          className="mx-auto mb-12 max-w-2xl text-center space-y-3"
        >
          <span className="inline-flex items-center rounded-full bg-[#dbdbff] px-4 py-1 text-xs font-medium text-[#323338]">
            Harga Transparan · Tanpa Langganan Bulanan
          </span>
          <h2 className="font-display text-3xl font-semibold leading-[1.25] tracking-[-0.02em] text-[#323338] sm:text-5xl">
            Sekali bayar untuk 2 akun pasangan.
          </h2>
          <p className="text-sm sm:text-base font-normal text-[#535768]">
            Pilih paket sesuai kebutuhan kalian. Aktivasi instan otomatis via Midtrans.
          </p>
        </div>

        <div
          data-gsap="stagger"
          className="grid grid-cols-1 items-stretch gap-8 md:gap-6 md:grid-cols-2 pt-6"
        >
          {planList.map((plan) => {
            const isPrimary = Boolean(plan.recommended);
            return (
              <div key={plan.id} data-gsap="stagger-item" className="relative h-full">
                <MotionLiftCard className="relative h-full" liftY={isPrimary ? -6 : -4}>
                  {isPrimary && (
                    <div className="pointer-events-none absolute -top-11 right-4 sm:-top-12 sm:right-6 z-20">
                      <MascotFigure
                        src="/images/mascot/mascot-bride-head-love.webp"
                        alt="Maskot wanita NikahPlan bermata hati merekomendasikan Paket Lengkap"
                        width={386}
                        height={440}
                        imageClassName="w-[84px] sm:w-[98px]"
                      />
                    </div>
                  )}
                  <div
                    className={`relative h-full overflow-hidden flex flex-col justify-between rounded-[24px] bg-white p-6 sm:p-8 text-[#323338] ${
                      isPrimary
                        ? "border-2 border-[#6161ff] shadow-elevated"
                        : "border border-[#dddfeb] shadow-soft"
                    }`}
                  >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#323338]">
                        {plan.name}
                      </h3>
                      <p className="mt-1 text-sm font-normal text-[#535768]">
                        {plan.tagline}
                      </p>
                    </div>
                    {plan.badge && (
                      <span className="shrink-0 rounded-full bg-[#dbdbff] px-3 py-1 text-xs font-semibold text-[#323338]">
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <div className="mt-6 border-y border-[#dddfeb] py-5">
                    <p className="text-xs font-light text-[#808080] mb-1">
                      1× bayar seumur hidup · 2 akun pasangan
                    </p>
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-display text-4xl font-semibold tracking-[-0.02em] tabular-nums text-[#323338]">
                        {formatIDR(plan.price)}
                      </span>
                      {plan.originalPrice > plan.price && (
                        <span className="text-sm line-through tabular-nums text-[#808080]">
                          {formatIDR(plan.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  <ul className="mt-6 space-y-3">
                    {plan.features.map((feat) => (
                      <li
                        key={feat.label}
                        className="flex items-start gap-2.5 text-sm"
                      >
                        {feat.included ? (
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                              isPrimary
                                ? "bg-[#6161ff]/15 text-[#6161ff]"
                                : "bg-[#2a5c4e]/15 text-[#2a5c4e]"
                            }`}
                          >
                            <Check className="h-3 w-3 stroke-[2.5]" />
                          </span>
                        ) : (
                          <Minus className="mt-0.5 h-5 w-5 shrink-0 text-[#cacbcd]" />
                        )}
                        <span
                          className={
                            feat.included
                              ? "text-[#323338]"
                              : "text-[#808080] line-through"
                          }
                        >
                          {feat.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <DemoLoadingLink
                    href={`/checkout?plan=${plan.id}`}
                    data-track-btn={`cta_pricing_${plan.id.toLowerCase()}`}
                    data-track-section="pricing"
                    data-track-label={`Pilih ${plan.name}`}
                    loadingLabel="Membuka Checkout..."
                    trailingIcon={<ArrowRight className="h-4 w-4" />}
                    className={`flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm sm:text-base font-medium transition-colors ${
                      isPrimary
                        ? "bg-[#6161ff] text-white shadow-glow hover:bg-[#5555df]"
                        : "border border-[#6161ff] bg-white text-[#6161ff] hover:bg-[#f0f3ff]"
                    }`}
                  >
                    Pilih {plan.name}
                  </DemoLoadingLink>
                </div>
                  </div>
                </MotionLiftCard>
              </div>
            );
          })}
        </div>

        {/* Payment Trust & Demo Fallback */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-[16px] border border-[#dddfeb] bg-white px-5 py-4 text-xs text-[#535768]">
          <p className="text-center sm:text-left">
            <strong className="font-semibold text-[#323338]">
              Pembayaran Instan &amp; Aman:
            </strong>{" "}
            QRIS, BCA, Mandiri, BRI, BNI, GoPay &amp; Kartu &bull;{" "}
            <strong className="font-semibold text-[#2a5c4e]">
              Garansi 7 Hari Uang Kembali
            </strong>
          </p>
          <DemoLoadingLink
            href="/demo"
            loadingLabel="Membuka Demo..."
            spinnerClassName="h-3.5 w-3.5"
            trailingIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
            className="inline-flex items-center gap-1.5 font-medium text-[#5034ff] hover:underline shrink-0"
          >
            Masih ragu? Coba Demo Gratis dulu
          </DemoLoadingLink>
        </div>
      </div>
    </section>
  );
}
