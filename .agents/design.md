# Pallet Ross Design System Specification

Este documento define la especificación de diseño oficial para ToqueLink, basada en el sistema **Pallet Ross**, adaptado tanto para **Modo Claro** (default) como para **Modo Noche (Oscuro)**.

---

## 🎨 Paleta de Colores Dinámica

El sistema de colores se inyecta mediante variables CSS y se integra semánticamente en Tailwind CSS v4.

| Variable CSS | Modo Claro (Default) | Modo Noche (Oscuro) | Rol de Diseño |
|---|---|---|---|
| `--background` | `#FFFFFF` | `#090D16` | Fondo principal de la aplicación |
| `--foreground` | `#111827` | `#F3F4F6` | Color de texto principal |
| `--surface` | `#F3F4F6` | `#111827` | Fondos de tarjetas, paneles y campos de entrada |
| `--border-color` | `#F3F4F6` | `#1E293B` | Bordes decorativos y de componentes |
| `--accent` | `#14B8A6` | `#14B8A6` | Color de acento/contraste destacado (Turquesa) |
| `--primary` | `#111827` | `#F3F4F6` | Títulos y botones principales |
| `--secondary` | `#6B7280` | `#9CA3AF` | Textos descriptivos e información secundaria |

---

## 📐 Tipografía e Interlineado

Se utiliza la tipografía **Inter** (o Geist Sans como alternativa en Next.js) con los siguientes tamaños fijos:

* **Display (`display-lg`)**: 64px, grosor 600 (semibold), altura de línea 64px, espaciado de letras -0.025em.
* **Body (`body-md`)**: 18px, grosor 400 (regular), altura de línea 28px.
* **Label/Utility (`label-md`)**: 14px, grosor 500 (medium), altura de línea 20px.

---

## 🔳 Formas y Bordes (Bordes y Esquinas)

* **Corner Radii (Radios de Esquina)**:
  * Tarjetas principales y paneles de contenido: `20px` (`rounded-card`) o `32px`.
  * Botones y píldoras: `9999px` (`rounded-full`) o `12px` (`rounded-xl`).
* **Bordes**:
  * Ancho por defecto: `1px`.
  * Color de borde: `var(--border-color)`.

---

## ⚙️ Componentes Estilizados

### Botones
* **Primario**: Fondo `var(--primary)`, texto `var(--background)`, radio `9999px` (píldora), padding vertical `10px` y horizontal `20px` (o similar), sin bordes pesados.
* **Secundario/Link**: Texto `var(--primary)` o `var(--secondary)`, sin fondo ni bordes, transiciones suaves de color al pasar el mouse (hover).

### Tarjetas (Cards)
* Fondo `var(--background)` en modo claro o un tono elevado en modo noche.
* Padding generoso: `30px` o `24px` para albergar contenido.
* Radio de esquina: `20px` (`rounded-[20px]`).
* Sombra sutil (`shadow-xl` o similar en modo claro, ninguna o brillo azul sutil en modo noche).

---

## 🎬 Animaciones y Transiciones (Motion)

* **Intensidad**: Moderada y controlada.
* **Duración**: `150ms` (para hover y micro-interacciones) y `300ms` (para transiciones de secciones y menús).
* **Efectos de cursor (Hover)**: Foco en cambio de color de texto, color de fondo, y escalas sutiles (`scale-[1.01]`).
