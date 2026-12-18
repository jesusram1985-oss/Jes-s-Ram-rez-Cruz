import { test } from 'node:test'
import assert from 'node:assert/strict'
import { origenDelInforme } from './enlaces.js'

test('sin utm_source el origen es "informe"', () => {
  assert.equal(origenDelInforme(''), 'informe')
})

test('conserva la red social de la que llegó la visita', () => {
  assert.equal(origenDelInforme('?utm_source=instagram'), 'informe-instagram')
})

test('limpia caracteres raros y corta el largo', () => {
  assert.equal(origenDelInforme('?utm_source=<script>tik tok'), 'informe-scripttiktok')
  assert.ok(origenDelInforme('?utm_source=' + 'a'.repeat(80)).length <= 40)
})
