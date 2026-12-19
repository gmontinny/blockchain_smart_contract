import { useState } from 'react'
import { ethers } from 'ethers'
import { importarPorChavePrivada, validarEndereco } from '../utils/carteira.js'
import { assinarTransacaoOffline, enviarTransacaoAssinada } from '../utils/transacao.js'

export default function TransacaoOffline() {
  const [etapa, setEtapa] = useState(1)

  // Etapa 1 — Assinar
  const [chavePrivada, setChavePrivada] = useState('')
  const [para, setPara] = useState('')
  const [valor, setValor] = useState('')
  const [gasPrice, setGasPrice] = useState('20')
  const [gasLimit, setGasLimit] = useState('21000')
  const [nonce, setNonce] = useState('')
  const [chainId, setChainId] = useState('11155111')
  const [txAssinada, setTxAssinada] = useState('')
  const [erroAssinar, setErroAssinar] = useState('')

  // Etapa 2 — Broadcast
  const [rpcUrl, setRpcUrl] = useState('https://rpc.sepolia.org')
  const [txInput, setTxInput] = useState('')
  const [txHash, setTxHash] = useState('')
  const [erroBroadcast, setErroBroadcast] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function handleAssinar() {
    setErroAssinar('')
    try {
      const wallet = importarPorChavePrivada(chavePrivada.trim())
      const tx = {
        to: para,
        value: ethers.parseEther(valor),
        gasLimit: BigInt(gasLimit),
        gasPrice: ethers.parseUnits(gasPrice, 'gwei'),
        nonce: Number(nonce),
        chainId: Number(chainId),
        data: '0x',
      }
      const assinada = await assinarTransacaoOffline(wallet, tx)
      setTxAssinada(assinada)
      setTxInput(assinada)
    } catch (e) {
      setErroAssinar(e.message)
    }
  }

  async function handleBroadcast() {
    setErroBroadcast('')
    setTxHash('')
    setEnviando(true)
    try {
      const provider = new ethers.JsonRpcProvider(rpcUrl)
      const tx = await enviarTransacaoAssinada(txInput.trim(), provider)
      setTxHash(tx.hash)
    } catch (e) {
      setErroBroadcast(e.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">✈️ Transação Offline</h1>
        <p className="text-gray-400 mt-1 text-sm">
          Assine transações sem internet e transmita depois. Ideal para cold wallets.
        </p>
      </div>

      {/* Explicação */}
      <div className="bg-eth-blue/10 border border-eth-blue/30 rounded-xl p-4 text-sm text-blue-300 space-y-1">
        <p className="font-semibold text-white">Como funciona:</p>
        <p>1. <strong>Offline:</strong> Assine a transação com sua chave privada (sem internet)</p>
        <p>2. <strong>Online:</strong> Copie a transação assinada e transmita para a rede</p>
        <p className="text-xs text-blue-400 mt-1">Sua chave privada nunca precisa tocar um dispositivo conectado à internet.</p>
      </div>

      {/* Seletor de etapa */}
      <div className="flex gap-2">
        {[
          { n: 1, label: '✍️ Etapa 1 — Assinar' },
          { n: 2, label: '📡 Etapa 2 — Transmitir' },
        ].map(({ n, label }) => (
          <button key={n} onClick={() => setEtapa(n)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${etapa === n ? 'bg-eth-blue text-white' : 'bg-eth-card border border-eth-border text-gray-400 hover:text-white'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Etapa 1 */}
      {etapa === 1 && (
        <div className="card space-y-4">
          <p className="text-sm font-medium text-white">Preencha os dados da transação (pode ser feito offline)</p>

          <div>
            <label className="label">Chave Privada</label>
            <input type="password" placeholder="0x..." value={chavePrivada} onChange={e => setChavePrivada(e.target.value)} className="input-field font-mono" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Chain ID</label>
              <input placeholder="11155111 = Sepolia" value={chainId} onChange={e => setChainId(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label">Nonce</label>
              <input type="number" placeholder="0" value={nonce} onChange={e => setNonce(e.target.value)} className="input-field" />
            </div>
          </div>

          <div>
            <label className="label">Endereço Destinatário</label>
            <input placeholder="0x..." value={para} onChange={e => setPara(e.target.value)} className={`input-field font-mono ${para && !validarEndereco(para) ? 'border-eth-red' : ''}`} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Valor (ETH)</label>
              <input type="number" placeholder="0.01" value={valor} onChange={e => setValor(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label">Gas Price (Gwei)</label>
              <input type="number" placeholder="20" value={gasPrice} onChange={e => setGasPrice(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label">Gas Limit</label>
              <input type="number" placeholder="21000" value={gasLimit} onChange={e => setGasLimit(e.target.value)} className="input-field" />
            </div>
          </div>

          {erroAssinar && <p className="text-xs text-eth-red">❌ {erroAssinar}</p>}

          <button
            onClick={handleAssinar}
            disabled={!chavePrivada || !para || !valor || !nonce || !chainId}
            className="btn-primary w-full"
          >
            ✍️ Assinar Transação (Offline)
          </button>

          {txAssinada && (
            <div className="space-y-2">
              <label className="label">Transação Assinada (hex)</label>
              <textarea readOnly value={txAssinada} rows={5} className="input-field font-mono text-xs text-eth-green resize-none" />
              <div className="flex gap-2">
                <button onClick={() => navigator.clipboard.writeText(txAssinada)} className="btn-secondary text-sm flex-1">
                  📋 Copiar
                </button>
                <button onClick={() => setEtapa(2)} className="btn-primary text-sm flex-1">
                  📡 Ir para Transmissão →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Etapa 2 */}
      {etapa === 2 && (
        <div className="card space-y-4">
          <p className="text-sm font-medium text-white">Transmita a transação assinada para a rede (requer internet)</p>

          <div>
            <label className="label">URL do RPC</label>
            <input placeholder="https://rpc.sepolia.org" value={rpcUrl} onChange={e => setRpcUrl(e.target.value)} className="input-field font-mono text-sm" />
          </div>

          <div>
            <label className="label">Transação Assinada (hex)</label>
            <textarea
              placeholder="0x02f8..."
              value={txInput}
              onChange={e => setTxInput(e.target.value)}
              rows={5}
              className="input-field font-mono text-xs resize-none"
            />
          </div>

          {erroBroadcast && <p className="text-xs text-eth-red">❌ {erroBroadcast}</p>}

          {txHash && (
            <div className="bg-green-900/20 border border-eth-green/30 rounded-lg p-3 text-sm text-eth-green">
              ✅ Transmitida! Hash: <code className="mono text-xs">{txHash}</code>
            </div>
          )}

          <button onClick={handleBroadcast} disabled={enviando || !txInput || !rpcUrl} className="btn-primary w-full">
            {enviando ? '⏳ Transmitindo...' : '📡 Transmitir para a Rede'}
          </button>
        </div>
      )}
    </div>
  )
}
