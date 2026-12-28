import React from 'react';
import { SORT_OPTIONS, STATUS_OPTIONS } from '../constants.js';

export default function FilterBar({
  status,
  category,
  search,
  sortValue,
  categories,
  hasActiveFilters,
  canExport,
  onStatusChange,
  onCategoryChange,
  onSearchChange,
  onSortChange,
  onClearFilters,
  onExportCsv,
}) {
  return (
    <div className="filter-bar" role="region" aria-label="Filter and search issues">
      <div className="filter-field filter-search">
        <label htmlFor="filter-search">Search</label>
        <input
          id="filter-search"
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search title or description..."
        />
      </div>

      <div className="filter-field">
        <label htmlFor="filter-status">Status</label>
        <select
          id="filter-status"
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-category">Category</label>
        <select
          id="filter-category"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-sort">Sort by</label>
        <select
          id="filter-sort"
          value={sortValue}
          onChange={(e) => onSortChange(e.target.value)}
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-actions">
        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClearFilters}
          >
            Clear
          </button>
        )}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onExportCsv}
          disabled={!canExport}
        >
          Export CSV
        </button>
      </div>
    </div>
  );
}
