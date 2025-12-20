export const statusColors = {
  safe: '#00D084',
  attack: '#FF3B30',
  warning: '#FF9500',
  critical: '#FF3B30',
  info: '#0066FF',
  inactive: '#718096',
};

export const severityColors = {
  critical: '#FF3B30',
  warning: '#FF9500',
  info: '#0066FF',
};

export const congestionColors = {
  low: '#00D084',
  medium: '#FF9500',
  high: '#FF3B30',
};

export function getStatusColor(status: string): string {
  return statusColors[status as keyof typeof statusColors] || statusColors.inactive;
}

export function getSeverityColor(severity: string): string {
  return severityColors[severity as keyof typeof severityColors] || statusColors.info;
}

export function getCongestionColor(congestion: string): string {
  return congestionColors[congestion as keyof typeof congestionColors] || statusColors.inactive;
}

