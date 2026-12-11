// Offline demo catalogue. Used only when the DummyJSON API cannot be reached.
// Each row: [title, brand, price, rating, stock, discountPercentage]

const catalogue = {
  smartphones: [
    ['Nova X1 Smartphone', 'Nova', 699, 4.6, 42, 8],
    ['Pulse 5G Smartphone', 'Pulse', 549, 4.4, 8, 12],
    ['Orbit Lite Smartphone', 'Orbit', 299, 4.1, 120, 5],
    ['Zen Pro Max', 'Zenith', 1099, 4.8, 15, 3],
    ['Spark Mini', 'Spark', 199, 3.9, 0, 10],
  ],
  laptops: [
    ['AeroBook 14', 'Aero', 1199, 4.7, 18, 6],
    ['Titan Gaming Laptop 16', 'Titan', 1799, 4.8, 6, 4],
    ['WorkMate Notebook 15', 'WorkMate', 649, 4.2, 55, 9],
    ['SlimAir Ultrabook', 'SlimAir', 949, 4.5, 27, 7],
    ['Student Core 13', 'Core', 429, 3.8, 90, 15],
  ],
  fragrances: [
    ['Midnight Oud Perfume', 'Maison Noir', 89, 4.5, 64, 10],
    ['Citrus Breeze Eau de Toilette', 'Aurelle', 45, 4.2, 140, 12],
    ['Velvet Rose Perfume', 'Velvet', 72, 4.6, 9, 5],
    ['Ocean Mist Cologne', 'Aqua', 38, 4.0, 77, 8],
    ['Amber Woods Parfum', 'Maison Noir', 120, 4.7, 21, 2],
  ],
  groceries: [
    ['Organic Basmati Rice 5kg', 'Green Fields', 18, 4.5, 300, 5],
    ['Cold Pressed Olive Oil 1L', 'Olivia', 14, 4.3, 5, 10],
    ['Whole Grain Pasta Pack', 'Casa Italia', 6, 4.1, 410, 0],
    ['Single Origin Coffee Beans', 'Roastery', 16, 4.8, 85, 6],
    ['Himalayan Pink Salt 1kg', 'Pure Earth', 5, 4.0, 220, 0],
  ],
  'home-decoration': [
    ['Ceramic Table Vase', 'Casa Luna', 34, 4.4, 48, 10],
    ['Woven Wall Basket Set', 'Handloom', 42, 4.6, 12, 14],
    ['Scented Soy Candle', 'Glow', 19, 4.2, 150, 5],
    ['Minimal Wall Clock', 'Tempo', 29, 4.1, 7, 8],
    ['Linen Cushion Cover Pair', 'Softnest', 24, 4.3, 95, 0],
  ],
  furniture: [
    ['Oak Coffee Table', 'Timberline', 189, 4.5, 14, 12],
    ['Ergonomic Office Chair', 'ErgoPlus', 249, 4.7, 33, 15],
    ['Compact Bookshelf', 'Nestbox', 129, 4.2, 0, 10],
    ['Velvet Accent Sofa', 'Loungery', 599, 4.6, 4, 7],
    ['Folding Study Desk', 'Nestbox', 99, 4.0, 61, 5],
  ],
  'mens-shirts': [
    ['Classic Oxford Shirt', 'Northcut', 39, 4.4, 130, 10],
    ['Slim Fit Linen Shirt', 'Breezy', 45, 4.3, 72, 8],
    ['Checked Flannel Shirt', 'Northcut', 35, 4.1, 10, 15],
    ['Casual Denim Shirt', 'Bluejay', 49, 4.5, 58, 5],
    ['Formal White Shirt', 'Tailor Hall', 55, 4.6, 3, 0],
  ],
  'sports-accessories': [
    ['Pro Yoga Mat', 'FlexFit', 28, 4.5, 180, 10],
    ['Adjustable Dumbbell Set', 'IronCore', 149, 4.7, 16, 6],
    ['Insulated Sports Bottle', 'HydroGo', 22, 4.2, 240, 0],
    ['Resistance Band Kit', 'FlexFit', 18, 4.1, 9, 12],
    ['Running Armband', 'SprintX', 12, 3.9, 0, 5],
  ],
};

const prettyName = (slug) => slug.replace(/-/g, ' ');

let nextId = 900001; // high ids so they never clash with real DummyJSON product ids
const products = Object.entries(catalogue).flatMap(([category, rows]) =>
  rows.map(([title, brand, price, rating, stock, discountPercentage]) => {
    const id = nextId++;
    return {
      id,
      title,
      description: `${title} by ${brand}. A dependable choice from our ${prettyName(category)} range.`,
      price,
      discountPercentage,
      rating,
      stock,
      brand,
      category,
      sku: `SP-${category.slice(0, 3).toUpperCase()}-${String(id).padStart(4, '0')}`,
      thumbnail: '',
      images: [],
    };
  })
);

module.exports = { fallbackProducts: products };
