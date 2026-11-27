export type CategoryId =
  | 'smash'
  | 'pollo'
  | 'veggie'
  | 'patatas'
  | 'salsas'
  | 'bebidas'
  | 'postres'
  | 'combos';

export type BadgeType = 'picante' | 'vegetariano' | 'nuevo';

export type AllergenId =
  | 'gluten'
  | 'crustaceos'
  | 'huevos'
  | 'pescado'
  | 'cacahuetes'
  | 'soja'
  | 'lacteos'
  | 'frutos_cascara'
  | 'apio'
  | 'mostaza'
  | 'sesamo'
  | 'sulfitos'
  | 'altramuces'
  | 'moluscos';

export interface AllergenInfo {
  id: AllergenId;
  short: string;
  label: string;
}

export const ALLERGENS: Record<AllergenId, AllergenInfo> = {
  gluten: { id: 'gluten', short: 'GLU', label: 'Gluten' },
  crustaceos: { id: 'crustaceos', short: 'CRU', label: 'Crustáceos' },
  huevos: { id: 'huevos', short: 'HUE', label: 'Huevos' },
  pescado: { id: 'pescado', short: 'PES', label: 'Pescado' },
  cacahuetes: { id: 'cacahuetes', short: 'CAC', label: 'Cacahuetes' },
  soja: { id: 'soja', short: 'SOJ', label: 'Soja' },
  lacteos: { id: 'lacteos', short: 'LAC', label: 'Lácteos' },
  frutos_cascara: { id: 'frutos_cascara', short: 'FRU', label: 'Frutos de cáscara' },
  apio: { id: 'apio', short: 'API', label: 'Apio' },
  mostaza: { id: 'mostaza', short: 'MOS', label: 'Mostaza' },
  sesamo: { id: 'sesamo', short: 'SES', label: 'Sésamo' },
  sulfitos: { id: 'sulfitos', short: 'SUL', label: 'Sulfitos' },
  altramuces: { id: 'altramuces', short: 'ALT', label: 'Altramuces' },
  moluscos: { id: 'moluscos', short: 'MOL', label: 'Moluscos' },
};

export interface MenuItem {
  id: string;
  name: string;
  category: CategoryId;
  categoryLabel: string;
  price: number;
  description: string;
  image: string;
  featured?: boolean;
  badges?: BadgeType[];
  allergens: AllergenId[];
  customizable?: boolean;
  supportsDoneness?: boolean;
  supportsCombo?: boolean;
  removableIngredients?: string[];
  modelVariant:
    | 'smash_double'
    | 'smash_classic'
    | 'smash_truffle'
    | 'smash_spicy'
    | 'smash_oklahoma'
    | 'smash_goat'
    | 'smash_bourbon'
    | 'smash_triple'
    | 'chicken_chipotle'
    | 'chicken_nashville'
    | 'chicken_honey'
    | 'veggie_beyond'
    | 'veggie_portobello'
    | 'fries_classic'
    | 'fries_cheddar'
    | 'fries_sweet'
    | 'onion_rings'
    | 'sauce_cup'
    | 'drink_can'
    | 'drink_ipa'
    | 'drink_lemonade'
    | 'dessert_cheesecake'
    | 'dessert_cookie'
    | 'dessert_brownie'
    | 'combo_box';
}

export interface ExtraOption {
  id: string;
  label: string;
  price: number;
}

export const EXTRA_OPTIONS: ExtraOption[] = [
  { id: 'bacon', label: 'Extra bacon crujiente', price: 1.5 },
  { id: 'cheddar', label: 'Extra doble cheddar inglés', price: 1.2 },
  { id: 'carne', label: 'Extra disco smash 90 g', price: 3.2 },
  { id: 'cebolla_caram', label: 'Cebolla caramelizada al Oporto', price: 1.0 },
  { id: 'jalapenos', label: 'Jalapeños encurtidos', price: 0.9 },
];

export const DONENESS_OPTIONS = [
  { id: 'muy_hecha', label: 'Muy hecha (bordes extra crujientes)' },
  { id: 'al_punto', label: 'Al punto (jugosa con costra)' },
  { id: 'poco_hecha', label: 'Poco hecha (centro rosado)' },
];

export const COMBO_DRINKS = [
  'Coca-Cola Original 33 cl',
  'Coca-Cola Zero 33 cl',
  'Fanta Naranja 33 cl',
  'Sprite 33 cl',
  'Limonada casera',
  'Agua mineral 50 cl',
];

export const COMBO_UPGRADE_PRICE = 4.5;

export const CATEGORIES: { id: 'todos' | CategoryId; label: string }[] = [
  { id: 'todos', label: 'Toda la carta' },
  { id: 'smash', label: 'Smash' },
  { id: 'pollo', label: 'Pollo' },
  { id: 'veggie', label: 'Veggie' },
  { id: 'patatas', label: 'Patatas' },
  { id: 'salsas', label: 'Salsas' },
  { id: 'bebidas', label: 'Bebidas' },
  { id: 'postres', label: 'Postres' },
  { id: 'combos', label: 'Combos' },
];

export const MENU_ITEMS: MenuItem[] = [
  // 8 SMASH BURGERS
  {
    id: 'smash-clasica-buey',
    name: 'La Clásica del Buey',
    category: 'smash',
    categoryLabel: 'Smash Burger',
    price: 10.9,
    description:
      'Doble smash de vaca gallega madurada 45 días (180 g), doble cheddar inglés, pepinillo crujiente, cebolla morada y salsa Take a buey en brioche tostado.',
    image: '/images/smash-clasica-buey.png',
    featured: true,
    allergens: ['gluten', 'lacteos', 'huevos', 'mostaza', 'sesamo'],
    customizable: true,
    supportsDoneness: true,
    supportsCombo: true,
    removableIngredients: ['Pepinillo', 'Cebolla morada', 'Salsa Take a buey', 'Queso cheddar'],
    modelVariant: 'smash_classic',
  },
  {
    id: 'smash-doble-malasana',
    name: 'Doble Smash Malasaña',
    category: 'smash',
    categoryLabel: 'Smash Burger',
    price: 12.5,
    description:
      'Nuestro icono del barrio: doble carne aplastada a la chapa, cheddar fundido, bacon ahumado en madera de encina, lechuga batavia, tomate rosa y mayo ahumada.',
    image: '/images/smash-doble-malasana.png',
    featured: true,
    allergens: ['gluten', 'lacteos', 'huevos', 'mostaza', 'sesamo'],
    customizable: true,
    supportsDoneness: true,
    supportsCombo: true,
    removableIngredients: ['Bacon ahumado', 'Lechuga batavia', 'Tomate rosa', 'Mayo ahumada'],
    modelVariant: 'smash_double',
  },
  {
    id: 'smash-trufada-boletus',
    name: 'Trufada & Boletus',
    category: 'smash',
    categoryLabel: 'Smash Burger',
    price: 13.9,
    description:
      'Doble disco de vaca gallega, queso raclette fundido, crema suave de trufa negra y boletus salteados en mantequilla tostada.',
    image: '/images/smash-trufada-boletus.png',
    featured: true,
    badges: ['nuevo'],
    allergens: ['gluten', 'lacteos', 'huevos', 'sesamo'],
    customizable: true,
    supportsDoneness: true,
    supportsCombo: true,
    removableIngredients: ['Boletus salteados', 'Crema de trufa', 'Queso raclette'],
    modelVariant: 'smash_truffle',
  },
  {
    id: 'smash-brasa-picante',
    name: 'La Brasa Picante',
    category: 'smash',
    categoryLabel: 'Smash Burger',
    price: 12.9,
    description:
      'Doble smash, queso Monterrey Jack, jalapeños asados, cebolla crujiente, bacon y nuestra salsa chipotle-habanero con toque ahumado.',
    image: '/images/smash-brasa-picante.png',
    featured: true,
    badges: ['picante'],
    allergens: ['gluten', 'lacteos', 'huevos', 'sesamo'],
    customizable: true,
    supportsDoneness: true,
    supportsCombo: true,
    removableIngredients: ['Jalapeños asados', 'Cebolla crujiente', 'Salsa chipotle-habanero'],
    modelVariant: 'smash_spicy',
  },
  {
    id: 'smash-oklahoma-onion',
    name: 'Oklahoma Onion Smash',
    category: 'smash',
    categoryLabel: 'Smash Burger',
    price: 11.9,
    description:
      'Láminas finísimas de cebolla dulce prensadas directamente sobre la carne en la plancha ardiente, doble cheddar fundido y mostaza antigua.',
    image: '/images/smash-oklahoma-onion.png',
    allergens: ['gluten', 'lacteos', 'mostaza', 'sesamo'],
    customizable: true,
    supportsDoneness: true,
    supportsCombo: true,
    removableIngredients: ['Mostaza antigua', 'Pepinillos', 'Queso cheddar'],
    modelVariant: 'smash_oklahoma',
  },
  {
    id: 'smash-cabra-caramelizada',
    name: 'Cabra & Cebolla al Oporto',
    category: 'smash',
    categoryLabel: 'Smash Burger',
    price: 13.4,
    description:
      'Doble smash madurada, rulo de queso de cabra fundido, cebolla caramelizada lentamente al vino de Oporto y rúcula fresca.',
    image: '/images/smash-cabra-caramelizada.png',
    allergens: ['gluten', 'lacteos', 'sulfitos', 'sesamo'],
    customizable: true,
    supportsDoneness: true,
    supportsCombo: true,
    removableIngredients: ['Rúcula', 'Cebolla al Oporto', 'Queso de cabra'],
    modelVariant: 'smash_goat',
  },
  {
    id: 'smash-bacon-bourbon',
    name: 'Bacon Jam & Bourbon',
    category: 'smash',
    categoryLabel: 'Smash Burger',
    price: 13.5,
    description:
      'Doble carne con costra crujiente, mermelada casera de bacon glaseada al bourbon, cheddar curado y aros de cebolla crujientes.',
    image: '/images/smash-bacon-bourbon.png',
    badges: ['nuevo'],
    allergens: ['gluten', 'lacteos', 'huevos', 'sesamo'],
    customizable: true,
    supportsDoneness: true,
    supportsCombo: true,
    removableIngredients: ['Mermelada de bacon', 'Aros crujientes', 'Queso cheddar'],
    modelVariant: 'smash_bourbon',
  },
  {
    id: 'smash-triple-buey',
    name: 'Triple Buey Bestia',
    category: 'smash',
    categoryLabel: 'Smash Burger',
    price: 15.2,
    description:
      'Tres discos smash de vaca gallega (270 g), triple cheddar fundido, doble de bacon ahumado y salsa Take a buey. Sin piedad.',
    image: '/images/smash-triple-buey.png',
    featured: true,
    allergens: ['gluten', 'lacteos', 'huevos', 'mostaza', 'sesamo'],
    customizable: true,
    supportsDoneness: true,
    supportsCombo: true,
    removableIngredients: ['Bacon ahumado', 'Pepinillo', 'Salsa Take a buey'],
    modelVariant: 'smash_triple',
  },

  // 3 POLLO
  {
    id: 'pollo-crujiente-chipotle',
    name: 'Pollo Crujiente Chipotle',
    category: 'pollo',
    categoryLabel: 'Pollo Artesanal',
    price: 11.5,
    description:
      'Contramuslo de pollo campero marinado 24 h en suero de leche, rebozado extra crujiente, ensalada de col fresca, pepinillo y mayo chipotle.',
    image: '/images/pollo-crujiente-chipotle.png',
    badges: ['picante'],
    allergens: ['gluten', 'lacteos', 'huevos', 'mostaza', 'sesamo'],
    customizable: true,
    supportsDoneness: false,
    supportsCombo: true,
    removableIngredients: ['Ensalada de col', 'Pepinillo', 'Mayo chipotle'],
    modelVariant: 'chicken_chipotle',
  },
  {
    id: 'pollo-nashville-hot',
    name: 'Nashville Hot Chicken',
    category: 'pollo',
    categoryLabel: 'Pollo Artesanal',
    price: 12.2,
    description:
      'Pollo frito bañado en aceite especiado de cayena y pimentón de La Vera, crema agria fría y pepinillos encurtidos en pan brioche.',
    image: '/images/pollo-nashville-hot.png',
    badges: ['picante', 'nuevo'],
    allergens: ['gluten', 'lacteos', 'huevos', 'sesamo'],
    customizable: true,
    supportsDoneness: false,
    supportsCombo: true,
    removableIngredients: ['Pepinillos', 'Crema agria', 'Aceite picante'],
    modelVariant: 'chicken_nashville',
  },
  {
    id: 'pollo-miel-mostaza',
    name: 'Pollo Miel & Mostaza',
    category: 'pollo',
    categoryLabel: 'Pollo Artesanal',
    price: 11.2,
    description:
      'Pechuga de corral crujiente, queso gouda fundido, brotes tiernos, tomate y salsa artesana de miel de romero y mostaza en grano.',
    image: '/images/pollo-miel-mostaza.png',
    allergens: ['gluten', 'lacteos', 'mostaza', 'huevos', 'sesamo'],
    customizable: true,
    supportsDoneness: false,
    supportsCombo: true,
    removableIngredients: ['Brotes tiernos', 'Tomate', 'Miel y mostaza'],
    modelVariant: 'chicken_honey',
  },

  // 2 VEGGIE
  {
    id: 'veggie-beyond-brasa',
    name: 'Beyond Brasa',
    category: 'veggie',
    categoryLabel: 'Opción Veggie',
    price: 12.4,
    description:
      'Doble smash 100% vegetal a la plancha, queso cheddar curado (o vegano bajo petición), lechuga, tomate, cebolla morada y salsa Take a buey.',
    image: '/images/veggie-beyond-brasa.png',
    badges: ['vegetariano'],
    allergens: ['gluten', 'soja', 'lacteos', 'mostaza', 'sesamo'],
    customizable: true,
    supportsDoneness: false,
    supportsCombo: true,
    removableIngredients: ['Queso cheddar', 'Cebolla morada', 'Lechuga', 'Tomate'],
    modelVariant: 'veggie_beyond',
  },
  {
    id: 'veggie-portobello-crunch',
    name: 'Portobello Crunch & Queso',
    category: 'veggie',
    categoryLabel: 'Opción Veggie',
    price: 11.8,
    description:
      'Seta portobello rellena de queso provolone y empanada al momento en panko crujiente, rúcula y alioli suave de ajo negro.',
    image: '/images/veggie-portobello-crunch.png',
    badges: ['vegetariano', 'nuevo'],
    allergens: ['gluten', 'lacteos', 'huevos', 'sesamo'],
    customizable: true,
    supportsDoneness: false,
    supportsCombo: true,
    removableIngredients: ['Rúcula', 'Alioli de ajo negro'],
    modelVariant: 'veggie_portobello',
  },

  // 4 PATATAS Y ACOMPAÑAMIENTOS
  {
    id: 'patatas-fritas-caseras',
    name: 'Patatas Fritas Caseras',
    category: 'patatas',
    categoryLabel: 'Acompañamientos',
    price: 3.9,
    description:
      'Patata agria gallega cortada a mano cada mañana, doble fritura en aceite limpio y sal en escamas con romero.',
    image: '/images/patatas-fritas-caseras.png',
    badges: ['vegetariano'],
    allergens: [],
    modelVariant: 'fries_classic',
  },
  {
    id: 'patatas-cheddar-bacon',
    name: 'Patatas Cheddar & Bacon',
    category: 'patatas',
    categoryLabel: 'Acompañamientos',
    price: 6.2,
    description:
      'Nuestra ración grande de patatas caseras cubiertas con crema caliente de cheddar inglés, virutas de bacon ahumado y cebollino.',
    image: '/images/patatas-cheddar-bacon.png',
    featured: true,
    allergens: ['lacteos'],
    modelVariant: 'fries_cheddar',
  },
  {
    id: 'boniato-frito',
    name: 'Boniato Frito Crujiente',
    category: 'patatas',
    categoryLabel: 'Acompañamientos',
    price: 4.8,
    description:
      'Bastones de boniato tostado con punto de sal ahumada, acompañados de tarrina de alioli de ajo negro.',
    image: '/images/boniato-frito.png',
    badges: ['vegetariano'],
    allergens: ['huevos'],
    modelVariant: 'fries_sweet',
  },
  {
    id: 'aros-cebolla-tempura',
    name: 'Aros de Cebolla en Tempura',
    category: 'patatas',
    categoryLabel: 'Acompañamientos',
    price: 5.2,
    description:
      'Cebolla dulce en tempura ligera de cerveza artesanal madrileña con salsa barbacoa ahumada.',
    image: '/images/aros-cebolla-tempura.png',
    badges: ['vegetariano'],
    allergens: ['gluten', 'sulfitos'],
    modelVariant: 'onion_rings',
  },

  // 5 SALSAS
  {
    id: 'salsa-take-a-buey',
    name: 'Salsa Take a buey',
    category: 'salsas',
    categoryLabel: 'Salsas Caseras',
    price: 1.2,
    description: 'Receta secreta de la casa con pepinillo picado, pimentón ahumado y toque ácido.',
    image: '/images/salsa-take-a-buey.png',
    badges: ['vegetariano'],
    allergens: ['huevos', 'mostaza'],
    modelVariant: 'sauce_cup',
  },
  {
    id: 'salsa-alioli-ahumado',
    name: 'Alioli Ahumado',
    category: 'salsas',
    categoryLabel: 'Salsas Caseras',
    price: 1.2,
    description: 'Emulsión suave de ajo asado a la brasa y aceite de oliva virgen extra.',
    image: '/images/salsa-alioli-ahumado.png',
    badges: ['vegetariano'],
    allergens: ['huevos'],
    modelVariant: 'sauce_cup',
  },
  {
    id: 'salsa-mayo-trufa',
    name: 'Mayo de Trufa Negra',
    category: 'salsas',
    categoryLabel: 'Salsas Caseras',
    price: 1.5,
    description: 'Mayonesa cremosa aromatizada con trufa negra de Soria y pimienta molida.',
    image: '/images/salsa-mayo-trufa.png',
    badges: ['vegetariano'],
    allergens: ['huevos'],
    modelVariant: 'sauce_cup',
  },
  {
    id: 'salsa-ketchup-asado',
    name: 'Ketchup de Tomate Asado',
    category: 'salsas',
    categoryLabel: 'Salsas Caseras',
    price: 1.0,
    description: 'Tomates pera asados lentamente con vinagre de Jerez y especias.',
    image: '/images/salsa-ketchup-asado.png',
    badges: ['vegetariano'],
    allergens: ['apio', 'sulfitos'],
    modelVariant: 'sauce_cup',
  },
  {
    id: 'salsa-chipotle-picante',
    name: 'Chipotle Picante',
    category: 'salsas',
    categoryLabel: 'Salsas Caseras',
    price: 1.2,
    description: 'Crema de chile chipotle ahumado con lima fresca. Nivel de picante medio-alto.',
    image: '/images/salsa-chipotle-picante.png',
    badges: ['picante', 'vegetariano'],
    allergens: ['huevos'],
    modelVariant: 'sauce_cup',
  },

  // 5 BEBIDAS
  {
    id: 'bebida-coca-cola',
    name: 'Refresco 33 cl',
    category: 'bebidas',
    categoryLabel: 'Bebidas',
    price: 2.8,
    description: 'Coca-Cola, Coca-Cola Zero, Fanta Naranja o Sprite bien fría.',
    image: '/images/bebida-refresco.png',
    allergens: [],
    modelVariant: 'drink_can',
  },
  {
    id: 'bebida-ipa-madrid',
    name: 'Cerveza Artesanal Madrileña IPA',
    category: 'bebidas',
    categoryLabel: 'Bebidas',
    price: 4.5,
    description: 'Lata 33 cl de microcervecería local de Madrid. Lúpulo cítrico y amargor equilibrado.',
    image: '/images/bebida-ipa.png',
    allergens: ['gluten'],
    modelVariant: 'drink_ipa',
  },
  {
    id: 'bebida-lager',
    name: 'Cerveza Rubia Lager 33 cl',
    category: 'bebidas',
    categoryLabel: 'Bebidas',
    price: 3.4,
    description: 'Rubia de tirada muy fría, ideal para acompañar la smash clásica.',
    image: '/images/bebida-lager.png',
    allergens: ['gluten'],
    modelVariant: 'drink_ipa',
  },
  {
    id: 'bebida-limonada',
    name: 'Limonada Casera de Hierbabuena',
    category: 'bebidas',
    categoryLabel: 'Bebidas',
    price: 3.5,
    description: 'Exprimida al día con limón natural, azúcar de caña y hojas de hierbabuena.',
    image: '/images/bebida-limonada.png',
    badges: ['vegetariano'],
    allergens: [],
    modelVariant: 'drink_lemonade',
  },
  {
    id: 'bebida-agua',
    name: 'Agua Mineral 50 cl',
    category: 'bebidas',
    categoryLabel: 'Bebidas',
    price: 2.2,
    description: 'Botella de agua mineral natural de manantial de sierra.',
    image: '/images/bebida-agua.png',
    allergens: [],
    modelVariant: 'drink_lemonade',
  },

  // 3 POSTRES
  {
    id: 'postre-tarta-queso',
    name: 'Tarta de Queso al Horno',
    category: 'postres',
    categoryLabel: 'Postres Caseros',
    price: 5.9,
    description:
      'Porción cremosa horneada cada mañana con mezcla de queso crema y toque de Idiazábal ahumado.',
    image: '/images/postre-tarta-queso.png',
    badges: ['vegetariano'],
    allergens: ['gluten', 'lacteos', 'huevos'],
    modelVariant: 'dessert_cheesecake',
  },
  {
    id: 'postre-cookie-caliente',
    name: 'Cookie Caliente & Vainilla',
    category: 'postres',
    categoryLabel: 'Postres Caseros',
    price: 5.5,
    description:
      'Cookie recién horneada con pepitas de chocolate negro 70% y bola de helado de vainilla Bourbon.',
    image: '/images/postre-cookie-caliente.png',
    badges: ['vegetariano', 'nuevo'],
    allergens: ['gluten', 'lacteos', 'huevos', 'frutos_cascara', 'soja'],
    modelVariant: 'dessert_cookie',
  },
  {
    id: 'postre-brownie',
    name: 'Brownie de Chocolate 70%',
    category: 'postres',
    categoryLabel: 'Postres Caseros',
    price: 5.2,
    description:
      'Brownie intenso con nueces pecanas tostadas y escamas de sal marina.',
    image: '/images/postre-brownie.png',
    badges: ['vegetariano'],
    allergens: ['gluten', 'lacteos', 'huevos', 'frutos_cascara'],
    modelVariant: 'dessert_brownie',
  },

  // 3 COMBOS
  {
    id: 'combo-individual',
    name: 'Combo Clásico Individual',
    category: 'combos',
    categoryLabel: 'Combos',
    price: 14.9,
    description:
      'La Clásica del Buey + Patatas Fritas Caseras + Refresco 33 cl + 1 salsa Take a buey.',
    image: '/images/combo-individual.png',
    allergens: ['gluten', 'lacteos', 'huevos', 'mostaza', 'sesamo'],
    modelVariant: 'combo_box',
  },
  {
    id: 'combo-pareja',
    name: 'Combo Doble Malasaña (para 2)',
    category: 'combos',
    categoryLabel: 'Combos',
    price: 29.9,
    description:
      '2× Doble Smash Malasaña + Patatas Cheddar & Bacon grandes para compartir + 2 bebidas + 2 salsas.',
    image: '/images/combo-pareja.png',
    featured: true,
    allergens: ['gluten', 'lacteos', 'huevos', 'mostaza', 'sesamo'],
    modelVariant: 'combo_box',
  },
  {
    id: 'combo-malasana',
    name: 'Combo Cuadrilla (para 4)',
    category: 'combos',
    categoryLabel: 'Combos',
    price: 56.0,
    description:
      '4× Burgers a elegir (Clásica, Malasaña o Brasa Picante) + 2× Patatas Cheddar & Bacon + 4 bebidas + 4 salsas.',
    image: '/images/combo-malasana.png',
    allergens: ['gluten', 'lacteos', 'huevos', 'mostaza', 'sesamo'],
    modelVariant: 'combo_box',
  },
];

const EUR_FORMATTER = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatPrice(amount: number): string {
  return EUR_FORMATTER.format(amount);
}

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}
