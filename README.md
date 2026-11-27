# Take a buey · Bilbao — Propuesta de rediseño

Propuesta de experiencia web cinematográfica para **Take a buey Bilbao** (*Plaza Circular 2, 48008 Bilbao*) construida en React 19 + TypeScript + Vite + Tailwind CSS v4 + GSAP ScrollTrigger + Lenis + Three.js (atmósfera de brasas y humo en carga diferida).

## Características principales

- **Identidad real de Bilbao:** paleta oficial negro (`#000000`), amarillo metro (`#F9B233`) y rojo parada (`#DD3333`); tipografías **Bebas Neue** y **Poppins** autoalojadas (`@fontsource`); fotografías y logotipos oficiales de `takeabuey.com`.
- **Recorrido de metro interactivo (`¿En qué parada te bajas?`):** sección fijada con scroll horizontal por las 8 estaciones reales de la línea (*Sarriko, Deusto Fat Smash, San Mamés, Indautxu, Moyua, Abando, Zazpikaleak, Santutxu*), con vagón deslizante, lectura LED de próxima parada y compra directa.
- **Blend Amaren (30% buey + 70% vaca):** anillo SVG animado, paralaje sutil y especificaciones reales (`180 g`, `Amaren`, `brioche artesano`).
- **Anatomía de la Moyua:** secuencia de 7 fotografías de estudio predecodificadas montándose capa a capa con el scroll.
- **Carta completa + carrito “Tu vagón” + checkout WhatsApp (demo):** búsqueda insensible a tildes (`"santuchu"` → *Santutxu burger*), filtro por categorías (*Take a Burger*, *Pika buey*, *Take a Goxo*), opción *Pan sin gluten*, cálculo en vivo en `es-ES` (`11,90 €`), horario en vivo `Europe/Madrid` y generación de ticket `#TBXX` listo para WhatsApp (`+34 600 000 000`).

## Cómo personalizar antes de pasar a producción

1. **WhatsApp del restaurante:** cambia `WHATSAPP_NUMBER` en `src/utils/whatsapp.ts` del número demo `'34600000000'` al número oficial de WhatsApp de pedidos del local.
2. **Crédito de propuesta / meta robots:** edita o retira `src/components/ProposalBanner.tsx` y la etiqueta `<meta name="robots" content="noindex, nofollow">` de `index.html` cuando se publique el dominio final.
3. **Bebidas, extras y alérgenos detallados:** consulta los bloques marcados con `TODO: confirmar con Take a buey` en `src/data/menu.ts` y `src/components/ProductDialog.tsx`.

## Scripts disponibles

```bash
npm install
npm run dev      # Servidor local en http://localhost:3000
npm run lint     # Verificación estricta de TypeScript (tsc --noEmit)
npm run build    # Bundle de producción en dist/
npm run preview  # Vista previa de dist/
```
