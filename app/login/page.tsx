"use client";

import { useActionState, useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { loginMerchant } from "@/lib/actions/auth";
import RegisterForm from "@/components/RegisterForm";
import Header from "@/components/Header";
import { Eye, EyeOff } from "lucide-react";

const loginVisual =
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85";

const initialState = {
  success: false,
  message: "",
  errors: {} as Record<string, string>,
};

function LoginContent() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const authParam = searchParams.get("auth");
  const oauthError = searchParams.get("error");
  const googleEmail = searchParams.get("email") || undefined;
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (tabParam === "register") {
      setActiveTab("register");
    } else {
      setActiveTab("login");
    }
  }, [tabParam]);

  const [state, formAction, isPending] = useActionState(
    loginMerchant as any,
    initialState
  );

  return (
    <section className="relative grid h-full w-full max-w-6xl overflow-hidden rounded-[1.8rem] bg-background shadow-2xl shadow-slate-950/20 sm:rounded-[2.4rem] md:grid-cols-[1.05fr_0.95fr]">
      <div className="relative hidden h-full overflow-hidden bg-slate-950 p-7 text-white md:flex md:flex-col md:justify-between xl:p-9">
        <div
          role="img"
          aria-label="Negocio preparando su catalogo digital"
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${loginVisual})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/20" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.14),transparent_32%)]" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center">
            <span className="text-[10px] font-black tracking-[-0.06em] text-white">TL</span>
          </div>
          <span className="text-xs font-black tracking-[-0.04em] uppercase text-white/55">ToqueLink Business</span>
        </div>

        <div />
      </div>

      <div className="relative flex h-full min-w-0 flex-col justify-center overflow-hidden rounded-[1.8rem] bg-background p-5 sm:p-7 md:-ml-10 md:rounded-[2.4rem] lg:p-10 xl:p-12">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent-teal/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-primary-text/[0.04] blur-3xl pointer-events-none" />
        <div className="relative z-10 mb-5">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-accent-teal">
            ToqueLink Business
          </p>
        </div>
        
        <div className="flex rounded-full border border-border-accent bg-surface/60 p-1 relative z-10 mb-5 shrink-0">
          <button
            onClick={() => setActiveTab("login")}
            className={`flex-1 rounded-full py-2 text-[10px] font-black uppercase tracking-[0.12em] transition-all cursor-pointer ${
              activeTab === "login"
                ? "bg-primary-text text-background shadow-md shadow-slate-950/5"
                : "text-secondary-text hover:text-primary-text"
            }`}
          >
            Entrar
          </button>
          <button
            onClick={() => setActiveTab("register")}
            className={`flex-1 rounded-full py-2 text-[10px] font-black uppercase tracking-[0.12em] transition-all cursor-pointer ${
              activeTab === "register"
                ? "bg-primary-text text-background shadow-md shadow-slate-950/5"
                : "text-secondary-text hover:text-primary-text"
            }`}
          >
            Crear catálogo
          </button>
        </div>

        {/* Contenido dinámico */}
        <div className="relative z-10 flex-1 flex flex-col justify-center min-h-0">
          {activeTab === "login" ? (
            <div className="space-y-4">
              <div className="mb-4">
                <h2 className="text-4xl font-black leading-[0.9] tracking-[-0.065em] text-primary-text sm:text-5xl">
                  Inicia sesion
                </h2>
                <p className="mt-2 text-sm font-semibold leading-relaxed text-secondary-text">
                  Entra para editar productos, fotos y pedidos de tu catalogo.
                </p>
              </div>

              {state?.message && (
                <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-3 text-xs font-bold leading-relaxed text-rose-500">
                  {state.message}
                </div>
              )}

              {authParam === "google-error" && (
                <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-3 text-xs font-bold leading-relaxed text-rose-500">
                  No pudimos completar el inicio con Google. Inténtalo nuevamente.
                </div>
              )}

              {oauthError && (
                <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-3 text-xs font-bold leading-relaxed text-rose-500">
                  Google rechazó el inicio de sesión. Revisa que el redirect URI de redirección local esté configurado.
                </div>
              )}

              <button
                type="button"
                onClick={() => signIn("google", { callbackUrl: "/api/auth/complete" })}
                className="flex w-full items-center justify-center gap-3 rounded-full border border-border-accent bg-background px-5 py-2.5 text-xs font-black text-primary-text transition-all hover:bg-surface active:scale-[0.98] cursor-pointer"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                  <g transform="matrix(1, 0, 0, 1, 0, 0)">
                    <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.6h3.27c1.91,-1.76 3.02,-4.36 3.02,-7.4C21.65,11.83 21.54,11.43 21.35,11.1z" fill="#4285F4" />
                    <path d="M12,20.62c2.43,0 4.47,-0.8 5.96,-2.18l-2.88,-2.24c-0.8,0.54 -1.82,0.86 -3.08,0.86 -2.37,0 -4.38,-1.6 -5.1,-3.75H3.53v2.32C5.01,16.58 8.27,20.62 12,20.62z" fill="#34A853" />
                    <path d="M6.9,13.31c-0.18,-0.54 -0.28,-1.11 -0.28,-1.7s0.1,-1.16 0.28,-1.7V7.59H3.53C2.93,8.79 2.59,10.15 2.59,11.61s0.34,2.82 0.94,4.02L6.9,13.31z" fill="#FBBC05" />
                    <path d="M12,5.22c1.32,0 2.5,0.45 3.44,1.35l2.58,-2.58C16.46,2.57 14.42,1.75 12,1.75c-3.73,0 -6.99,4.04 -8.47,7.03L6.9,11.1C7.62,8.95 9.63,7.22 12,5.22z" fill="#EA4335" />
                  </g>
                </svg>
                Continuar con Google
              </button>

              <div className="flex items-center gap-3 text-[9px] font-black uppercase tracking-[0.14em] text-secondary-text/50">
                <span className="h-px flex-1 bg-border-accent" />
                o con correo
                <span className="h-px flex-1 bg-border-accent" />
              </div>

              <form action={formAction} className="space-y-3">
                <div>
                  <label className="mb-1 block text-[9px] font-black uppercase tracking-[0.14em] text-secondary-text sm:text-xs">
                    Correo del negocio
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="tienda@correo.com"
                    autoComplete="email"
                    className="w-full rounded-full border border-border-accent bg-background px-4 py-2.5 text-xs font-bold text-primary-text outline-none transition-all placeholder:text-secondary-text/35 focus:border-accent-teal/70 focus:ring-4 focus:ring-accent-teal/10 sm:px-5 sm:text-sm"
                  />
                  {state?.errors?.email && (
                    <p className="mt-1 text-[11px] font-bold text-rose-500">
                      {state.errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-[9px] font-black uppercase tracking-[0.14em] text-secondary-text sm:text-xs">
                    Contraseña
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      required
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className="w-full rounded-full border border-border-accent bg-background pl-4 pr-10 py-2.5 text-xs font-bold text-primary-text outline-none transition-all placeholder:text-secondary-text/35 focus:border-accent-teal/70 focus:ring-4 focus:ring-accent-teal/10 sm:pl-5 sm:pr-12 sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-secondary-text/50 hover:text-primary-text transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
                    </button>
                  </div>
                  {state?.errors?.password && (
                    <p className="mt-1 text-[11px] font-bold text-rose-500">
                      {state.errors.password}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isPending}
                  className="mt-1 w-full rounded-full bg-primary-text px-5 py-3 text-xs font-black text-background shadow-lg shadow-slate-950/10 transition-all hover:opacity-90 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55 cursor-pointer sm:py-3.5"
                >
                  {isPending ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Ingresando...
                    </span>
                  ) : (
                    "Entrar a mi panel"
                  )}
                </button>
              </form>
            </div>
          ) : (
            <RegisterForm noWrapper={true} googleEmail={authParam === "needs-store" ? googleEmail : undefined} />
          )}
        </div>

      </div>
    </section>
  );
}

export default function LoginPage() {
  return (
    <div className="relative h-svh overflow-hidden bg-background px-3 pb-3 pt-20 text-foreground selection:bg-accent-teal/30 selection:text-accent-teal sm:px-6 sm:pb-5 sm:pt-24 lg:px-8 lg:pt-24">
      <div className="absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-surface/90 to-transparent pointer-events-none" />
      <div className="absolute left-[-12rem] top-40 h-[32rem] w-[32rem] rounded-full bg-accent-teal/[0.06] blur-[110px] pointer-events-none" />
      <div className="absolute right-[-14rem] bottom-0 h-[34rem] w-[34rem] rounded-full bg-primary-text/[0.05] blur-[120px] pointer-events-none" />

      <Header />

      <main className="relative z-10 mx-auto flex h-[calc(100svh-5.75rem)] max-w-[92rem] items-center justify-center sm:h-[calc(100svh-7.25rem)] lg:h-[calc(100svh-7.25rem)]">
        <Suspense fallback={
          <div className="flex h-full w-full max-w-6xl items-center justify-center rounded-[1.8rem] bg-background shadow-2xl sm:rounded-[2.4rem]">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent-teal/30 border-t-accent-teal" />
          </div>
        }>
          <LoginContent />
        </Suspense>
      </main>
    </div>
  );
}
