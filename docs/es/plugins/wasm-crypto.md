# wasm-crypto

Precios de criptomonedas (BTC, ETH, ...) obtenidos en un invitado WebAssembly con sandbox.

- **Tipo:** `info_provider`
- **Artefacto:** `xfetch-plugin-wasm-crypto.wasm` (core module)
- **Capacidades:** `https://api.coinbase.com/*`
- **Lenguaje:** Rust

## Instalacion

El soporte WebAssembly lo proporciona la capa opcional `wasm`: instálala con `xfetch install wasm` (o `xfetch layer install wasm`) antes de usar este plugin. El binario del núcleo no enlaza el runtime wasm; sin la capa, los plugins wasm muestran un aviso de instalación. Los plugins nativos no la necesitan.

```bash
xfetch install wasm
xfetch plugin install wasm-crypto
# o desde un checkout local
xfetch plugin install ./plugins/wasm-crypto
```

Las instalaciones de catálogo descargan el artefacto `.wasm` prebuilt fijado por `artifact_url` y `sha256` en el manifiesto del plugin. Un checkout local compila mediante el manifiesto cuando hace falta; `--source` fuerza la compilación y `--prebuilt` exige un artefacto publicado.

## Configuracion

```jsonc
{
    "info_plugins": [{ "plugin": "wasm-crypto", "args": { "assets": ["BTC", "ETH"], "currency": "EUR" } }],
    "modules": ["plugin:wasm-crypto"]
}
```

## Argumentos

| Campo | Tipo | Por defecto | Descripcion |
|-------|------|---------|-------------|
| `assets` | string[] | `["BTC","ETH","SOL"]` | Simbolos a cotizar (hasta cinco). |
| `currency` | string | `USD` | Moneda de cotizacion; simbolos para USD, EUR y GBP. |

## Salida

```
BTC: $77,331.71
ETH: $2,536.05
```

## Notas

El manifiesto solo permite el origen de Coinbase; cualquier otra URL se deniega. Si falla un activo, se muestra una linea `unavailable`.
