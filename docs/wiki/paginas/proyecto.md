# Moyetos Pro Studios

App de entrenamiento y gestión de un estudio (clientes, programas, pagos, club,
citas, portal del cliente) en **TypeScript**, web con Vite y móvil con **Capacitor**.
Backend en **Supabase** (base de datos y Edge Functions) y web en **Vercel**.

## Países

El mismo código sirve a varios países, con app y base de datos aparte por país.
Se elige con `VITE_PAIS` (por ejemplo `CO`). Ver [Pagos en Colombia](pagos-colombia.md).

## Idiomas

La interfaz está en español, inglés y portugués (`src/lib/i18n/es|en|pt`).

## Reglas del proyecto

- `npm audit` en 0 vulnerabilidades y TypeScript sin errores.
- Trabajo por fases, con pruebas de cada fase.
- Pedir aprobación antes de editar configuración, hacer push o abrir un PR.
- Nunca poner secretos en `.env`, en el código ni en un chat.

## Relacionado

- [Herramientas de IA](herramientas-ia.md)
