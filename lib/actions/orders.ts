"use server";

import { createOrder, updateOrderStatus } from "../repos/orders";
import { getSession } from "../session";
import { revalidatePath } from "next/cache";

/**
 * Actualiza el estado de un pedido desde el dashboard del comerciante.
 */
export async function updateStatusAction(
  orderId: string,
  newStatus: "NEW" | "SEEN" | "DONE"
): Promise<{ success: boolean; message?: string }> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "No autorizado." };
  }

  try {
    await updateOrderStatus(session.storeSlug, orderId, newStatus);
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error al actualizar estado del pedido:", error);
    return { success: false, message: "Error al actualizar el pedido." };
  }
}

/**
 * Registra un pedido en la base de datos y genera el enlace preformateado de WhatsApp.
 */
export async function createOrderAction(
  storeSlug: string,
  storeName: string,
  buyerName: string,
  buyerPhone: string,
  items: Array<{ productId: string; title: string; price: number; quantity: number }>,
  total: number,
  merchantPhone: string // El número a donde se enviará el WhatsApp
): Promise<{ success: boolean; whatsappUrl?: string; message?: string }> {
  try {
    // 1. Guardar el pedido en DynamoDB
    const savedOrder = await createOrder(storeSlug, {
      items,
      total,
      buyerName,
      buyerPhone,
    });

    // 2. Construir el mensaje de WhatsApp estructurado
    const formattedTotal = total.toLocaleString("es-PE", {
      minimumFractionDigits: 2,
    });

    let messageText = `*NUEVO PEDIDO - ${storeName}*\n`;
    messageText += `--------------------------------\n`;
    messageText += `*Cliente:* ${buyerName}\n`;
    messageText += `*Teléfono:* ${buyerPhone}\n`;
    messageText += `*Orden ID:* #${savedOrder.id.substring(0, 8)}\n`;
    messageText += `--------------------------------\n`;
    messageText += `*Productos:*\n`;
    
    items.forEach((item) => {
      const itemTotal = (item.price * item.quantity).toLocaleString("es-PE", {
        minimumFractionDigits: 2,
      });
      messageText += `- ${item.quantity}x ${item.title} (${item.price.toFixed(2)}) = S/ ${itemTotal}\n`;
    });

    messageText += `--------------------------------\n`;
    messageText += `*Total a pagar: S/ ${formattedTotal}*\n\n`;
    messageText += `Verificado desde ToqueLink.`;

    const encodedMessage = encodeURIComponent(messageText);
    
    // Limpiar el teléfono de caracteres especiales. Formato esperado con prefijo de país.
    const cleanPhone = merchantPhone.replace(/[^0-9]/g, "");

    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;

    return {
      success: true,
      whatsappUrl,
    };
  } catch (error) {
    console.error("Error al registrar pedido:", error);
    return {
      success: false,
      message: "No se pudo registrar tu pedido. Inténtalo de nuevo.",
    };
  }
}
