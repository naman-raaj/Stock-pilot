const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    externalId: { type: Number, index: true, sparse: true }, // id of products imported from DummyJSON
    title: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    price: { type: Number, required: true, min: 0 },
    discountPercentage: { type: Number, min: 0, max: 100, default: 0 },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    brand: { type: String, trim: true, maxlength: 60, default: '' },
    category: { type: String, required: true, trim: true, lowercase: true, index: true },
    sku: { type: String, trim: true, default: '' },
    thumbnail: { type: String, trim: true, default: '' },
    images: { type: [String], default: [] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

productSchema.index({ title: 'text', brand: 'text', description: 'text' });

module.exports = mongoose.model('Product', productSchema);
