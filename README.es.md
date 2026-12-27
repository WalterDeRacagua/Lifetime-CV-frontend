# Lifetime CV · Frontend

[English](README.md) | Español

La web de mi CV: experiencia, proyectos, habilidades y contacto en cuatro idiomas, con un panel privado para editarlo todo. Consume la API de [Lifetime-CV-backend](https://github.com/WalterDeRacagua/Lifetime-CV-backend).

## Qué hace

- **Web pública** en español, inglés, francés y alemán, con tema claro y oscuro. Recuerda lo que elige cada visitante.
- **Línea de vida** en la portada, dibujada a escala a partir de los estudios y los trabajos.
- **CV en PDF** desde `/cv`: una hoja A4 con texto real, en el idioma elegido.
- **Panel** en `/admin`: perfil, experiencia, proyectos (con borradores), habilidades, formación, mensajes y visitas.
- **Versión alojada en Claude**: la web en un solo archivo, que se edita desde el propio panel y solo puede publicar su propietario.

## Ponerlo en marcha

Necesitas Node.js 20.19 o superior.

```bash
npm install
npm run start:demo   # solo la web, sin base de datos
npm start            # con la API del backend en http://localhost:3000
```

La web queda en http://localhost:4200.

| Comando | Qué hace |
| --- | --- |
| `npm start` | Desarrollo contra la API local |
| `npm run start:demo` | Desarrollo con la API simulada |
| `npm run build` | Compilación de producción en `dist/lifetime-cv-frontend` |
| `npm run build:hosted` | Un solo archivo editable, `dist/hosted/index.html`, para publicarlo en Claude |
| `npm test` | Tests con Vitest |
| `npm run lint` | ESLint y licencias de PrimeNG |

## Publicarlo

En producción la web llama a `/api/v1` en su mismo dominio. Si la API está en un subdominio, cambia `apiUrl` en `src/environments/environment.prod.ts` y pon la dirección de la web en `FRONTEND_URL` del backend. El servidor debe devolver `index.html` para cualquier ruta que no sea un archivo.

## Cómo está organizado

```
src/
├── environments/        # dirección de la API: desarrollo, producción y demo
├── styles.scss          # colores, tipografía y piezas compartidas
└── app/
    ├── core/            # modelos, servicios, sesión, idiomas y API de la demo
    ├── shared/          # navegación, pie, línea de vida y estados de carga
    └── features/
        ├── public/      # inicio, experiencia, proyectos, habilidades, contacto y CV
        └── admin/       # login, resumen, mensajes, perfil y gestión de contenido
```

Para añadir un campo al panel basta con una línea en `features/admin/crud/crud-configs.ts`. Los textos de la interfaz están en `core/i18n/dictionaries.ts`; si a un idioma le falta un texto, no compila.

## PrimeNG

PrimeNG solo se usa en el panel y está fijado en la 21.1.1, que es MIT. Desde la 22 tiene licencia comercial: no lo actualices sin mirarlo. `npm run lint` falla si entra una versión que no sea MIT.

Hecho con Angular 21 y Archivo como tipografía.
