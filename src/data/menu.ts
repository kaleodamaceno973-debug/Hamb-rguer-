export type MenuCategory = 'burgers' | 'pikabuey' | 'goxo';

export interface MenuItem {
  id: string;
  name: string;
  stationName?: string;
  stopNumber?: number;
  category: MenuCategory;
  categoryLabel: string;
  price: number;
  ingredients: string;
  image: string;
  width: number;
  height: number;
  tag?: 'La clásica' | 'Fat Smash' | 'Picante 🌶️';
  supportsGlutenFree?: boolean;
}

export const ASSETS = {
  logoBlack: '/assets/aistudio/logo-takeabuey_4aa40ce4.png',
  logoYellow: '/assets/aistudio/logo-takeabuey-amarillo_81568ab6.png',
  iconBurger: '/assets/aistudio/icono-burger_bff1f86f.png',
  iconBlend: '/assets/aistudio/icono-blend-carne_0d308ead.png',
  parrilla: '/assets/aistudio/carne-parrilla_748af6c9.jpg',
  bannerParadas: '/assets/aistudio/banner-paradas_4ada7b06.jpg',
  anden: '/assets/aistudio/anden_33ffd752.jpg',
};

export const BURGERS: MenuItem[] = [
  {
    id: 'sarriko',
    name: 'Sarriko burger',
    stationName: 'Sarriko',
    stopNumber: 1,
    category: 'burgers',
    categoryLabel: 'Take a Burger',
    price: 11.9,
    ingredients: '180 g de blend Amaren (30% buey + 70% vaca), queso cheddar, cebolla caramelizada, salsa burger Take a buey y brioche artesano.',
    image: '/assets/aistudio/burger-sarriko_fbbf3a46.jpg',
    width: 1080,
    height: 1350,
    supportsGlutenFree: true,
  },
  {
    id: 'deusto',
    name: 'Deusto burger · Fat Smash',
    stationName: 'Deusto',
    stopNumber: 2,
    category: 'burgers',
    categoryLabel: 'Take a Burger',
    price: 12.5,
    ingredients: '180 g de blend Amaren con técnica Fat Smash, cebolla estilo Oklahoma, queso Monterey Jack, pepinillo, salsa umami y brioche artesano.',
    image: '/assets/aistudio/burger-deusto_48d62775.jpg',
    width: 1080,
    height: 1350,
    tag: 'Fat Smash',
    supportsGlutenFree: true,
  },
  {
    id: 'san-mames',
    name: 'San Mamés burger',
    stationName: 'San Mamés',
    stopNumber: 3,
    category: 'burgers',
    categoryLabel: 'Take a Burger',
    price: 13.5,
    ingredients: '180 g de blend Amaren, panceta de Euskal Txerri, queso suizo curado, rúcula, mayo de trufa y brioche artesano.',
    image: '/assets/aistudio/burger-san-mames_4ff0f1ee.jpg',
    width: 1080,
    height: 1350,
    supportsGlutenFree: true,
  },
  {
    id: 'indautxu',
    name: 'Indautxu burger',
    stationName: 'Indautxu',
    stopNumber: 4,
    category: 'burgers',
    categoryLabel: 'Take a Burger',
    price: 14.5,
    ingredients: '180 g de blend Amaren, foie a la plancha, cebolla caramelizada, confitura de manzana y brioche artesano.',
    image: '/assets/aistudio/burger-indautxu_b7d10c9b.jpg',
    width: 1080,
    height: 1350,
    supportsGlutenFree: true,
  },
  {
    id: 'moyua',
    name: 'Moyua burger',
    stationName: 'Moyua',
    stopNumber: 5,
    category: 'burgers',
    categoryLabel: 'Take a Burger',
    price: 11.9,
    ingredients: '180 g de blend Amaren, lechuga, tomate, queso cheddar, salsa Take a buey y brioche artesano.',
    image: '/assets/aistudio/burger-moyua_1f4f5eaf.jpg',
    width: 1080,
    height: 1350,
    tag: 'La clásica',
    supportsGlutenFree: true,
  },
  {
    id: 'abando',
    name: 'Abando burger',
    stationName: 'Abando',
    stopNumber: 6,
    category: 'burgers',
    categoryLabel: 'Take a Burger',
    price: 14.5,
    ingredients: '180 g de blend Amaren, crema de cheddar & Cheetos, queso de vaca ahumado con madera de abedul, beicon crujiente de Euskal Txerri curado 4 meses, mayo de bacon ahumado y brioche artesano.',
    image: '/assets/aistudio/burger-abando_1a18a192.jpg',
    width: 1080,
    height: 1350,
    supportsGlutenFree: true,
  },
  {
    id: 'zazpikaleak',
    name: 'Zazpikaleak burger',
    stationName: 'Zazpikaleak',
    stopNumber: 7,
    category: 'burgers',
    categoryLabel: 'Take a Burger',
    price: 13.5,
    ingredients: '180 g de blend Amaren, papada ibérica de bellota curada 4 meses, queso cheddar, emulsión de miel y mostaza y brioche artesano.',
    image: '/assets/aistudio/burger-zazpikaleak_7a8cd56e.jpg',
    width: 1080,
    height: 1350,
    supportsGlutenFree: true,
  },
  {
    id: 'santutxu',
    name: 'Santutxu burger',
    stationName: 'Santutxu',
    stopNumber: 8,
    category: 'burgers',
    categoryLabel: 'Take a Burger',
    price: 14.5,
    ingredients: '180 g de blend Amaren, duxelle de hongos, crema de camembert, rúcula, cebolla caramelizada, salsa barbacoa coreana y brioche artesano.',
    image: '/assets/aistudio/burger-santutxu_596f8520.jpg',
    width: 1080,
    height: 1350,
    supportsGlutenFree: true,
  },
];

export const PIKA_BUEY: MenuItem[] = [
  {
    id: 'croquetas',
    name: 'Croquetas de buey',
    category: 'pikabuey',
    categoryLabel: 'Pika buey',
    price: 7.9,
    ingredients: 'Extra cremosas con carne de buey Amaren.',
    image: '/assets/aistudio/pikabuey-croquetas_26a035a0.jpg',
    width: 1920,
    height: 800,
  },
  {
    id: 'gyozas',
    name: 'Gyozas',
    category: 'pikabuey',
    categoryLabel: 'Pika buey',
    price: 7.9,
    ingredients: 'De buey con mayo ligeramente picante.',
    image: '/assets/aistudio/pikabuey-gyozas_247a4ea6.jpg',
    width: 1920,
    height: 800,
  },
  {
    id: 'nachos',
    name: 'Nachos',
    category: 'pikabuey',
    categoryLabel: 'Pika buey',
    price: 11.5,
    ingredients: 'Con pulled pork a la BBQ, guacamole, jalapeños y salsa cheddar.',
    image: '/assets/aistudio/pikabuey-nachos_0c0b4502.jpg',
    width: 1920,
    height: 800,
  },
  {
    id: 'patatas',
    name: 'Patatas fritas bueynísimas',
    category: 'pikabuey',
    categoryLabel: 'Pika buey',
    price: 4.8,
    ingredients: 'Con mayo de bacon ahumado.',
    image: '/assets/aistudio/pikabuey-patatas_257a9662.jpg',
    width: 1920,
    height: 800,
  },
  {
    id: 'cheeto-patatas',
    name: 'Cheeto-patatas fritas',
    category: 'pikabuey',
    categoryLabel: 'Pika buey',
    price: 7.4,
    ingredients: 'Con beicon de Euskal Txerri crujiente curado 4 meses, bañadas en salsa de cheddar & Cheetos.',
    image: '/assets/aistudio/pikabuey-cheeto-patatas_9958dd54.jpg',
    width: 1920,
    height: 800,
  },
  {
    id: 'alitas',
    name: 'Alitas de pollo',
    category: 'pikabuey',
    categoryLabel: 'Pika buey',
    price: 8.25,
    ingredients: 'En salsa coreana ligeramente picante.',
    image: '/assets/aistudio/pikabuey-alitas_a75cde69.jpg',
    width: 1920,
    height: 800,
    tag: 'Picante 🌶️',
  },
  {
    id: 'fingers',
    name: 'Fingers de pollo',
    category: 'pikabuey',
    categoryLabel: 'Pika buey',
    price: 11.2,
    ingredients: 'Con salsa de miel y mostaza.',
    image: '/assets/aistudio/pikabuey-fingers_76860046.jpg',
    width: 1920,
    height: 800,
  },
];

export const TAKE_A_GOXO: MenuItem[] = [
  {
    id: 'tarta-queso',
    name: 'Tarta de queso',
    category: 'goxo',
    categoryLabel: 'Take a Goxo',
    price: 5.5,
    ingredients: 'Casera con sirope de speculoos.',
    image: '/assets/aistudio/goxo-tarta-queso_f557bb31.jpg',
    width: 1920,
    height: 800,
  },
  {
    id: 'torrija',
    name: 'Torrija',
    category: 'goxo',
    categoryLabel: 'Take a Goxo',
    price: 6.0,
    ingredients: 'De brioche con toffee de caramelo salado.',
    image: '/assets/aistudio/goxo-torrija_fa6470b4.jpg',
    width: 1920,
    height: 800,
  },
  {
    id: 'coulant',
    name: 'Coulant',
    category: 'goxo',
    categoryLabel: 'Take a Goxo',
    price: 4.95,
    ingredients: 'De chocolate caliente.',
    image: '/assets/aistudio/goxo-coulant_dc58dc28.jpg',
    width: 1920,
    height: 800,
  },
];

/* TODO: confirmar con Take a buey
export const BEBIDAS: MenuItem[] = [];
export const EXTRAS: { id: string; label: string; price: number }[] = [];
*/

export const ALL_MENU_ITEMS: MenuItem[] = [...BURGERS, ...PIKA_BUEY, ...TAKE_A_GOXO];

export const ACTUALIDAD_POSTS = [
  {
    title: 'Primera edición del Desafío Take a Buey',
    date: '13/05/2025',
    summary: 'El desafío solidario celebrado el 21 de noviembre en Bilbao junto a nuestros clientes más valientes.',
    url: 'https://takeabuey.com/primera-edicion-del-desafio-take-a-buey/',
  },
  {
    title: 'Take a buey en El Correo',
    date: '04/02/2024',
    summary: 'Reportaje del periodista gastronómico Guillermo Elejabeitia sobre nuestra carne Amaren y las paradas de Bilbao.',
    url: 'https://takeabuey.com/take-a-buey-en-el-correo/',
  },
  {
    title: 'Bilbao Basket Burger',
    date: '24/01/2024',
    summary: 'Nuestra edición especial rindiendo homenaje al baloncesto de Bilbao en plena plaza Circular.',
    url: 'https://takeabuey.com/bilbao-basket-burger/',
  },
];

export const GROUP_RESTAURANTS = [
  { name: 'Amaren', url: 'https://www.restauranteamaren.es/' },
  { name: 'La Parada', url: 'https://www.laparadadebilbao.es/' },
  { name: 'Bar El Globo', url: 'https://www.barelglobo.es/' },
  { name: 'Markina', url: 'https://restaurantemarkina.com/' },
  { name: 'La Olla de la Plaza Nueva', url: 'https://www.laolladelaplazanueva.es/' },
  { name: 'Tomayda', url: 'https://tomaydakabilbao.com/' },
  { name: 'Víctor Montes', url: 'https://www.victormontes.com/' },
  { name: 'Zurekin', url: 'https://www.zurekin.es/' },
];

export const OFFICIAL_LINKS = {
  reservas: 'https://takeabuey.myrestoo.net/es/reservar',
  recoger: 'https://smartmenu.agorapos.com/?id=3ztu13ll&workplaceId=pi7ut0vc#/',
  glovo: 'https://glovoapp.com/es/es/bilbao/take-a-buey-bilbao/',
  justEat: 'https://www.just-eat.es/restaurants-take-a-buey-bilbo/menu',
  uberEats: 'https://www.ubereats.com/store/take-a-buey-by-hambueyseria/j6HTgPAGXtupAAsG5q6ImQ',
  googleReview: 'https://g.page/r/CTpGZiim5PZFEAE/review',
  googleMaps: 'https://maps.google.com/?q=Plaza+Circular+2+48008+Bilbao',
  instagram: 'https://www.instagram.com/takeabuey/',
  tiktok: 'https://www.tiktok.com/@take.a.buey',
  facebook: 'https://www.facebook.com/takeabuey/',
  youtube: 'https://www.youtube.com/@RestaurantesenBilbao',
  avisoLegal: 'https://takeabuey.com/aviso-legal/',
  privacidad: 'https://takeabuey.com/politica-de-privacidad/',
  cookies: 'https://takeabuey.com/politica-de-cookies/',
};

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
    .replace(/tx/g, 'ch')
    .trim();
}
