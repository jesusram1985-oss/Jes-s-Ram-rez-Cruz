# CLAUDE.md

Este repo usa una selección de **ECC (Everything Claude Code)**, copiada de
[affaan-m/ECC](https://github.com/affaan-m/ECC) en el commit `4adeee6` (v2.2.3, licencia MIT).
Todo vive en `.claude/`: agentes, comandos, skills y reglas.

**Stack por defecto: TypeScript/JavaScript para web.** Reglas en `.claude/rules/common`,
`.claude/rules/typescript` y `.claude/rules/web` (estas dos solo se aplican a archivos
`.ts`, `.tsx`, `.js`, `.jsx`, etc.).

## Flujo de trabajo

1. `/plan <qué quieres construir>`: plan por fases. No se toca código hasta que lo apruebes.
2. Implementar con TDD (skill `tdd-workflow`, agente `tdd-guide`): primero el test, luego el código.
3. `/code-review`: revisión de los cambios antes de hacer commit.
4. `/security-scan` cuando haya auth, entradas de usuario, secretos o APIs.
5. `/build-fix` si algo no compila o fallan los tests.
6. `/pr` para abrir el pull request.

Durante sesiones largas: `/checkpoint`, `/save-session` y `/resume-session`.
Para guardar lo aprendido del proyecto: `/learn`.

## Agentes disponibles

planner, architect, code-explorer, code-reviewer, security-reviewer, tdd-guide,
build-error-resolver, refactor-cleaner, doc-updater, e2e-runner,
silent-failure-hunter, performance-optimizer, typescript-reviewer.

## Qué NO se incluyó (a propósito)

- Los hooks de ECC: dependen de scripts de Node del plugin y ralentizan cada acción.
- Reglas de otros lenguajes: si el proyecto cambia de stack, copiar
  `rules/<lenguaje>` del repo de ECC a `.claude/rules/`.

## grill-me (Matt Pocock)

`/grill-me` hace una entrevista a fondo antes de construir algo: preguntas numeradas por rondas,
cada una con una respuesta recomendada, hasta que no quede nada asumido. Úsalo antes de `/plan`.
Copiado de [mattpocock/skills](https://github.com/mattpocock/skills) en el commit `61703f8`
(licencia MIT, en `.claude/MATTPOCOCK-LICENSE`). Son dos skills: `grill-me` y `grilling`.

## Wiki del proyecto (patrón LLM Wiki de Karpathy)

`docs/wiki/` es la memoria del proyecto. Claude la escribe y la mantiene; la persona la lee.

- `docs/wiki/fuentes/`: documentos originales. Se leen, nunca se editan.
- `docs/wiki/paginas/`: páginas que escribe Claude, enlazadas entre sí.
- `docs/wiki/index.md`: catálogo, una línea por página. Léelo primero para responder.
- `docs/wiki/log.md`: bitácora, solo se agrega al final, con `## [AAAA-MM-DD] tipo | título`.

Operaciones:

- **Ingesta**: al recibir una fuente, guárdala en `fuentes/`, resume lo importante,
  actualiza o crea las páginas afectadas, actualiza `index.md` y agrega una entrada en `log.md`.
- **Consulta**: responde desde la wiki citando páginas. Si la respuesta vale la pena, guárdala como página.
- **Lint**: busca contradicciones, datos viejos, páginas sin enlaces y conceptos sin página.
- Al terminar una fase o tomar una decisión, anótala en la wiki.
- Nunca guardes en la wiki llaves, contraseñas, tokens ni datos personales de clientes.

Fuente del patrón: https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f

## gstack (Garry Tan), solo en el PC

Instalado de forma global en `~/.claude/skills/gstack`, no en el repo, así que no existe en sesiones
en la nube. Comandos: `/office-hours`, `/autoplan`, `/review`, `/qa`, `/gstack-ship`, `/careful`,
`/freeze`, `/unfreeze`.
La revisión con un segundo modelo está apagada para que el código no salga a otro servicio.
Ver `docs/wiki/paginas/herramientas-ia.md` para saber cuándo usar gstack y cuándo ECC.
