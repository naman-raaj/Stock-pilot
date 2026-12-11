import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowDown, ArrowUp, Download, Eye, Package, Pencil, Plus, Search, Star, Trash2, X } from 'lucide-react';
import Pagination from '../components/common/Pagination';
import ConfirmDialog from '../components/common/ConfirmDialog';
import ProductFormModal from '../components/products/ProductFormModal';
import ProductDetailsDrawer from '../components/products/ProductDetailsDrawer';
import { EmptyState, ErrorState, Skeleton, Spinner } from '../components/common/Feedback';
import useApiData from '../hooks/useApiData';
import useDebounce from '../hooks/useDebounce';
import useToast from '../hooks/useToast';
import { productApi } from '../api/services';
import { formatCurrency, getErrorMessage, prettyCategory, resolveImageUrl } from '../utils/formatters';

const sortOptions = [
  { value: 'createdAt_desc', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating_desc', label: 'Top rated' },
  { value: 'title_asc', label: 'Name: A to Z' },
  { value: 'stock_asc', label: 'Stock: low to high' },
];

const stockOptions = [
  { value: 'all', label: 'All stock levels' },
  { value: 'in', label: 'In stock' },
  { value: 'low', label: 'Low stock' },
  { value: 'out', label: 'Out of stock' },
];

function StockPill({ stock, threshold }) {
  if (stock === 0) return <span className="status-pill status-pill-danger">Out of stock</span>;
  if (stock <= threshold) return <span className="status-pill status-pill-warning">{stock} left</span>;
  return <span className="status-pill status-pill-success">{stock} in stock</span>;
}

function TableSkeleton({ rows }) {
  return (
    <div className="table-skeleton">
      {Array.from({ length: Math.min(rows, 8) }).map((_, index) => (
        <Skeleton key={index} height={56} className="skeleton-row" />
      ))}
    </div>
  );
}

export default function ProductsPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const { pageSize, lowStockThreshold } = useSelector((state) => state.ui.preferences);

  // All filters live in the URL, so a refresh or a shared link shows the same results
  const page = Number(searchParams.get('page')) || 1;
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'all';
  const stock = searchParams.get('stock') || 'all';
  const sortValue = searchParams.get('sort') || 'createdAt_desc';
  const [sortField, sortOrder] = sortValue.split('_');

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput, 450);

  const [formProduct, setFormProduct] = useState(undefined); // undefined = closed, null = new, object = edit
  const [detailsProduct, setDetailsProduct] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const updateParams = (changes, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (!value || value === 'all' || (key === 'sort' && value === 'createdAt_desc')) next.delete(key);
      else next.set(key, value);
    });
    if (resetPage) next.delete('page');
    setSearchParams(next, { replace: true });
  };

  // Write the debounced search into the URL
  useEffect(() => {
    if (debouncedSearch !== search) updateParams({ search: debouncedSearch.trim() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Keep the search box in sync when the command palette changes the URL
  // (only when it really differs, otherwise the trimmed URL value would eat a space the user just typed)
  useEffect(() => {
    setSearchInput((current) => (current.trim() === search ? current : search));
  }, [search]);

  const listParams = { page, limit: pageSize, search, category, stock, sort: sortField, order: sortOrder, threshold: lowStockThreshold };

  const { data, loading, error, reload } = useApiData(
    () => productApi.list(listParams),
    [page, pageSize, search, category, stock, sortValue, lowStockThreshold]
  );
  const { data: categoryData, reload: reloadCategories } = useApiData(() => productApi.categories(), []);

  const products = data?.data || [];
  const pagination = data?.pagination;
  const categories = categoryData?.data || [];
  const hasActiveFilters = Boolean(search || category !== 'all' || stock !== 'all');

  const refreshAfterChange = () => {
    reload();
    reloadCategories();
  };

  const handleSaved = () => {
    setFormProduct(undefined);
    setDetailsProduct(null);
    refreshAfterChange();
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await productApi.remove(productToDelete._id);
      toast.success(`"${productToDelete.title}" deleted`);
      setProductToDelete(null);
      setDetailsProduct(null);
      // After deleting the last item on a page, go back to the previous page
      if (products.length === 1 && page > 1) updateParams({ page: String(page - 1) }, false);
      else refreshAfterChange();
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError, 'Could not delete product'));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const blob = await productApi.exportCsv({ search, category, stock, threshold: lowStockThreshold });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = 'products.csv';
      link.click();
      URL.revokeObjectURL(downloadUrl);
      toast.success('CSV download started');
    } catch (exportError) {
      toast.error(getErrorMessage(exportError, 'Export failed'));
    } finally {
      setIsExporting(false);
    }
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  };

  const toggleSortDirection = () => updateParams({ sort: `${sortField}_${sortOrder === 'asc' ? 'desc' : 'asc'}` });

  return (
    <div className="products-page">
      <section className="page-heading">
        <div>
          <h2>Products</h2>
          <p>{pagination ? `${pagination.total} products found` : 'Manage your catalogue'}</p>
        </div>
        <div className="page-actions">
          <button type="button" className="button button-secondary" onClick={handleExport} disabled={isExporting}>
            {isExporting ? <Spinner size={16} /> : <Download size={16} />} Export CSV
          </button>
          <button type="button" className="button button-primary" onClick={() => setFormProduct(null)}>
            <Plus size={17} /> Add product
          </button>
        </div>
      </section>

      <section className="filter-bar">
        <div className="search-box">
          <Search size={17} />
          <input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Search by name, brand or category…" aria-label="Search products" />
          {searchInput && (
            <button type="button" className="search-clear" onClick={() => setSearchInput('')} aria-label="Clear search">
              <X size={15} />
            </button>
          )}
        </div>

        <select className="filter-select" value={category} onChange={(event) => updateParams({ category: event.target.value })} aria-label="Filter by category">
          <option value="all">All categories</option>
          {categories.map((item) => (
            <option key={item} value={item}>{prettyCategory(item)}</option>
          ))}
        </select>

        <select className="filter-select" value={stock} onChange={(event) => updateParams({ stock: event.target.value })} aria-label="Filter by stock">
          {stockOptions.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>

        <div className="sort-control">
          <select className="filter-select" value={sortValue} onChange={(event) => updateParams({ sort: event.target.value })} aria-label="Sort products">
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
            {!sortOptions.some((option) => option.value === sortValue) && <option value={sortValue}>Custom sort</option>}
          </select>
          <button type="button" className="icon-button sort-direction-button" onClick={toggleSortDirection} aria-label="Reverse sort order" title="Reverse order">
            {sortOrder === 'asc' ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
          </button>
        </div>

        {hasActiveFilters && (
          <button type="button" className="button button-ghost" onClick={clearFilters}>
            <X size={15} /> Clear
          </button>
        )}
      </section>

      <section className="table-card">
        {loading && !data ? (
          <TableSkeleton rows={pageSize} />
        ) : error && !data ? (
          <ErrorState message={error} onRetry={reload} />
        ) : products.length === 0 ? (
          <EmptyState
            title="No products found"
            message={hasActiveFilters ? 'Try changing or clearing your filters.' : 'Add a new product or import DummyJSON data from Settings.'}
            action={
              hasActiveFilters ? (
                <button type="button" className="button button-secondary" onClick={clearFilters}>Clear filters</button>
              ) : (
                <button type="button" className="button button-primary" onClick={() => setFormProduct(null)}>Add product</button>
              )
            }
          />
        ) : (
          <div className={`table-scroll ${loading ? 'table-scroll-loading' : ''}`}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Rating</th>
                  <th>Stock</th>
                  <th className="table-actions-heading">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id} className="table-row">
                    <td data-label="Product">
                      <button type="button" className="product-cell" onClick={() => setDetailsProduct(product)}>
                        <span className="product-thumb">
                          {product.thumbnail ? <img src={resolveImageUrl(product.thumbnail)} alt="" loading="lazy" /> : <Package size={18} />}
                        </span>
                        <span className="product-cell-text">
                          <strong>{product.title}</strong>
                          <small>{product.brand || 'No brand'}</small>
                        </span>
                      </button>
                    </td>
                    <td data-label="Category"><span className="category-chip">{prettyCategory(product.category)}</span></td>
                    <td data-label="Price">
                      <div className="price-cell">
                        <strong>{formatCurrency(product.price)}</strong>
                        {product.discountPercentage > 0 && <small>{Math.round(product.discountPercentage)}% off</small>}
                      </div>
                    </td>
                    <td data-label="Rating"><span className="rating-chip"><Star size={13} /> {Number(product.rating).toFixed(1)}</span></td>
                    <td data-label="Stock"><StockPill stock={product.stock} threshold={lowStockThreshold} /></td>
                    <td data-label="Actions">
                      <div className="row-actions">
                        <button type="button" className="icon-button" onClick={() => setDetailsProduct(product)} aria-label="View details" title="View"><Eye size={17} /></button>
                        <button type="button" className="icon-button" onClick={() => setFormProduct(product)} aria-label="Edit product" title="Edit"><Pencil size={17} /></button>
                        <button type="button" className="icon-button icon-button-danger" onClick={() => setProductToDelete(product)} aria-label="Delete product" title="Delete"><Trash2 size={17} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination && products.length > 0 && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={(nextPage) => updateParams({ page: String(nextPage) }, false)}
          />
        )}
      </section>

      {formProduct !== undefined && (
        <ProductFormModal product={formProduct} categories={categories} onClose={() => setFormProduct(undefined)} onSaved={handleSaved} />
      )}

      {detailsProduct && !productToDelete && formProduct === undefined && (
        <ProductDetailsDrawer
          product={detailsProduct}
          onClose={() => setDetailsProduct(null)}
          onEdit={(product) => setFormProduct(product)}
          onDelete={(product) => setProductToDelete(product)}
        />
      )}

      {productToDelete && (
        <ConfirmDialog
          title="Delete product?"
          message={`"${productToDelete.title}" will be permanently deleted. This action cannot be undone.`}
          busy={isDeleting}
          onConfirm={handleDelete}
          onCancel={() => setProductToDelete(null)}
        />
      )}
    </div>
  );
}
