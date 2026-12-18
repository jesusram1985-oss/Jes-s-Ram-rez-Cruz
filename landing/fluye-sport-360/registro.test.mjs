import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validarRegistro, normalizarRegistro, mensajeWhatsApp } from './registro.js'

const valido = {
  nombre: 'Ana Pérez',
  correo: 'ana@ejemplo.com',
  whatsapp: '+57 300 123 4567',
  equipo: 'Atlético Nacional',
  precio: '14900',
  consentimiento: true,
}

test('acepta un registro completo y válido', () => {
  assert.deepEqual(validarRegistro(valido), {})
})

test('exige nombre de al menos 2 letras', () => {
  assert.ok(validarRegistro({ ...valido, nombre: ' a ' }).nombre)
})

test('rechaza un correo mal escrito', () => {
  assert.ok(validarRegistro({ ...valido, correo: 'ana@' }).correo)
})

test('el WhatsApp es opcional, pero si viene debe tener entre 7 y 15 dígitos', () => {
  assert.equal(validarRegistro({ ...valido, whatsapp: '' }).whatsapp, undefined)
  assert.ok(validarRegistro({ ...valido, whatsapp: '12' }).whatsapp)
})

test('sin autorización de datos (Ley 1581) no se registra', () => {
  assert.ok(validarRegistro({ ...valido, consentimiento: false }).consentimiento)
})

test('rechaza un precio que no está en las opciones', () => {
  assert.ok(validarRegistro({ ...valido, precio: '999' }).precio)
})

test('normaliza: recorta espacios, correo en minúsculas y no muta el original', () => {
  const entrada = { ...valido, nombre: '  Ana  ', correo: ' ANA@Ejemplo.com ' }
  const salida = normalizarRegistro(entrada)
  assert.equal(salida.nombre, 'Ana')
  assert.equal(salida.correo, 'ana@ejemplo.com')
  assert.equal(entrada.nombre, '  Ana  ')
})

test('limita los textos largos a 120 caracteres', () => {
  const salida = normalizarRegistro({ ...valido, equipo: 'x'.repeat(500) })
  assert.equal(salida.equipo.length, 120)
})

test('arma el enlace de WhatsApp con el mensaje codificado', () => {
  const url = mensajeWhatsApp(normalizarRegistro(valido), '18096615720')
  assert.ok(url.startsWith('https://wa.me/18096615720?text='))
  const texto = decodeURIComponent(url.split('text=')[1])
  assert.match(texto, /Ana Pérez/)
  assert.match(texto, /Atlético Nacional/)
})
