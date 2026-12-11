import { useState } from 'react';
import Modal from '../common/Modal';
import FormField from '../common/FormField';
import { Spinner } from '../common/Feedback';
import useToast from '../../hooks/useToast';
import { productApi } from '../../api/services';
import { validateProductForm, hasErrors } from '../../utils/validators';
import { getErrorMessage, getFieldErrors, prettyCategory, resolveImageUrl } from '../../utils/formatters';

const emptyForm = {
  title: '',
  brand: '',
  category: '',
  price: '',
  stock: '',
  discountPercentage: '',
  rating: '',
  thumbnail: '',
  description: '',
};

// In edit mode, prefill the form with the existing product's values
const buildInitialValues = (product) =>
  product
    ? {
        title: product.title || '',
        brand: product.brand || '',
        category: product.category || '',
        price: String(product.price ?? ''),
        stock: String(product.stock ?? ''),
        discountPercentage: String(product.discountPercentage ?? ''),
        rating: String(product.rating ?? ''),
        thumbnail: product.thumbnail || '',
        description: product.description || '',
      }
    : emptyForm;

export default function ProductFormModal({ product, categories, onClose, onSaved }) {
  const toast = useToast();
  const isEditing = Boolean(product);

  const [values, setValues] = useState(() => buildInitialValues(product));
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    if (name === 'thumbnail') setImageFailed(false);
    // Re-validate a field that showed an error as soon as the user types in it
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: validateProductForm({ ...values, [name]: value })[name] }));
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setErrors((previous) => ({ ...previous, [name]: validateProductForm(values)[name] }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const formErrors = validateProductForm(values);
    setErrors(formErrors);
    if (hasErrors(formErrors)) {
      toast.error('The form has errors, please review it');
      return;
    }

    setIsSaving(true);
    try {
      const payload = { ...values, price: Number(values.price), stock: Number(values.stock) };
      const response = isEditing ? await productApi.update(product._id, payload) : await productApi.create(payload);
      toast.success(isEditing ? 'Product updated' : 'Product added');
      onSaved(response.data);
    } catch (error) {
      setErrors((previous) => ({ ...previous, ...getFieldErrors(error) }));
      toast.error(getErrorMessage(error, 'Could not save product'));
    } finally {
      setIsSaving(false);
    }
  };

  const previewUrl = resolveImageUrl(values.thumbnail.trim());

  return (
    <Modal
      title={isEditing ? 'Edit product' : 'Add new product'}
      subtitle={isEditing ? 'Update the details and save' : 'Enter the product details'}
      onClose={onClose}
      size="large"
      footer={
        <>
          <button type="button" className="button button-secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </button>
          <button type="submit" form="product-form" className="button button-primary" disabled={isSaving}>
            {isSaving && <Spinner size={14} />} {isEditing ? 'Save changes' : 'Add product'}
          </button>
        </>
      }
    >
      <form id="product-form" className="product-form" onSubmit={handleSubmit} noValidate>
        <div className="product-form-main">
          <FormField label="Product name" name="title" error={errors.title} required>
            <input id="title" name="title" className="form-input" value={values.title} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. Wireless Headphones" />
          </FormField>

          <div className="form-row">
            <FormField label="Brand" name="brand" error={errors.brand}>
              <input id="brand" name="brand" className="form-input" value={values.brand} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. Sony" />
            </FormField>
            <FormField label="Category" name="category" error={errors.category} required hint="Choose an existing category or type a new one">
              <input id="category" name="category" className="form-input" list="category-options" value={values.category} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. smartphones" />
              <datalist id="category-options">
                {categories.map((category) => (
                  <option key={category} value={category}>{prettyCategory(category)}</option>
                ))}
              </datalist>
            </FormField>
          </div>

          <div className="form-row form-row-four">
            <FormField label="Price ($)" name="price" error={errors.price} required>
              <input id="price" name="price" type="number" min="0" step="0.01" className="form-input" value={values.price} onChange={handleChange} onBlur={handleBlur} />
            </FormField>
            <FormField label="Stock" name="stock" error={errors.stock} required>
              <input id="stock" name="stock" type="number" min="0" step="1" className="form-input" value={values.stock} onChange={handleChange} onBlur={handleBlur} />
            </FormField>
            <FormField label="Discount %" name="discountPercentage" error={errors.discountPercentage}>
              <input id="discountPercentage" name="discountPercentage" type="number" min="0" max="100" step="0.1" className="form-input" value={values.discountPercentage} onChange={handleChange} onBlur={handleBlur} />
            </FormField>
            <FormField label="Rating (0-5)" name="rating" error={errors.rating}>
              <input id="rating" name="rating" type="number" min="0" max="5" step="0.1" className="form-input" value={values.rating} onChange={handleChange} onBlur={handleBlur} />
            </FormField>
          </div>

          <FormField label="Image URL" name="thumbnail" error={errors.thumbnail} hint="Any public image link (https://...)">
            <input id="thumbnail" name="thumbnail" className="form-input" value={values.thumbnail} onChange={handleChange} onBlur={handleBlur} placeholder="https://..." />
          </FormField>

          <FormField label="Description" name="description" error={errors.description} hint={`${values.description.length}/2000`}>
            <textarea id="description" name="description" rows={4} className="form-input form-textarea" value={values.description} onChange={handleChange} onBlur={handleBlur} placeholder="Describe the product…" />
          </FormField>
        </div>

        <aside className="product-form-preview">
          <p className="form-label">Image preview</p>
          <div className="preview-box">
            {previewUrl && !imageFailed ? (
              <img src={previewUrl} alt="Product preview" onError={() => setImageFailed(true)} />
            ) : (
              <span>{imageFailed ? 'Image could not be loaded' : 'Preview will appear here'}</span>
            )}
          </div>
        </aside>
      </form>
    </Modal>
  );
}
