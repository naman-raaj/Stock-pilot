// Reusable label + input + error message block, used in the product and profile forms
export default function FormField({ label, name, error, hint, required, children }) {
  return (
    <div className={`form-field ${error ? 'form-field-invalid' : ''}`}>
      <label htmlFor={name} className="form-label">
        {label} {required && <span className="required-mark">*</span>}
      </label>
      {children}
      {error ? <p className="form-error">{error}</p> : hint && <p className="form-hint">{hint}</p>}
    </div>
  );
}
