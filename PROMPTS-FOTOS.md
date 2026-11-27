# Prompts de Fotos — Take a buey (Hamburguesería)

Este documento lista todos los archivos de imagen utilizados en el sitio, dónde aparecen y un prompt en inglés listo para generar las fotografías finales en ChatGPT / DALL·E / Midjourney cuando quieras sustituir los renders 3D transparentes por fotos reales de estudio.

> **Formato recomendado:** PNG transparente (`1024×1024` o `1200×900`) para las tarjetas de carta/destacados y JPG/WebP para las fotos editoriales.

---

## 1. Fotografías editoriales y fallback WebGL (`src/assets/images/`)

| Archivo | Dónde aparece | Prompt en inglés (ChatGPT) |
| :--- | :--- | :--- |
| `hero_smash_fallback_*.jpg` | Hero principal (fallback si WebGL no está disponible) y fallback de "Monta tu burger" | `Studio culinary photograph of a double artisanal smash burger with lacy crispy caramelized beef edges, melted English cheddar dripping over the patties, glossy toasted sesame brioche bun, crisp lettuce, dill pickles and smoky orange burger sauce, isolated on a deep warm charcoal #141010 background with warm ember rim lighting, 8k commercial food photography.` |
| `story_plancha_malasana_*.jpg` | Sección "Nuestra historia en Malasaña" | `High-contrast documentary editorial photograph inside an artisanal smash burger kitchen in Madrid, sizzling cast-iron flat-top plancha grill with smashed beef patties searing, subtle rising smoke and warm orange ember glow against dark charcoal walls, 35mm Leica aesthetic.` |
| `ingredients_galician_beef_*.jpg` | Sección "Ingredientes y origen" | `Overhead editorial food photography of dry-aged Galician beef burger patties, golden handmade brioche buns with sesame seeds, aged English cheddar cheese wedges, crisp pickles and flaky sea salt on dark slate and kraft paper, warm directional side lighting.` |

---

## 2. Renders 3D transparentes de productos (`public/images/`)

Todas las tarjetas de **Estrellas de la chapa** y **La carta completa** cargan su archivo `.png` desde `public/images/`.

### Smash Burgers
- **`public/images/smash-clasica-buey.png`** *(Destacados + Carta)*: `Isolated artisanal double smash burger with aged cheddar, red onion rings, dill pickles and smoky orange sauce in a toasted sesame brioche bun, studio front-three-quarter angle, transparent PNG background, crisp food commercial lighting.`
- **`public/images/smash-doble-malasana.png`** *(Destacados + Carta)*: `Isolated double smash burger with crispy lacy beef edges, melted English cheddar, thick smoked bacon, batavia lettuce, pink tomato and brioche bun, studio product shot, transparent PNG background.`
- **`public/images/smash-trufada-boletus.png`** *(Destacados + Carta)*: `Isolated gourmet double smash burger with melted raclette cheese, sautéed porcini boletus mushrooms and black truffle cream on toasted sesame brioche bun, transparent PNG background, studio lighting.`
- **`public/images/smash-brasa-picante.png`** *(Destacados + Carta)*: `Isolated spicy double smash burger with Monterrey Jack cheese, roasted jalapeños, crispy onions, bacon and smoky chipotle-habanero glaze, studio angle, transparent PNG background.`
- **`public/images/smash-oklahoma-onion.png`** *(Carta)*: `Isolated Oklahoma-style onion smash burger with paper-thin caramelized sweet onions pressed into crispy beef patties, double cheddar and grainy mustard on brioche bun, transparent PNG background.`
- **`public/images/smash-cabra-caramelizada.png`** *(Carta)*: `Isolated double smash burger topped with melted goat cheese medallion, Port wine caramelized onions and fresh arugula in toasted brioche bun, transparent PNG background.`
- **`public/images/smash-bacon-bourbon.png`** *(Carta)*: `Isolated double smash burger with bourbon-glazed bacon jam, aged cheddar and crispy onion rings in glossy sesame brioche bun, transparent PNG background.`
- **`public/images/smash-triple-buey.png`** *(Destacados + Carta)*: `Isolated towering triple smash burger with three lacy beef patties, triple melted cheddar, double smoked bacon and house sauce in toasted brioche bun, transparent PNG background.`

### Pollo Artesanal
- **`public/images/pollo-crujiente-chipotle.png`** *(Carta)*: `Isolated crispy buttermilk fried chicken burger with crunchy slaw, dill pickles and chipotle mayo in toasted sesame brioche bun, transparent PNG background.`
- **`public/images/pollo-nashville-hot.png`** *(Carta)*: `Isolated Nashville hot fried chicken burger glazed in red cayenne paprika chili oil with sour cream and pickles on brioche bun, transparent PNG background.`
- **`public/images/pollo-miel-mostaza.png`** *(Carta)*: `Isolated crispy fried chicken breast burger with melted gouda cheese, baby greens, tomato and honey whole-grain mustard sauce, transparent PNG background.`

### Opción Veggie
- **`public/images/veggie-beyond-brasa.png`** *(Carta)*: `Isolated plant-based double smash burger with cheddar, crisp lettuce, tomato, red onion and house burger sauce in sesame brioche bun, transparent PNG background.`
- **`public/images/veggie-portobello-crunch.png`** *(Carta)*: `Isolated panko-crusted crispy portobello mushroom burger stuffed with provolone cheese, arugula and black garlic aioli in brioche bun, transparent PNG background.`

### Patatas y Acompañamientos
- **`public/images/patatas-fritas-caseras.png`** *(Carta)*: `Isolated kraft paper cup overflowing with thick hand-cut golden skin-on french fries dusted with flaky sea salt and rosemary, transparent PNG background.`
- **`public/images/patatas-cheddar-bacon.png`** *(Destacados + Carta)*: `Isolated craft tray of hand-cut fries loaded with warm melted English cheddar sauce, crispy smoked bacon bits and chopped chives, transparent PNG background.`
- **`public/images/boniato-frito.png`** *(Carta)*: `Isolated kraft cup of crispy sweet potato fries with smoked salt and a small pot of black garlic aioli, transparent PNG background.`
- **`public/images/aros-cebolla-tempura.png`** *(Carta)*: `Isolated stack of golden beer-battered tempura onion rings with smoky barbecue dipping cup, transparent PNG background.`

### Salsas Caseras
- **`public/images/salsa-take-a-buey.png`** *(Carta)*: `Isolated small dark matte sauce cup filled with creamy orange smoky burger sauce with diced pickles, overhead-three-quarter studio shot, transparent PNG background.`
- **`public/images/salsa-alioli-ahumado.png`** *(Carta)*: `Isolated dark sauce ramekin filled with smooth ivory roasted garlic aioli drizzled with olive oil, transparent PNG background.`
- **`public/images/salsa-mayo-trufa.png`** *(Carta)*: `Isolated dark sauce cup filled with creamy black truffle mayonnaise and cracked black pepper specks, transparent PNG background.`
- **`public/images/salsa-ketchup-asado.png`** *(Carta)*: `Isolated dark sauce cup filled with rich deep-red roasted plum tomato ketchup, transparent PNG background.`
- **`public/images/salsa-chipotle-picante.png`** *(Carta)*: `Isolated dark sauce cup filled with vibrant smoky red chipotle-lime cream sauce, transparent PNG background.`

### Bebidas
- **`public/images/bebida-refresco.png`** *(Carta)*: `Isolated chilled 33cl aluminum soda can covered in fine condensation droplets, studio product shot, transparent PNG background.`
- **`public/images/bebida-ipa.png`** *(Carta)*: `Isolated chilled 33cl craft IPA beer can in warm amber-gold matte finish with condensation droplets, transparent PNG background.`
- **`public/images/bebida-lager.png`** *(Carta)*: `Isolated chilled 33cl crisp craft lager beer can with condensation droplets, studio shot, transparent PNG background.`
- **`public/images/bebida-limonada.png`** *(Carta)*: `Isolated clear cup of fresh homemade lemonade with ice cubes, lemon wheel and fresh mint sprig, transparent PNG background.`
- **`public/images/bebida-agua.png`** *(Carta)*: `Isolated 50cl glass bottle of cold natural spring mineral water with subtle condensation, transparent PNG background.`

### Postres Caseros
- **`public/images/postre-tarta-queso.png`** *(Carta)*: `Isolated slice of Spanish burnt Basque-style baked cheesecake with caramelized top and creamy center, transparent PNG background.`
- **`public/images/postre-cookie-caliente.png`** *(Carta)*: `Isolated warm skillet chocolate chip cookie topped with a melting scoop of vanilla bean ice cream, transparent PNG background.`
- **`public/images/postre-brownie.png`** *(Carta)*: `Isolated rich 70% dark chocolate fudge brownie square topped with toasted pecan halves and flaky sea salt, transparent PNG background.`

### Combos
- **`public/images/combo-individual.png`** *(Carta)*: `Isolated craft takeaway tray holding one classic double smash burger, a cup of hand-cut fries, soda can and dipping sauce cup, transparent PNG background.`
- **`public/images/combo-pareja.png`** *(Destacados + Carta)*: `Isolated craft takeaway box with two double smash burgers, large loaded cheddar bacon fries, two drinks and two sauce cups, transparent PNG background.`
- **`public/images/combo-malasana.png`** *(Carta)*: `Isolated craft party box with four artisanal smash burgers, two large loaded fries and four cold drinks, studio commercial shot, transparent PNG background.`
