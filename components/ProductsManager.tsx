"use client";

import { useState, useTransition } from "react";
import { Product } from "@/lib/repos/products";
import {
  createProductAction,
  updateProductAction,
  deleteProductAction,
  getUploadUrlAction,
} from "@/lib/actions/products";
import { Plus, Pencil, Trash2, ShoppingBag, X, Image } from "lucide-react";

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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isUploadingImage, setIsUploadingImage] = useState(false);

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

  // Abrir modal para crear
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
    setErrorMessage("");
    setIsModalOpen(true);
  };

  // Abrir modal para editar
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
    setErrorMessage("");
    setIsModalOpen(true);
  };

  // Subida directa de imagen a S3 usando Presigned URL
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validación básica
    if (!file.type.startsWith("image/")) {
      setErrorMessage("Por favor, selecciona un archivo de imagen válido.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("La imagen no debe pesar más de 5MB.");
      return;
    }

    setIsUploadingImage(true);
    setErrorMessage("");

    try {
      // 1. Solicitar la Presigned URL a nuestro servidor
      const res = await getUploadUrlAction(file.name, file.type);
      if (!res.success || !res.uploadUrl || !res.publicUrl) {
        setErrorMessage(res.message || "Error al iniciar subida de imagen.");
        return;
      }

      // 2. Subir el archivo directamente al bucket de S3 usando PUT
      const uploadResponse = await fetch(res.uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error("No se pudo subir la imagen a S3.");
      }

      // 3. Almacenar la URL pública en el formulario
      setForm((prev) => ({ ...prev, imageUrl: res.publicUrl || "" }));
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Error al subir la imagen. Intenta de nuevo.");
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Guardar producto
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!form.title || !form.category || form.price <= 0) {
      setErrorMessage("Completa los campos obligatorios.");
      return;
    }

    startTransition(async () => {
      let result;
      if (editingProduct) {
        // Editar
        result = await updateProductAction(editingProduct.id, form);
      } else {
        // Crear
        result = await createProductAction({
          ...form,
          price: Number(form.price),
        });
      }

      if (result.success) {
        setIsModalOpen(false);
        // Actualizamos estado local
        window.location.reload(); // Forma más simple de rehidratar los datos de servidor
      } else {
        setErrorMessage(result.message || "Error al procesar la solicitud.");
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

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Mis Productos
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Sube, edita o elimina los productos que se muestran en tu catálogo público.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-5 py-3 rounded-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" /> Agregar Producto
        </button>
      </div>

      {/* Grid de productos */}
      {products.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/10 flex flex-col items-center justify-center">
          <ShoppingBag className="w-12 h-12 text-slate-700 mb-4" />
          <h3 className="text-xl font-bold text-white">Inventario vacío</h3>
          <p className="text-slate-500 text-sm mt-1.5 max-w-sm mx-auto">
            Sube tu primer producto con foto para comenzar a exhibir tus ofertas en internet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="group rounded-2xl bg-slate-900/40 border border-slate-800/80 hover:border-slate-700/60 overflow-hidden flex flex-col justify-between transition-all"
            >
              {/* Imagen del Producto */}
              <div className="h-48 bg-slate-950 flex items-center justify-center relative overflow-hidden">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <Image className="text-slate-700 w-10 h-10" />
                )}
                {/* Badge In Stock */}
                <div className="absolute top-3 right-3">
                  {product.inStock ? (
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 uppercase">
                      Disponible
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-500/10 border border-rose-500/20 text-rose-400 uppercase">
                      Agotado
                    </span>
                  )}
                </div>
              </div>

              {/* Información */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">
                    {product.category}
                  </span>
                  <h4 className="text-base font-bold text-white truncate mt-1">
                    {product.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {product.description || "Sin descripción."}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-800/40 pt-4">
                  <span className="text-lg font-black text-white">
                    S/ {product.price.toFixed(2)}
                  </span>
                  
                  {/* Acciones */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(product)}
                      className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center justify-center"
                      title="Editar"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-rose-500/80 hover:text-rose-400 hover:bg-rose-500/10 transition-colors flex items-center justify-center"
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

      {/* MODAL CREAR / EDITAR */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white tracking-tight">
                {editingProduct ? "Editar Producto" : "Nuevo Producto"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-500 hover:text-white transition-colors flex items-center justify-center w-8 h-8 rounded-lg hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm text-center font-medium">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              {/* Nombre */}
              <div>
                <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
                  Nombre del Producto *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Café Espresso, Galletas de Avena..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-blue-500/80 focus:ring-2 focus:ring-blue-500/10 text-white outline-none placeholder-slate-700 transition-all"
                />
              </div>

              {/* Precio y Categoría */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
                    Precio (S/) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={form.price || ""}
                    onChange={(e) =>
                      setForm({ ...form, price: parseFloat(e.target.value) })
                    }
                    placeholder="12.50"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-blue-500/80 focus:ring-2 focus:ring-blue-500/10 text-white outline-none placeholder-slate-700 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
                    Categoría *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    placeholder="Bebidas, Dulces..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-blue-500/80 focus:ring-2 focus:ring-blue-500/10 text-white outline-none placeholder-slate-700 transition-all"
                  />
                </div>
              </div>

              {/* Descripción */}
              <div>
                <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
                  Descripción
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Descripción opcional de los ingredientes, tamaño, peso..."
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-blue-500/80 focus:ring-2 focus:ring-blue-500/10 text-white outline-none placeholder-slate-700 transition-all resize-none"
                />
              </div>

              {/* Texto del Botón (CTA) */}
              <div>
                <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
                  Texto del Botón Principal (CTA)
                </label>
                <input
                  type="text"
                  value={form.ctaText}
                  onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
                  placeholder="Ej: Comprar Curso, ¡Inscribirse ya!, Pedir por WhatsApp..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-blue-500/80 focus:ring-2 focus:ring-blue-500/10 text-white outline-none placeholder-slate-700 transition-all text-xs"
                />
                <p className="mt-1 text-[10px] text-slate-500 leading-normal">
                  Configura el texto del botón principal en la página de detalles del producto. Por defecto será "Pedir por WhatsApp".
                </p>
              </div>

              {/* Imagen (S3 Upload) */}
              <div>
                <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
                  Imagen del Producto
                </label>
                
                {form.imageUrl && (
                  <div className="mb-3 relative w-32 h-24 rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
                    <img
                      src={form.imageUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, imageUrl: "" })}
                      className="absolute top-1 right-1 bg-rose-600 text-white p-1 rounded-full hover:bg-rose-500 flex items-center justify-center transition-colors w-5 h-5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}

                <div className="relative flex items-center">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={isUploadingImage}
                    className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-white hover:file:bg-slate-700 file:cursor-pointer"
                  />
                  {isUploadingImage && (
                    <div className="absolute right-3 flex items-center gap-2">
                      <span className="w-3.5 h-3.5 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
                      <span className="text-[10px] text-slate-500 font-medium">
                        Subiendo a S3...
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Disponibilidad (Toggle) */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="inStock"
                  checked={form.inStock}
                  onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 bg-slate-950 border-slate-800"
                />
                <label
                  htmlFor="inStock"
                  className="text-slate-300 text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Producto Disponible en Catálogo
                </label>
              </div>

              {/* Acciones del formulario */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800/40">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-slate-800 hover:bg-slate-700 text-white transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending || isUploadingImage}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/10 transition-all disabled:opacity-50"
                >
                  {isPending ? "Guardando..." : "Guardar Producto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
