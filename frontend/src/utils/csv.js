function escapeCsvCell(value) {
  const str = value == null ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildIssuesCsv(issues) {
  const headers = ['ID', 'Title', 'Description', 'Category', 'Priority', 'Status', 'Created At'];
  const rows = issues.map((issue) => [
    issue.id,
    issue.title,
    issue.description || '',
    issue.category,
    issue.priority,
    issue.status,
    issue.createdAt,
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');
}

export function downloadIssuesCsv(issues, filename = 'campusfix-issues.csv') {
  const csv = buildIssuesCsv(issues);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
