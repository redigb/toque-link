"use client";

import { useState } from "react";

interface BillingManagerProps {
  currentPlan: "FREE" | "PRO";
  storeName: string;
  storeSlug: string;
  compactHeader?: boolean;
}

export default function BillingManager({
  currentPlan,
  storeName,
  storeSlug,
  compactHeader = false,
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
      {!compactHeader && (
        <div>
          <p className="text-sm font-black uppercase tracking-[0.16em] text-accent-teal">
            Planes
          </p>
          <h2 className="mt-2 text-4xl font-black leading-[0.95] tracking-[-0.06em] text-primary-text sm:text-5xl">
            Suscripción y Facturación
          </h2>
          <p className="text-secondary-text text-base font-semibold mt-2">
            Administra el crecimiento de tu catalogo y el limite de productos disponibles.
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
          {/* Card Detalle Plan Actual */}
          <div className="lg:col-span-4 p-6 rounded-[2rem] bg-surface/70 border border-border-accent space-y-4 shadow-sm">
            <span className="text-secondary-text text-[10px] font-black uppercase tracking-[0.14em] block">
              Plan Activo
            </span>
            <h3 className="text-2xl font-black text-primary-text">Plan Gratuito</h3>
            <p className="text-secondary-text text-xs font-semibold leading-relaxed">
              Estás limitado a un máximo de **15 productos** y personalización básica de colores.
            </p>
            <div className="pt-4 border-t border-border-accent">
              <span className="text-3xl font-black text-primary-text tracking-[-0.05em]">$0</span>
              <span className="text-secondary-text text-xs font-bold">/ al mes</span>
            </div>
          </div>

          {/* Card Beneficios Pro y Botón de Pago */}
          <div className="lg:col-span-8 p-8 rounded-[2rem] bg-primary-text text-background space-y-6 relative overflow-hidden shadow-2xl shadow-slate-950/10">
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-accent-teal/25 rounded-full blur-3xl pointer-events-none" />
            <div>
              <span className="px-3 py-1 mb-3 rounded-full bg-background/10 border border-background/15 text-[10px] font-black text-accent-teal tracking-[0.14em] uppercase inline-block">
                Recomendado
              </span>
              <h3 className="text-3xl font-black tracking-[-0.05em]">
                Actualizar a ToqueLink Pro
              </h3>
              <p className="text-background/65 text-sm font-semibold mt-2">
                Expande tu negocio digital sin límites y con control total sobre tu marca.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-bold text-background/75">
              <div className="flex items-center gap-3">
                <span className="text-accent-teal text-lg">✓</span> Productos e imágenes ilimitados
              </div>
              <div className="flex items-center gap-3">
                <span className="text-accent-teal text-lg">✓</span> Personalización avanzada de diseño
              </div>
              <div className="flex items-center gap-3">
                <span className="text-accent-teal text-lg">✓</span> Registro de visitas en vivo
              </div>
              <div className="flex items-center gap-3">
                <span className="text-accent-teal text-lg">✓</span> Soporte prioritario
              </div>
            </div>

            <div className="pt-6 border-t border-background/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-3xl font-black tracking-[-0.05em]">$8.00 USD</span>
                <span className="text-background/50 text-xs font-bold">/ mes</span>
              </div>
              
              <button
                onClick={handleUpgrade}
                disabled={isLoading}
                className="px-6 py-3.5 rounded-full font-black bg-background text-primary-text hover:opacity-90 transition-all active:scale-[0.98] disabled:opacity-50 text-center cursor-pointer"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4.5 h-4.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Conectando...
                  </span>
                ) : (
                  "Subir a Plan Pro"
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Plan Pro Activo */
        <div className="p-8 rounded-[2rem] bg-primary-text text-background shadow-2xl relative overflow-hidden max-w-3xl">
          <div className="absolute -top-32 -right-32 w-64 h-64 bg-accent-teal/25 rounded-full blur-3xl pointer-events-none" />
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6">
            <div className="space-y-4">
              <span className="px-3 py-1 rounded-full bg-background/10 border border-background/15 text-[10px] font-black text-accent-teal tracking-[0.14em] uppercase inline-block">
                Suscripción Activa
              </span>
              <h3 className="text-3xl font-black tracking-[-0.05em]">
                Membresía Pro Activa
              </h3>
              <p className="text-background/65 text-xs font-semibold leading-relaxed max-w-md">
                ¡Gracias por confiar en ToqueLink! Tienes habilitado el inventario ilimitado, métricas de visitas en vivo y personalización completa del tema visual para tu catálogo público.
              </p>
              <div className="pt-4 flex items-center gap-3">
                <span className="text-xs text-background/45 font-black uppercase tracking-[0.14em]">
                  Siguiente Pago:
                </span>
                <span className="text-xs text-background/75 font-bold">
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
              <span className="text-2xl font-black">$8.00 / mes</span>
              <span className="text-background/45 text-[10px] font-black uppercase tracking-[0.14em] block">
                Facturado vía Stripe Checkout
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
