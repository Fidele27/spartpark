export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-RW', { style: 'decimal' }).format(amount) + ' RWF';