import '@testing-library/jest-dom'
import { webcrypto } from 'node:crypto'

// Para o ambiente jsdom, garante que crypto.getRandomValues esta disponivel
if (typeof globalThis.crypto === 'undefined' || typeof globalThis.crypto.getRandomValues !== 'function') {
  Object.defineProperty(globalThis, 'crypto', {
    value: webcrypto,
    configurable: true,
    writable: true,
  })
}
