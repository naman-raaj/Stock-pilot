const Product = require('../models/Product');
const ActivityLog = require('../models/ActivityLog');
const asyncHandler = require('../utils/asyncHandler');
const { toPositiveInt } = require('../utils/helpers');
const { getTotalUsers } = require('../services/dummyJsonService');

const PRICE_BOUNDARIES = [0, 25, 50, 100, 250, 500, 1000, 1000000];
const PRICE_LABELS = ['$0-25', '$25-50', '$50-100', '$100-250', '$250-500', '$500-1k', '$1k+'];

const round = (value, digits = 2) => Number((value || 0).toFixed(digits));

// GET /api/dashboard/summary
// Compute all dashboard numbers in a single aggregation ($facet) so the DB is only hit once
const getDashboardSummary = asyncHandler(async (req, res) => {
  const lowStockLimit = toPositiveInt(req.query.threshold, 10, 100);
  const cardFields = { title: 1, rating: 1, price: 1, stock: 1, thumbnail: 1, category: 1, createdAt: 1 };

  const [facets] = await Product.aggregate([
    {
      $facet: {
        totals: [
          {
            $group: {
              _id: null,
              totalProducts: { $sum: 1 },
              avgPrice: { $avg: '$price' },
              avgRating: { $avg: '$rating' },
              inventoryValue: { $sum: { $multiply: ['$price', '$stock'] } },
              lowStock: { $sum: { $cond: [{ $lte: ['$stock', lowStockLimit] }, 1, 0] } },
              outOfStock: { $sum: { $cond: [{ $eq: ['$stock', 0] }, 1, 0] } },
            },
          },
        ],
        categories: [
          { $group: { _id: '$category', count: { $sum: 1 }, stock: { $sum: '$stock' } } },
          { $sort: { count: -1, _id: 1 } },
        ],
        priceRanges: [
          {
            $bucket: {
              groupBy: '$price',
              boundaries: PRICE_BOUNDARIES,
              default: 'other',
              output: { count: { $sum: 1 } },
            },
          },
        ],
        topRated: [{ $sort: { rating: -1, _id: 1 } }, { $limit: 5 }, { $project: cardFields }],
        recent: [{ $sort: { createdAt: -1, _id: -1 } }, { $limit: 5 }, { $project: cardFields }],
        lowStockItems: [
          { $match: { stock: { $lte: lowStockLimit } } },
          { $sort: { stock: 1, _id: 1 } },
          { $limit: 6 },
          { $project: cardFields },
        ],
      },
    },
  ]);

  const totals = facets.totals[0] || {};

  const bucketCounts = new Map(facets.priceRanges.map((bucket) => [bucket._id, bucket.count]));
  const priceRanges = PRICE_BOUNDARIES.slice(0, -1).map((boundary, index) => ({
    range: PRICE_LABELS[index],
    count: bucketCounts.get(boundary) || 0,
  }));

  // The dashboard should still load even if the external API fails
  let totalUsers = null;
  try {
    totalUsers = await getTotalUsers();
  } catch (error) {
    totalUsers = null;
  }

  const recentActivity = await ActivityLog.find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .limit(8)
    .lean();

  res.json({
    success: true,
    data: {
      stats: {
        totalProducts: totals.totalProducts || 0,
        totalUsers,
        categoriesCount: facets.categories.length,
        avgPrice: round(totals.avgPrice),
        avgRating: round(totals.avgRating),
        inventoryValue: round(totals.inventoryValue, 0),
        lowStock: totals.lowStock || 0,
        outOfStock: totals.outOfStock || 0,
      },
      categories: facets.categories.map((item) => ({ name: item._id, count: item.count, stock: item.stock })),
      priceRanges,
      topRated: facets.topRated,
      recentProducts: facets.recent,
      lowStockItems: facets.lowStockItems,
      recentActivity,
    },
  });
});

module.exports = { getDashboardSummary };
