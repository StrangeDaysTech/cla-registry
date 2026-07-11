# Integrar un repo al registro de CLA

Guía breve para conectar un repositorio de **Strange Days Tech** a este registro central de firmas
de CLA. Al terminar, cuando alguien abra un PR en tu repo un bot le pedirá firmar el CLA y su firma
quedará registrada aquí, en `<repo>/signatures/version1/cla.json`, como fuente de verdad verificable.

## Requisitos (ya provisionados, no hay que crearlos)

- **GitHub App** `strangedaystech-cla-bot`, instalada en `cla-registry` (escribe las firmas).
- **Secrets de organización** `CLA_BOT_APP_ID` y `CLA_BOT_PRIVATE_KEY`, visibles a todos los repos.

Un repo nuevo **no** necesita instalar la App ni crear secrets: solo los dos pasos de abajo.

---

## Paso 1 — Crear la carpeta del proyecto en `cla-registry`

Vía Pull Request a este repo (`main` está protegido), añade `<repo>/` con:

```
<repo>/
├── README.md                       # "fuente de verdad de firmas de <repo>"
├── manifest.json                   # versión vigente + sha256 del CLA
├── cla/CLA-v1.md                   # copia CONGELADA del texto de CLA que se firma
└── signatures/version1/cla.json    # { "signedContributors": [] }
```

`manifest.json` mínimo:

```json
{
  "repo": "StrangeDaysTech/<repo>",
  "current_version": "v1",
  "versions": [
    {
      "version": "v1",
      "status": "effective",
      "cla_copy": "cla/CLA-v1.md",
      "signatures_path": "signatures/version1/cla.json",
      "sha256": "<sha256 de cla/CLA-v1.md>",
      "effective": "<YYYY-MM-DD>"
    }
  ]
}
```

Calcula el hash con: `sha256sum <repo>/cla/CLA-v1.md`. El workflow `enrich.yml` de este repo usará
ese `sha256` y la `version` para enriquecer cada firma con `cla_version` + `cla_sha256`
automáticamente (idempotente). Puedes copiar la carpeta `weft/` como plantilla.

---

## Paso 2 — Añadir el flujo al repo adoptante

En el repositorio adoptante añade el texto del CLA en `CLA.md` (versión legible, canónica) y el
workflow `.github/workflows/cla.yml` siguiente, **reemplazando `<repo>` por el nombre real**:

```yaml
name: CLA Assistant

on:
  issue_comment:
    types: [created]
  pull_request_target:
    types: [opened, closed, synchronize]

permissions:
  actions: write
  contents: write
  pull-requests: write
  statuses: write

jobs:
  CLAAssistant:
    runs-on: ubuntu-latest
    steps:
      - name: Mint GitHub App token
        id: app-token
        if: >-
          (github.event_name == 'issue_comment' &&
           contains(github.event.comment.body, 'I hereby sign the CLA')) ||
          github.event_name == 'pull_request_target'
        uses: actions/create-github-app-token@v1
        with:
          app-id: ${{ secrets.CLA_BOT_APP_ID }}
          private-key: ${{ secrets.CLA_BOT_PRIVATE_KEY }}
          owner: StrangeDaysTech
          repositories: cla-registry

      - name: CLA Assistant
        if: >-
          (github.event_name == 'issue_comment' &&
           contains(github.event.comment.body, 'I hereby sign the CLA')) ||
          github.event_name == 'pull_request_target'
        uses: contributor-assistant/github-action@v2.6.1
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          PERSONAL_ACCESS_TOKEN: ${{ steps.app-token.outputs.token }}
        with:
          path-to-document: 'https://github.com/StrangeDaysTech/<repo>/blob/main/CLA.md'
          remote-organization-name: 'StrangeDaysTech'
          remote-repository-name: 'cla-registry'
          branch: 'main'
          path-to-signatures: '<repo>/signatures/version1/cla.json'
          custom-pr-sign-comment: 'I have read the CLA Document and I hereby sign the CLA'
          allowlist: 'dependabot[bot],renovate[bot],github-actions[bot]'
```

Lo único que cambia entre repos son `path-to-document` y `path-to-signatures` (el `<repo>`). La
frase de firma se mantiene igual en todos.

---

## Paso 3 — Verificar

Abre un PR de prueba en el repo adoptante. El bot comentará pidiendo la firma; comenta la frase
exacta:

> I have read the CLA Document and I hereby sign the CLA

Comprueba que el check **CLA Assistant** pasa a verde y que el registro aparece en
`<repo>/signatures/version1/cla.json` de este repo, enriquecido con `cla_version` y `cla_sha256`.
Cierra el PR de prueba sin mergear.

---

## Cambiar la versión del CLA

Si el texto del CLA cambia, se publica una versión nueva: añade `cla/CLA-v2.md`, una entrada `v2` en
`manifest.json` (con su `sha256` y `current_version: "v2"`), crea `signatures/version2/cla.json`
vacío, y en el `cla.yml` del repo cambia `path-to-signatures` a `.../version2/cla.json`. Las firmas
previas conservan su `cla_version`; los colaboradores deben volver a firmar la versión vigente.

## Notas

- La **evidencia primaria** de la firma es el comentario en el PR (autoría, timestamp, `comment_id`
  inmutables en GitHub). El JSON de este repo es el índice verificable que apunta a él.
- No edites los `signatures/**/cla.json` a mano: se gestionan automáticamente.
- Si el CLA es bilingüe, declara en el propio texto cuál es la versión rectora (ver `weft/` como
  ejemplo: español rector + traducción de cortesía en inglés).
