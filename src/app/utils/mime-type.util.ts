export const getMimeType = (format: string | null): string => {
  if (!format) return 'application/json';
  switch (format.toLowerCase()) {
    case 'csv':
      return 'text/csv';
    case 'xls':
    case 'xlsx':
      return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    default:
      return 'application/octet-stream';
  }
};
