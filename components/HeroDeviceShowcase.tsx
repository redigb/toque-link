const productImageUrl =
  "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=80";

const products = [
  {
    name: "Pan de masa madre",
    price: "S/ 18",
    image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=360&q=80",
  },
  {
    name: "Café de origen",
    price: "S/ 24",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=360&q=80",
  },
  {
    name: "Box brunch",
    price: "S/ 42",
    image: "https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=360&q=80",
  },
];

function ProductRows() {
  return (
    <div className="grid gap-3">
      {products.map((product) => (
        <div
          key={product.name}
          className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm"
        >
          <div
            role="img"
            aria-label={product.name}
            className="h-14 w-14 shrink-0 rounded-xl bg-cover bg-center shadow-inner"
            style={{ backgroundImage: `url(${product.image})` }}
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-extrabold text-slate-950">{product.name}</p>
            <p className="text-[13px] font-semibold text-slate-500">Listo para compartir</p>
          </div>
          <span className="text-[15px] font-black text-slate-950">{product.price}</span>
        </div>
      ))}
    </div>
  );
}

export default function HeroDeviceShowcase() {
  return (
    <div className="relative mx-auto w-full max-w-[820px] py-8 lg:py-0">
      <div className="absolute -inset-8 rounded-full bg-accent-teal/10 blur-3xl" />

      <div className="relative">
        <div className="rounded-[2rem] border border-slate-300/80 bg-slate-200 p-2 shadow-2xl shadow-slate-950/20 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/40">
          <div className="overflow-hidden rounded-[1.45rem] border border-slate-300 bg-[#f8f5ef] dark:border-slate-700">
            <div className="flex h-10 items-center gap-2 border-b border-slate-200 bg-white/85 px-4">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="ml-3 rounded-full bg-slate-100 px-4 py-1 text-xs font-bold text-slate-500">
                toquelink.app/miel-arena
              </span>
            </div>

            <div className="grid min-h-[410px] grid-cols-1 gap-6 p-5 sm:grid-cols-[1.08fr_0.92fr] sm:p-7">
              <div
                role="img"
                aria-label="Productos artesanales para catálogo digital"
                className="relative min-h-[250px] overflow-hidden rounded-[1.4rem] bg-cover bg-center bg-slate-950"
                style={{ backgroundImage: `url(${productImageUrl})` }}
              >
                <div className="absolute inset-0 bg-slate-950/10" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5">
                  <p className="text-sm font-black uppercase tracking-[0.14em] text-accent-teal">
                    Catálogo destacado
                  </p>
                  <h3 className="mt-2 text-4xl font-black leading-none tracking-[-0.05em] text-white">
                    Miel & Arena
                  </h3>
                  <p className="mt-3 max-w-xs text-base font-medium leading-relaxed text-white/80">
                    Una vitrina cálida para panadería, café y productos de autor.
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-5">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.14em] text-teal-700">
                    Panel visual
                  </p>
                  <h4 className="mt-2 text-3xl font-black leading-[1] tracking-[-0.04em] text-slate-950 lg:text-4xl">
                    Producto claro, marca presente.
                  </h4>
                </div>
                <ProductRows />
                <div className="flex items-center justify-between rounded-2xl bg-slate-950 p-4 text-white">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/45">Pedidos</p>
                    <p className="text-xl font-black">24 esta semana</p>
                  </div>
                  <span className="rounded-full bg-accent-teal px-4 py-2 text-sm font-black text-white">
                    Compartir link
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto h-4 w-[82%] rounded-b-[2rem] bg-slate-300 shadow-xl dark:bg-slate-700" />
        <div className="mx-auto h-2 w-[42%] rounded-b-full bg-slate-400/60 dark:bg-slate-600" />

        <div className="absolute -bottom-10 right-2 w-[165px] rounded-[2rem] border-[7px] border-slate-900 bg-slate-950 shadow-2xl shadow-slate-950/30 sm:-right-8 sm:bottom-8 sm:w-[210px]">
          <div className="overflow-hidden rounded-[1.55rem] bg-[#f8f5ef]">
            <div
              role="img"
              aria-label="Portada móvil del catálogo"
              className="relative h-24 bg-cover bg-center"
              style={{ backgroundImage: `url(${productImageUrl})` }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <p className="text-xs font-black text-white">Miel & Arena</p>
                <p className="text-[10px] font-semibold text-white/70">Catálogo móvil</p>
              </div>
            </div>
            <div className="grid gap-2 p-3">
              {products.slice(0, 2).map((product) => (
                <div key={product.name} className="rounded-xl bg-white p-2 shadow-sm">
                  <div
                    role="img"
                    aria-label={product.name}
                    className="mb-2 h-16 rounded-lg bg-cover bg-center"
                    style={{ backgroundImage: `url(${product.image})` }}
                  />
                  <p className="truncate text-[10px] font-black text-slate-950">{product.name}</p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-[10px] font-black text-slate-950">{product.price}</span>
                    <span className="rounded-full bg-accent-teal px-2 py-0.5 text-[9px] font-black text-white">+</span>
                  </div>
                </div>
              ))}
              <div className="rounded-xl bg-slate-950 px-3 py-2 text-center text-[10px] font-black text-white">
                Enviar pedido
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
