"use client";

import { useState } from "react";

interface BillingManagerProps {
  currentPlan: "FREE" | "PRO";
  storeName: string;
  storeSlug: string;
}

export default function BillingManager({
  currentPlan,
  storeName,
  storeSlug,
}: BillingManagerProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleUpgrade = async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Ocurrió un error al preparar el cobro."
        );
      }

      if (data.url) {
        // Redirigir a la pasarela de Stripe Checkout en modo Test
        window.location.href = data.url;
      } else {
        throw new Error("No se obtuvo la URL de pago.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(
        err.message ||
          "Stripe no está configurado localmente en las variables de entorno o falló la conexión."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 select-none">
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">
          Suscripción y Facturación
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Administra la membresía de tu comercio y el límite de tus catálogos.
        </p>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-semibold max-w-2xl">
          ⚠️ {errorMessage}
        </div>
      )}

      {currentPlan === "FREE" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Card Detalle Plan Actual */}
          <div className="lg:col-span-4 p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 space-y-4">
            <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">
              Plan Activo
            </span>
            <h3 className="text-2xl font-black text-white">Plan Gratuito</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Estás limitado a un máximo de **15 productos** y personalización básica de colores.
            </p>
            <div className="pt-4 border-t border-slate-800/60">
              <span className="text-2xl font-extrabold text-white">$0</span>
              <span className="text-slate-500 text-xs">/ al mes</span>
            </div>
          </div>

          {/* Card Beneficios Pro y Botón de Pago */}
          <div className="lg:col-span-8 p-8 rounded-2xl bg-gradient-to-tr from-slate-900/80 via-slate-900/40 to-blue-950/20 border border-blue-500/30 space-y-6 relative overflow-hidden shadow-2xl">
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
            <div>
              <span className="px-3 py-1 mb-3 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-bold text-blue-400 tracking-wider uppercase inline-block">
                Recomendado
              </span>
              <h3 className="text-2xl font-extrabold text-white tracking-tight">
                Actualizar a ToqueLink Pro
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                Expande tu negocio digital sin límites y con control total sobre tu marca.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-300">
              <div className="flex items-center gap-3">
                <span className="text-blue-500 text-lg">✓</span> Productos e imágenes ilimitados
              </div>
              <div className="flex items-center gap-3">
                <span className="text-blue-500 text-lg">✓</span> Personalización avanzada de diseño
              </div>
              <div className="flex items-center gap-3">
                <span className="text-blue-500 text-lg">✓</span> Registro de visitas atómicas en vivo
              </div>
              <div className="flex items-center gap-3">
                <span className="text-blue-500 text-lg">✓</span> Soporte prioritario
              </div>
            </div>

            <div className="pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-2xl font-black text-white">$8.00 USD</span>
                <span className="text-slate-500 text-xs">/ mes (facturación recurrente)</span>
              </div>
              
              <button
                onClick={handleUpgrade}
                disabled={isLoading}
                className="px-6 py-3.5 rounded-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/15 transition-all active:scale-[0.98] disabled:opacity-50 text-center cursor-pointer"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4.5 h-4.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Conectando...
                  </span>
                ) : (
                  "Upgrade a Plan Pro ✨"
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Plan Pro Activo */
        <div className="p-8 rounded-3xl bg-gradient-to-tr from-slate-900 via-slate-900 to-indigo-950/40 border border-blue-500/50 shadow-2xl relative overflow-hidden max-w-3xl">
          <div className="absolute -top-32 -right-32 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6">
            <div className="space-y-4">
              <span className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-bold text-blue-400 tracking-wider uppercase inline-block">
                Suscripción Activa
              </span>
              <h3 className="text-3xl font-black text-white tracking-tight">
                Membresía Pro Activa
              </h3>
              <p className="text-slate-400 text-xs leading-relaxed max-w-md">
                ¡Gracias por confiar en ToqueLink! Tienes habilitado el inventario ilimitado, métricas de visitas en vivo y personalización completa del tema visual para tu catálogo público.
              </p>
              <div className="pt-4 flex items-center gap-3">
                <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  Siguiente Pago:
                </span>
                <span className="text-xs text-slate-300 font-bold">
                  {new Date(
                    new Date().setMonth(new Date().getMonth() + 1)
                  ).toLocaleDateString("es-PE", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
            
            <div className="text-right flex flex-col items-end gap-2 shrink-0">
              <span className="text-2xl font-black text-white">$8.00 / mes</span>
              <span className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider block">
                Facturado vía Stripe Checkout
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
