const Product = require('../models/Product');
const { getAllProducts } = require('./dummyJsonService');

function mapToProductDocument(item) {
  return {
    externalId: item.id,
    title: item.title,
    description: item.description || '',
    price: item.price,
    discountPercentage: item.discountPercentage || 0,
    rating: item.rating || 0,
    stock: item.stock || 0,
    brand: item.brand || '',
    category: item.category,
    sku: item.sku || '',
    thumbnail: item.thumbnail || '',
    images: item.images || [],
  };
}

// Inserts all DummyJSON products into MongoDB.
// $setOnInsert is used, so any product you have edited will not be overwritten again.
async function importProductsFromDummyJson() {
  const data = await getAllProducts();

  const operations = data.products.map((item) => ({
    updateOne: {
      filter: { externalId: item.id },
      update: { $setOnInsert: mapToProductDocument(item) },
      upsert: true,
    },
  }));

  const result = await Product.bulkWrite(operations);
  return { fetched: data.products.length, inserted: result.upsertedCount };
}

async function seedProductsIfEmpty() {
  const existingCount = await Product.estimatedDocumentCount();
  if (existingCount > 0) return;

  try {
    const { inserted } = await importProductsFromDummyJson();
    console.log(`Products collection was empty, imported ${inserted} products from DummyJSON.`);
  } catch (error) {
    console.warn('Auto-import failed, you can import later from the Settings page:', error.message);
  }
}

module.exports = { importProductsFromDummyJson, seedProductsIfEmpty };
