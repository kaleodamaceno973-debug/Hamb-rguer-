# Take a buey - Hamburguesería (Madrid · Demo de Portafolio)

Sitio web demostrativo 100% en español (España) para una hamburguesería smash artesanal en Malasaña, Madrid. Construido con Vite, TypeScript, Tailwind CSS v4, Three.js (chunk dinámico), GSAP + ScrollTrigger y Lenis.

> **Aviso:** Sitio demo de portafolio con datos ficticios (dirección, teléfono de WhatsApp y reseñas de ejemplo).

## Estructura principal

- `index.html`: HTML semántico en español con contenido visible incluso sin JavaScript y failsafe del cargador.
- `src/main.ts`: Orquestación de carga, Lenis, GSAP/ScrollTrigger en orden estricto del DOM, detección WebGL e importación dinámica de Three.js.
- `src/three/proceduralKit.ts`: Kit 3D procedural (pan brioche con semillas instanciadas, discos smash con bordes crujientes, cheddar fundido, lechuga, tomate, cebolla, pepinillos, salsa y guarniciones).
- `src/three/Stage.ts`: Escena Hero 3D con chispas/humo y escena interactiva "Monta tu burger" controlada por scroll con objeto de estado plano y pausa fuera de pantalla.
- `src/modules/menuData.ts`: Carta completa (8 smash, 3 pollo, 2 veggie, patatas, salsas, bebidas, postres, combos), formato `es-ES` (`12,90 €`) y los 14 alérgenos de la UE.
- `src/modules/cart.ts`: Carrito persistente en `localStorage` y zonas de reparto en Madrid.
- `src/modules/whatsapp.ts`: Cálculo horario en vivo en zona `Europe/Madrid`, validación de formulario en español y generación del enlace `https://wa.me/...`.
- `src/modules/ui.ts`: Carruseles, filtros, búsqueda sin tildes, modales `<dialog>` accesibles y formulario Club del Buey.
- `PROMPTS-FOTOS.md`: Inventario completo de archivos en `public/images/` y prompts en inglés para sustituir por fotografía final.

## Cómo personalizar

1. **Número de WhatsApp:** Cambia `WHATSAPP_NUMBER` en `src/modules/whatsapp.ts` y los enlaces en `index.html`.
2. **Carta y precios:** Edita `MENU_ITEMS`, `EXTRA_OPTIONS` y `CATEGORIES` en `src/modules/menuData.ts`.
3. **Fotos:** Reemplaza los archivos en `public/images/` manteniendo los mismos nombres de archivo (ver `PROMPTS-FOTOS.md`).

## Desarrollo y build

```bash
npm install
npm run dev
npm run build
```
