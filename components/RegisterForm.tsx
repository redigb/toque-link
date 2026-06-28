"use client";

import { useState, useEffect, useActionState } from "react";
import { registerMerchant, checkSlugAvailability } from "@/lib/actions/auth";

const initialState = {
  success: false,
  message: "",
  errors: {} as Record<string, string>,
};

export default function RegisterForm({ noWrapper = false }: { noWrapper?: boolean }) {
  const [slug, setSlug] = useState("");
  const [isSlugAvailable, setIsSlugAvailable] = useState<boolean | null>(null);
  const [isCheckingSlug, setIsCheckingSlug] = useState(false);
  const [state, formAction, isPending] = useActionState(
    registerMerchant as any,
    initialState
  );

  // Validación interactiva del slug con debounce
  useEffect(() => {
    const cleanedSlug = slug
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]/g, "");

    if (cleanedSlug !== slug) {
      setSlug(cleanedSlug);
    }

    if (cleanedSlug.length < 3) {
      setIsSlugAvailable(null);
      return;
    }

    setIsCheckingSlug(true);
    const timer = setTimeout(async () => {
      const isAvailable = await checkSlugAvailability(cleanedSlug);
      setIsSlugAvailable(isAvailable);
      setIsCheckingSlug(false);
    }, 450);

    return () => clearTimeout(timer);
  }, [slug]);

  const formContent = (
    <div className="space-y-4">
      {state?.message && (
        <div className="mb-4 p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-400 text-sm text-center font-medium">
          {state.message}
        </div>
      )}

      <form action={formAction} className="space-y-4">
        {/* Nombre de la tienda */}
        <div>
          <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
            Nombre de la Tienda
          </label>
          <input
            type="text"
            name="storeName"
            required
            placeholder="Mi Boutique, Café Central..."
            className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-blue-500/80 focus:ring-2 focus:ring-blue-500/10 text-white placeholder-slate-605 transition-all outline-none text-xs"
          />
          {state?.errors?.storeName && (
            <p className="mt-1.5 text-xs text-rose-400 font-medium">
              {state.errors.storeName}
            </p>
          )}
        </div>

        {/* Slug / Enlace */}
        <div>
          <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
            Enlace de tu Catálogo
          </label>
          <div className="relative flex items-center">
            <span className="absolute left-4 text-slate-500 select-none text-xs font-medium">
              toquelink.app/
            </span>
            <input
              type="text"
              name="slug"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="mi-tienda"
              className="w-full pl-28 pr-10 py-3 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-blue-500/80 focus:ring-2 focus:ring-blue-500/10 text-white placeholder-slate-605 transition-all outline-none text-xs font-medium"
            />
            {/* Indicador de estado del slug */}
            <div className="absolute right-3">
              {isCheckingSlug && (
                <div className="w-4 h-4 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
              )}
              {!isCheckingSlug && isSlugAvailable === true && (
                <span className="text-emerald-500 text-sm">✓</span>
              )}
              {!isCheckingSlug && isSlugAvailable === false && (
                <span className="text-rose-500 text-sm">✗</span>
              )}
            </div>
          </div>
          {slug.length > 0 && slug.length < 3 && (
            <p className="mt-1.5 text-xs text-slate-550">
              Debe tener al menos 3 caracteres
            </p>
          )}
          {!isCheckingSlug && isSlugAvailable === true && (
            <p className="mt-1.5 text-xs text-emerald-400 font-medium">
              ¡Enlace disponible!
            </p>
          )}
          {!isCheckingSlug && isSlugAvailable === false && (
            <p className="mt-1.5 text-xs text-rose-400 font-medium">
              Este enlace ya está en uso o no es válido
            </p>
          )}
          {state?.errors?.slug && (
            <p className="mt-1.5 text-xs text-rose-400 font-medium">{state.errors.slug}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
            Correo Electrónico
          </label>
          <input
            type="email"
            name="email"
            required
            placeholder="tienda@correo.com"
            className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-blue-500/80 focus:ring-2 focus:ring-blue-500/10 text-white placeholder-slate-605 transition-all outline-none text-xs"
          />
          {state?.errors?.email && (
            <p className="mt-1.5 text-xs text-rose-400 font-medium">{state.errors.email}</p>
          )}
        </div>

        {/* Contraseña */}
        <div>
          <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
            Contraseña
          </label>
          <input
            type="password"
            name="password"
            required
            placeholder="••••••••"
            className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-blue-500/80 focus:ring-2 focus:ring-blue-500/10 text-white placeholder-slate-605 transition-all outline-none text-xs"
          />
          {state?.errors?.password && (
            <p className="mt-1.5 text-xs text-rose-400 font-medium">
              {state.errors.password}
            </p>
          )}
        </div>

        {/* Botón de envío */}
        <button
          type="submit"
          disabled={isPending || isSlugAvailable === false}
          className="w-full py-3.5 px-4 mt-2 rounded-xl font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 focus:from-blue-600 focus:to-indigo-600 text-white shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none disabled:transform-none select-none text-center text-xs cursor-pointer"
        >
          {isPending ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Creando tu tienda...
            </span>
          ) : (
            "Registrarse Gratis"
          )}
        </button>
      </form>
    </div>
  );

  if (noWrapper) {
    return formContent;
  }

  return (
    <div className="w-full max-w-md p-8 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl shadow-2xl relative overflow-hidden">
      {/* Luz ambiental sutil en el fondo */}
      <div className="absolute -top-32 -left-32 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <h3 className="text-2xl font-bold text-white mb-2 text-center tracking-tight">
        Comienza a vender ahora
      </h3>
      <p className="text-slate-400 text-sm mb-6 text-center">
        Crea tu cuenta gratis en menos de un minuto.
      </p>

      {formContent}
    </div>
  );
}
