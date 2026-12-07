# nieve-web ❄️

Nieve de Navidad para cualquier web en **un solo archivo de JavaScript**: sin dependencias, sin plugins y sin cargar nada de terceros.

**Demo:** https://apainsular.github.io/nieve-web/

- **Ligera:** unos 8 KB (3 KB comprimido), un único `<canvas>` y pocos copos (unos 25 en el móvil, 70 como mucho en pantallas grandes).
- **No molesta:** los copos no tapan los clics y la animación se para cuando la pestaña no está a la vista.
- **Accesible:** no aparece si el visitante tiene activado «reducir movimiento», los lectores de pantalla la ignoran y trae un botón (de 48 px de alto) para quitarla. La elección se recuerda.
- **Se apaga sola:** por defecto nieva del 1 de diciembre al 6 de enero de cada año. Si se te olvida quitarla, en enero ya no hace nada.
- **Funciona con CSP estricta:** no usa estilos en línea en el HTML ni `eval`.

## Cómo ponerla

1. Descarga [`nieve.js`](nieve.js) y súbelo a tu web (por ejemplo, a la raíz).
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

Ejemplo con el azul de tu marca, el botón a la derecha y hasta Reyes:

```html
<script src="/nieve.js" data-color="#6cc0f5" data-lado="derecha" data-hasta="2027-01-06" defer></script>
```

En inglés:

```html
<script src="/nieve.js" data-boton="Stop snow" data-boton-poner="Let it snow" defer></script>
```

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

(En ese caso las opciones no se pueden poner con `data-…`: la nieve sale con los valores por defecto.)

## En Shopify, Wix y otras plataformas

Sube `nieve.js` como archivo del tema o de la web y añade la etiqueta `<script>` donde la plataforma permita código personalizado en el pie de página (en Shopify, en `theme.liquid` antes de `</body>`; en Wix, en *Ajustes → Código personalizado*).

## Consejos

- **Quítala de las páginas de pago y del carrito.** Ahí lo importante es que el cliente termine la compra.
- **Pocos copos, mejor que muchos.** Si la web ya tiene mucho movimiento, baja `data-copos` a 30 o 40.
- **Pruébala en el móvil.** Si el botón tapa otro botón flotante (WhatsApp, chat…), cámbialo de lado con `data-lado`.

## Licencia

[MIT](LICENSE): puedes usarla, cambiarla y distribuirla gratis, también en webs comerciales. Solo pedimos que mantengas el aviso de copyright en el archivo.

Hecho en Fuerteventura por [Platita Software](https://platita.es/?utm_source=github&utm_medium=referral&utm_campaign=nieve-web), con ayuda de Claude (Anthropic). Es la misma nieve que ves en [platita.es](https://platita.es/?utm_source=github&utm_medium=referral&utm_campaign=nieve-web) estas Navidades.
