# Uso

Los ejemplos asumen que la capa está instalada. Usa Bash o PowerShell 7.4 o
posterior al redirigir salida que deba conservar los bytes exactos.

## Referencia de comandos

```text
xfetch security inventory [collect] [--asset-id <id>]
xfetch security inventory schema [--version 1|2]
xfetch security inventory sign <informe> --key <clave>
xfetch security inventory verify <informe> --signature <firma> --allowed-signers <file> --identity <nombre>
  [--revoked-keys <file>] [--asset-id <id>] [--max-age-secs <segundos>]
xfetch security inventory compare <antes> <despues>
  --before-signature <firma> --after-signature <firma>
  --allowed-signers <file> --identity <nombre>
  [--revoked-keys <file>] [--asset-id <id>] [--max-age-secs <segundos>]
xfetch security metadata <archivo|directorio> [--json]
```

- `inventory` sin subcomando recoge un informe de versión 1.
- `collect --asset-id` recoge un informe de versión 2 con `asset_id` y
  `collected_at_unix_secs`.
- `schema --version` imprime JSON Schema draft 2020-12.
- `sign` imprime una firma OpenSSH separada usando el namespace
  `xfetch-inventory`.
- `verify` y `compare` requieren un archivo `--allowed-signers` y una identidad
  explícitos; la revocación, el vínculo al activo y la frescura son opcionales.
- `metadata` se documenta en [Metadatos](security-metadata.md).

## Inventario

```bash
xfetch security inventory > inventory.json
xfetch security inventory collect --asset-id fleet-01 > inventory.json
xfetch security inventory schema --version 2
```

Los informes v1 siguen soportados. Para flotas, usa `collect --asset-id`: el
informe incluye un ID de activo firmado y una hora de recogida que la
verificación puede comprobar.

## Firmar un informe

Para la demostración, usa una clave y una lista de confianza desechables:

```bash
cd "$(mktemp -d)"
ssh-keygen -q -t ed25519 -N '' -f demo-key
printf 'demo %s\n' "$(cat demo-key.pub)" > allowed_signers

xfetch security inventory > inventory.json
xfetch security inventory sign inventory.json --key ./demo-key > inventory.sig
xfetch security inventory verify inventory.json --signature inventory.sig \
  --allowed-signers ./allowed_signers --identity demo
```

El resultado confirma la identidad y la versión del esquema:

```json
{
  "identity": "demo",
  "schema_version": 1,
  "verified": true
}
```

La firma cubre los bytes originales. Añadir un salto de línea cambia el archivo
aunque los valores JSON parezcan iguales:

```bash
cp inventory.json edited.json
printf '\n' >> edited.json
xfetch security inventory verify edited.json --signature inventory.sig \
  --allowed-signers ./allowed_signers --identity demo
```

El comando falla porque los bytes firmados ya no coinciden.

## Comparar dos instantáneas firmadas

Cada entrada necesita su propia firma separada. Ambas firmas deben verificarse
antes de comparar.

```bash
xfetch security inventory compare before.json after.json \
  --before-signature before.sig --after-signature after.sig \
  --allowed-signers ./allowed_signers --identity fleet-01
```

La salida lista diferencias por campo. Las medidas ausentes se marcan como no
disponibles. Un cambio de memoria aparece así:

```json
{
  "differences": [
    {
      "after": 17179869184,
      "before": 8589934592,
      "field": "memory_total_bytes",
      "status": "changed"
    }
  ],
  "identity": "fleet-01",
  "schema_version": 1
}
```

## Verificar con frescura y revocación

```bash
xfetch security inventory verify inventory.json --signature inventory.sig \
  --allowed-signers ./fleet-01.signers --identity fleet-01 \
  --asset-id fleet-01 --max-age-secs 86400 --revoked-keys ./revoked-keys
```

`--max-age-secs` exige un ID de activo esperado y rechaza informes con fecha
futura. Los informes ligados a un activo deben describir el mismo activo y ser
cronológicos al comparar.

## Metadatos

```bash
xfetch security metadata README.md
xfetch security metadata README.md --json
xfetch security metadata ./src
```

La feature informa permisos, propietario, fechas, enlaces simbólicos y campos
específicos de la plataforma. Ver el
[README de la feature](https://github.com/xfetch-layers/security/blob/main/src/features/metadata/README.md).

## Documentos relacionados

- [Inventario y confianza](security-inventory.md)
- [Publicación](security-release.md)
- [Solución de problemas](security-troubleshooting.md)
