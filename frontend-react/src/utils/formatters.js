// Currency formatter — Indian Rupees
export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount ?? 0);

// Number formatter — Indian locale
export const formatNumber = (n) =>
  new Intl.NumberFormat('en-IN').format(n ?? 0);

// Date formatter
export const formatDate = (date) => {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
};

// Short date for tables
export const formatDateShort = (date) => {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit', month: 'short',
  }).format(new Date(date));
};

// Month-Year billing label
export const formatMonth = (date) => {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    month: 'long', year: 'numeric',
  }).format(new Date(date));
};

// Capitalize first letter
export const capitalize = (str = '') =>
  str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

// Percentage display
export const formatPercent = (value, total) => {
  if (!total) return '0%';
  return `${Math.round((value / total) * 100)}%`;
};

// Occupancy ratio
export const occupancyPercent = (occupied, capacity) => {
  if (!capacity) return 0;
  return Math.round((occupied / capacity) * 100);
};

// Badge variant for fee/status
export const feeStatusBadge = (status) => {
  const map = { Paid: 'badge-success', Pending: 'badge-danger', Partial: 'badge-warning' };
  return map[status] || 'badge-muted';
};

export const accountStatusBadge = (status) => {
  const map = { active: 'badge-success', pending: 'badge-warning', graduated: 'badge-info', inactive: 'badge-muted' };
  return map[status?.toLowerCase()] || 'badge-muted';
};

export const complaintPriorityBadge = (priority) => {
  const map = { High: 'badge-danger', Medium: 'badge-warning', Low: 'badge-info' };
  return map[priority] || 'badge-muted';
};

export const complaintStatusBadge = (status) => {
  const map = { Open: 'badge-warning', 'In Progress': 'badge-info', Resolved: 'badge-success', Closed: 'badge-muted' };
  return map[status] || 'badge-muted';
};
