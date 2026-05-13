import dayjs from 'dayjs';
export function formatIDR(value) {
    const n = Number(value || 0);
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(n);
}
export function formatNumber(value, digits = 0) {
    const n = Number(value || 0);
    return new Intl.NumberFormat('id-ID', { maximumFractionDigits: digits }).format(n);
}
export function formatDate(value, fmt = 'DD MMM YYYY HH:mm') {
    if (!value)
        return '-';
    return dayjs(value).format(fmt);
}
export function today() {
    return dayjs().format('YYYY-MM-DD');
}
export function startOfMonth() {
    return dayjs().startOf('month').format('YYYY-MM-DD');
}
