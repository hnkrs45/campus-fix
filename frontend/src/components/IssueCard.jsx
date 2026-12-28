import React from 'react';
import {
  STATUS_OPTIONS,
  formatPriorityLabel,
  formatStatusLabel,
  formatTimestamp,
} from '../constants.js';

export default function IssueCard({
  issue,
  isUpdating,
  isDeleting,
  onStatusChange,
  onDelete,
}) {
  const priorityClass = `badge-priority-${issue.priority.toLowerCase()}`;
  const statusClass = `badge-status-${issue.status.toLowerCase()}`;

  return (
    <article className="card issue-card" aria-label={`Issue ${issue.id}: ${issue.title}`}>
      <div className="issue-card-top">
        <div className="issue-badges">
          <span className={`badge ${statusClass}`}>
            {formatStatusLabel(issue.status)}
          </span>
          <span className={`badge ${priorityClass}`}>
            {formatPriorityLabel(issue.priority)} Priority
          </span>
          <span className="badge badge-category">{issue.category}</span>
        </div>
        <span className="issue-id">#{issue.id}</span>
      </div>

      <h3 className="issue-title">{issue.title}</h3>
      {issue.description ? (
        <p className="issue-description">{issue.description}</p>
      ) : (
        <p className="issue-description issue-no-desc">No additional description provided.</p>
      )}

      <div className="issue-card-footer">
        <span className="issue-date">Reported {formatTimestamp(issue.createdAt)}</span>

        <div className="issue-controls">
          <label htmlFor={`status-${issue.id}`} className="sr-only">
            Update status for issue {issue.id}
          </label>
          <select
            id={`status-${issue.id}`}
            className="status-select"
            value={issue.status}
            disabled={isUpdating || isDeleting}
            onChange={(e) => onStatusChange(issue.id, e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            disabled={isDeleting || isUpdating}
            onClick={() => onDelete(issue.id)}
            aria-label={`Delete issue ${issue.title}`}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </article>
  );
}
