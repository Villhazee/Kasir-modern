export const formatIDR = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(n));

export const formatNumber = (n: number) =>
  new Intl.NumberFormat("id-ID").format(Math.round(n));

export const formatDate = (d: Date) =>
  new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);

export const generateId = () =>
  `TRX-${Date.now().toString().slice(-8)}-${Math.floor(Math.random() * 999)
    .toString()
    .padStart(3, "0")}`;
