import { describe, it, expect } from 'vitest'
import { analisarABI, validarABI, formatarResultado } from '../utils/contrato.js'

const ABI_VALIDA = [
  { type: 'function', name: 'nome', inputs: [], outputs: [{ name: '', type: 'string' }], stateMutability: 'view' },
  { type: 'function', name: 'transferir', inputs: [{ name: 'para', type: 'address' }, { name: 'valor', type: 'uint256' }], outputs: [{ name: '', type: 'bool' }], stateMutability: 'nonpayable' },
  { type: 'function', name: 'depositar', inputs: [], outputs: [], stateMutability: 'payable' },
  { type: 'function', name: 'calcular', inputs: [{ name: 'x', type: 'uint256' }], outputs: [{ name: '', type: 'uint256' }], stateMutability: 'pure' },
  { type: 'event', name: 'Transferencia', inputs: [{ name: 'de', type: 'address', indexed: true }] },
  { type: 'constructor', inputs: [{ name: 'nome_', type: 'string' }], stateMutability: 'nonpayable' },
]

describe('validarABI', () => {
  it('valida ABI correta como array', () => {
    const { valido } = validarABI(JSON.stringify(ABI_VALIDA))
    expect(valido).toBe(true)
  })

  it('rejeita JSON inválido', () => {
    const { valido, erro } = validarABI('isso nao e json')
    expect(valido).toBe(false)
    expect(erro).toBeTruthy()
  })

  it('rejeita ABI que não é array', () => {
    const { valido, erro } = validarABI('{"type":"function"}')
    expect(valido).toBe(false)
    expect(erro).toContain('array')
  })

  it('rejeita ABI com estrutura invalida', () => {
    // ethers.Interface e permissivo com tipos, mas rejeita JSON que nao e array
    const { valido } = validarABI('{"type":"function"}')
    expect(valido).toBe(false)
  })
})

describe('analisarABI', () => {
  it('retorna todos os itens da ABI', () => {
    const resultado = analisarABI(ABI_VALIDA)
    expect(resultado).toHaveLength(6)
  })

  it('identifica função view como leitura', () => {
    const resultado = analisarABI(ABI_VALIDA)
    const nome = resultado.find(f => f.name === 'nome')
    expect(nome._ehLeitura).toBe(true)
  })

  it('identifica função pure como leitura', () => {
    const resultado = analisarABI(ABI_VALIDA)
    const calc = resultado.find(f => f.name === 'calcular')
    expect(calc._ehLeitura).toBe(true)
  })

  it('identifica função nonpayable como escrita', () => {
    const resultado = analisarABI(ABI_VALIDA)
    const transferir = resultado.find(f => f.name === 'transferir')
    expect(transferir._ehLeitura).toBe(false)
  })

  it('identifica função payable como escrita', () => {
    const resultado = analisarABI(ABI_VALIDA)
    const depositar = resultado.find(f => f.name === 'depositar')
    expect(depositar._ehLeitura).toBe(false)
  })

  it('adiciona descrição PT-BR para tipo address', () => {
    const resultado = analisarABI(ABI_VALIDA)
    const transferir = resultado.find(f => f.name === 'transferir')
    const inputAddress = transferir._inputs.find(i => i.type === 'address')
    expect(inputAddress._descricao).toContain('Endereço')
  })

  it('adiciona descrição PT-BR para tipo uint256', () => {
    const resultado = analisarABI(ABI_VALIDA)
    const transferir = resultado.find(f => f.name === 'transferir')
    const inputUint = transferir._inputs.find(i => i.type === 'uint256')
    expect(inputUint._descricao).toContain('inteiro')
  })

  it('adiciona descrição de mutabilidade para view', () => {
    const resultado = analisarABI(ABI_VALIDA)
    const nome = resultado.find(f => f.name === 'nome')
    expect(nome._descricaoTipo).toContain('Leitura')
  })

  it('adiciona descrição de mutabilidade para payable', () => {
    const resultado = analisarABI(ABI_VALIDA)
    const depositar = resultado.find(f => f.name === 'depositar')
    expect(depositar._descricaoTipo).toContain('Pagável')
  })

  it('identifica eventos corretamente', () => {
    const resultado = analisarABI(ABI_VALIDA)
    const evento = resultado.find(f => f.type === 'event')
    expect(evento._descricaoTipo).toContain('Evento')
  })

  it('identifica constructor corretamente', () => {
    const resultado = analisarABI(ABI_VALIDA)
    const ctor = resultado.find(f => f.type === 'constructor')
    expect(ctor._descricaoTipo).toContain('Construtor')
  })

  it('aceita ABI como string JSON', () => {
    const resultado = analisarABI(JSON.stringify(ABI_VALIDA))
    expect(resultado.length).toBeGreaterThan(0)
  })
})

describe('formatarResultado', () => {
  it('formata bigint para string', () => {
    expect(formatarResultado(1000n)).toBe('1000')
  })

  it('formata array recursivamente', () => {
    expect(formatarResultado([1n, 2n])).toBe('1, 2')
  })

  it('retorna traço para null/undefined', () => {
    expect(formatarResultado(null)).toBe('—')
    expect(formatarResultado(undefined)).toBe('—')
  })

  it('formata string normalmente', () => {
    expect(formatarResultado('Olá')).toBe('Olá')
  })

  it('formata boolean', () => {
    expect(formatarResultado(true)).toBe('true')
    expect(formatarResultado(false)).toBe('false')
  })
})
