# nieve-web ❄️

Nieve de Navidad para cualquier web en **un solo archivo de JavaScript**: sin dependencias, sin plugins y sin cargar nada de terceros.

**Demo y configurador:** [platita.es/herramientas/nieve](https://platita.es/herramientas/nieve/?utm_source=github&utm_medium=referral&utm_campaign=nieve-web): elige el color, los copos y el botón, míralo en vivo y copia el código.

**Versión actual:** 1.1.0 · [Descargar nieve.js](https://github.com/APAInsular/nieve-web/releases/latest/download/nieve.js) · [Cambios](CHANGELOG.md)

- **Ligera:** unos 8 KB (3 KB comprimido), un único `<canvas>` y pocos copos (unos 25 en el móvil, 70 como mucho en pantallas grandes).
- **No molesta:** los copos no tapan los clics y la animación se para cuando la pestaña no está a la vista.
- **Accesible:** no aparece si el visitante tiene activado «reducir movimiento», los lectores de pantalla la ignoran y trae un botón (de 48 px de alto) para quitarla. La elección se recuerda.
- **Se apaga sola:** por defecto nieva del 1 de diciembre al 6 de enero de cada año. Si se te olvida quitarla, en enero ya no hace nada.
- **Funciona con CSP estricta:** no usa estilos en línea en el HTML ni `eval`.

## Cómo ponerla

1. Descarga [`nieve.js`](https://github.com/APAInsular/nieve-web/releases/latest/download/nieve.js) (última versión) y súbelo a tu web (por ejemplo, a la raíz).
2. Añade esta línea antes de `</body>`:

```html
<script src="/nieve.js" defer></script>
```

Ya está. Te recomendamos subir el archivo a tu propia web en vez de enlazarlo desde aquí o desde un CDN: no dependes de nadie, no se envían datos de tus visitantes a terceros y sigue funcionando aunque este repositorio cambie.

## Opciones

Todas son opcionales y van en la propia etiqueta `<script>`:

| Opción | Por defecto | Qué hace |
|---|---|---|
| `data-color` | blanco | Color de los copos, en hex (`#6cc0f5`). La nieve blanca lleva un contorno suave para que se vea en fondos claros. |
| `data-copos` | `70` | Máximo de copos en pantallas grandes (entre 10 y 200). |
| `data-desde` | 1 de diciembre | Primer día con nieve, `AAAA-MM-DD`. |
| `data-hasta` | 6 de enero | Último día con nieve, `AAAA-MM-DD`. |
| `data-boton` | `Quitar nieve` | Texto del botón. Con `data-boton="no"` no se muestra botón. |
| `data-boton-poner` | `Poner nieve` | Texto del botón cuando la nieve está quitada. |
| `data-lado` | `izquierda` | Esquina del botón: `izquierda` o `derecha`. |
| `data-capa` | `30` | `z-index` del lienzo (el botón va uno por encima). Súbelo si la nieve queda debajo de algo. |
| `data-recordar` | sí | Con `data-recordar="no"` no se guarda en el navegador si el visitante la quita. |
| `data-manual` | — | Carga el archivo sin que empiece a nevar, para arrancarla con la API. |

Ejemplo con el azul de tu marca, el botón a la derecha y hasta Reyes:

```html
<script src="/nieve.js" data-color="#6cc0f5" data-lado="derecha" data-hasta="2027-01-06" defer></script>
```

En inglés:

```html
<script src="/nieve.js" data-boton="Stop snow" data-boton-poner="Let it snow" defer></script>
```

## API

Desde la versión 1.1.0 también se puede manejar desde tu propio código. Las opciones son las mismas, sin el `data-`
(y `botonPoner` en vez de `data-boton-poner`):

```html
<script src="/nieve.js" data-manual defer></script>
<script>
  addEventListener('DOMContentLoaded', function () {
    var nieve = NieveWeb.iniciar({ color: '#6cc0f5', copos: 40, lado: 'derecha' });
    // Más tarde, para quitarla del todo:
    // nieve.destruir();
  });
</script>
```

`NieveWeb.iniciar()` devuelve `null` si hoy no toca nieve (fuera de las fechas) o si el visitante tiene activado
«reducir movimiento». Llamarla otra vez sustituye la nieve anterior. `NieveWeb.version` dice qué versión está cargada.

## En WordPress

**Con un plugin de fragmentos de código** (WPCode, Code Snippets o similar):

1. Sube `nieve.js` a la biblioteca de medios o por FTP a `/wp-content/uploads/` y copia su dirección.
2. Crea un fragmento de tipo HTML que se cargue en el pie de página (*footer*) de todo el sitio:

```html
<script src="https://tu-web.com/wp-content/uploads/nieve.js" defer></script>
```

**Con un tema hijo**, en su `functions.php`:

```php
add_action('wp_enqueue_scripts', function () {
    wp_enqueue_script('nieve-web', get_stylesheet_directory_uri() . '/nieve.js', [], '1.0.0', ['in_footer' => true, 'strategy' => 'defer']);
});
```

(Con `wp_enqueue_script` no se pueden poner `data-…`: la nieve sale con los valores por defecto. Para cambiarlos, añade `data-manual` con un plugin de fragmentos y usa la [API](#api).)

## En Shopify, Wix y otras plataformas

Sube `nieve.js` como archivo del tema o de la web y añade la etiqueta `<script>` donde la plataforma permita código personalizado en el pie de página (en Shopify, en `theme.liquid` antes de `</body>`; en Wix, en *Ajustes → Código personalizado*).

## Consejos

- **Quítala de las páginas de pago y del carrito.** Ahí lo importante es que el cliente termine la compra.
- **Pocos copos, mejor que muchos.** Si la web ya tiene mucho movimiento, baja `data-copos` a 30 o 40.
- **Pruébala en el móvil.** Si el botón tapa otro botón flotante (WhatsApp, chat…), cámbialo de lado con `data-lado`.

## Versiones

Seguimos el [versionado semántico](https://semver.org/lang/es/): **1.1.1** corrige fallos, **1.2.0** añade cosas sin
romper nada y **2.0.0** cambiaría algo que te obligaría a tocar tu código. Cada versión está en
[Releases](https://github.com/APAInsular/nieve-web/releases) con su `nieve.js` y sus notas, y todos los cambios en el
[CHANGELOG](CHANGELOG.md). La versión cargada aparece en la primera línea del archivo y en `NieveWeb.version`.

Si quieres fijar una versión concreta, descarga el `nieve.js` de esa versión en Releases y súbelo a tu web: no cambiará
aunque saquemos otra.

## Licencia

[MIT](LICENSE): puedes usarla, cambiarla y distribuirla gratis, también en webs comerciales. Solo pedimos que mantengas el aviso de copyright en el archivo.

Hecho en Fuerteventura por [Platita Software](https://platita.es/?utm_source=github&utm_medium=referral&utm_campaign=nieve-web), con ayuda de Claude (Anthropic). Es la misma nieve que ves en [platita.es](https://platita.es/?utm_source=github&utm_medium=referral&utm_campaign=nieve-web) estas Navidades.
