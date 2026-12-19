# Herramientas de IA del flujo de trabajo

| Herramienta | Dónde vive | Para qué | Comando |
|---|---|---|---|
| ECC | `.claude/` del repo | Plan, TDD, revisión, seguridad | `/plan`, `/code-review`, `/security-scan` |
| grill-me (Matt Pocock) | `.claude/skills/grill-me` | Preguntas a fondo antes de construir | `/grill-me` |
| LLM Wiki (Karpathy) | `docs/wiki/` | Memoria del proyecto entre sesiones | "ingiere esta fuente", "lint de la wiki" |
| gstack (Garry Tan) | `~/.claude/skills/gstack` en el PC | Revisión, QA en navegador, PR con evidencia | `/office-hours`, `/review`, `/qa`, `/gstack-ship`, `/careful` |

## Orden sugerido para una función nueva

1. `/grill-me` para aclarar qué se construye.
2. `/plan` (ECC) para las fases.
3. TDD con `tdd-workflow`.
4. `/review` (gstack) o `/code-review` (ECC) antes del commit.
5. `/qa` (gstack) contra la web local o de pruebas.
6. Anotar en la wiki lo que se decidió.

## Notas

- gstack solo existe en el PC. En sesiones en la nube no está.
- gstack tiene apagada la revisión con un segundo modelo, para que el código no salga a otro servicio.
- pstack (Lauren Tan, Cursor) se evaluó y se dejó para después: repite lo que hacen gstack y ECC.

## Fuentes

- grill-me: https://github.com/mattpocock/skills (MIT)
- LLM Wiki: https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f
- gstack: https://github.com/garrytan/gstack (MIT)

## Protector de comandos de gstack (apagado en el PC)

- El 19-12-2026 Jesús apagó el protector en el PC (`gstack-config set destructive_guard off`).
- En Windows el revisor no lograba arrancar, así que pedía confirmación en cada comando, aun los inofensivos.
- La app de Claude sigue pidiendo permiso antes de correr comandos.
- Si se arregla el revisor en Windows, se puede volver a prender con `gstack-config set destructive_guard on`.
