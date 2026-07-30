export const cn = (...classes: any[]) => classes.filter(Boolean).join(' ');
export const formatDate = (date: any) => new Date(date).toLocaleDateString();
