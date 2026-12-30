# psTools — Central PlayStation

Lanzadera estática de herramientas y utilidades web para consolas PlayStation (PS4, PS3, PS Vita y PSP), publicada en **https://pstools.daniruiz.com/**.

Incluye **PS4 WebKit Central** en `/ps4-webkit/`, rediseñada específicamente para funcionar con fluidez desde el navegador integrado de PlayStation 4 (JavaScript 100% ES5 estricto, CSS progresivo sin características incompatibles, controles amplios y alto contraste para TV y DualShock 4).

## Estructura

- `index.html`, `hub.css`, `hub.js`, `tools-registry.js`: lanzadera principal `psTools`.
- `ps4-webkit/`: directorio actualizado y guía paso a paso para hosts WebKit / GoldHEN de PS4.
- `wrangler.jsonc`: despliegue como Cloudflare Worker con assets estáticos en `pstools.daniruiz.com`.

## Cómo añadir una nueva herramienta

1. Crea una carpeta nueva sin espacios (por ejemplo `ps3-hen/` o `pkg-calc/`) con su `index.html`.
2. Añade una entrada al array `window.PS_TOOLS` en `tools-registry.js`.
3. Publica los cambios con Wrangler.

## Despliegue

```bash
wrangler deploy
```

> Todos los scripts deben mantenerse en **ES5 estricto** (`var`, `function()`, bucles `for`, sin `const`/`let`/arrow functions/template literals) para garantizar compatibilidad con el navegador WebKit de PS4.

## Créditos

Directorio de hosts WebKit basado en [NovaXVerse](https://nxvtools.novaxverse.workers.dev/) y el trabajo de la Scene de PS4. Sin afiliación con Sony Interactive Entertainment.
