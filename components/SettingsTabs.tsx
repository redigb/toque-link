"use client";

import { useState, useTransition } from "react";
import { StoreConfig } from "@/lib/repos/stores";
import BillingManager from "@/components/BillingManager";
import { 
  updateStoreNameAction, 
  createAdditionalStoreAction, 
  switchActiveStoreAction 
} from "@/lib/actions/settings";
import { Store, Palette, Sliders, Check, Sparkles, Layout } from "lucide-react";

interface SettingsTabsProps {
  store: StoreConfig;
  allStores: StoreConfig[];
}

export default function SettingsTabs({ store, allStores }: SettingsTabsProps) {
  const [activeTab, setActiveTab] = useState<"billing" | "store" | "multistore">("store");
  const [isPending, startTransition] = useTransition();

  // Store form state
  const [storeName, setStoreName] = useState(store.name);
  const [storeMessage, setStoreMessage] = useState("");
  const [storeError, setStoreError] = useState("");

  // Multi-store form state
  const [newStoreName, setNewStoreName] = useState("");
  const [newStoreSlug, setNewStoreSlug] = useState("");
  const [multiMessage, setMultiMessage] = useState("");
  const [multiError, setMultiError] = useState("");

  const handleUpdateStoreName = (e: React.FormEvent) => {
    e.preventDefault();
    setStoreMessage("");
    setStoreError("");

    startTransition(async () => {
      const res = await updateStoreNameAction(storeName);
      if (res.success) {
        setStoreMessage("Catalog name updated successfully!");
      } else {
        setStoreError(res.message || "Could not update the name.");
      }
    });
  };

  const handleCreateStore = (e: React.FormEvent) => {
    e.preventDefault();
    setMultiMessage("");
    setMultiError("");

    startTransition(async () => {
      const res = await createAdditionalStoreAction(newStoreName, newStoreSlug);
      if (res.success) {
        setMultiMessage("New catalog created successfully! You can manage it from the list below.");
        setNewStoreName("");
        setNewStoreSlug("");
        // Refresh page to list the new store
        setTimeout(() => window.location.reload(), 1500);
      } else {
        setMultiError(res.message || "Failed to create the store.");
      }
    });
  };

  const handleSwitchStore = (slug: string) => {
    setStoreError("");
    setMultiError("");

    startTransition(async () => {
      const res = await switchActiveStoreAction(slug);
      if (res.success) {
        window.location.href = "/dashboard";
      } else {
        setMultiError(res.message || "Failed to switch store.");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Sliding Tab Selector */}
      <div className="flex border-b border-border-accent bg-surface/50 p-1 rounded-xl gap-1 max-w-md">
        {[
          { id: "store", label: "My Store" },
          { id: "multistore", label: "Multi-Store" },
          { id: "billing", label: "Billing & Plan" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 py-2.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              activeTab === tab.id
                ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 shadow-sm"
                : "text-secondary-text hover:text-primary-text hover:bg-background/60"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: BILLING */}
      {activeTab === "billing" && (
        <div className="space-y-4">
          <BillingManager
            currentPlan={store.plan}
            storeName={store.name}
            storeSlug={store.slug}
            compactHeader
          />
        </div>
      )}

      {/* TAB 2: MY STORE SETTINGS */}
      {activeTab === "store" && (
        <div className="p-6 rounded-xl bg-surface/75 border border-border-accent shadow-xs max-w-2xl space-y-6">
          <div>
            <h3 className="text-xl font-extrabold text-primary-text tracking-tight">Your Store Details</h3>
            <p className="text-secondary-text text-xs font-semibold mt-0.5">Configure the basic information visible for your business.</p>
          </div>

          {storeMessage && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold text-center">
              {storeMessage}
            </div>
          )}

          {storeError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold text-center">
              {storeError}
            </div>
          )}

          <form onSubmit={handleUpdateStoreName} className="space-y-4">
            <div>
              <label className="block text-secondary-text text-[10px] font-black uppercase tracking-wider mb-2">Catalog Name</label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-background border border-border-accent text-primary-text outline-none transition-all placeholder:text-secondary-text/30 font-bold text-sm focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="block text-secondary-text text-[10px] font-black uppercase tracking-wider mb-2">Your Store Link (Slug)</label>
              <div className="w-full px-4 py-3 rounded-xl bg-background border border-border-accent text-secondary-text font-bold text-sm select-all">
                toquelink.app/{store.slug}
              </div>
              <p className="text-[10px] text-secondary-text/60 font-semibold mt-1.5">The slug is unique and permanent to protect your shared links.</p>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="px-6 py-3 rounded-xl text-xs font-extrabold bg-slate-950 dark:bg-white dark:text-slate-950 text-white hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
            >
              {isPending ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: MULTI-STORE MANAGEMENT */}
      {activeTab === "multistore" && (
        <div className="space-y-6 max-w-4xl">
          {store.plan !== "PRO" ? (
            /* FREE Plan Lock */
            <div className="p-8 rounded-xl bg-primary-text text-background shadow-2xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/25 rounded-full blur-3xl pointer-events-none" />
              <div className="space-y-4">
                <span className="px-3 py-1 rounded-full bg-background/10 border border-background/15 text-[10px] font-black text-amber-400 tracking-[0.14em] uppercase inline-block">
                  🔒 Pro Plan Exclusive
                </span>
                <h3 className="text-2xl sm:text-3xl font-black tracking-[-0.05em]">Multi-Store Support</h3>
                <p className="text-background/70 text-xs font-semibold leading-relaxed max-w-md">
                  Do you manage multiple business lines or branches? Upgrade to the **Pro Plan** to create unlimited additional catalogs and manage them all under the same ToqueLink account.
                </p>
              </div>
              
              <button
                type="button"
                onClick={() => setActiveTab("billing")}
                className="px-5 py-3 rounded-xl font-black bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer text-xs active:scale-95 transition-transform"
              >
                Upgrade to Pro now
              </button>
            </div>
          ) : (
            /* Active Multi-Store Console for PRO users */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* New Store Form */}
              <div className="lg:col-span-5 p-6 rounded-xl bg-surface/75 border border-border-accent shadow-xs space-y-6">
                <div>
                  <h3 className="text-lg font-extrabold text-primary-text tracking-tight flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500" /> Create New Catalog
                  </h3>
                  <p className="text-secondary-text text-[11px] font-semibold mt-0.5">Add an additional store right away.</p>
                </div>

                {multiMessage && (
                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold text-center">
                    {multiMessage}
                  </div>
                )}

                {multiError && (
                  <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold text-center">
                    {multiError}
                  </div>
                )}

                <form onSubmit={handleCreateStore} className="space-y-4">
                  <div>
                    <label className="block text-secondary-text text-[10px] font-black uppercase tracking-wider mb-2">Business Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Rustic Furniture Co."
                      value={newStoreName}
                      onChange={(e) => {
                        setNewStoreName(e.target.value);
                        // Auto-generate suggested slug
                        setNewStoreSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "").replace(/\s+/g, "-").substring(0, 30));
                      }}
                      className="w-full px-4 py-3 rounded-xl bg-background border border-border-accent text-primary-text outline-none transition-all placeholder:text-secondary-text/30 font-bold text-xs focus:border-[var(--accent)]"
                    />
                  </div>

                  <div>
                    <label className="block text-secondary-text text-[10px] font-black uppercase tracking-wider mb-2">Catalog URL (Slug)</label>
                    <div className="flex items-center bg-background border border-border-accent rounded-xl overflow-hidden px-3">
                      <span className="text-secondary-text/50 font-bold text-xs shrink-0 select-none">toquelink.app/</span>
                      <input
                        type="text"
                        required
                        placeholder="rustic-furniture"
                        value={newStoreSlug}
                        onChange={(e) => setNewStoreSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                        className="w-full py-3 pl-1 bg-transparent text-primary-text outline-none font-bold text-xs"
                      />
                    </div>
                    <p className="text-[9px] text-secondary-text/50 font-semibold mt-1.5">Lowercase letters, numbers and dashes only.</p>
                  </div>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="w-full py-3 rounded-xl text-xs font-extrabold bg-slate-950 dark:bg-white dark:text-slate-950 text-white hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isPending ? "Processing..." : "Create Catalog"}
                  </button>
                </form>
              </div>

              {/* Available Stores List */}
              <div className="lg:col-span-7 p-6 rounded-xl bg-surface/75 border border-border-accent shadow-xs space-y-6">
                <div>
                  <h3 className="text-lg font-extrabold text-primary-text tracking-tight">Your Catalogs</h3>
                  <p className="text-secondary-text text-[11px] font-semibold mt-0.5">Select the catalog you want to edit right now.</p>
                </div>

                <div className="divide-y divide-border-accent/50">
                  {allStores.map((s) => {
                    const isActive = s.slug === store.slug;
                    return (
                      <div key={s.slug} className="py-4 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-extrabold text-sm text-primary-text truncate">{s.name}</span>
                            {isActive ? (
                              <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 rounded text-[8px] font-black uppercase tracking-wider leading-none">
                                Active
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 bg-amber-500/15 text-amber-500 rounded text-[8px] font-black uppercase tracking-wider leading-none border border-amber-500/15">
                                PRO
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-secondary-text font-medium block mt-1">toquelink.app/{s.slug}</span>
                        </div>

                        {!isActive ? (
                          <button
                            onClick={() => handleSwitchStore(s.slug)}
                            disabled={isPending}
                            className="px-3.5 py-1.5 rounded-lg border border-border-accent bg-background hover:bg-border-accent/40 text-[10px] font-black text-primary-text cursor-pointer hover:border-primary-text/40 transition-colors disabled:opacity-50 shrink-0"
                          >
                            Manage
                          </button>
                        ) : (
                          <span className="text-[10px] text-emerald-500 font-extrabold flex items-center gap-1 shrink-0">
                            <Check className="w-3.5 h-3.5" /> Editing
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}
        </div>
      )}
    </div>
  );
}
