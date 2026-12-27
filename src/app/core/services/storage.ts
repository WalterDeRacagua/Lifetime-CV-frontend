/** El almacenamiento puede faltar o estar bloqueado (modo privado, iframes): entonces la web funciona sin recordar. */
const safe = (store: () => Storage) => ({
  get(key: string): string | null {
    try {
      return store().getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string | null): void {
    try {
      if (value === null) store().removeItem(key);
      else store().setItem(key, value);
    } catch {
      // Sin almacenamiento no se recuerda
    }
  },
});

/** Preferencias. Lo que se guarde aquí hay que contarlo en la página de privacidad. */
export const storage = safe(() => localStorage);
/** Se borra al cerrar la pestaña. */
export const tabStorage = safe(() => sessionStorage);
