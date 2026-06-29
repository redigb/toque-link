"use client";

import { useState, useEffect, useActionState } from "react";
import { registerMerchant, registerGoogleMerchant, checkSlugAvailability } from "@/lib/actions/auth";
import { Eye, EyeOff } from "lucide-react";

const initialState = {
  success: false,
  message: "",
  errors: {} as Record<string, string>,
};

export default function RegisterForm({
  noWrapper = false,
  googleEmail,
}: {
  noWrapper?: boolean;
  googleEmail?: string;
}) {
  const [slug, setSlug] = useState("");
  const [isSlugAvailable, setIsSlugAvailable] = useState<boolean | null>(null);
  const [isCheckingSlug, setIsCheckingSlug] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const action = googleEmail ? registerGoogleMerchant : registerMerchant;
  const [state, formAction, isPending] = useActionState(
    action as any,
    initialState
  );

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
    <div className="space-y-3.5 sm:space-y-4">
      {state?.message && (
        <div className="rounded-[1.15rem] border border-rose-500/25 bg-rose-500/10 p-3 text-xs font-bold leading-relaxed text-rose-500 sm:rounded-[1.25rem] sm:text-sm">
          {state.message}
        </div>
      )}

      <form action={formAction} className="space-y-3.5 sm:space-y-4">
        {googleEmail && (
          <div className="rounded-[1.15rem] border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs font-bold leading-relaxed text-emerald-600 dark:text-emerald-300 sm:rounded-[1.35rem] sm:text-sm">
            Ya conectamos Google con {googleEmail}. Ahora solo elige el nombre publico de tu catalogo.
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.14em] text-secondary-text sm:text-xs">
            Nombre visible
          </label>
          <input
            type="text"
            name="storeName"
            required
            placeholder="Miel & Arena, Café Central..."
            autoComplete="organization"
            className="w-full rounded-[1.15rem] border border-border-accent bg-background px-4 py-3 text-sm font-bold text-primary-text outline-none transition-all placeholder:text-secondary-text/35 focus:border-accent-teal/70 focus:ring-4 focus:ring-accent-teal/10 sm:rounded-[1.35rem] sm:px-5 sm:py-3.5 sm:text-base"
          />
          {state?.errors?.storeName && (
            <p className="mt-1.5 text-xs font-bold text-rose-500">
              {state.errors.storeName}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.14em] text-secondary-text sm:text-xs">
            Link para compartir
          </label>
          <div className="relative flex items-center">
            <span className="absolute left-4 select-none text-xs font-black text-secondary-text/60 sm:left-5 sm:text-sm">
              toquelink.app/
            </span>
            <input
              type="text"
              name="slug"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="mi-tienda"
              autoComplete="off"
              className="w-full rounded-[1.15rem] border border-border-accent bg-background py-3 pl-[7.35rem] pr-11 text-sm font-black text-primary-text outline-none transition-all placeholder:text-secondary-text/35 focus:border-accent-teal/70 focus:ring-4 focus:ring-accent-teal/10 sm:rounded-[1.35rem] sm:py-3.5 sm:pl-[8.35rem] sm:pr-12 sm:text-base"
            />
            <div className="absolute right-3">
              {isCheckingSlug && (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-accent-teal/30 border-t-accent-teal" />
              )}
              {!isCheckingSlug && isSlugAvailable === true && (
                <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-500 text-xs font-black text-white sm:h-7 sm:w-7 sm:text-sm">✓</span>
              )}
              {!isCheckingSlug && isSlugAvailable === false && (
                <span className="grid h-6 w-6 place-items-center rounded-full bg-rose-500 text-xs font-black text-white sm:h-7 sm:w-7 sm:text-sm">!</span>
              )}
            </div>
          </div>
          {slug.length > 0 && slug.length < 3 && (
            <p className="mt-1.5 text-xs font-bold text-secondary-text">
              Usa al menos 3 caracteres para que el link sea facil de recordar.
            </p>
          )}
          {!isCheckingSlug && isSlugAvailable === true && (
            <p className="mt-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-300">
              Link disponible. Tus clientes podran abrirlo directo.
            </p>
          )}
          {!isCheckingSlug && isSlugAvailable === false && (
            <p className="mt-1.5 text-xs font-bold text-rose-500">
              Ese link ya esta tomado. Prueba con el nombre de tu marca y una palabra extra.
            </p>
          )}
          {state?.errors?.slug && (
            <p className="mt-1.5 text-xs font-bold text-rose-500">{state.errors.slug}</p>
          )}
        </div>

        {!googleEmail && (
          <>
            <div>
              <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.14em] text-secondary-text sm:text-xs">
                Correo de acceso
              </label>
              <input
                type="email"
                name="email"
                required
                placeholder="tienda@correo.com"
                autoComplete="email"
                className="w-full rounded-[1.15rem] border border-border-accent bg-background px-4 py-3 text-sm font-bold text-primary-text outline-none transition-all placeholder:text-secondary-text/35 focus:border-accent-teal/70 focus:ring-4 focus:ring-accent-teal/10 sm:rounded-[1.35rem] sm:px-5 sm:py-3.5 sm:text-base"
              />
              {state?.errors?.email && (
                <p className="mt-1.5 text-xs font-bold text-rose-500">{state.errors.email}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.14em] text-secondary-text sm:text-xs">
                Contraseña
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  placeholder="••••••••"
                  autoComplete="new-password"
                  className="w-full rounded-[1.15rem] border border-border-accent bg-background pl-4 pr-11 py-3 text-sm font-bold text-primary-text outline-none transition-all placeholder:text-secondary-text/35 focus:border-accent-teal/70 focus:ring-4 focus:ring-accent-teal/10 sm:rounded-[1.35rem] sm:pl-5 sm:pr-12 sm:py-3.5 sm:text-base"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-secondary-text/50 hover:text-primary-text transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
                </button>
              </div>
              {state?.errors?.password && (
                <p className="mt-1.5 text-xs font-bold text-rose-500">
                  {state.errors.password}
                </p>
              )}
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={isPending || isSlugAvailable === false}
          className="mt-2 w-full rounded-full bg-primary-text px-5 py-3.5 text-sm font-black text-background shadow-xl shadow-slate-950/10 transition-all hover:opacity-90 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 disabled:transform-none cursor-pointer sm:py-4"
        >
          {isPending ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Creando tu tienda...
            </span>
          ) : (
            googleEmail ? "Crear catalogo y entrar" : "Crear mi catalogo gratis"
          )}
        </button>
        <p className="text-center text-[11px] font-bold leading-relaxed text-secondary-text sm:text-xs">
          Puedes cambiar fotos, colores y productos despues desde tu panel.
        </p>
      </form>
    </div>
  );

  if (noWrapper) {
    return formContent;
  }

  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-border-accent bg-surface/70 p-8 shadow-2xl backdrop-blur-xl">
      <div className="absolute -top-32 -left-32 h-64 w-64 rounded-full bg-accent-teal/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 h-64 w-64 rounded-full bg-primary-text/[0.05] blur-3xl pointer-events-none" />

      <h3 className="relative text-center text-3xl font-black leading-[0.95] tracking-[-0.06em] text-primary-text">
        Crea tu catalogo
      </h3>
      <p className="relative mb-6 mt-3 text-center text-sm font-semibold leading-relaxed text-secondary-text">
        Publica un link claro para mostrar productos y recibir pedidos.
      </p>

      <div className="relative">{formContent}</div>
    </div>
  );
}
