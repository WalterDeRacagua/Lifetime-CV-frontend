/** Las fechas de la API llegan como AAAA-MM-DD: se leen por partes para que el huso horario no cambie el día. */
export const fractionalYear = (date: string | Date): number => {
  if (typeof date !== 'string') return date.getFullYear() + date.getMonth() / 12;
  const [year, month] = date.split('-').map(Number);
  return year + (month - 1) / 12;
};
