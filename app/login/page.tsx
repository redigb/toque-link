"use client";

import { useActionState } from "react";
import { loginMerchant } from "@/lib/actions/auth";
import Link from "next/link";

const initialState = {
  success: false,
  message: "",
  errors: {},
};

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(
    loginMerchant as any,
    initialState
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 relative select-none">
      {/* Luces decorativas */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-blue-900/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-indigo-950/20 rounded-full blur-[100px] pointer-events-none" />

      {/* Header flotante */}
      <div className="absolute top-8 left-8 flex items-center gap-2.5">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <span className="font-extrabold text-white text-sm">T</span>
          </div>
          <span className="font-bold text-lg text-white group-hover:text-blue-400 transition-colors">
            Toque<span className="text-blue-500">Link</span>
          </span>
        </Link>
      </div>

      <div className="w-full max-w-md p-8 rounded-2xl bg-slate-900/40 border border-slate-800/80 backdrop-blur-xl shadow-2xl relative">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-white mb-2 tracking-tight">
            Ingreso B2B
          </h2>
          <p className="text-slate-400 text-sm">
            Inicia sesión para administrar tus productos y pedidos.
          </p>
        </div>

        {state?.message && (
          <div className="mb-6 p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-400 text-sm text-center">
            {state.message}
          </div>
        )}

        <form action={formAction} className="space-y-5">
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
              className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-blue-500/80 focus:ring-2 focus:ring-blue-500/10 text-white placeholder-slate-700 transition-all outline-none"
            />
            {state?.errors?.email && (
              <p className="mt-1.5 text-xs text-rose-400">
                {state.errors.email}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider">
                Contraseña
              </label>
            </div>
            <input
              type="password"
              name="password"
              required
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-blue-500/80 focus:ring-2 focus:ring-blue-500/10 text-white placeholder-slate-700 transition-all outline-none"
            />
            {state?.errors?.password && (
              <p className="mt-1.5 text-xs text-rose-400">
                {state.errors.password}
              </p>
            )}
          </div>

          {/* Botón de envío */}
          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3.5 px-4 mt-2 rounded-xl font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/15 hover:shadow-blue-500/25 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none select-none text-center"
          >
            {isPending ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Ingresando...
              </span>
            ) : (
              "Iniciar Sesión"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          ¿No tienes una cuenta?{" "}
          <Link
            href="/#register"
            className="text-blue-400 font-semibold hover:text-blue-300 transition-colors"
          >
            Regístrate aquí
          </Link>
        </p>
      </div>
    </div>
  );
}
