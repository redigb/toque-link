"use client";

import { useState, useTransition, useRef } from "react";
import { StoreTheme } from "@/lib/repos/stores";
import { updateThemeAction } from "@/lib/actions/design";
import { getUploadUrlAction } from "@/lib/actions/products";
import { 
  Store, 
  Image as ImageIcon, 
  Upload, 
  Smartphone, 
  Monitor, 
  Search, 
  Send, 
  Sparkles, 
  Layout, 
  Palette, 
  Sliders, 
  Link as LinkIcon, 
  Check,
  Heart
} from "lucide-react";

// Iconos SVG nativos y compatibles para evitar problemas de versiones de paquetes
const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);


interface DesignEditorProps {
  initialTheme: StoreTheme;
  storeName: string;
  storeSlug: string;
  plan?: "FREE" | "PRO";
}

export default function DesignEditor({
  initialTheme,
  storeName,
  storeSlug,
  plan = "FREE",
}: DesignEditorProps) {
  // Default values initialization for the design cockpit
  const [theme, setTheme] = useState<StoreTheme>({
    ...initialTheme,
    showHeroBanner: initialTheme.showHeroBanner !== false,
    showTimeline: initialTheme.showTimeline !== false,
    showBentoBanners: initialTheme.showBentoBanners !== false,
    showHeaderSearch: initialTheme.showHeaderSearch !== false,
    typography: initialTheme.typography || "sans",
  });

  const handleFeatureChange = (key: keyof StoreTheme, value: any, isProFeature: boolean = false) => {
    if (isProFeature && plan === "FREE") {
      setErrorMessage("🔒 PRO Feature: Upgrade to the Pro Plan to unlock premium templates, custom typography and additional banners.");
      // Clear success message
      setSuccessMessage("");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    handleChange(key, value);
  };

  const [activeTab, setActiveTab] = useState<"identity" | "styles" | "blocks" | "footer">("identity");
  const [deviceType, setDeviceType] = useState<"desktop" | "mobile">("desktop");
  const [isPending, startTransition] = useTransition();
  const [uploadingState, setUploadingState] = useState<Record<string, boolean>>({});
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Quick color preset suggestions
  const colorPresets = [
    { name: "Emerald", color: "#0f766e", bg: "bg-[#0f766e]" },
    { name: "Royal Blue", color: "#1d4ed8", bg: "bg-[#1d4ed8]" },
    { name: "Flamingo Pink", color: "#be185d", bg: "bg-[#be185d]" },
    { name: "Terracotta Orange", color: "#c2410c", bg: "bg-[#c2410c]" },
    { name: "Mystic Violet", color: "#6d28d9", bg: "bg-[#6d28d9]" },
    { name: "Slate Minimal", color: "#334155", bg: "bg-[#334155]" },
  ];

  // Manejar cambios en campos
  const handleChange = (key: keyof StoreTheme, value: any) => {
    setTheme((prev) => ({ ...prev, [key]: value }));
  };

  // Subir archivos a S3 con indicador de progreso de carga
  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "logoUrl" | "bannerUrl" | "bannerPromo1Url" | "bannerPromo2Url"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingState((prev) => ({ ...prev, [type]: true }));
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const res = await getUploadUrlAction(file.name, file.type);
      if (!res.success || !res.uploadUrl || !res.publicUrl) {
        setErrorMessage(res.message || "Error al preparar la subida de imagen.");
        return;
      }

      const uploadResponse = await fetch(res.uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error("Error en la transferencia de datos.");
      }

      handleChange(type, res.publicUrl);
    } catch (err) {
      console.error(err);
      setErrorMessage("An error occurred while uploading the image to the cloud.");
    } finally {
      setUploadingState((prev) => ({ ...prev, [type]: false }));
    }
  };

  // Guardar cambios en base de datos
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    startTransition(async () => {
      const res = await updateThemeAction(theme);
      if (res.success) {
        setSuccessMessage("✅ Store design saved successfully!");
        // Hide success message after a few seconds
        setTimeout(() => setSuccessMessage(""), 5000);
      } else {
        setErrorMessage(res.message || "Failed to save design changes.");
      }
    });
  };

  // Renderizador de un cargador de archivos premium estilizado
  const renderImageUploader = (
    label: string,
    value: string | undefined,
    type: "logoUrl" | "bannerUrl" | "bannerPromo1Url" | "bannerPromo2Url",
    placeholderIcon: React.ReactNode
  ) => {
    const isUploading = uploadingState[type];

    return (
      <div className="space-y-2">
        <label className="block text-secondary-text text-xs font-black uppercase tracking-[0.14em]">
          {label}
        </label>
        <div className="flex items-center gap-4 p-4 rounded-2xl bg-background/50 border border-border-accent/80 transition-all hover:border-[var(--accent)]/30">
          <div className="w-16 h-16 rounded-xl border border-border-accent bg-background overflow-hidden flex items-center justify-center shrink-0 shadow-2xs relative">
            {value ? (
              <img src={value} alt={label} className="w-full h-full object-cover" />
            ) : (
              placeholderIcon
            )}
            {isUploading && (
              <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center backdrop-blur-xs">
                <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              </div>
            )}
          </div>
          <div className="flex-1">
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                id={`file-input-${type}`}
                onChange={(e) => handleImageUpload(e, type)}
                disabled={isUploading}
                className="hidden"
              />
              <label
                htmlFor={`file-input-${type}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-slate-950 dark:bg-white dark:text-slate-950 text-white hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-xs border border-white/5"
              >
                <Upload className="w-3.5 h-3.5" />
                {value ? "Cambiar Imagen" : "Subir Archivo"}
              </label>
            </div>
            <p className="text-[10px] text-secondary-text font-medium mt-1.5">
              Recommended formats: PNG, JPG, WebP. Max 4MB.
            </p>
          </div>
        </div>
      </div>
    );
  };

  // Simulated typographic classes
  const getTypographyClass = () => {
    switch (theme.typography) {
      case "serif":
        return "font-serif";
      case "mono":
        return "font-mono";
      default:
        return "font-sans";
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative pb-12">
      
      {/* LADO IZQUIERDO: FORMULARIO DE PERSONALIZACIÓN ("CABINA DE AVIÓN") */}
      <form onSubmit={handleSave} className="lg:col-span-7 space-y-6">
        <div className="space-y-2">
          <p className="text-sm font-black uppercase tracking-[0.16em] text-accent-teal">
            Store Appearance
          </p>
          <div className="flex items-center gap-3 mt-2">
            <h2 className="text-4xl font-black leading-[0.95] tracking-[-0.06em] text-primary-text sm:text-5xl">
              Design Cockpit
            </h2>
            <span className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-wider inline-block leading-none border ${
              plan === "PRO" 
                ? "bg-amber-500/10 border-amber-500/20 text-amber-500 shadow-xs" 
                : "bg-slate-500/10 border-slate-500/20 text-slate-400"
            }`}>
              Plan {plan}
            </span>
          </div>
          <p className="text-secondary-text text-base font-semibold mt-2">
            Configure each block of your catalog with one-click controls and preview changes live.
          </p>
        </div>

        {/* Notificaciones */}
        {successMessage && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm text-center font-bold">
            {successMessage}
          </div>
        )}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm text-center font-bold">
            {errorMessage}
          </div>
        )}

        {/* PREMIUM UX TABS */}
        <div className="flex border-b border-border-accent bg-surface/50 p-1 rounded-xl gap-1">
          {[
            { id: "identity", label: "Identity", icon: <Store className="w-3.5 h-3.5" /> },
            { id: "styles", label: "Styles", icon: <Palette className="w-3.5 h-3.5" /> },
            { id: "blocks", label: "Blocks", icon: <Sliders className="w-3.5 h-3.5" /> },
            { id: "footer", label: "Footer & Social", icon: <LinkIcon className="w-3.5 h-3.5" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                activeTab === tab.id
                  ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 shadow-sm"
                  : "text-secondary-text hover:text-primary-text hover:bg-background/60"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* CONTENIDOS DE PESTAÑAS */}
        <div className="p-6 rounded-2xl bg-surface/65 border border-border-accent space-y-6 shadow-sm backdrop-blur-md">
          
          {/* PESTAÑA 1: IDENTIDAD */}
          {activeTab === "identity" && (
            <div className="space-y-6">
              <div>
                <label className="block text-secondary-text text-xs font-black uppercase tracking-[0.14em] mb-2">
                  Welcome Message
                </label>
                <input
                  type="text"
                  value={theme.welcomeMsg || ""}
                  onChange={(e) => handleChange("welcomeMsg", e.target.value)}
                  placeholder="Welcome to our design store!"
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border-accent focus:border-[var(--accent)] text-primary-text outline-none placeholder:text-secondary-text/30 transition-all text-xs font-bold"
                />
              </div>

              {renderImageUploader("Store Logo", theme.logoUrl, "logoUrl", <Store className="text-secondary-text/40 w-7 h-7" />)}
              
              {renderImageUploader("Hero Cover Banner", theme.bannerUrl, "bannerUrl", <ImageIcon className="text-secondary-text/40 w-7 h-7" />)}
            </div>
          )}

          {/* PESTAÑA 2: ESTILOS */}
          {activeTab === "styles" && (
            <div className="space-y-6">
              {/* Selector de color interactivo */}
              <div className="space-y-3">
                <label className="block text-secondary-text text-xs font-black uppercase tracking-[0.14em]">
                  Accent Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={theme.accentColor}
                    onChange={(e) => handleChange("accentColor", e.target.value)}
                    className="w-11 h-11 rounded-xl bg-transparent border-0 cursor-pointer outline-none shrink-0"
                  />
                  <input
                    type="text"
                    value={theme.accentColor}
                    onChange={(e) => handleChange("accentColor", e.target.value)}
                    placeholder="#3b82f6"
                    className="w-32 px-4 py-2.5 rounded-xl bg-background border border-border-accent text-primary-text outline-none text-xs font-mono font-bold"
                  />
                </div>

                {/* Presets Rápidos */}
                <div className="space-y-1.5 pt-1">
                  <span className="block text-[10px] text-secondary-text font-extrabold uppercase tracking-wide">
                    Recommended Quick Palettes:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {colorPresets.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => handleChange("accentColor", preset.color)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-accent/60 bg-background text-[10px] font-bold text-primary-text hover:bg-background/80 cursor-pointer transition-all active:scale-95"
                      >
                        <span className={`w-3 h-3 rounded-full ${preset.bg} inline-block border border-white/10`} />
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>



              {/* Selector Tipográfico */}
              <div>
                <label className="block text-secondary-text text-xs font-black uppercase tracking-[0.14em] mb-2 flex items-center justify-between">
                  <span>Brand Typography</span>
                  {plan === "FREE" && <span className="text-[8px] font-black text-amber-500 uppercase tracking-widest leading-none">🔒 PRO</span>}
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {([
                    ["sans", "Sans Serif", "font-sans", false],
                    ["serif", "Elegant Serif", "font-serif", true],
                    ["mono", "Modern Mono", "font-mono", true],
                  ] as const).map(([typo, label, fontClass, isPro]) => {
                    const isLocked = isPro && plan === "FREE";
                    return (
                      <button
                        key={typo}
                        type="button"
                        onClick={() => handleFeatureChange("typography", typo, isPro)}
                        className={`rounded-xl border py-3 px-1.5 text-[10px] sm:text-xs font-bold transition-all cursor-pointer relative ${fontClass} ${
                          (theme.typography || "sans") === typo
                            ? "border-primary-text bg-primary-text text-background font-extrabold"
                            : "border-border-accent bg-background text-secondary-text hover:text-primary-text"
                        } ${isLocked ? "opacity-75 hover:border-amber-500/50" : ""}`}
                      >
                        {isLocked ? `🔒 ${label.split(" ")[0]}` : label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Estilo de Tarjeta */}
              <div>
                <label className="block text-secondary-text text-xs font-black uppercase tracking-[0.14em] mb-2">
                  Product Card Style
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(["glass", "flat", "outline"] as const).map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => handleChange("cardStyle", style)}
                      className={`py-3 px-2 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${
                        theme.cardStyle === style
                          ? "bg-primary-text border-primary-text text-background font-extrabold"
                          : "bg-background border-border-accent text-secondary-text hover:text-primary-text"
                      }`}
                    >
                      {style === "glass" && "Glassmorphism"}
                      {style === "flat" && "Flat / Solid"}
                      {style === "outline" && "Outline Only"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PESTAÑA 3: BLOQUES (ESTRUCTURA) */}
          {activeTab === "blocks" && (
            <div className="space-y-6">
              {/* Plantilla */}
              <div>
                <label className="block text-secondary-text text-xs font-black uppercase tracking-[0.14em] mb-2 flex items-center justify-between">
                  <span>Catalog Base Template</span>
                  {plan === "FREE" && <span className="text-[8px] font-black text-amber-500 uppercase tracking-widest leading-none">🔒 PRO</span>}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {([
                    ["minimal", "Minimalist (Clean Bento)", false],
                    ["furnix", "Furnix (Premium Editorial)", true],
                  ] as const).map(([tmpl, label, isPro]) => {
                    const isLocked = isPro && plan === "FREE";
                    return (
                      <button
                        key={tmpl}
                        type="button"
                        onClick={() => handleFeatureChange("template", tmpl, isPro)}
                        className={`py-3 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          (theme.template || "minimal") === tmpl
                            ? "bg-primary-text border-primary-text text-background font-extrabold"
                            : "bg-background border-border-accent text-secondary-text hover:text-primary-text"
                        } ${isLocked ? "opacity-75 hover:border-amber-500/50" : ""}`}
                      >
                        {isLocked ? `🔒 ${label.split(" ")[0]} (Pro)` : label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Switches de Visibilidad */}
              <div className="space-y-4 pt-2 border-t border-border-accent/40">
                <h4 className="text-xs font-black text-primary-text uppercase tracking-wider mb-2">
                  Catalog Section Visibility
                </h4>

                {[
                  { key: "showHeroBanner", label: "Top Hero Banner", desc: "Shows the top block with logo and message" },
                  { key: "showHeaderSearch", label: "Search Bar", desc: "Allows users to search products directly" },
                  { key: "showTimeline", label: "'Simple Purchase' Block", desc: "Explains order steps to the user (Minimalist only)" },
                  { key: "showBentoBanners", label: "Promotional Banners", desc: "Shows the sidebar offers column (Furnix only)" },
                ].map((item) => {
                  const val = theme[item.key as keyof StoreTheme] !== false;
                  return (
                    <div key={item.key} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-background/45 border border-border-accent/60">
                      <div>
                        <span className="text-xs font-bold text-primary-text block">{item.label}</span>
                        <span className="text-[10px] text-secondary-text font-semibold mt-0.5 block">{item.desc}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleChange(item.key as any, !val)}
                        className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                          val ? "bg-emerald-500" : "bg-slate-350 dark:bg-slate-800"
                        }`}
                      >
                        <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                          val ? "translate-x-5" : "translate-x-0"
                        }`} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* PESTAÑA 4: REDES Y FOOTER */}
          {activeTab === "footer" && (
            <div className="space-y-6">
              {/* Enlaces de Redes Sociales */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-primary-text uppercase tracking-wider">
                  Catalog Social Media
                </h4>
                
                {[
                  { key: "facebook", label: "Facebook Link", placeholder: "https://facebook.com/tienda" },
                  { key: "instagram", label: "Instagram Link", placeholder: "https://instagram.com/tienda" },
                  { key: "tiktok", label: "TikTok Link", placeholder: "https://tiktok.com/@tienda" },
                ].map((item) => (
                  <div key={item.key}>
                    <label className="block text-secondary-text text-[10px] font-bold uppercase tracking-wider mb-1.5">
                      {item.label}
                    </label>
                    <input
                      type="url"
                      value={(theme[item.key as keyof StoreTheme] as string) || ""}
                      onChange={(e) => handleChange(item.key as any, e.target.value)}
                      placeholder={item.placeholder}
                      className="w-full px-4 py-2.5 rounded-xl bg-background border border-border-accent focus:border-[var(--accent)] text-primary-text outline-none text-xs font-bold"
                    />
                  </div>
                ))}
              </div>

              {/* Texto de Footer */}
              <div className="space-y-4 border-t border-border-accent/40 pt-4">
                <h4 className="text-xs font-black text-primary-text uppercase tracking-wider">
                  Footer
                </h4>
                <div>
                  <label className="block text-secondary-text text-[10px] font-bold uppercase tracking-wider mb-1.5">
                    Copyright / Rights Text
                  </label>
                  <input
                    type="text"
                    value={theme.footerText || ""}
                    onChange={(e) => handleChange("footerText", e.target.value)}
                    placeholder={`© 2026 ${storeName}. All rights reserved.`}
                    className="w-full px-4 py-2.5 rounded-xl bg-background border border-border-accent focus:border-[var(--accent)] text-primary-text outline-none text-xs font-bold"
                  />
                </div>
              </div>

              {/* Banners Promocionales personalizados (Furnix) */}
              {theme.template === "furnix" && (
                <div className="space-y-4 border-t border-border-accent/40 pt-4">
                  <h4 className="text-xs font-black text-primary-text uppercase tracking-wider">
                    Bento Banner Images (Optional)
                  </h4>
                  {renderImageUploader("Promotional Banner Image 1 (Discount)", theme.bannerPromo1Url, "bannerPromo1Url", <ImageIcon className="text-secondary-text/40 w-6 h-6" />)}
                  {renderImageUploader("Promotional Banner Image 2 (Guarantee)", theme.bannerPromo2Url, "bannerPromo2Url", <ImageIcon className="text-secondary-text/40 w-6 h-6" />)}
                </div>
              )}

            </div>
          )}

        </div>

        {/* Botón de Guardar en la base de datos */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isPending || Object.values(uploadingState).some(Boolean)}
            className="px-6 py-3.5 rounded-xl font-bold bg-slate-950 text-white dark:bg-white dark:text-slate-950 hover:opacity-90 active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer shadow-lg border border-white/5"
          >
            {isPending ? "Saving Theme..." : "Save Design to Database"}
          </button>
        </div>
      </form>

      {/* LADO DERECHO: PREVISUALIZACIÓN DUAL EN TIEMPO REAL */}
      <div className="lg:col-span-5 flex flex-col items-center">
        {/* Encabezado y Conmutador de Dispositivo */}
        <div className="flex items-center justify-between w-full mb-3 max-w-[400px]">
          <span className="text-secondary-text text-xs font-black uppercase tracking-[0.14em]">
            Live Preview
          </span>
          <div className="flex bg-surface border border-border-accent p-0.5 rounded-lg gap-0.5">
            <button
              type="button"
              onClick={() => setDeviceType("desktop")}
              className={`px-3 py-1.5 rounded-md text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
                deviceType === "desktop"
                  ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                  : "text-secondary-text hover:text-primary-text"
              }`}
            >
              <Monitor className="w-3 h-3" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setDeviceType("mobile")}
              className={`px-3 py-1.5 rounded-md text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
                deviceType === "mobile"
                  ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                  : "text-secondary-text hover:text-primary-text"
              }`}
            >
              <Smartphone className="w-3 h-3" />
              Mobile
            </button>
          </div>
        </div>

        {/* CONTAINER MOCKUP DINÁMICO */}
        {deviceType === "desktop" ? (
          /* ================= PREVISUALIZACIÓN DE ESCRITORIO ================= */
          <div
            className={`w-full max-w-[460px] xl:max-w-[480px] h-[520px] rounded-2xl border border-border-accent/80 bg-background overflow-y-auto flex flex-col justify-between shadow-2xl relative select-none scrollbar-none transition-colors duration-300 ${getTypographyClass()}`}
            style={
              {
                "--accent": theme.accentColor,
                "--background": theme.colorMode === "dark" ? "#030712" : "#f8fafc",
                "--foreground": theme.colorMode === "dark" ? "#f8fafc" : "#0f172a",
                "--surface": theme.colorMode === "dark" ? "#0b0f19" : "#ffffff",
                "--border-color": theme.colorMode === "dark" ? "#1e293b" : "#e2e8f0",
              } as React.CSSProperties
            }
          >
            <div className="bg-[var(--background)] text-[var(--foreground)] min-h-full flex flex-col justify-between p-4">
              
              {/* Barra superior navegador simulada */}
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-[var(--surface)] border border-[var(--border-color)] flex items-center justify-center overflow-hidden">
                    {theme.logoUrl ? (
                      <img src={theme.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                      <Store className="w-3.5 h-3.5 text-secondary-text/50" />
                    )}
                  </div>
                  <span className="text-[10px] font-bold truncate max-w-[120px]">{storeName}</span>
                </div>
                {/* Redes sociales superiores */}
                <div className="flex items-center gap-2">
                  {theme.facebook && <FacebookIcon className="w-3.5 h-3.5 text-secondary-text hover:text-[var(--accent)] transition-colors" />}
                  {theme.instagram && <InstagramIcon className="w-3.5 h-3.5 text-secondary-text hover:text-[var(--accent)] transition-colors" />}
                </div>

              </div>

              {/* Cuerpo del Catálogo */}
              <div className="flex-1 space-y-4">
                {/* Hero del Catálogo */}
                {theme.showHeroBanner !== false && (
                  <div className={`p-4 rounded-xl border border-[var(--border-color)] bg-[var(--surface)] text-center space-y-2 relative overflow-hidden`}>
                    {theme.bannerUrl && (
                      <img src={theme.bannerUrl} alt="Portada" className="absolute inset-0 w-full h-full object-cover opacity-15" />
                    )}
                    <h4 className="text-xs font-black uppercase tracking-wider relative z-10">{storeName}</h4>
                    <p className="text-[9px] text-secondary-text font-medium leading-relaxed max-w-[220px] mx-auto relative z-10">
                      {theme.welcomeMsg || "Welcome to our catalog!"}
                    </p>
                  </div>
                )}

                {/* Timeline de Compra */}
                {theme.template !== "furnix" && theme.showTimeline !== false && (
                  <div className="grid grid-cols-3 gap-2 bg-[var(--surface)] border border-[var(--border-color)] p-2.5 rounded-xl text-[8px]">
                    <div className="flex gap-1.5 items-start">
                      <span className="w-4 h-4 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center text-[7px] font-extrabold">1</span>
                      <span className="font-bold">Pick</span>
                    </div>
                    <div className="flex gap-1.5 items-start">
                      <span className="w-4 h-4 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center text-[7px] font-extrabold">2</span>
                      <span className="font-bold">Details</span>
                    </div>
                    <div className="flex gap-1.5 items-start">
                      <span className="w-4 h-4 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center text-[7px] font-extrabold">3</span>
                      <span className="font-bold">WhatsApp</span>
                    </div>
                  </div>
                )}

                {/* Filtro y Barra de búsqueda */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-1">
                    <span className="px-2.5 py-1 rounded-full text-[8px] font-extrabold bg-primary-text text-background border border-primary-text">All</span>
                    <span className="px-2.5 py-1 rounded-full text-[8px] font-bold bg-[var(--surface)] text-secondary-text border border-[var(--border-color)]">Coffee</span>
                  </div>
                  {theme.showHeaderSearch !== false && (
                    <div className="relative w-24">
                      <Search className="absolute left-1.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 text-secondary-text/50" />
                      <div className="w-full rounded-md border border-[var(--border-color)] bg-[var(--surface)] h-5 pl-5" />
                    </div>
                  )}
                </div>

                {/* Grid de productos Bento */}
                {theme.template === "furnix" ? (
                  /* Furnix Bento Grid en Escritorio */
                  <div className="grid grid-cols-[1fr_120px] gap-3">
                    {/* Productos */}
                    <div className="grid grid-cols-2 gap-2.5">
                      {[1, 2].map((i) => (
                        <div key={i} className={`rounded-xl border border-[var(--border-color)] bg-[var(--surface)] overflow-hidden flex flex-col justify-between`}>
                          <div className="h-16 bg-slate-100 dark:bg-slate-800 flex items-center justify-center relative">
                            <span className="text-[7px] text-secondary-text/30">Muestra {i}</span>
                            <span className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-[#e2f16b] text-slate-950 text-[6px] font-bold rounded">Sala</span>
                            <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-slate-950 text-white flex items-center justify-center text-[8px] font-bold">+</span>
                          </div>
                          <div className="p-2 space-y-1.5">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[8px] font-bold truncate">Premium Sofa</span>
                              <Heart className="w-2.5 h-2.5 text-slate-350" />
                            </div>
                            <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-1.5 mt-auto">
                              <span className="text-[9px] font-extrabold">S/ 450</span>
                              <span className="text-[7px] font-extrabold text-[var(--accent)]">Add</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Banners Promocionales */}
                    {theme.showBentoBanners !== false && (
                      <div className="space-y-2">
                        {theme.bannerPromo1Url ? (
                          <div className="h-16 rounded-xl overflow-hidden border border-[var(--border-color)]">
                            <img src={theme.bannerPromo1Url} alt="Promo" className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="h-16 rounded-xl bg-gradient-to-br from-orange-400 to-pink-500 p-2 text-white flex flex-col justify-between">
                            <span className="text-[6px] font-black uppercase">20% OFF</span>
                            <span className="text-[7px] font-extrabold">Muebles</span>
                          </div>
                        )}
                        {theme.bannerPromo2Url ? (
                          <div className="h-20 rounded-xl overflow-hidden border border-[var(--border-color)]">
                            <img src={theme.bannerPromo2Url} alt="Promo" className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="h-20 rounded-xl bg-gradient-to-br from-blue-500 to-violet-700 p-2 text-white flex flex-col justify-between">
                            <span className="text-[6px] font-black uppercase">{storeName}</span>
                            <span className="text-[7px] font-extrabold leading-tight">Guarantee</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Minimalista Normal Grid */
                  <div className="grid grid-cols-2 gap-3">
                    {[1, 2].map((i) => (
                      <div key={i} className={`rounded-xl border border-[var(--border-color)] bg-[var(--surface)] overflow-hidden flex flex-col justify-between`}>
                        <div className="h-20 bg-slate-100 dark:bg-slate-800 flex items-center justify-center relative">
                          <span className="text-[7px] text-secondary-text/30">Muestra {i}</span>
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 bg-emerald-500/10 text-emerald-500 text-[6px] font-bold rounded">Stock</span>
                        </div>
                        <div className="p-2 space-y-1.5">
                          <span className="text-[7px] text-[var(--accent)] font-bold uppercase tracking-wider block">Sala</span>
                          <span className="text-[8px] font-bold block truncate">Premium Sofa</span>
                          <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-1.5 mt-auto">
                            <span className="text-[9px] font-extrabold">S/ 450</span>
                            <span className="text-[7px] font-extrabold text-[var(--accent)]">Add</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pie de Página */}
              <div className="border-t border-[var(--border-color)] pt-3 mt-4 text-center space-y-1">
                <span className="text-[7px] text-secondary-text font-bold block">
                  {theme.footerText || `© 2026 ${storeName}. All rights reserved.`}
                </span>
                <span className="text-[6px] text-secondary-text/50 block">Powered by ToqueLink</span>
              </div>

            </div>
          </div>
        ) : (
          /* ================= PREVISUALIZACIÓN DE CELULAR ================= */
          <div
            className={`w-[260px] h-[520px] rounded-[36px] border-[6px] shadow-2xl relative overflow-hidden flex flex-col justify-between transition-colors duration-300 ${
              theme.colorMode === "dark" ? "border-slate-800 bg-slate-950" : "border-slate-200 bg-[#faf9f6]"
            } ${getTypographyClass()}`}
            style={
              {
                "--accent": theme.accentColor,
                "--background": theme.colorMode === "dark" ? "#030712" : "#f8fafc",
                "--foreground": theme.colorMode === "dark" ? "#f8fafc" : "#0f172a",
                "--surface": theme.colorMode === "dark" ? "#0b0f19" : "#ffffff",
                "--border-color": theme.colorMode === "dark" ? "#1e293b" : "#e2e8f0",
              } as React.CSSProperties
            }
          >
            {/* Cámara Notch */}
            <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-16 h-3 bg-slate-800 rounded-full z-10" />

            <div className="flex-1 flex flex-col justify-between overflow-y-auto p-3 pt-6 space-y-4">
              {/* Header Catálogo */}
              <div className="text-center relative space-y-1.5">
                <div className="w-10 h-10 rounded-full border border-[var(--border-color)] bg-[var(--surface)] overflow-hidden mx-auto mb-1 flex items-center justify-center">
                  {theme.logoUrl ? (
                    <img src={theme.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs">🛍️</span>
                  )}
                </div>
                <h5 className="text-[9px] font-bold truncate">{storeName}</h5>
                <p className="text-[7px] text-secondary-text font-medium max-w-[140px] mx-auto line-clamp-2 leading-relaxed">
                  {theme.welcomeMsg || "Welcome!"}
                </p>
              </div>

              {/* Filtro */}
              <div className="flex gap-1 justify-center">
                <span className="px-2 py-0.5 rounded-full text-[7px] font-extrabold bg-primary-text text-background">All</span>
                <span className="px-2 py-0.5 rounded-full text-[7px] font-bold bg-[var(--surface)] text-secondary-text border border-[var(--border-color)]">Living Room</span>
              </div>

              {/* Muestra Única Producto */}
              <div className={`rounded-xl border border-[var(--border-color)] bg-[var(--surface)] overflow-hidden flex flex-col justify-between`}>
                <div className="h-16 bg-slate-100 dark:bg-slate-800 flex items-center justify-center relative">
                  <span className="text-[6px] text-secondary-text/30">Sofa Sample</span>
                  {theme.template === "furnix" ? (
                    <span className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-[#e2f16b] text-slate-950 text-[6px] font-bold rounded">Sala</span>
                  ) : (
                    <span className="absolute top-1 left-1 px-1.5 py-0.5 bg-emerald-500/10 text-emerald-500 text-[6px] font-bold rounded">Stock</span>
                  )}
                </div>
                <div className="p-2 space-y-1">
                  <span className="text-[8px] font-bold truncate block">Premium Sofa</span>
                  <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-1.5 mt-auto">
                    <span className="text-[9px] font-extrabold">S/ 450</span>
                    <span className="text-[7px] font-extrabold text-[var(--accent)]">Add</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Pie de Página Celular */}
            <div className="p-2.5 text-center border-t border-[var(--border-color)]">
              <span className="text-[6px] text-secondary-text/50 block">Powered by ToqueLink</span>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
