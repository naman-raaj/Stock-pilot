const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex, toPositiveInt } = require('../utils/helpers');
const { validateProductBody } = require('../validators/productValidator');
const { logActivity } = require('../services/activityService');
const { importProductsFromDummyJson } = require('../services/seedService');

const SORTABLE_FIELDS = ['title', 'price', 'rating', 'stock', 'createdAt'];
const LOW_STOCK_DEFAULT = 10;

// Builds a MongoDB filter from the query string
function buildProductFilter(query) {
  const filter = {};

  if (query.search) {
    const pattern = new RegExp(escapeRegex(String(query.search).trim()), 'i');
    filter.$or = [{ title: pattern }, { brand: pattern }, { category: pattern }];
  }

  if (query.category && query.category !== 'all') filter.category = query.category;

  const threshold = toPositiveInt(query.threshold, LOW_STOCK_DEFAULT, 100);
  if (query.stock === 'out') filter.stock = 0;
  if (query.stock === 'low') filter.stock = { $gt: 0, $lte: threshold };
  if (query.stock === 'in') filter.stock = { $gt: threshold };

  return filter;
}

// GET /api/products?page=1&limit=10&search=&category=&stock=&sort=price&order=desc
const listProducts = asyncHandler(async (req, res) => {
  const page = toPositiveInt(req.query.page, 1);
  const limit = toPositiveInt(req.query.limit, 10, 100);
  const sortField = SORTABLE_FIELDS.includes(req.query.sort) ? req.query.sort : 'createdAt';
  const sortOrder = req.query.order === 'asc' ? 1 : -1;
  const filter = buildProductFilter(req.query);

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort({ [sortField]: sortOrder, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: products,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});

// GET /api/products/categories
const listCategories = asyncHandler(async (req, res) => {
  const categories = await Product.distinct('category');
  res.json({ success: true, data: categories.sort() });
});

// GET /api/products/low-stock?threshold=10  (the notification bell reads its data from here)
const listLowStock = asyncHandler(async (req, res) => {
  const threshold = toPositiveInt(req.query.threshold, LOW_STOCK_DEFAULT, 100);
  const [items, total] = await Promise.all([
    Product.find({ stock: { $lte: threshold } })
      .sort({ stock: 1 })
      .limit(8)
      .select('title stock thumbnail category')
      .lean(),
    Product.countDocuments({ stock: { $lte: threshold } }),
  ]);
  res.json({ success: true, data: items, total });
});

// GET /api/products/:id
const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ success: true, data: product });
});

// POST /api/products
const createProduct = asyncHandler(async (req, res) => {
  const payload = validateProductBody(req.body);
  const product = await Product.create({ ...payload, createdBy: req.user.id });

  await logActivity(req.user.id, 'product_created', `Added new product: ${product.title}`);
  res.status(201).json({ success: true, data: product });
});

// PUT /api/products/:id
const updateProduct = asyncHandler(async (req, res) => {
  const payload = validateProductBody(req.body);
  const product = await Product.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });
  if (!product) throw new ApiError(404, 'Product not found');

  await logActivity(req.user.id, 'product_updated', `Updated product: ${product.title}`);
  res.json({ success: true, data: product });
});

// DELETE /api/products/:id
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  await logActivity(req.user.id, 'product_deleted', `Deleted product: ${product.title}`);
  res.json({ success: true, message: 'Product deleted' });
});

// POST /api/products/import  -> fetches products from DummyJSON and inserts them into MongoDB
const importProducts = asyncHandler(async (req, res) => {
  const result = await importProductsFromDummyJson();
  await logActivity(req.user.id, 'products_imported', `Imported ${result.inserted} new products from DummyJSON`);
  res.json({ success: true, data: result });
});

const toCsvCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

// GET /api/products/export  -> CSV download based on the active filter
const exportProductsCsv = asyncHandler(async (req, res) => {
  const filter = buildProductFilter(req.query);
  const products = await Product.find(filter).sort({ title: 1 }).lean();

  const header = ['Title', 'Brand', 'Category', 'Price', 'Discount %', 'Rating', 'Stock', 'SKU'];
  const rows = products.map((item) =>
    [item.title, item.brand, item.category, item.price, item.discountPercentage, item.rating, item.stock, item.sku]
      .map(toCsvCell)
      .join(',')
  );

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="products.csv"');
  res.send([header.map(toCsvCell).join(','), ...rows].join('\n'));
});

module.exports = {
  listProducts,
  listCategories,
  listLowStock,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  importProducts,
  exportProductsCsv,
};
