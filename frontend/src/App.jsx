import React, { useCallback, useEffect, useState } from 'react';
import {
  createIssue,
  deleteIssue,
  fetchCategories,
  fetchIssues,
  updateIssueStatus,
} from './api/issuesApi.js';
import FilterBar from './components/FilterBar.jsx';
import IssueCard from './components/IssueCard.jsx';
import IssueForm from './components/IssueForm.jsx';
import Toast from './components/Toast.jsx';
import { DEFAULT_CATEGORIES, formatStatusLabel } from './constants.js';
import { downloadIssuesCsv } from './utils/csv.js';

const PAGE_SIZE = 6;

export default function App() {
  const [issues, setIssues] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [pageInfo, setPageInfo] = useState({
    page: 0,
    size: PAGE_SIZE,
    totalElements: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false,
  });

  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortValue, setSortValue] = useState('createdAt:desc');
  const [page, setPage] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(0);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadCategories = useCallback(async () => {
    try {
      const serverCategories = await fetchCategories();
      if (Array.isArray(serverCategories)) {
        setCategories(
          Array.from(new Set([...DEFAULT_CATEGORIES, ...serverCategories])).sort((a, b) =>
            a.localeCompare(b)
          )
        );
      }
    } catch {
      // Non-fatal: keep default category options
    }
  }, []);

  const loadIssues = useCallback(async () => {
    const [sortBy, sortDir] = sortValue.split(':');
    setLoading(true);
    setError('');
    try {
      const data = await fetchIssues({
        status: statusFilter,
        category: categoryFilter,
        q: debouncedSearch,
        page,
        size: PAGE_SIZE,
        sortBy,
        sortDir,
      });
      setIssues(data.items ?? []);
      setPageInfo({
        page: data.page ?? 0,
        size: data.size ?? PAGE_SIZE,
        totalElements: data.totalElements ?? 0,
        totalPages: data.totalPages ?? 0,
        hasNext: Boolean(data.hasNext),
        hasPrevious: Boolean(data.hasPrevious),
      });
    } catch (err) {
      setError(err?.message || 'Could not load issues from the server.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, debouncedSearch, sortValue, page]);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  async function handleCreateIssue(payload) {
    const created = await createIssue(payload);
    showToast(`Issue #${created.id} created.`, 'success');
    await loadCategories();
    if (page !== 0) {
      setPage(0);
    } else {
      await loadIssues();
    }
  }

  async function handleStatusChange(id, newStatus) {
    const previous = issues;
    setUpdatingId(id);
    // Optimistic update
    setIssues((curr) =>
      curr.map((issue) => (issue.id === id ? { ...issue, status: newStatus } : issue))
    );
    try {
      await updateIssueStatus(id, newStatus);
      showToast(`Issue #${id} marked as ${formatStatusLabel(newStatus)}.`, 'success');
      if (statusFilter && statusFilter !== newStatus) {
        await loadIssues();
      }
    } catch (err) {
      setIssues(previous);
      showToast(err?.message || 'Failed to update status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDelete(id) {
    setDeletingId(id);
    try {
      await deleteIssue(id);
      showToast(`Issue #${id} deleted.`, 'success');
      await loadCategories();
      if (issues.length === 1 && page > 0) {
        setPage((prev) => prev - 1);
      } else {
        await loadIssues();
      }
    } catch (err) {
      showToast(err?.message || 'Failed to delete issue.', 'error');
    } finally {
      setDeletingId(null);
    }
  }

  function handleClearFilters() {
    setStatusFilter('');
    setCategoryFilter('');
    setSearchInput('');
    setDebouncedSearch('');
    setSortValue('createdAt:desc');
    setPage(0);
  }

  function handleExportCsv() {
    if (issues.length === 0) return;
    downloadIssuesCsv(issues);
    showToast(`Exported ${issues.length} issue(s) to CSV.`, 'info');
  }

  const hasActiveFilters = Boolean(statusFilter || categoryFilter || debouncedSearch.trim());

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="container header-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">CF</div>
            <div>
              <h1>CampusFix</h1>
              <p className="brand-subtitle">University Facilities Issue Tracker</p>
            </div>
          </div>
          <div className="header-meta">
            <span className="pill-count">
              {pageInfo.totalElements} {pageInfo.totalElements === 1 ? 'issue' : 'issues'}
            </span>
          </div>
        </div>
      </header>

      <main className="container main-layout">
        <aside className="sidebar">
          <IssueForm
            onCreate={handleCreateIssue}
            existingCategories={categories}
          />
        </aside>

        <section className="content" aria-labelledby="issues-heading">
          <div className="content-header">
            <h2 id="issues-heading">Reported Issues</h2>
            <p className="muted-text">
              Filter by status or category, search keywords, and update progress inline.
            </p>
          </div>

          <FilterBar
            status={statusFilter}
            category={categoryFilter}
            search={searchInput}
            sortValue={sortValue}
            categories={categories}
            hasActiveFilters={hasActiveFilters}
            canExport={issues.length > 0 && !loading}
            onStatusChange={(value) => {
              setStatusFilter(value);
              setPage(0);
            }}
            onCategoryChange={(value) => {
              setCategoryFilter(value);
              setPage(0);
            }}
            onSearchChange={setSearchInput}
            onSortChange={(value) => {
              setSortValue(value);
              setPage(0);
            }}
            onClearFilters={handleClearFilters}
            onExportCsv={handleExportCsv}
          />

          {error && (
            <div className="alert alert-error alert-with-action" role="alert">
              <span>{error}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={loadIssues}
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="state-card" role="status" aria-live="polite">
              <div className="spinner" aria-hidden="true" />
              <p>Loading issues...</p>
            </div>
          ) : !error && issues.length === 0 ? (
            <div className="state-card empty-state" data-testid="empty-state">
              <div className="empty-icon" aria-hidden="true">📋</div>
              <h3>{hasActiveFilters ? 'No matching issues' : 'No issues reported yet'}</h3>
              <p className="muted-text">
                {hasActiveFilters
                  ? 'Try adjusting or clearing your filters to see more results.'
                  : 'Use the form on the left to submit the first campus facilities request.'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleClearFilters}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="issue-list">
                {issues.map((issue) => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                    isUpdating={updatingId === issue.id}
                    isDeleting={deletingId === issue.id}
                    onStatusChange={handleStatusChange}
                    onDelete={handleDelete}
                  />
                ))}
              </div>

              {pageInfo.totalPages > 1 && (
                <nav className="pagination" aria-label="Issue list pagination">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={!pageInfo.hasPrevious}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                  >
                    Previous
                  </button>
                  <span className="pagination-info">
                    Page {pageInfo.page + 1} of {pageInfo.totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={!pageInfo.hasNext}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </section>
      </main>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
