export const categoryNameLimit = 100;
export const documentTitleLimit = 255;

export function isDocumentLabel(value: unknown, limit: number): value is string {
  return typeof value === 'string' && !!value.trim() && value.trim().length <= limit && !/[\x00-\x1f\x7f]/.test(value);
}
