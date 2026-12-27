/** localStorage puede faltar o estar bloqueado (modo privado, iframes): entonces la web funciona sin recordar. */
export const storage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string | null): void {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {
      // Sin almacenamiento no se recuerda la preferencia
    }
  },
};
