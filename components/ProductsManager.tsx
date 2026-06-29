"use client";

import { useState, useTransition, useRef } from "react";

// Helper simple y seguro de renderizado de Markdown
export function renderMarkdown(text: string): string {
  if (!text) return "";
  let clean = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  
  // Negrita (**texto**)
  clean = clean.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  
  // Cursiva (*texto*)
  clean = clean.replace(/\*(.*?)\*/g, "<em>$1</em>");
  
  // Listas simples (- elemento)
  clean = clean.replace(/^(?:-|\*)\s+(.+)$/gm, "<li>$1</li>");
  
  // Reemplazar saltos de línea por <br />
  clean = clean.replace(/\n/g, "<br />");
  
  return clean;
}
import { Product } from "@/lib/repos/products";
import {
  createProductAction,
  updateProductAction,
  deleteProductAction,
  getUploadUrlAction,
} from "@/lib/actions/products";
import { Plus, Pencil, Trash2, ShoppingBag, ArrowLeft, Image, Upload, X, AlertCircle } from "lucide-react";

interface ProductsManagerProps {
  initialProducts: Product[];
  plan: "FREE" | "PRO";
  storeSlug: string;
}

export default function ProductsManager({
  initialProducts,
  plan,
  storeSlug,
}: ProductsManagerProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isPending, startTransition] = useTransition();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Estados de carga e imagen local
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [uploadStatus, setUploadStatus] = useState<string>(""); // Mensajes intermedios: "Subiendo imagen...", etc.

  // Estado del formulario
  const [form, setForm] = useState({
    title: "",
    price: 0,
    currency: "PEN",
    imageUrl: "",
    description: "",
    category: "",
    inStock: true,
    ctaText: "",
  });

  const [errorMessage, setErrorMessage] = useState("");

  // Abrir formulario para crear
  const handleOpenCreate = () => {
    setEditingProduct(null);
    setForm({
      title: "",
      price: 0,
      currency: "PEN",
      imageUrl: "",
      description: "",
      category: "",
      inStock: true,
      ctaText: "",
    });
    setSelectedFile(null);
    setPreviewUrl("");
    setUploadStatus("");
    setErrorMessage("");
    setIsFormOpen(true);
  };

  // Abrir formulario para editar
  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setForm({
      title: product.title,
      price: product.price,
      currency: product.currency,
      imageUrl: product.imageUrl || "",
      description: product.description || "",
      category: product.category,
      inStock: product.inStock,
      ctaText: product.ctaText || "",
    });
    setSelectedFile(null);
    setPreviewUrl(product.imageUrl || "");
    setUploadStatus("");
    setErrorMessage("");
    setIsFormOpen(true);
  };

  // Selección de archivo local (no sube a S3 aún)
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Por favor, selecciona un archivo de imagen válido.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("La imagen no debe pesar más de 5MB.");
      return;
    }

    setErrorMessage("");
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  // Remover archivo local
  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    setForm((prev) => ({ ...prev, imageUrl: "" }));
  };

  // Guardar producto con lógica secuencial: Datos -> Imagen S3 -> Actualización de Producto
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setUploadStatus("");

    if (!form.title || !form.category || form.price <= 0) {
      setErrorMessage("Completa los campos obligatorios.");
      return;
    }

    startTransition(async () => {
      try {
        let result;
        let activeId = "";

        if (editingProduct) {
          // Editar datos básicos (mantiene la imageUrl anterior si no se sube una nueva)
          result = await updateProductAction(editingProduct.id, {
            title: form.title,
            price: Number(form.price),
            category: form.category,
            description: form.description,
            ctaText: form.ctaText,
            inStock: form.inStock,
            imageUrl: selectedFile ? "" : form.imageUrl, // Si se seleccionó nueva, se limpia temporalmente hasta que se suba
          });
          activeId = editingProduct.id;
        } else {
          // Crear datos básicos del producto
          result = await createProductAction({
            title: form.title,
            price: Number(form.price),
            currency: form.currency,
            category: form.category,
            description: form.description,
            ctaText: form.ctaText,
            inStock: form.inStock,
            imageUrl: "", // Se subirá en el paso siguiente
          });
          if (result.success && result.productId) {
            activeId = result.productId;
          }
        }

        if (!result.success || !activeId) {
          setErrorMessage(result.message || "Error al procesar los datos del producto.");
          return;
        }

        // SI HAY UNA NUEVA IMAGEN SELECCIONADA: Proceder a subirla ahora que el producto ya está registrado
        if (selectedFile) {
          setUploadStatus("Subiendo imagen del producto a S3...");
          
          // 1. Obtener la Presigned URL
          const res = await getUploadUrlAction(selectedFile.name, selectedFile.type);
          if (!res.success || !res.uploadUrl || !res.publicUrl) {
            setErrorMessage(res.message || "No se pudo preparar la subida de imagen.");
            return;
          }

          // 2. Subir directo a S3 vía PUT
          const uploadResponse = await fetch(res.uploadUrl, {
            method: "PUT",
            headers: {
              "Content-Type": selectedFile.type,
            },
            body: selectedFile,
          });

          if (!uploadResponse.ok) {
            throw new Error("Error al depositar imagen en S3.");
          }

          // 3. Asociar URL pública del S3 al producto recién creado/editado
          setUploadStatus("Guardando dirección de imagen...");
          const linkResult = await updateProductAction(activeId, {
            imageUrl: res.publicUrl,
          });

          if (!linkResult.success) {
            setErrorMessage(linkResult.message || "Error al enlazar la imagen con tu producto.");
            return;
          }
        }

        setUploadStatus("¡Listo!");
        setIsFormOpen(false);
        window.location.reload();
      } catch (err: any) {
        console.error(err);
        setErrorMessage("Error durante el flujo de registro y subida de imagen.");
      }
    });
  };

  // Eliminar producto
  const handleDelete = async (productId: string) => {
    if (!confirm("¿Estás seguro de eliminar este producto?")) return;

    startTransition(async () => {
      const result = await deleteProductAction(productId);
      if (result.success) {
        window.location.reload();
      } else {
        alert(result.message || "No se pudo eliminar el producto.");
      }
    });
  };

  // VISTA DE CREACIÓN / EDICIÓN INLINE (PANTALLA DIVIDIDA ELEGANTE)
  if (isFormOpen) {
    return (
      <div className="space-y-6">
        {/* Cabecera del Creador */}
        <div className="flex items-center gap-4 border-b border-border-accent pb-5">
          <button
            onClick={() => setIsFormOpen(false)}
            className="p-2.5 rounded-full bg-surface border border-border-accent text-secondary-text hover:text-primary-text transition-colors flex items-center justify-center cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-accent-teal">
              {editingProduct ? "Modificar" : "Crear"}
            </p>
            <h2 className="text-2xl font-black tracking-[-0.05em] text-primary-text">
              {editingProduct ? "Editar detalles del producto" : "Registrar nuevo producto"}
            </h2>
          </div>
        </div>

        {/* Rejilla de Pantalla Dividida */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-8 items-start">
          
          {/* COLUMNA IZQUIERDA: VISTA PREVIA DEL PRODUCTO (LIVE PREVIEW) */}
          <div className="space-y-4 lg:sticky lg:top-24">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-secondary-text">
              Previsualización en catálogo
            </p>
            
            <div className="max-w-sm mx-auto w-full rounded-[2rem] border border-border-accent bg-surface/50 overflow-hidden shadow-xl flex flex-col justify-between">
              
              {/* Imagen */}
              <div className="h-56 bg-background flex items-center justify-center relative overflow-hidden">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={form.title || "Preview"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-secondary-text/30">
                    <Image className="w-12 h-12" />
                    <span className="text-[10px] font-black uppercase tracking-wider">Sin imagen seleccionada</span>
                  </div>
                )}
                {/* Badge Stock */}
                <div className="absolute top-4 right-4">
                  {form.inStock ? (
                    <span className="px-2.5 py-1 rounded-full text-[9px] font-black bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 uppercase">
                      Disponible
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full text-[9px] font-black bg-rose-500/10 border border-rose-500/20 text-rose-500 uppercase">
                      Agotado
                    </span>
                  )}
                </div>
              </div>

              {/* Información */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                <div className="space-y-1">
                  <span className="text-[10px] text-accent-teal font-black uppercase tracking-[0.14em]">
                    {form.category || "Categoría"}
                  </span>
                  <h4 className="text-xl font-black text-primary-text truncate">
                    {form.title || "Título del producto"}
                  </h4>
                  <div 
                    className="text-xs text-secondary-text font-semibold leading-relaxed line-clamp-3 prose prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ 
                      __html: renderMarkdown(form.description) || "Agrega una descripción para ayudar a tus clientes a decidir." 
                    }}
                  />
                </div>

                <div className="flex items-center justify-between border-t border-border-accent pt-4">
                  <span className="text-2xl font-black text-primary-text">
                    S/ {form.price ? form.price.toFixed(2) : "0.00"}
                  </span>
                  <div className="rounded-full bg-slate-900 border border-white/10 px-4 py-2 text-[10px] font-black text-white uppercase tracking-wider">
                    {form.ctaText || "Pedir por WhatsApp"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* COLUMNA DERECHA: FORMULARIO */}
          <div className="rounded-[2.25rem] border border-border-accent bg-surface/30 p-6 sm:p-8 backdrop-blur-md space-y-6">
            {errorMessage && (
              <div className="p-4 rounded-[1.25rem] bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-5">
              
              {/* Nombre */}
              <div>
                <label className="block text-secondary-text text-[10px] font-black uppercase tracking-[0.14em] mb-2">
                  Nombre del Producto *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Café Espresso, Hamburguesa Doble, Polera de Algodón..."
                  className="w-full px-4 py-3 rounded-full bg-background border border-border-accent focus:border-accent-teal/80 focus:ring-4 focus:ring-accent-teal/5 text-primary-text outline-none placeholder:text-secondary-text/35 transition-all text-xs font-bold"
                />
              </div>

              {/* Categoría y Precio */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-secondary-text text-[10px] font-black uppercase tracking-[0.14em] mb-2">
                    Categoría *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="Bebidas, Repostería, Ropa..."
                    className="w-full px-4 py-3 rounded-full bg-background border border-border-accent focus:border-accent-teal/80 focus:ring-4 focus:ring-accent-teal/5 text-primary-text outline-none placeholder:text-secondary-text/35 transition-all text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-secondary-text text-[10px] font-black uppercase tracking-[0.14em] mb-2">
                    Precio de Venta (S/) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={form.price || ""}
                    onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
                    placeholder="25.00"
                    className="w-full px-4 py-3 rounded-full bg-background border border-border-accent focus:border-accent-teal/80 focus:ring-4 focus:ring-accent-teal/5 text-primary-text outline-none placeholder:text-secondary-text/35 transition-all text-xs font-bold"
                  />
                </div>
              </div>

              {/* Descripción con Texto Enriquecido Markdown */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-secondary-text text-[10px] font-black uppercase tracking-[0.14em]">
                    Descripción del Producto
                  </label>
                  
                  {/* Botones de formato rápido */}
                  <div className="flex items-center gap-1.5 bg-background border border-border-accent rounded-lg px-2 py-1 select-none">
                    <button
                      type="button"
                      onClick={() => {
                        const ta = textareaRef.current;
                        if (!ta) return;
                        const start = ta.selectionStart;
                        const end = ta.selectionEnd;
                        const text = ta.value;
                        const selected = text.substring(start, end);
                        const replacement = `**${selected || "texto"}**`;
                        const newVal = text.substring(0, start) + replacement + text.substring(end);
                        setForm({ ...form, description: newVal });
                        setTimeout(() => {
                          ta.focus();
                          ta.setSelectionRange(start + 2, start + 2 + (selected || "texto").length);
                        }, 50);
                      }}
                      className="px-1.5 py-0.5 text-[10px] font-black hover:bg-surface rounded text-primary-text transition-colors cursor-pointer"
                      title="Negrita"
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const ta = textareaRef.current;
                        if (!ta) return;
                        const start = ta.selectionStart;
                        const end = ta.selectionEnd;
                        const text = ta.value;
                        const selected = text.substring(start, end);
                        const replacement = `*${selected || "texto"}*`;
                        const newVal = text.substring(0, start) + replacement + text.substring(end);
                        setForm({ ...form, description: newVal });
                        setTimeout(() => {
                          ta.focus();
                          ta.setSelectionRange(start + 1, start + 1 + (selected || "texto").length);
                        }, 50);
                      }}
                      className="px-1.5 py-0.5 text-[10px] font-serif italic hover:bg-surface rounded text-primary-text transition-colors cursor-pointer"
                      title="Cursiva"
                    >
                      I
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const ta = textareaRef.current;
                        if (!ta) return;
                        const start = ta.selectionStart;
                        const end = ta.selectionEnd;
                        const text = ta.value;
                        const replacement = `\n- `;
                        const newVal = text.substring(0, start) + replacement + text.substring(end);
                        setForm({ ...form, description: newVal });
                        setTimeout(() => {
                          ta.focus();
                          ta.setSelectionRange(start + 3, start + 3);
                        }, 50);
                      }}
                      className="px-1.5 py-0.5 text-[10px] font-bold hover:bg-surface rounded text-primary-text transition-colors cursor-pointer"
                      title="Lista de viñetas"
                    >
                      • Lista
                    </button>
                  </div>
                </div>
                <textarea
                  ref={textareaRef}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Detalles sobre los ingredientes, tamaño, materiales, colores o especificaciones..."
                  rows={4}
                  className="w-full px-5 py-3 rounded-[1.35rem] bg-background border border-border-accent focus:border-accent-teal/80 focus:ring-4 focus:ring-accent-teal/5 text-primary-text outline-none placeholder:text-secondary-text/35 transition-all resize-none text-xs font-semibold leading-relaxed"
                />
              </div>

              {/* Botón de Acción Personalizado */}
              <div>
                <label className="block text-secondary-text text-[10px] font-black uppercase tracking-[0.14em] mb-1.5">
                  Texto del Botón de Pedido
                </label>
                <input
                  type="text"
                  value={form.ctaText}
                  onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
                  placeholder="Ej: Pedir por WhatsApp, Comprar, ¡Me interesa!"
                  className="w-full px-4 py-3 rounded-full bg-background border border-border-accent focus:border-accent-teal/80 focus:ring-4 focus:ring-accent-teal/5 text-primary-text outline-none placeholder:text-secondary-text/35 transition-all text-xs font-bold"
                />
                <p className="mt-1.5 text-[9px] font-medium text-secondary-text/50 leading-normal">
                  Define el texto del botón principal. Si lo dejas vacío, se usará automáticamente "Pedir por WhatsApp".
                </p>
              </div>

              {/* Subida de Imagen (Drag & Click Box) */}
              <div>
                <label className="block text-secondary-text text-[10px] font-black uppercase tracking-[0.14em] mb-2.5">
                  Imagen del producto
                </label>

                {previewUrl && (
                  <div className="mb-3 relative w-32 h-24 rounded-[1rem] overflow-hidden border border-border-accent bg-surface">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute top-1 right-1 bg-rose-600 text-white p-1 rounded-full hover:bg-rose-500 flex items-center justify-center transition-colors w-5 h-5 cursor-pointer z-10"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
                
                <div className="relative border-2 border-dashed border-border-accent rounded-[1.5rem] bg-background/50 hover:bg-background/80 transition-colors p-6 text-center cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                  />
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Upload className="w-8 h-8 text-secondary-text/60" />
                    <span className="text-xs font-black text-primary-text">Haz clic o arrastra una imagen</span>
                    <span className="text-[10px] font-medium text-secondary-text/50">PNG, JPG de hasta 5MB (Se guardará al confirmar)</span>
                  </div>
                </div>
              </div>

              {/* Disponibilidad Stock */}
              <div className="flex items-center gap-3 bg-background/50 border border-border-accent p-4 rounded-full">
                <input
                  type="checkbox"
                  id="inStock"
                  checked={form.inStock}
                  onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
                  className="w-4 h-4 rounded text-accent-teal focus:ring-accent-teal bg-background border-border-accent"
                />
                <label
                  htmlFor="inStock"
                  className="text-secondary-text text-[10px] font-black uppercase tracking-[0.14em] cursor-pointer select-none"
                >
                  Este producto está disponible para venta inmediata
                </label>
              </div>

              {/* Botones de Guardado */}
              <div className="flex items-center justify-end gap-3 pt-5 border-t border-border-accent">
                {uploadStatus && (
                  <span className="text-xs font-bold text-accent-teal animate-pulse mr-auto">
                    {uploadStatus}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-5 py-3 rounded-full text-xs font-black bg-surface hover:bg-border-accent text-primary-text transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-6 py-3 rounded-full text-xs font-black bg-primary-text text-background shadow-lg shadow-slate-950/10 transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-55 cursor-pointer"
                >
                  {isPending ? "Procesando..." : "Guardar Producto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // VISTA PRINCIPAL (GRID DE PRODUCTOS)
  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.16em] text-accent-teal">
            Inventario
          </p>
          <h2 className="mt-2 text-4xl font-black leading-[0.95] tracking-[-0.06em] text-primary-text sm:text-5xl">
            Mis Productos
          </h2>
          <p className="text-secondary-text text-base font-semibold mt-2">
            Sube, edita y ordena los productos que aparecen en tu catalogo publico.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-5 py-3 rounded-full font-black bg-primary-text text-background hover:opacity-90 shadow-lg shadow-slate-950/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Agregar Producto
        </button>
      </div>

      {/* Grid de productos */}
      {products.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-border-accent rounded-[2rem] bg-surface/30 flex flex-col items-center justify-center">
          <ShoppingBag className="w-12 h-12 text-secondary-text/60 mb-4" />
          <h3 className="text-xl font-black text-primary-text">Inventario vacío</h3>
          <p className="text-secondary-text text-sm font-semibold mt-1.5 max-w-sm mx-auto">
            Sube tu primer producto con foto para comenzar a exhibir tus ofertas en internet.
          </p>
          <button
            onClick={handleOpenCreate}
            className="mt-6 px-5 py-2.5 rounded-full text-xs font-black bg-primary-text text-background hover:opacity-90 transition-all cursor-pointer"
          >
            Agregar primer producto
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="group rounded-[1.75rem] bg-surface/70 border border-border-accent hover:-translate-y-1 overflow-hidden flex flex-col justify-between transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-slate-950/10"
            >
              {/* Imagen del Producto */}
              <div className="h-48 bg-background flex items-center justify-center relative overflow-hidden">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <Image className="text-secondary-text/30 w-10 h-10" />
                )}
                {/* Badge In Stock */}
                <div className="absolute top-3 right-3">
                  {product.inStock ? (
                    <span className="px-2.5 py-1 rounded-full text-[9px] font-black bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 uppercase">
                      Disponible
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full text-[9px] font-black bg-rose-500/10 border border-rose-500/20 text-rose-500 uppercase">
                      Agotado
                    </span>
                  )}
                </div>
              </div>

              {/* Información */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-[10px] text-accent-teal font-black uppercase tracking-[0.14em]">
                    {product.category}
                  </span>
                  <h4 className="text-base font-black text-primary-text truncate mt-1">
                    {product.title}
                  </h4>
                  <p className="text-xs text-secondary-text font-semibold mt-1 line-clamp-2">
                    {product.description || "Sin descripción."}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-border-accent pt-4">
                  <span className="text-lg font-black text-primary-text">
                    S/ {product.price.toFixed(2)}
                  </span>
                  
                  {/* Acciones */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(product)}
                      className="p-2 rounded-full bg-background border border-border-accent text-secondary-text hover:text-primary-text hover:bg-surface transition-colors flex items-center justify-center cursor-pointer"
                      title="Editar"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="p-2 rounded-full bg-background border border-border-accent text-rose-500 hover:bg-rose-500/10 transition-colors flex items-center justify-center cursor-pointer"
                      title="Eliminar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
