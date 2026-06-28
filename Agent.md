# Antigravity Agent Guidelines — ToqueLink (TapLink)

Este archivo sirve como memoria persistente y guía de comportamiento para el agente de IA (Antigravity) que colabora en el desarrollo de ToqueLink.

---

## 🎯 Enfoque Principal del MVP
El objetivo innegociable es entregar una versión robusta, ultra rápida y funcional para la Hackathon H0 (Vercel + AWS Databases). Para evitar desviarse del tema principal, se aplica la **Estrategia de Simplificación**:
1. **Multitenant Minimalista**: Cada comerciante administra un único negocio (1 tienda por usuario).
2. **Modelo de Producto Universal**: Un modelo genérico y flexible de producto que cubre cursos, descargas y artículos físicos (usando el campo `ctaText` para llamadas a la acción personalizadas).
3. **Variables CSS Dinámicas**: La personalización visual se inyecta en el servidor mediante variables CSS (`--accent` y estilos de tarjeta) provenientes del registro `CONFIG`.
4. **Cierre de Pedidos en WhatsApp**: El cliente envía un mensaje estructurado directamente al teléfono configurado en la tienda.

---

## 🛠️ Stack Tecnológico y Reglas del Framework
*   **Next.js 16 (Turbopack)**:
    *   **¡Advertencia Crítica!** En esta versión, la convención `middleware.ts` está deprecada. Toda protección y lógica global de redirección de sesiones debe estar en **`proxy.ts`** en la raíz (exportando la función `proxy`).
    *   Estructura exacta del App Router: `/app/dashboard/` (panel), `/app/[tienda]/` (catálogo público, vista Card), `/app/[tienda]/[productoId]/` (detalle del producto, vista ID).
*   **AWS DynamoDB (Single-Table Design)**:
    *   La partición se aísla por tienda con `PK = STORE#<slug>`.
    *   La clave de ordenamiento de configuración se mantiene exactamente como **`SK = CONFIG`** para evitar colisiones y refactorizaciones innecesarias.
    *   Los productos usan **`SK = PRODUCT#<ulid>`** y pedidos usan **`SK = ORDER#<ulid>`**.
*   **Infraestructura de Pruebas (TDD)**:
    *   Toda función lógica del backend (repositorios y server actions) debe diseñarse y validarse mediante TDD.
    *   Vitest está configurado en la raíz (`vitest.config.ts`). Las pruebas unitarias se ejecutan mediante `pnpm test`.
    *   No realizar cambios en `lib/repos/*` sin verificar primero la suite de pruebas.

---

## 🧠 Instrucciones de Operación del Agente
*   **Metodología Spec Kit**: Antes de realizar cualquier cambio arquitectónico o de lógica de negocio, lee los archivos de especificación en la carpeta **`/.agents/.specify/`** (`constitution.md`, `spec.md`, `arch.md` y `tasks.md`).
*   **Reglas de Diseño (Pallet Ross)**: Toda la interfaz de usuario de ToqueLink debe seguir estrictamente la especificación en **`/.agents/design.md`**, garantizando coherencia visual y soporte para Modo Claro y Modo Noche.
*   **Idioma de Comunicación**: Toda interacción con el usuario en el chat debe ser en **español**.
*   **Estilo Premium**: Los componentes visuales deben ser interactivos, limpios y estilizados utilizando Tailwind CSS v4, sin placeholders genéricos o estilos planos innecesarios.
*   **Skills del Agente**: Las habilidades adicionales y buenas prácticas de React/Next.js están ubicadas en la carpeta **`/.agents/skills/`**. Específicamente, consulta **`/.agents/skills/vercel-react-best-practices/SKILL.md`** para optimización de rendimiento antes de escribir o refactorizar componentes React.
