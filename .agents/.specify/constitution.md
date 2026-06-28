# ToqueLink Project Constitution

Este documento define los principios fundamentales, estándares de codificación y restricciones innegociables para el desarrollo de ToqueLink (TapLink).

## 1. Principios del Proyecto
*   **Velocidad de Carga Extrema (Edge First)**: El catálogo público debe cargarse en milisegundos. Se prioriza el renderizado del lado del servidor (RSC) y el almacenamiento en caché Edge mediante regeneración estática incremental (ISR).
*   **Diseño Premium y Coherente**: La interfaz de usuario debe causar impacto a primera vista. Uso de Tailwind CSS v4, fondos oscuros (slate-950), gradientes, desenfoques y glassmorphism. Queda prohibido el uso de estilos planos/genéricos o placeholders de imagen (usar imágenes generadas o placeholders CSS elegantes).
*   **Simplicidad Estratégica para el MVP**: Reducir la complejidad para asegurar la entrega funcional impecable dentro del límite de tiempo.
    *   1 comerciante administra 1 sola tienda (para la demo).
    *   Modelo único de producto universal.
    *   Identidad visual basada en variables CSS dinámicas inyectadas desde el servidor.
    *   Pedidos directos finalizados en WhatsApp.

## 2. Reglas del Agente y Desarrollo
*   **Idioma**: Toda comunicación con el desarrollador debe realizarse en **español** (por preferencia explícita del usuario).
*   **Next.js 16/React 19**: Respetar las convenciones modernas del App Router y heder advertencias de deprecación.
*   **Seguridad**: No almacenar credenciales de AWS u otras APIs en el código fuente. Usar variables de entorno en Vercel e inyección automática en producción.
*   **Integridad de Documentación**: Mantener los comentarios descriptivos y explicaciones clave en el código existente.
