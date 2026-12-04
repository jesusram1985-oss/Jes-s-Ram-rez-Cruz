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

## Herramientas propias del proyecto (Python)

- `exness_mcp/`: servidor MCP de Exness vía MetaApi, registrado en `.mcp.json`. Necesita
  `METAAPI_TOKEN` y `METAAPI_ACCOUNT_ID`; el trading está desactivado salvo
  `EXNESS_ALLOW_TRADING=true`. Antes de cualquier orden, confirma con el usuario.
- `.claude/skills/clips-virales/`: clips verticales con subtítulos (ffmpeg + faster-whisper).
  Los vídeos generados van en `clips/`, que está en `.gitignore`.
- Entorno: `.venv` con `requirements.txt` y `.claude/skills/clips-virales/requirements.txt`.

## Qué NO se incluyó (a propósito)

- Los hooks de ECC: dependen de scripts de Node del plugin y ralentizan cada acción.
- Reglas de otros lenguajes: si el proyecto cambia de stack, copiar
  `rules/<lenguaje>` del repo de ECC a `.claude/rules/`.
