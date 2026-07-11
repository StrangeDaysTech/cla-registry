# Firmas de CLA — `StrangeDaysTech/weft`

Esta carpeta es la **fuente de verdad de las firmas del CLA del repositorio
[`StrangeDaysTech/weft`](https://github.com/StrangeDaysTech/weft)**: la manifestación de voluntad de
cada colaborador de adherirse al *Contributor License Agreement* de **este** proyecto en concreto.

## Contenido

- **`manifest.json`** — versión vigente del CLA de Weft y el `sha256` de cada versión publicada.
- **`cla/CLA-vN.md`** — copia **congelada** del texto exacto del CLA firmado en la versión `N`.
- **`signatures/versionN/cla.json`** — registros de firma. Esquema nativo de CLA Assistant Lite
  (`name`, `id`, `comment_id`, `created_at`, `repoId`, `pullRequestNo`) enriquecido con:
  - `cla_version` — versión del CLA bajo la que se firmó (p. ej. `v1`).
  - `cla_sha256` — hash del `cla/CLA-vN.md` correspondiente, para verificación de integridad.

## Evidencia primaria

La firma **es** el comentario que la persona escribió en su Pull Request de Weft (frase exacta:
*"I have read the CLA Document and I hereby sign the CLA"*). Los campos `comment_id` +
`pullRequestNo` + `repoId` apuntan a ese acto original y verificable en GitHub. Este JSON es el
índice; el comentario es la manifestación de voluntad.

## Cambios de versión del CLA

Si el texto del CLA de Weft cambia, se publica una nueva versión (`v2`, con su `cla/CLA-v2.md` y su
entrada en `manifest.json`) y las firmas nuevas se registran bajo `signatures/version2/`. Las firmas
previas conservan su `cla_version` original; los colaboradores deben volver a firmar la nueva
versión.

> No editar `signatures/**/cla.json` a mano: se gestionan automáticamente desde el CI.
