import RegisterForm from "@/components/RegisterForm";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-500/30 selection:text-blue-200">
      {/* Luces decorativas de fondo */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] bg-indigo-950/20 rounded-full blur-[150px] pointer-events-none" />

      {/* HEADER */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-900 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <span className="font-extrabold text-white text-lg tracking-tighter">T</span>
            </div>
            <span className="font-bold text-xl tracking-tight text-white">
              Toque<span className="text-blue-500">Link</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">Características</a>
            <a href="#pricing" className="hover:text-white transition-colors">Precios</a>
            <a href="#faq" className="hover:text-white transition-colors">Preguntas Frecuentes</a>
          </nav>

          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Iniciar Sesión
            </Link>
            <a
              href="#register"
              className="hidden sm:inline-flex px-4 py-2 rounded-xl text-sm font-semibold bg-slate-900 border border-slate-800 text-white hover:bg-slate-800 transition-all active:scale-[0.98]"
            >
              Crear Catálogo
            </a>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative max-w-7xl mx-auto px-6 pt-16 pb-24 md:py-32 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col justify-center text-center lg:text-left">
          <div className="inline-flex self-center lg:self-start items-center gap-2 px-3.5 py-1.5 mb-6 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-400 tracking-wider uppercase">
            ⚡ Hackathon H0 Winner Stack
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-6 leading-[1.15]">
            Tu catálogo digital <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400">
              en 5 minutos
            </span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto lg:mx-0 mb-8 leading-relaxed">
            Permite que tus clientes exploren tus productos con un enlace único y personalizado. Sin descargar aplicaciones, sin fricciones de pago, y con pedidos directos a tu WhatsApp.
          </p>

          {/* Características rápidas en el Hero */}
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0 text-left">
            <div className="flex flex-col gap-1 border-l-2 border-blue-500/40 pl-3">
              <span className="text-white font-semibold text-sm">Ultra Rápido</span>
              <span className="text-slate-500 text-xs">Cargas en milisegundos.</span>
            </div>
            <div className="flex flex-col gap-1 border-l-2 border-indigo-500/40 pl-3">
              <span className="text-white font-semibold text-sm">WhatsApp</span>
              <span className="text-slate-500 text-xs">Pedidos ordenados.</span>
            </div>
            <div className="flex flex-col gap-1 border-l-2 border-violet-500/40 pl-3">
              <span className="text-white font-semibold text-sm">Personalizado</span>
              <span className="text-slate-500 text-xs">Tema visual propio.</span>
            </div>
          </div>
        </div>

        {/* Registro Formulario */}
        <div id="register" className="lg:col-span-5 flex justify-center lg:justify-end">
          <RegisterForm />
        </div>
      </section>

      {/* CARACTERÍSTICAS */}
      <section id="features" className="border-t border-slate-900 bg-slate-950/40 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 tracking-tight">
              Diseñado para el crecimiento de tu negocio
            </h2>
            <p className="text-slate-400">
              Todo lo necesario para pasar de vender por chats desordenados a una experiencia de catálogo digital profesional.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800/60 hover:border-blue-500/30 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-6 group-hover:scale-110 transition-transform">
                📸
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Imágenes Directas a S3</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Sube las fotos de tus productos directamente a servidores de almacenamiento seguros con Amazon S3. Velocidad óptima de carga sin importar el tamaño.
              </p>
            </div>

            {/* Card 2 */}
            <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800/60 hover:border-indigo-500/30 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-6 group-hover:scale-110 transition-transform">
                🎨
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Identidad Visual Multi-tenant</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Personaliza colores, formas de tarjetas, logos y banners de bienvenida. Tus estilos se cargan al instante usando variables CSS generadas en el servidor.
              </p>
            </div>

            {/* Card 3 */}
            <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800/60 hover:border-violet-500/30 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-6 group-hover:scale-110 transition-transform">
                🛍️
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Pedidos a un Clic</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Tus clientes agregan productos a su carrito y al confirmar, se les genera un mensaje detallado para enviar directamente a tu WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PLANES (PRICING) */}
      <section id="pricing" className="border-t border-slate-900 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 tracking-tight">
              Precios simples y transparentes
            </h2>
            <p className="text-slate-400">
              Escoge el plan que mejor se adapte al tamaño actual de tu negocio.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
            {/* Plan Free */}
            <div className="p-8 rounded-2xl bg-slate-900/30 border border-slate-800 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Plan Gratuito</h3>
                <p className="text-slate-500 text-sm mb-6">Ideal para comenzar tu negocio.</p>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-extrabold text-white">$0</span>
                  <span className="text-slate-500 text-sm">/ por siempre</span>
                </div>
                <ul className="space-y-4 mb-8 text-sm text-slate-300">
                  <li className="flex items-center gap-3">
                    <span className="text-emerald-500 font-bold">✓</span> Hasta 15 productos en catálogo
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="text-emerald-500 font-bold">✓</span> Personalización básica de colores
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="text-emerald-500 font-bold">✓</span> Pedidos ilimitados por WhatsApp
                  </li>
                  <li className="flex items-center gap-3 text-slate-500 line-through">
                    <span>✗</span> Dominio personalizado
                  </li>
                  <li className="flex items-center gap-3 text-slate-500 line-through">
                    <span>✗</span> Métricas detalladas de visitas
                  </li>
                </ul>
              </div>
              <a
                href="#register"
                className="w-full py-3 px-4 rounded-xl font-semibold bg-slate-800 hover:bg-slate-700 text-white text-center transition-colors block"
              >
                Comenzar Gratis
              </a>
            </div>

            {/* Plan Pro */}
            <div className="p-8 rounded-2xl bg-slate-900/80 border border-blue-500/50 flex flex-col justify-between relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 bg-blue-600 text-white text-xs font-bold uppercase tracking-wider py-1.5 px-4 rounded-bl-xl">
                Recomendado
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Plan Pro</h3>
                <p className="text-slate-400 text-sm mb-6">Herramientas completas para escalar.</p>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-extrabold text-white">$8.00</span>
                  <span className="text-slate-400 text-sm">/ al mes</span>
                </div>
                <ul className="space-y-4 mb-8 text-sm text-slate-200">
                  <li className="flex items-center gap-3">
                    <span className="text-blue-400 font-bold">✓</span> Productos e imágenes ilimitados
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="text-blue-400 font-bold">✓</span> Personalización visual completa
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="text-blue-400 font-bold">✓</span> Métricas nativas de visitas al catálogo
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="text-blue-400 font-bold">✓</span> Soporte prioritario 24/7
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="text-blue-400 font-bold">✓</span> Integración de cobros (Demo Pasarela)
                  </li>
                </ul>
              </div>
              <a
                href="#register"
                className="w-full py-3 px-4 rounded-xl font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-center transition-all shadow-lg shadow-blue-500/20 block"
              >
                Obtener Plan Pro
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-900 bg-slate-950 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <span className="font-bold text-white text-sm">T</span>
            </div>
            <span className="font-bold text-white text-sm">ToqueLink</span>
          </div>

          <p className="text-slate-600 text-xs text-center md:text-right">
            &copy; 2026 ToqueLink. Todos los derechos reservados. Desarrollado para la Hackathon H0 con Vercel y AWS.
          </p>
        </div>
      </footer>
    </div>
  );
}
