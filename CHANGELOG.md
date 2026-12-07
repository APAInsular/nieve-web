# Cambios

Todos los cambios de nieve-web. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y las
versiones, [versionado semántico](https://semver.org/lang/es/):

- **Parche** (1.1.**1**): corrige fallos. Puedes actualizar sin mirar nada.
- **Menor** (1.**2**.0): añade opciones o funciones. Lo que ya tienes sigue funcionando igual.
- **Mayor** (**2**.0.0): cambia algo que puede obligarte a tocar tu código. Lee las notas antes de actualizar.

## [1.1.0] · 7 de diciembre de 2026

### Añadido
- API: `NieveWeb.iniciar({ ... })` para arrancar la nieve desde tu código, con las mismas opciones que los `data-…`,
  y `destruir()` para quitarla del todo. `NieveWeb.version` dice la versión cargada.
- `data-manual`: carga el archivo sin que empiece a nevar, para arrancarla con la API.
- `data-recordar="no"`: no guarda en el navegador si el visitante la quita.

### Cambiado
- La demo y el configurador están ahora en [platita.es/herramientas/nieve](https://platita.es/herramientas/nieve/).

## [1.0.0] · 7 de diciembre de 2026

### Añadido
- Primera versión: nieve con canvas, copos de seis brazos y puntos, botón para quitarla (se recuerda), fechas
  configurables (por defecto del 1 de diciembre al 6 de enero), respeto a «reducir movimiento» y pausa con la
  pestaña oculta.

[1.1.0]: https://github.com/APAInsular/nieve-web/releases/tag/v1.1.0
[1.0.0]: https://github.com/APAInsular/nieve-web/releases/tag/v1.0.0
