# Pagos en Colombia

Fuente: guías de despliegue de Colombia (fases 2b y 3b del proyecto).

> **Contradicción abierta:** la guía de la fase 2b usa **ePayco + PayPal** y la de la fase 3b
> describe **Wompi**. Falta confirmar cuál quedó en producción. Al confirmarlo, actualizar esta página.

## ePayco + PayPal (fase 2b)

- Clientes en Colombia pagan en pesos con ePayco (PSE, Nequi, Daviplata, tarjeta, efectivo).
- Clientes de otro país pagan en dólares con PayPal (PayPal no cobra en pesos colombianos).
- ePayco confirma en `functions/v1/epayco-confirmacion`: el servidor verifica la firma, vuelve a
  consultar la transacción y solo activa el programa si referencia, monto, moneda y ambiente coinciden.
- PayPal: el servidor crea la orden con el precio de la base y la captura cuando el cliente vuelve.
- El regreso del navegador nunca activa nada; solo pregunta el estado al servidor.

## Wompi (fase 3b)

- Confirma en `functions/v1/wompi-eventos`.
- Wompi admite **una sola URL de eventos por ambiente**: si producción ya tiene la de Shopify,
  no reemplazarla.

## Secretos

Solo en Supabase → Edge Functions → Secrets (nunca en `.env`, código ni chat):
`PAGOS_AMBIENTE`, `PUBLIC_URL`, llaves de ePayco, PayPal o Wompi según el caso.

## Relacionado

- [Moyetos Pro Studios](proyecto.md)
