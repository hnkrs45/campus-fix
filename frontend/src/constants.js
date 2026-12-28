export const STATUS_OPTIONS = [
  { value: 'OPEN', label: 'Open' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'RESOLVED', label: 'Resolved' },
];

export const PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
];

export const DEFAULT_CATEGORIES = [
  'AV / Classroom',
  'Electrical',
  'Furniture',
  'HVAC',
  'IT / Network',
  'Plumbing',
  'Security / Access',
];

export const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'createdAt:asc', label: 'Oldest first' },
  { value: 'priority:asc', label: 'Priority (A–Z)' },
  { value: 'status:asc', label: 'Status (A–Z)' },
  { value: 'title:asc', label: 'Title (A–Z)' },
];

export function formatStatusLabel(status) {
  return STATUS_OPTIONS.find((opt) => opt.value === status)?.label ?? status;
}

export function formatPriorityLabel(priority) {
  return PRIORITY_OPTIONS.find((opt) => opt.value === priority)?.label ?? priority;
}

export function formatTimestamp(isoString) {
  if (!isoString) return 'Unknown date';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
