import { useState } from 'react'
import { gerarCarteira, exportarKeystore, importarPorChavePrivada } from '../utils/carteira.js'

export default function CarteiraNova() {
  const [carteira, setCarteira] = useState(null)
  const [senha, setSenha] = useState('')
  const [keystore, setKeystore] = useState('')
  const [gerando, setGerando] = useState(false)
  const [gerandoKs, setGerandoKs] = useState(false)
  const [mostrarChave, setMostrarChave] = useState(false)
  const [copiado, setCopiado] = useState('')

  async function handleGerar() {
    setGerando(true)
    setKeystore('')
    setSenha('')
    setMostrarChave(false)
    await new Promise(r => setTimeout(r, 50))
    setCarteira(gerarCarteira())
    setGerando(false)
  }

  async function handleGerarKeystore() {
    if (!senha || senha.length < 8) return
    setGerandoKs(true)
    try {
      const wallet = importarPorChavePrivada(carteira.privateKey)
      const ks = await exportarKeystore(wallet, senha)
      setKeystore(ks)
    } finally {
      setGerandoKs(false)
    }
  }

  function copiar(texto, chave) {
    navigator.clipboard.writeText(texto)
    setCopiado(chave)
    setTimeout(() => setCopiado(''), 2000)
  }

  function baixarKeystore() {
    const blob = new Blob([keystore], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `keystore-${carteira.address.slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">🔑 Criar Nova Carteira</h1>
        <p className="text-gray-400 mt-1 text-sm">
          Gera uma carteira Ethereum diretamente no seu navegador. Nenhum dado é enviado para servidores.
        </p>
      </div>

      <button onClick={handleGerar} disabled={gerando} className="btn-primary w-full py-3 text-base">
        {gerando ? '⏳ Gerando...' : '✨ Gerar Nova Carteira'}
      </button>

      {carteira && (
        <div className="space-y-4">
          {/* Endereço */}
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="label mb-0">Endereço Público</span>
              <span className="badge-green">Seguro para compartilhar</span>
            </div>
            <div className="flex items-center gap-2">
              <code className="mono flex-1 bg-eth-dark px-3 py-2 rounded-lg text-eth-green">
                {carteira.address}
              </code>
              <button onClick={() => copiar(carteira.address, 'address')} className="btn-secondary text-xs px-3">
                {copiado === 'address' ? '✅' : '📋'}
              </button>
            </div>
          </div>

          {/* Chave Privada */}
          <div className="card border-eth-red/30">
            <div className="flex items-center justify-between mb-2">
              <span className="label mb-0">Chave Privada</span>
              <span className="badge-red">⚠️ NUNCA compartilhe</span>
            </div>
            <div className="flex items-center gap-2">
              <code className="mono flex-1 bg-eth-dark px-3 py-2 rounded-lg text-eth-red">
                {mostrarChave ? carteira.privateKey : '•'.repeat(64)}
              </code>
              <button onClick={() => setMostrarChave(v => !v)} className="btn-secondary text-xs px-3">
                {mostrarChave ? '🙈' : '👁️'}
              </button>
              <button onClick={() => copiar(carteira.privateKey, 'pk')} className="btn-secondary text-xs px-3">
                {copiado === 'pk' ? '✅' : '📋'}
              </button>
            </div>
          </div>

          {/* Mnemônico */}
          {carteira.mnemonic && (
            <div className="card border-yellow-700/50">
              <div className="flex items-center justify-between mb-2">
                <span className="label mb-0">Frase Mnemônica (12 palavras)</span>
                <span className="badge-yellow">⚠️ Guarde offline</span>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {carteira.mnemonic.split(' ').map((palavra, i) => (
                  <div key={i} className="bg-eth-dark rounded px-2 py-1 text-sm flex gap-2">
                    <span className="text-gray-500 w-5 text-right">{i + 1}.</span>
                    <span className="text-yellow-300 font-mono">{palavra}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => copiar(carteira.mnemonic, 'mnemonic')} className="btn-secondary text-xs mt-3">
                {copiado === 'mnemonic' ? '✅ Copiado' : '📋 Copiar frase'}
              </button>
            </div>
          )}

          {/* Keystore */}
          <div className="card">
            <p className="label mb-3">Gerar Arquivo Keystore (UTC/JSON)</p>
            <div className="flex gap-2">
              <input
                type="password"
                placeholder="Senha (mínimo 8 caracteres)"
                value={senha}
                onChange={e => setSenha(e.target.value)}
                className="input-field"
              />
              <button
                onClick={handleGerarKeystore}
                disabled={gerandoKs || senha.length < 8}
                className="btn-primary whitespace-nowrap"
              >
                {gerandoKs ? '⏳' : '🔐 Gerar'}
              </button>
            </div>
            {keystore && (
              <div className="mt-3 space-y-2">
                <textarea
                  readOnly
                  value={keystore}
                  rows={4}
                  className="input-field font-mono text-xs text-gray-400 resize-none"
                />
                <button onClick={baixarKeystore} className="btn-primary text-sm">
                  ⬇️ Baixar Keystore JSON
                </button>
              </div>
            )}
          </div>

          {/* Aviso */}
          <div className="bg-red-900/20 border border-eth-red/30 rounded-xl p-4 text-sm text-red-300">
            <p className="font-semibold mb-1">🛡️ Checklist de Segurança</p>
            <ul className="space-y-1 text-xs list-disc list-inside text-red-400">
              <li>Anote a chave privada ou frase mnemônica em papel e guarde em local seguro</li>
              <li>Nunca salve em nuvem, e-mail ou mensagens</li>
              <li>Faça backup do arquivo Keystore em dispositivo offline</li>
              <li>Quem tiver sua chave privada controla seus fundos</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
