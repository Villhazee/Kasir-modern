import dayjs from 'dayjs';

export function formatIDR(value: number | string | null | undefined): string {
  const n = Number(value || 0);
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatNumber(value: number | string | null | undefined, digits = 0): string {
  const n = Number(value || 0);
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: digits }).format(n);
}

export function formatDate(value?: string | null, fmt = 'DD MMM YYYY HH:mm'): string {
  if (!value) return '-';
  return dayjs(value).format(fmt);
}

export function today(): string {
  return dayjs().format('YYYY-MM-DD');
}

export function startOfMonth(): string {
  return dayjs().startOf('month').format('YYYY-MM-DD');
}
