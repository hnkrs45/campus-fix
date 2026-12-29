import React, { useState } from 'react';
import { DEFAULT_CATEGORIES, PRIORITY_OPTIONS } from '../constants.js';

const OTHER_CATEGORY_VALUE = '__other__';

const INITIAL_FORM = {
  title: '',
  category: '',
  customCategory: '',
  priority: 'MEDIUM',
  description: '',
};

export default function IssueForm({ onCreate, existingCategories = [] }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const categoryOptions = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...existingCategories])
  ).sort((a, b) => a.localeCompare(b));

  const isCustomCategory = form.category === OTHER_CATEGORY_VALUE;
  const resolvedCategory = isCustomCategory ? form.customCategory : form.category;

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'category' && value !== OTHER_CATEGORY_VALUE
        ? { customCategory: '' }
        : {}),
    }));
    const errorKey = name === 'customCategory' ? 'category' : name;
    if (fieldErrors[errorKey]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[errorKey];
        return next;
      });
    }
    if (errorMessage) {
      setErrorMessage('');
    }
  }

  function validateClientSide() {
    const errors = {};
    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      errors.title = 'Title is required';
    } else if (trimmedTitle.length > 120) {
      errors.title = 'Title must be at most 120 characters';
    }
    if (!resolvedCategory.trim()) {
      errors.category = isCustomCategory
        ? 'Please enter a custom category'
        : 'Category is required';
    } else if (resolvedCategory.trim().length > 60) {
      errors.category = 'Category must be at most 60 characters';
    }
    if (form.description.length > 1000) {
      errors.description = 'Description must be at most 1000 characters';
    }
    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage('');

    const clientErrors = validateClientSide();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setErrorMessage('Please fix the highlighted fields and try again.');
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    try {
      await onCreate({
        title: form.title.trim(),
        category: resolvedCategory.trim(),
        priority: form.priority,
        description: form.description.trim(),
      });
      setForm(INITIAL_FORM);
    } catch (error) {
      setErrorMessage(error?.message || 'Unable to create issue. Please try again.');
      if (error?.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
        setFieldErrors(error.fieldErrors);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card form-card" aria-labelledby="create-issue-heading">
      <div className="card-header">
        <h2 id="create-issue-heading">Report an Issue</h2>
        <p className="muted-text">Submit a new maintenance or facilities request.</p>
      </div>

      {errorMessage && (
        <div className="alert alert-error" role="alert">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="issue-form">
        <div className="form-group">
          <label htmlFor="issue-title">
            Title <span className="required" aria-hidden="true">*</span>
          </label>
          <input
            id="issue-title"
            name="title"
            type="text"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g., Projector bulb out in Hall B2"
            disabled={submitting}
            aria-invalid={Boolean(fieldErrors.title)}
            aria-describedby={fieldErrors.title ? 'title-error' : 'title-hint'}
          />
          <div className="field-meta">
            {fieldErrors.title ? (
              <span id="title-error" className="field-error">
                {fieldErrors.title}
              </span>
            ) : (
              <span id="title-hint" className="field-hint">
                Short summary of the problem
              </span>
            )}
            <span className="char-count">{form.title.length}/120</span>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="issue-category">
              Category <span className="required" aria-hidden="true">*</span>
            </label>
            <select
              id="issue-category"
              name="category"
              value={form.category}
              onChange={handleChange}
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.category && !isCustomCategory)}
              aria-describedby={fieldErrors.category && !isCustomCategory ? 'category-error' : undefined}
            >
              <option value="">Select category</option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
              <option value={OTHER_CATEGORY_VALUE}>Other</option>
            </select>
            {fieldErrors.category && !isCustomCategory && (
              <span id="category-error" className="field-error">
                {fieldErrors.category}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="issue-priority">
              Priority <span className="required" aria-hidden="true">*</span>
            </label>
            <select
              id="issue-priority"
              name="priority"
              value={form.priority}
              onChange={handleChange}
              disabled={submitting}
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isCustomCategory && (
          <div className="form-group">
            <label htmlFor="issue-custom-category">
              Custom Category <span className="required" aria-hidden="true">*</span>
            </label>
            <input
              id="issue-custom-category"
              name="customCategory"
              type="text"
              value={form.customCategory}
              onChange={handleChange}
              placeholder="e.g., Landscaping"
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.category)}
              aria-describedby={fieldErrors.category ? 'category-error' : undefined}
            />
            {fieldErrors.category && (
              <span id="category-error" className="field-error">
                {fieldErrors.category}
              </span>
            )}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="issue-description">Description</label>
          <textarea
            id="issue-description"
            name="description"
            rows="3"
            value={form.description}
            onChange={handleChange}
            placeholder="Location details, symptoms, or best time to inspect..."
            disabled={submitting}
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={fieldErrors.description ? 'description-error' : undefined}
          />
          <div className="field-meta">
            {fieldErrors.description ? (
              <span id="description-error" className="field-error">
                {fieldErrors.description}
              </span>
            ) : (
              <span className="field-hint">Optional details for the technician</span>
            )}
            <span className="char-count">{form.description.length}/1000</span>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-full"
          disabled={submitting}
        >
          {submitting ? 'Submitting...' : 'Submit Issue'}
        </button>
      </form>
    </section>
  );
}
