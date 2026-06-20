"use client";

import { useState, useTransition } from "react";
import { StoreTheme } from "@/lib/repos/stores";
import { updateThemeAction } from "@/lib/actions/design";
import { getUploadUrlAction } from "@/lib/actions/products";

interface DesignEditorProps {
  initialTheme: StoreTheme;
  storeName: string;
  storeSlug: string;
}

export default function DesignEditor({
  initialTheme,
  storeName,
  storeSlug,
}: DesignEditorProps) {
  const [theme, setTheme] = useState<StoreTheme>(initialTheme);
  const [isPending, startTransition] = useTransition();
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Manejar cambios en campos de texto/estilo
  const handleChange = (
    key: keyof StoreTheme,
    value: string
  ) => {
    setTheme((prev) => ({ ...prev, [key]: value }));
  };

  // Subir Logo/Banner a S3
  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "logoUrl" | "bannerUrl"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === "logoUrl") setIsUploadingLogo(true);
    else setIsUploadingBanner(true);

    setErrorMessage("");
    setSuccessMessage("");

    try {
      const res = await getUploadUrlAction(file.name, file.type);
      if (!res.success || !res.uploadUrl || !res.publicUrl) {
        setErrorMessage(res.message || "Error al preparar subida.");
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
        throw new Error("Error de subida.");
      }

      handleChange(type, res.publicUrl);
    } catch (err) {
      console.error(err);
      setErrorMessage("Ocurrió un error al subir el archivo.");
    } finally {
      setIsUploadingLogo(false);
      setIsUploadingBanner(false);
    }
  };

  // Guardar cambios
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    startTransition(async () => {
      const res = await updateThemeAction(theme);
      if (res.success) {
        setSuccessMessage("¡Diseño de la tienda guardado exitosamente!");
      } else {
        setErrorMessage(res.message || "Error al guardar los cambios.");
      }
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      {/* PANEL DE CONFIGURACIÓN */}
      <form onSubmit={handleSave} className="lg:col-span-7 space-y-6">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Personalizar Tema
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Adapta los colores y el estilo visual de tu catálogo digital para que encaje con tu marca.
          </p>
        </div>

        {successMessage && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm text-center font-semibold">
            {successMessage}
          </div>
        )}

        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm text-center font-semibold">
            {errorMessage}
          </div>
        )}

        <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 space-y-6">
          {/* Identidad */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800/60 pb-2">
              Identidad de Marca
            </h4>

            {/* Mensaje de bienvenida */}
            <div>
              <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
                Mensaje de Bienvenida
              </label>
              <input
                type="text"
                value={theme.welcomeMsg || ""}
                onChange={(e) => handleChange("welcomeMsg", e.target.value)}
                placeholder="¡Bienvenidos a nuestra tienda!"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-blue-500/80 focus:ring-2 focus:ring-blue-500/10 text-white outline-none placeholder-slate-700 transition-all text-sm"
              />
            </div>

            {/* Carga del Logo */}
            <div>
              <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
                Logo de la Tienda
              </label>
              <div className="flex items-center gap-4">
                {theme.logoUrl && (
                  <div className="w-14 h-14 rounded-xl border border-slate-800 bg-slate-950 overflow-hidden flex items-center justify-center shrink-0">
                    <img
                      src={theme.logoUrl}
                      alt="Logo"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="relative flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, "logoUrl")}
                    disabled={isUploadingLogo}
                    className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-white hover:file:bg-slate-700 file:cursor-pointer"
                  />
                  {isUploadingLogo && (
                    <div className="absolute right-3 top-1.5 flex items-center gap-2">
                      <span className="w-3.5 h-3.5 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Colores y Estilos */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800/60 pb-2">
              Color y Elementos Visuales
            </h4>

            {/* Color Picker */}
            <div>
              <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
                Color de Acento (Botones, detalles)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={theme.accentColor}
                  onChange={(e) => handleChange("accentColor", e.target.value)}
                  className="w-10 h-10 rounded-xl bg-transparent border-0 cursor-pointer outline-none"
                />
                <input
                  type="text"
                  value={theme.accentColor}
                  onChange={(e) => handleChange("accentColor", e.target.value)}
                  placeholder="#3b82f6"
                  className="w-32 px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white outline-none text-sm font-mono"
                />
              </div>
            </div>

            {/* Estilo de Tarjeta */}
            <div>
              <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
                Estilo de Tarjeta de Producto
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(["glass", "flat", "outline"] as const).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => handleChange("cardStyle", style)}
                    className={`py-3 px-4 rounded-xl text-xs font-bold capitalize border transition-all ${
                      theme.cardStyle === style
                        ? "bg-slate-800 border-blue-500/80 text-white"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {style === "glass" && "✨ Glassmorphism"}
                    {style === "flat" && "⬛ Plano / Sólido"}
                    {style === "outline" && "⬜ Solo Borde"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Botón de guardar */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isPending || isUploadingLogo || isUploadingBanner}
            className="px-6 py-3 rounded-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/10 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {isPending ? "Guardando Tema..." : "Guardar Cambios"}
          </button>
        </div>
      </form>

      {/* PREVISUALIZACIÓN EN VIVO (MOCKUP MÓVIL) */}
      <div className="lg:col-span-5 flex flex-col items-center">
        <span className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-3 block">
          Previsualización en Vivo
        </span>

        {/* Teléfono Mockup */}
        <div className="w-[300px] h-[600px] rounded-[36px] border-[8px] border-slate-800 bg-slate-950 shadow-2xl relative overflow-hidden flex flex-col justify-between select-none">
          {/* Cámara Notch */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-4 bg-slate-800 rounded-full z-10" />

          {/* Contenido Simulado del Catálogo */}
          <div className="flex-1 flex flex-col justify-between overflow-hidden">
            {/* Header Catálogo */}
            <div className="bg-slate-900/40 p-4 pt-6 border-b border-slate-850 text-center relative">
              <div className="w-12 h-12 rounded-full border border-slate-800 bg-slate-950 overflow-hidden mx-auto mb-2 flex items-center justify-center">
                {theme.logoUrl ? (
                  <img
                    src={theme.logoUrl}
                    alt="Logo"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-slate-700 text-lg">🛍️</span>
                )}
              </div>
              <h5 className="text-xs font-bold text-white truncate">{storeName}</h5>
              <p className="text-[9px] text-slate-500 mt-0.5 line-clamp-1">
                {theme.welcomeMsg || "¡Bienvenidos!"}
              </p>
            </div>

            {/* Grid de Productos Simulado */}
            <div className="flex-1 p-3 overflow-y-auto space-y-3 bg-slate-950">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-none">
                <span
                  style={{ backgroundColor: `${theme.accentColor}15`, color: theme.accentColor, borderColor: `${theme.accentColor}30` }}
                  className="px-2 py-0.5 rounded-full text-[8px] font-bold border whitespace-nowrap"
                >
                  Todos
                </span>
                <span className="px-2 py-0.5 rounded-full text-[8px] font-bold bg-slate-900 border border-slate-800 text-slate-400 whitespace-nowrap">
                  Café
                </span>
                <span className="px-2 py-0.5 rounded-full text-[8px] font-bold bg-slate-900 border border-slate-800 text-slate-400 whitespace-nowrap">
                  Dulces
                </span>
              </div>

              {/* Producto 1 */}
              <div
                className={`overflow-hidden transition-all ${
                  theme.cardStyle === "glass"
                    ? "bg-slate-900/40 border border-slate-800/80 rounded-xl"
                    : theme.cardStyle === "flat"
                    ? "bg-slate-900 rounded-xl"
                    : "border border-slate-800 rounded-xl"
                }`}
              >
                <div className="h-24 bg-slate-900 flex items-center justify-center relative">
                  <span className="text-slate-700 text-2xl">☕</span>
                </div>
                <div className="p-2.5 space-y-2">
                  <div>
                    <h6 className="text-[10px] font-bold text-white truncate">
                      Café Orgánico Premium
                    </h6>
                    <p className="text-[8px] text-slate-500 line-clamp-1 mt-0.5">
                      Notas de cacao y nueces.
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-white">S/ 28.50</span>
                    <button
                      type="button"
                      style={{ backgroundColor: theme.accentColor }}
                      className="px-2 py-1 rounded text-[8px] font-bold text-white pointer-events-none"
                    >
                      Añadir
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer / Carrito Simulado */}
            <div className="p-3 border-t border-slate-900 bg-slate-900/20 flex items-center justify-between">
              <span className="text-[8px] text-slate-500">
                toquelink.app/{storeSlug}
              </span>
              <div
                style={{ backgroundColor: theme.accentColor }}
                className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold shadow-lg"
              >
                🛒
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
