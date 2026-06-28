"use client";

import { useActionState, useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { loginMerchant } from "@/lib/actions/auth";
import RegisterForm from "@/components/RegisterForm";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

const initialState = {
  success: false,
  message: "",
  errors: {} as Record<string, string>,
};

function LoginContent() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");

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
    <div className="w-full max-w-md p-8 rounded-card bg-surface border border-border-accent backdrop-blur-xl shadow-2xl relative overflow-hidden">
      {/* Luz ambiental en la pestaña de Login/Registro */}
      <div className="absolute -top-32 -left-32 w-64 h-64 bg-accent-teal/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-64 h-64 bg-accent-teal/5 rounded-full blur-3xl pointer-events-none" />

      {/* Selector de pestañas */}
      <div className="flex border-b border-border-accent mb-8 relative z-10">
        <button
          onClick={() => setActiveTab("login")}
          className={`flex-1 pb-3 text-xs font-extrabold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
            activeTab === "login"
              ? "border-accent-teal text-primary-text"
              : "border-transparent text-secondary-text hover:text-primary-text"
          }`}
        >
          Iniciar Sesión
        </button>
        <button
          onClick={() => setActiveTab("register")}
          className={`flex-1 pb-3 text-xs font-extrabold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
            activeTab === "register"
              ? "border-accent-teal text-primary-text"
              : "border-transparent text-secondary-text hover:text-primary-text"
          }`}
        >
          Registrarse
        </button>
      </div>

      <div className="relative z-10">
        {activeTab === "login" ? (
          <div>
            <div className="text-center mb-6">
              <h2 className="text-2xl font-extrabold text-primary-text mb-2 tracking-tight">
                Ingreso B2B
              </h2>
              <p className="text-secondary-text text-xs">
                Inicia sesión para administrar tus productos y pedidos.
              </p>
            </div>

            {state?.message && (
              <div className="mb-6 p-3 rounded-lg bg-rose-550/15 border border-rose-550/30 text-rose-500 text-xs text-center font-medium">
                {state.message}
              </div>
            )}

            <form action={formAction} className="space-y-5">
              {/* Email */}
              <div>
                <label className="block text-secondary-text text-[10px] font-bold uppercase tracking-wider mb-2">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="tienda@correo.com"
                  className="w-full px-4 py-3 rounded-btn bg-background border border-border-accent focus:border-accent-teal/80 focus:ring-2 focus:ring-accent-teal/10 text-primary-text placeholder-secondary-text/40 transition-all outline-none text-xs"
                />
                {state?.errors?.email && (
                  <p className="mt-1.5 text-xs text-rose-550 font-medium">
                    {state.errors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-secondary-text text-[10px] font-bold uppercase tracking-wider">
                    Contraseña
                  </label>
                </div>
                <input
                  type="password"
                  name="password"
                  required
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-btn bg-background border border-border-accent focus:border-accent-teal/80 focus:ring-2 focus:ring-accent-teal/10 text-primary-text placeholder-secondary-text/40 transition-all outline-none text-xs"
                />
                {state?.errors?.password && (
                  <p className="mt-1.5 text-xs text-rose-550 font-medium">
                    {state.errors.password}
                  </p>
                )}
              </div>

              {/* Botón de envío */}
              <button
                type="submit"
                disabled={isPending}
                className="w-full py-3.5 px-4 mt-4 rounded-btn font-bold bg-primary-text text-background hover:opacity-90 shadow-lg shadow-primary-text/10 active:scale-[0.98] transition-all disabled:opacity-55 disabled:pointer-events-none select-none text-center text-xs cursor-pointer"
              >
                {isPending ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Ingresando...
                  </span>
                ) : (
                  "Iniciar Sesión"
                )}
              </button>
            </form>
          </div>
        ) : (
          <RegisterForm noWrapper={true} />
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6 relative select-none">
      {/* Luces decorativas */}
      <div className="absolute top-1/4 left-1/3 w-[450px] h-[450px] bg-accent-teal/[0.04] dark:bg-accent-teal/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-[450px] h-[450px] bg-accent-teal/[0.02] dark:bg-accent-teal/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Header flotante */}
      <div className="absolute top-8 left-8 flex items-center gap-2.5">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-accent-teal flex items-center justify-center shadow-lg shadow-accent-teal/20 group-hover:scale-105 transition-transform">
            <span className="font-extrabold text-white text-sm">T</span>
          </div>
          <span className="font-bold text-lg text-primary-text group-hover:text-accent-teal transition-colors">
            Toque<span className="text-accent-teal">Link</span>
          </span>
        </Link>
      </div>

      {/* Botón de cambio de tema flotante */}
      <div className="absolute top-8 right-8 z-50">
        <ThemeToggle />
      </div>

      <Suspense fallback={
        <div className="w-full max-w-md p-8 rounded-card bg-surface border border-border-accent backdrop-blur-xl shadow-2xl flex items-center justify-center min-h-[350px]">
          <div className="w-8 h-8 border-4 border-accent-teal/30 border-t-accent-teal rounded-full animate-spin" />
        </div>
      }>
        <LoginContent />
      </Suspense>
    </div>
  );
}
