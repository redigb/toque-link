# Plan de Tareas del MVP (ToqueLink)

Este documento contiene la lista ordenada de tareas técnicas para adaptar el proyecto al diseño del MVP simplificado.

## Tareas de Preparación del Entorno
- [x] **Proxy**: Mantener `proxy.ts` en la raíz (la convención `middleware.ts` está deprecada en esta versión de Next.js) y validar que intercepte `/dashboard/*` y `/login`.
- [x] **Configuración de Pruebas (TDD)**:
    *   Instalar `vitest` como dependencia de desarrollo.
    *   Crear el archivo `vitest.config.ts` en la raíz.
    *   Configurar el script `test` en `package.json` para ejecutar `vitest run`.

## Tareas de Reestructuración de Rutas (App Router)
- [x] **Mapear Catálogo**: Mover la carpeta `app/[storeSlug]` a `app/[tienda]`.
- [x] **Aplanar Vista Detalle**: Reestructurar `app/[tienda]/p/[productId]` para convertirla en `app/[tienda]/[productoId]`, eliminando el prefijo intermedio `/p/`.
- [x] **Actualizar Enlaces e Importaciones**:
    *   Modificar las referencias en el dashboard y vistas públicas que apunten a la ruta del catálogo anterior `/[storeSlug]` para que apunten a la nueva ruta `/[tienda]`.
    *   Modificar las llamadas a la página de producto para que dirijan a `/[tienda]/[productoId]`.

## Tareas de Modelado y Negocio (Con TDD)
- [x] **Pruebas de Repositorios (TDD)**:
    *   Crear `lib/repos/products.test.ts` y `lib/repos/stores.test.ts`.
    *   Escribir pruebas unitarias simulando respuestas de DynamoDB.
- [x] **Atributos del Producto Universal**: Actualizar la interfaz `Product` y el repositorio en `lib/repos/products.ts` para que utilicen los nuevos atributos opcionales (`ctaText`, `description` enriquecida), logrando que todas las pruebas pasen en verde.
- [x] **Vistas Frontend**:
    *   Ajustar el listado principal del catálogo (Vista Card) en `app/[tienda]/page.tsx` para listar productos de manera limpia.
    *   Crear e implementar el componente para la Vista ID en `app/[tienda]/[productoId]/page.tsx` que muestre los detalles, la imagen y el botón de acción configurado con el envío ordenado a WhatsApp.

## Tareas de Validación y Calidad
- [x] **Prueba de Compilación**: Ejecutar el build en local para descartar errores de TypeScript o rutas rotas.
- [ ] **Verificación de Sesión**: Probar que las redirecciones en el login y dashboard funcionen correctamente con el nuevo archivo de middleware.
- [x] **Ejecución de Pruebas**: Ejecutar `npm run test` y verificar que el 100% de las pruebas del backend pasen exitosamente.


