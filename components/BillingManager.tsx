"use client";

import { useState } from "react";
import { upgradeToProDemoAction } from "@/lib/actions/design";

interface BillingManagerProps {
  currentPlan: "FREE" | "PRO";
  storeName: string;
  storeSlug: string;
  compactHeader?: boolean;
}

export default function BillingManager({
  currentPlan,
  compactHeader = false,
}: BillingManagerProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const isStripeDisabled = true;

  const handleUpgrade = async () => {
    if (isStripeDisabled) {
      setErrorMessage("Stripe está deshabilitado. Usa Activate PRO (Bypass).");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "An error occurred while preparing the payment."
        );
      }

      if (data.url) {
        // Redirect to Stripe Checkout in Test mode
        window.location.href = data.url;
      } else {
        throw new Error("No payment URL was returned.");
      }
    } catch (err: unknown) {
      console.error(err);
      const message = err instanceof Error ? err.message : "";
      setErrorMessage(
        message ||
          "Stripe is not configured locally in environment variables or the connection failed."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoUpgrade = async () => {
    setIsDemoLoading(true);
    setErrorMessage("");
    try {
      const res = await upgradeToProDemoAction();
      if (res.success) {
        window.location.reload();
      } else {
        setErrorMessage(res.message || "Could not activate the demo plan.");
      }
    } catch (e) {
      console.error(e);
      setErrorMessage("Connection failed while activating the demo plan.");
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <div className="space-y-8 select-none">
      {!compactHeader && (
        <div>
          <p className="text-sm font-black uppercase tracking-[0.16em] text-accent-teal">
            Plans
          </p>
          <h2 className="mt-2 text-4xl font-black leading-[0.95] tracking-[-0.06em] text-primary-text sm:text-5xl">
            Subscription & Billing
          </h2>
          <p className="text-secondary-text text-base font-semibold mt-2">
            Manage your catalog growth and the available product limit.
          </p>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-semibold max-w-2xl">
          ⚠️ {errorMessage}
        </div>
      )}

      {currentPlan === "FREE" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Current Plan Detail Card */}
          <div className="lg:col-span-4 p-6 rounded-xl bg-surface/70 border border-border-accent space-y-4 shadow-sm">
            <span className="text-secondary-text text-[10px] font-black uppercase tracking-[0.14em] block">
              Active Plan
            </span>
            <h3 className="text-2xl font-black text-primary-text">Free Plan</h3>
            <p className="text-secondary-text text-xs font-semibold leading-relaxed">
              You are limited to a maximum of **15 products** and basic color customization.
            </p>
            <div className="pt-4 border-t border-border-accent">
              <span className="text-3xl font-black text-primary-text tracking-[-0.05em]">$0</span>
              <span className="text-secondary-text text-xs font-bold">/ month</span>
            </div>
          </div>

          {/* Pro Benefits Card & Payment Button */}
          <div className="lg:col-span-8 p-8 rounded-xl bg-primary-text text-background space-y-6 relative overflow-hidden shadow-2xl shadow-slate-950/10">
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-accent-teal/25 rounded-full blur-3xl pointer-events-none" />
            <div>
              <span className="px-3 py-1 mb-3 rounded-full bg-background/10 border border-background/15 text-[10px] font-black text-accent-teal tracking-[0.14em] uppercase inline-block">
                Recommended
              </span>
              <h3 className="text-3xl font-black tracking-[-0.05em]">
                Upgrade to ToqueLink Pro
              </h3>
              <p className="text-background/65 text-sm font-semibold mt-2">
                Expand your digital business without limits and with full brand control.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-bold text-background/75">
              <div className="flex items-center gap-3">
                <span className="text-accent-teal text-lg">✓</span> Unlimited products & images
              </div>
              <div className="flex items-center gap-3">
                <span className="text-accent-teal text-lg">✓</span> Advanced design customization
              </div>
              <div className="flex items-center gap-3">
                <span className="text-accent-teal text-lg">✓</span> Live visit tracking
              </div>
              <div className="flex items-center gap-3">
                <span className="text-accent-teal text-lg">✓</span> Priority support
              </div>
            </div>

            <div className="pt-6 border-t border-background/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-3xl font-black tracking-[-0.05em]">$8.00 USD</span>
                <span className="text-background/50 text-xs font-bold">/ month</span>
              </div>
              
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {/* Demo Bypass Button */}
                <button
                  type="button"
                  onClick={handleDemoUpgrade}
                  disabled={isDemoLoading || isLoading}
                  className="px-6 py-3.5 rounded-full font-black bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all active:scale-[0.98] disabled:opacity-50 text-xs text-center cursor-pointer shadow-sm flex items-center justify-center gap-1.5"
                  title="Activate PRO plan instantly without going through Stripe (Sandbox only)"
                >
                  {isDemoLoading ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin" />
                      Activating...
                    </>
                  ) : (
                    "⚡ Activate PRO (Bypass)"
                  )}
                </button>

                <button
                  onClick={handleUpgrade}
                  disabled={isStripeDisabled || isLoading || isDemoLoading}
                  className="px-6 py-3.5 rounded-full font-black bg-background text-primary-text hover:opacity-90 transition-all active:scale-[0.98] disabled:opacity-50 text-center cursor-pointer"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4.5 h-4.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Connecting...
                    </span>
                  ) : (
                    "Stripe disabled"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Active Pro Plan */
        <div className="p-8 rounded-xl bg-primary-text text-background shadow-2xl relative overflow-hidden max-w-3xl">
          <div className="absolute -top-32 -right-32 w-64 h-64 bg-accent-teal/25 rounded-full blur-3xl pointer-events-none" />
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6">
            <div className="space-y-4">
              <span className="px-3 py-1 rounded-full bg-background/10 border border-background/15 text-[10px] font-black text-accent-teal tracking-[0.14em] uppercase inline-block">
                Active Subscription
              </span>
              <h3 className="text-3xl font-black tracking-[-0.05em]">
                Pro Membership Active
              </h3>
              <p className="text-background/65 text-xs font-semibold leading-relaxed max-w-md">
                Thank you for trusting ToqueLink! You have unlimited inventory, live visit metrics and full visual theme customization for your public catalog enabled.
              </p>
              <div className="pt-4 flex items-center gap-3">
                <span className="text-xs text-background/45 font-black uppercase tracking-[0.14em]">
                  Next Payment:
                </span>
                <span className="text-xs text-background/75 font-bold">
                  {new Date(
                    new Date().setMonth(new Date().getMonth() + 1)
                  ).toLocaleDateString("en-US", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
            
            <div className="text-right flex flex-col items-end gap-2 shrink-0">
              <span className="text-2xl font-black">$8.00 / month</span>
              <span className="text-background/45 text-[10px] font-black uppercase tracking-[0.14em] block">
                Billed via Stripe Checkout
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
