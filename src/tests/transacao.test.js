import { describe, it, expect } from 'vitest'
import { ethers } from 'ethers'
import {
  montarTxETH,
  weiParaGwei,
  gweiParaWei,
  calcularCustoGas,
  assinarTransacaoOffline,
} from '../utils/transacao.js'
import { importarPorChavePrivada } from '../utils/carteira.js'

const PK = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'
const ENDERECO = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266'

describe('montarTxETH', () => {
  it('monta transação com valor correto em wei', () => {
    const tx = montarTxETH(ENDERECO, '1.0')
    expect(tx.value).toBe(ethers.parseEther('1.0'))
  })

  it('define gasLimit padrão de 21000', () => {
    const tx = montarTxETH(ENDERECO, '0.1')
    expect(tx.gasLimit).toBe(21000n)
  })

  it('define data como 0x por padrão', () => {
    const tx = montarTxETH(ENDERECO, '0.1')
    expect(tx.data).toBe('0x')
  })

  it('aceita gasPrice customizado', () => {
    const tx = montarTxETH(ENDERECO, '0.1', { gasPrice: '50' })
    expect(tx.gasPrice).toBe(ethers.parseUnits('50', 'gwei'))
  })

  it('aceita nonce e chainId customizados', () => {
    const tx = montarTxETH(ENDERECO, '0.1', { nonce: 5, chainId: 1 })
    expect(tx.nonce).toBe(5)
    expect(tx.chainId).toBe(1)
  })
})

describe('weiParaGwei / gweiParaWei', () => {
  it('converte 1 gwei = 1e9 wei', () => {
    expect(weiParaGwei(1_000_000_000n)).toBe('1.0')
  })

  it('converte 20 gwei para wei', () => {
    expect(gweiParaWei(20)).toBe(20_000_000_000n)
  })

  it('conversão é reversível', () => {
    const gwei = '15'
    const wei = gweiParaWei(gwei)
    expect(weiParaGwei(wei)).toBe('15.0')
  })
})

describe('calcularCustoGas', () => {
  it('calcula custo correto para 21000 gas a 20 gwei', () => {
    const custo = calcularCustoGas(21000n, ethers.parseUnits('20', 'gwei'))
    expect(custo).toBe('0.00042')
  })

  it('retorna string em ETH', () => {
    const custo = calcularCustoGas(21000n, ethers.parseUnits('1', 'gwei'))
    expect(typeof custo).toBe('string')
    expect(custo).toContain('0.000021')
  })
})

describe('assinarTransacaoOffline', () => {
  it('assina transação e retorna hex válido', async () => {
    const wallet = importarPorChavePrivada(PK)
    const tx = {
      to: ENDERECO,
      value: ethers.parseEther('0.01'),
      gasLimit: 21000n,
      gasPrice: ethers.parseUnits('20', 'gwei'),
      nonce: 0,
      chainId: 11155111,
      data: '0x',
    }
    const assinada = await assinarTransacaoOffline(wallet, tx)
    expect(assinada).toMatch(/^0x[0-9a-fA-F]+$/)
  })

  it('transação assinada pode ser decodificada', async () => {
    const wallet = importarPorChavePrivada(PK)
    const tx = {
      to: ENDERECO,
      value: ethers.parseEther('0.05'),
      gasLimit: 21000n,
      gasPrice: ethers.parseUnits('10', 'gwei'),
      nonce: 1,
      chainId: 1,
      data: '0x',
    }
    const assinada = await assinarTransacaoOffline(wallet, tx)
    const decoded = ethers.Transaction.from(assinada)
    expect(decoded.to?.toLowerCase()).toBe(ENDERECO.toLowerCase())
    expect(decoded.value).toBe(ethers.parseEther('0.05'))
    expect(decoded.nonce).toBe(1)
  })

  it('assinaturas diferentes para nonces diferentes', async () => {
    const wallet = importarPorChavePrivada(PK)
    const base = { to: ENDERECO, value: ethers.parseEther('0.01'), gasLimit: 21000n, gasPrice: ethers.parseUnits('20', 'gwei'), chainId: 1, data: '0x' }
    const tx1 = await assinarTransacaoOffline(wallet, { ...base, nonce: 0 })
    const tx2 = await assinarTransacaoOffline(wallet, { ...base, nonce: 1 })
    expect(tx1).not.toBe(tx2)
  })
})
