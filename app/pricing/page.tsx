import Link from "next/link";
import { Check, X, ArrowLeft, HelpCircle } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-accent-teal/30 selection:text-accent-teal flex flex-col justify-between relative overflow-hidden">
      {/* Luces decorativas de fondo */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-accent-teal/[0.04] dark:bg-accent-teal/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-accent-teal/[0.02] dark:bg-accent-teal/5 rounded-full blur-[130px] pointer-events-none" />

      {/* HEADER */}
      <header className="sticky top-0 z-50 w-full border-b border-border-accent bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-accent-teal to-blue-600 flex items-center justify-center shadow-lg shadow-accent-teal/20 group-hover:scale-105 transition-transform">
              <span className="font-extrabold text-white text-lg tracking-tighter">T</span>
            </div>
            <span className="font-bold text-xl tracking-tight text-primary-text group-hover:text-accent-teal transition-colors">
              Toque<span className="text-accent-teal">Link</span>
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-sm font-medium text-secondary-text hover:text-primary-text transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Volver al Inicio
            </Link>
          </div>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="max-w-6xl mx-auto px-6 py-16 md:py-24 w-full flex-1">
        {/* Encabezado */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <h1 className="text-4xl sm:text-5xl font-black text-primary-text tracking-tight leading-none">
            Planes simples y <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-accent-teal to-blue-600">
              transparentes
            </span>
          </h1>
          <p className="text-secondary-text text-base max-w-xl mx-auto">
            Elige el plan ideal para tu negocio. Empieza gratis hoy mismo y escala cuando lo necesites, sin contratos ocultos.
          </p>
        </div>

        {/* Rejilla de planes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch mb-24">
          {/* Plan Free */}
          <div className="p-8 rounded-card bg-surface/30 border border-border-accent backdrop-blur-md flex flex-col justify-between relative transition-colors">
            <div>
              <div className="mb-6">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-secondary-text bg-surface/60 border border-border-accent px-2.5 py-1 rounded-full">
                  Básico
                </span>
              </div>
              <h3 className="text-2xl font-extrabold text-primary-text mb-2">Plan Gratuito</h3>
              <p className="text-secondary-text text-xs mb-6">Ideal para emprendedores y pequeños comercios.</p>
              
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-5xl font-black text-primary-text">S/ 0</span>
                <span className="text-secondary-text text-xs font-semibold">/ por siempre</span>
              </div>
              
              <ul className="space-y-4 mb-8 text-xs text-secondary-text">
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-accent-teal shrink-0" /> Hasta 15 productos en catálogo
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-accent-teal shrink-0" /> Personalización básica de colores
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-accent-teal shrink-0" /> Pedidos ilimitados por WhatsApp
                </li>
                <li className="flex items-center gap-3 text-secondary-text/50 line-through">
                  <X className="w-4 h-4 text-secondary-text/30 shrink-0" /> Soporte prioritario
                </li>
                <li className="flex items-center gap-3 text-secondary-text/50 line-through">
                  <X className="w-4 h-4 text-secondary-text/30 shrink-0" /> Integración de cobros directos
                </li>
              </ul>
            </div>
            <Link
              href="/login?tab=register"
              className="w-full py-3.5 px-4 rounded-btn font-bold bg-surface border border-border-accent text-secondary-text hover:text-primary-text hover:bg-border-accent text-center transition-all active:scale-[0.98] block text-xs cursor-pointer"
            >
              Comenzar Gratis
            </Link>
          </div>

          {/* Plan Pro */}
          <div className="p-8 rounded-card bg-surface/80 border border-accent-teal/20 backdrop-blur-md flex flex-col justify-between relative shadow-2xl hover:border-accent-teal/30 transition-colors">
            {/* Badge Recomendado */}
            <div className="absolute top-0 right-8 bg-accent-teal text-white text-[9px] font-extrabold uppercase tracking-wider py-1.5 px-4 rounded-b-xl shadow-lg shadow-accent-teal/10">
              Recomendado
            </div>
            
            <div>
              <div className="mb-6">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-accent-teal bg-accent-teal/10 border border-accent-teal/20 px-2.5 py-1 rounded-full">
                  Completo
                </span>
              </div>
              <h3 className="text-2xl font-extrabold text-primary-text mb-2">Plan Pro</h3>
              <p className="text-secondary-text text-xs mb-6">Herramientas profesionales para escalar tus ventas.</p>
              
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-5xl font-black text-primary-text">S/ 30</span>
                <span className="text-secondary-text text-xs font-semibold">/ al mes</span>
              </div>
              
              <ul className="space-y-4 mb-8 text-xs text-primary-text">
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-accent-teal shrink-0" /> Productos e imágenes ilimitados
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-accent-teal shrink-0" /> Personalización visual completa (temas y estilos)
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-accent-teal shrink-0" /> Registro de pedidos entrantes en el dashboard
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-accent-teal shrink-0" /> Métricas avanzadas de visitas al catálogo
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-accent-teal shrink-0" /> Integración de pasarela de pruebas (Stripe Checkout)
                </li>
              </ul>
            </div>
            <Link
              href="/login?tab=register"
              className="w-full py-3.5 px-4 rounded-btn font-bold bg-primary-text text-background hover:opacity-90 text-center transition-all shadow-lg shadow-primary-text/10 active:scale-[0.98] block text-xs cursor-pointer"
            >
              Obtener Plan Pro
            </Link>
          </div>
        </div>

        {/* SECCIÓN FAQ */}
        <div id="faq" className="max-w-4xl mx-auto border-t border-border-accent pt-16">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-primary-text tracking-tight">
              Preguntas Frecuentes
            </h2>
            <p className="text-secondary-text text-xs mt-1">
              Todo lo que necesitas saber sobre los planes y el funcionamiento de ToqueLink.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <div className="flex items-start gap-2.5">
                <HelpCircle className="w-4 h-4 text-accent-teal shrink-0 mt-0.5" />
                <h4 className="font-bold text-primary-text text-sm">¿Cómo funciona el checkout por WhatsApp?</h4>
              </div>
              <p className="text-secondary-text text-xs pl-[26px] leading-relaxed">
                Tus clientes entran a tu enlace de ToqueLink, seleccionan los productos que desean en un carrito ligero y, al confirmar, son redirigidos a WhatsApp con un mensaje pre-formateado. No pagas comisiones por transacción.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-2.5">
                <HelpCircle className="w-4 h-4 text-accent-teal shrink-0 mt-0.5" />
                <h4 className="font-bold text-primary-text text-sm">¿Puedo cambiar de plan en cualquier momento?</h4>
              </div>
              <p className="text-secondary-text text-xs pl-[26px] leading-relaxed">
                Sí. Puedes iniciar con el Plan Gratuito y actualizar al Plan Pro desde tu panel de control en la sección de facturación cuando necesites subir más productos o habilitar la previsualización en vivo avanzada.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-2.5">
                <HelpCircle className="w-4 h-4 text-accent-teal shrink-0 mt-0.5" />
                <h4 className="font-bold text-primary-text text-sm">¿Dónde se guardan las fotos de mis productos?</h4>
              </div>
              <p className="text-secondary-text text-xs pl-[26px] leading-relaxed">
                Todas las imágenes se suben de forma segura y directa a buckets de Amazon S3 mediante URLs firmadas, garantizando una carga en milisegundos para tus compradores.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-2.5">
                <HelpCircle className="w-4 h-4 text-accent-teal shrink-0 mt-0.5" />
                <h4 className="font-bold text-primary-text text-sm">¿Tengo un límite de pedidos mensuales?</h4>
              </div>
              <p className="text-secondary-text text-xs pl-[26px] leading-relaxed">
                No. ToqueLink no limita tus ventas. Puedes recibir todos los pedidos que tu negocio genere en ambos planes sin ningún costo adicional.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-border-accent bg-surface/30 py-12 w-full mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent-teal flex items-center justify-center">
              <span className="font-bold text-white text-sm">T</span>
            </div>
            <span className="font-bold text-primary-text text-sm">ToqueLink</span>
          </div>

          <p className="text-secondary-text text-[10px] text-center md:text-right">
            &copy; 2026 ToqueLink. Todos los derechos reservados. Desarrollado para la Hackathon H0.
          </p>
        </div>
      </footer>
    </div>
  );
}
