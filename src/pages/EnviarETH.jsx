import { useState } from 'react'
import { ethers } from 'ethers'
import { importarPorChavePrivada, validarEndereco } from '../utils/carteira.js'
import { montarTxETH, calcularCustoGas } from '../utils/transacao.js'

const REDES = [
  { id: 1, nome: 'Ethereum Mainnet', rpc: 'https://eth.llamarpc.com' },
  { id: 11155111, nome: 'Sepolia Testnet', rpc: 'https://rpc.sepolia.org' },
  { id: 137, nome: 'Polygon', rpc: 'https://polygon-rpc.com' },
]

export default function EnviarETH() {
  const [chavePrivada, setChavePrivada] = useState('')
  const [para, setPara] = useState('')
  const [valor, setValor] = useState('')
  const [gasPrice, setGasPrice] = useState('20')
  const [rede, setRede] = useState(REDES[1])
  const [status, setStatus] = useState(null)
  const [txHash, setTxHash] = useState('')
  const [enviando, setEnviando] = useState(false)

  const custoEstimado = gasPrice
    ? calcularCustoGas(21000n, ethers.parseUnits(gasPrice, 'gwei'))
    : '—'

  const enderecoValido = validarEndereco(para)
  const valorValido = valor && !isNaN(parseFloat(valor)) && parseFloat(valor) > 0

  async function handleEnviar() {
    setStatus(null)
    setTxHash('')
    setEnviando(true)
    try {
      const provider = new ethers.JsonRpcProvider(rede.rpc)
      const wallet = importarPorChavePrivada(chavePrivada.trim()).connect(provider)
      const tx = await wallet.sendTransaction({
        to: para,
        value: ethers.parseEther(valor),
        gasPrice: ethers.parseUnits(gasPrice, 'gwei'),
      })
      setTxHash(tx.hash)
      setStatus({ tipo: 'sucesso', msg: 'Transação enviada! Aguardando confirmação...' })
      await tx.wait()
      setStatus({ tipo: 'sucesso', msg: '✅ Transação confirmada na blockchain!' })
    } catch (e) {
      setStatus({ tipo: 'erro', msg: e.message })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">📤 Enviar ETH</h1>
        <p className="text-gray-400 mt-1 text-sm">Assine e envie transações diretamente da sua carteira.</p>
      </div>

      <div className="card space-y-4">
        {/* Rede */}
        <div>
          <label className="label">Rede</label>
          <select
            value={rede.id}
            onChange={e => setRede(REDES.find(r => r.id === Number(e.target.value)))}
            className="input-field"
          >
            {REDES.map(r => (
              <option key={r.id} value={r.id}>{r.nome}</option>
            ))}
          </select>
        </div>

        {/* Chave privada */}
        <div>
          <label className="label">Sua Chave Privada</label>
          <input
            type="password"
            placeholder="0x..."
            value={chavePrivada}
            onChange={e => setChavePrivada(e.target.value)}
            className="input-field font-mono"
          />
        </div>

        {/* Destinatário */}
        <div>
          <label className="label">Endereço Destinatário</label>
          <input
            placeholder="0x..."
            value={para}
            onChange={e => setPara(e.target.value)}
            className={`input-field font-mono ${para && !enderecoValido ? 'border-eth-red' : para && enderecoValido ? 'border-eth-green' : ''}`}
          />
          {para && !enderecoValido && <p className="text-xs text-eth-red mt-1">Endereço inválido</p>}
        </div>

        {/* Valor */}
        <div>
          <label className="label">Valor (ETH)</label>
          <input
            type="number"
            placeholder="0.01"
            min="0"
            step="0.001"
            value={valor}
            onChange={e => setValor(e.target.value)}
            className="input-field"
          />
        </div>

        {/* Gas */}
        <div>
          <label className="label">Gas Price (Gwei)</label>
          <input
            type="number"
            min="1"
            value={gasPrice}
            onChange={e => setGasPrice(e.target.value)}
            className="input-field"
          />
          <p className="text-xs text-gray-500 mt-1">
            Custo estimado: <span className="text-gray-300">{custoEstimado} ETH</span>
          </p>
        </div>

        {/* Resumo */}
        {enderecoValido && valorValido && (
          <div className="bg-eth-dark rounded-lg p-3 text-sm space-y-1 border border-eth-border">
            <p className="text-gray-400 font-medium mb-2">📋 Resumo da Transação</p>
            <div className="flex justify-between"><span className="text-gray-500">Para:</span><code className="mono text-xs">{para.slice(0,10)}...{para.slice(-6)}</code></div>
            <div className="flex justify-between"><span className="text-gray-500">Valor:</span><span className="text-white">{valor} ETH</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Gas:</span><span className="text-white">{gasPrice} Gwei</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Taxa:</span><span className="text-yellow-300">~{custoEstimado} ETH</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Rede:</span><span className="text-white">{rede.nome}</span></div>
          </div>
        )}

        {status && (
          <div className={`rounded-lg px-3 py-2 text-sm ${
            status.tipo === 'sucesso' ? 'bg-green-900/30 border border-eth-green/50 text-eth-green' : 'bg-red-900/30 border border-eth-red/50 text-eth-red'
          }`}>
            {status.msg}
            {txHash && (
              <p className="mt-1 text-xs">
                Hash: <code className="mono">{txHash}</code>
              </p>
            )}
          </div>
        )}

        <button
          onClick={handleEnviar}
          disabled={enviando || !chavePrivada || !enderecoValido || !valorValido}
          className="btn-primary w-full py-3"
        >
          {enviando ? '⏳ Enviando...' : '📤 Assinar e Enviar'}
        </button>
      </div>
    </div>
  )
}
