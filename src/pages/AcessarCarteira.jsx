import { useState } from 'react'
import { importarPorChavePrivada, importarPorMnemonic, importarKeystore, abreviarEndereco } from '../utils/carteira.js'

const METODOS = [
  { id: 'pk', label: '🔑 Chave Privada' },
  { id: 'mnemonic', label: '📝 Mnemônico' },
  { id: 'keystore', label: '🔐 Keystore JSON' },
]

export default function AcessarCarteira() {
  const [metodo, setMetodo] = useState('pk')
  const [input, setInput] = useState('')
  const [senha, setSenha] = useState('')
  const [carteira, setCarteira] = useState(null)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function handleAcessar() {
    setErro('')
    setCarteira(null)
    setCarregando(true)
    try {
      let wallet
      if (metodo === 'pk') {
        wallet = importarPorChavePrivada(input.trim())
      } else if (metodo === 'mnemonic') {
        wallet = importarPorMnemonic(input.trim())
      } else {
        wallet = await importarKeystore(input.trim(), senha)
      }
      setCarteira({ address: wallet.address, privateKey: wallet.privateKey })
    } catch (e) {
      setErro(e.message.includes('invalid') || e.message.includes('bad') || e.message.includes('wrong')
        ? 'Dados inválidos ou senha incorreta. Verifique e tente novamente.'
        : e.message)
    } finally {
      setCarregando(false)
    }
  }

  function handleArquivo(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setInput(ev.target.result)
    reader.readAsText(file)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">🔓 Acessar Carteira</h1>
        <p className="text-gray-400 mt-1 text-sm">Importe sua carteira existente para assinar transações.</p>
      </div>

      {/* Seletor de método */}
      <div className="flex gap-2">
        {METODOS.map(m => (
          <button
            key={m.id}
            onClick={() => { setMetodo(m.id); setInput(''); setSenha(''); setCarteira(null); setErro('') }}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
              metodo === m.id ? 'bg-eth-blue text-white' : 'bg-eth-card border border-eth-border text-gray-400 hover:text-white'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="card space-y-4">
        {metodo === 'pk' && (
          <div>
            <label className="label">Chave Privada (64 hex)</label>
            <input
              type="password"
              placeholder="0x..."
              value={input}
              onChange={e => setInput(e.target.value)}
              className="input-field font-mono"
            />
          </div>
        )}

        {metodo === 'mnemonic' && (
          <div>
            <label className="label">Frase Mnemônica (12 ou 24 palavras)</label>
            <textarea
              placeholder="palavra1 palavra2 palavra3 ..."
              value={input}
              onChange={e => setInput(e.target.value)}
              rows={3}
              className="input-field font-mono resize-none"
            />
          </div>
        )}

        {metodo === 'keystore' && (
          <div className="space-y-3">
            <div>
              <label className="label">Arquivo Keystore JSON</label>
              <input type="file" accept=".json" onChange={handleArquivo} className="input-field text-sm" />
            </div>
            {input && (
              <textarea readOnly value={input} rows={3} className="input-field font-mono text-xs text-gray-500 resize-none" />
            )}
            <div>
              <label className="label">Senha do Keystore</label>
              <input
                type="password"
                placeholder="Sua senha"
                value={senha}
                onChange={e => setSenha(e.target.value)}
                className="input-field"
              />
            </div>
          </div>
        )}

        {erro && (
          <div className="bg-red-900/30 border border-eth-red/50 rounded-lg px-3 py-2 text-sm text-eth-red">
            ❌ {erro}
          </div>
        )}

        <button onClick={handleAcessar} disabled={carregando || !input} className="btn-primary w-full">
          {carregando ? '⏳ Carregando...' : '🔓 Desbloquear Carteira'}
        </button>
      </div>

      {carteira && (
        <div className="card border-eth-green/30 space-y-3">
          <div className="flex items-center gap-2">
            <span className="badge-green">✅ Carteira carregada</span>
          </div>
          <div>
            <p className="label">Endereço</p>
            <code className="mono text-eth-green">{carteira.address}</code>
          </div>
          <div className="bg-yellow-900/20 border border-yellow-700/30 rounded-lg p-3 text-xs text-yellow-400">
            ⚠️ Sua chave privada está apenas na memória do navegador. Feche esta aba quando terminar.
          </div>
        </div>
      )}
    </div>
  )
}
