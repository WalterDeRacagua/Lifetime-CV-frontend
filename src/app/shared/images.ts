let embedded: Record<string, string> | undefined;

/** En la versión de un solo archivo las imágenes propias van incrustadas en la página; en el resto, la ruta tal cual. */
export const imageSource = (path: string): string => {
  embedded ??= JSON.parse(document.getElementById('cv-images')?.textContent || '{}');
  return embedded?.[path] ?? path;
};
