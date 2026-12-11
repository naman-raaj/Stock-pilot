import { useState } from 'react';
import { Pencil, Star, Trash2 } from 'lucide-react';
import Modal from '../common/Modal';
import { formatCurrency, formatDate, prettyCategory, resolveImageUrl } from '../../utils/formatters';

export default function ProductDetailsDrawer({ product, onClose, onEdit, onDelete }) {
  const gallery = product.images?.length ? product.images : [product.thumbnail].filter(Boolean);
  const [activeImage, setActiveImage] = useState(gallery[0] || '');

  const discountedPrice = product.price * (1 - (product.discountPercentage || 0) / 100);
  const stockTone = product.stock === 0 ? 'danger' : product.stock <= 10 ? 'warning' : 'success';
  const stockLabel = product.stock === 0 ? 'Out of stock' : product.stock <= 10 ? 'Low stock' : 'In stock';

  return (
    <Modal
      variant="drawer"
      title="Product details"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="button button-danger-soft" onClick={() => onDelete(product)}>
            <Trash2 size={16} /> Delete
          </button>
          <button type="button" className="button button-primary" onClick={() => onEdit(product)}>
            <Pencil size={16} /> Edit product
          </button>
        </>
      }
    >
      <div className="details-gallery">
        <div className="details-main-image">
          {activeImage ? <img src={resolveImageUrl(activeImage)} alt={product.title} /> : <span>No image</span>}
        </div>
        {gallery.length > 1 && (
          <div className="details-thumbnails">
            {gallery.map((image) => (
              <button
                key={image}
                type="button"
                className={`details-thumbnail ${image === activeImage ? 'details-thumbnail-active' : ''}`}
                onClick={() => setActiveImage(image)}
              >
                <img src={resolveImageUrl(image)} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="details-heading">
        <span className="category-chip">{prettyCategory(product.category)}</span>
        <h3>{product.title}</h3>
        {product.brand && <p className="details-brand">by {product.brand}</p>}
      </div>

      <div className="details-price-row">
        <strong>{formatCurrency(discountedPrice)}</strong>
        {product.discountPercentage > 0 && (
          <>
            <s>{formatCurrency(product.price)}</s>
            <span className="status-pill status-pill-success">{Math.round(product.discountPercentage)}% off</span>
          </>
        )}
      </div>

      <dl className="details-grid">
        <div>
          <dt>Rating</dt>
          <dd className="rating-chip"><Star size={14} /> {Number(product.rating).toFixed(1)}</dd>
        </div>
        <div>
          <dt>Stock</dt>
          <dd><span className={`status-pill status-pill-${stockTone}`}>{stockLabel} · {product.stock}</span></dd>
        </div>
        <div>
          <dt>SKU</dt>
          <dd>{product.sku || '-'}</dd>
        </div>
        <div>
          <dt>Added on</dt>
          <dd>{formatDate(product.createdAt)}</dd>
        </div>
      </dl>

      <div className="details-description">
        <h4>Description</h4>
        <p>{product.description || 'This product has no description.'}</p>
      </div>
    </Modal>
  );
}
