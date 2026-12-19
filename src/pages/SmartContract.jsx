import { useState } from 'react'
import { ethers } from 'ethers'
import { analisarABI, criarContrato, validarABI, formatarResultado } from '../utils/contrato.js'
import { importarPorChavePrivada } from '../utils/carteira.js'

const ABI_EXEMPLO = JSON.stringify([
  { "type": "constructor", "inputs": [{ "name": "nome_", "type": "string" }], "stateMutability": "nonpayable" },
  { "type": "function", "name": "nome", "inputs": [], "outputs": [{ "name": "", "type": "string" }], "stateMutability": "view" },
  { "type": "function", "name": "saldo", "inputs": [{ "name": "conta", "type": "address" }], "outputs": [{ "name": "", "type": "uint256" }], "stateMutability": "view" },
  { "type": "function", "name": "transferir", "inputs": [{ "name": "para", "type": "address" }, { "name": "valor", "type": "uint256" }], "outputs": [{ "name": "", "type": "bool" }], "stateMutability": "nonpayable" },
  { "type": "function", "name": "depositar", "inputs": [], "outputs": [], "stateMutability": "payable" },
  { "type": "event", "name": "Transferencia", "inputs": [{ "name": "de", "type": "address", "indexed": true }, { "name": "para", "type": "address", "indexed": true }, { "name": "valor", "type": "uint256", "indexed": false }] }
], null, 2)

const REDES = [
  { id: 11155111, nome: 'Sepolia Testnet', rpc: 'https://rpc.sepolia.org' },
  { id: 1, nome: 'Ethereum Mainnet', rpc: 'https://eth.llamarpc.com' },
]

export default function SmartContract() {
  const [aba, setAba] = useState('analisar')
  const [abiStr, setAbiStr] = useState('')
  const [funcoes, setFuncoes] = useState([])
  const [erroAbi, setErroAbi] = useState('')
  const [enderecoContrato, setEnderecoContrato] = useState('')
  const [chavePrivada, setChavePrivada] = useState('')
  const [rede, setRede] = useState(REDES[0])
  const [resultados, setResultados] = useState({})
  const [args, setArgs] = useState({})
  const [executando, setExecutando] = useState({})

  function handleAnalisarABI() {
    const { valido, erro } = validarABI(abiStr)
    if (!valido) { setErroAbi(erro); setFuncoes([]); return }
    setErroAbi('')
    setFuncoes(analisarABI(abiStr))
  }

  function setArg(funcNome, idx, valor) {
    setArgs(prev => ({
      ...prev,
      [funcNome]: { ...(prev[funcNome] ?? {}), [idx]: valor }
    }))
  }

  async function handleExecutar(func) {
    setExecutando(prev => ({ ...prev, [func.name]: true }))
    setResultados(prev => ({ ...prev, [func.name]: null }))
    try {
      const provider = new ethers.JsonRpcProvider(rede.rpc)
      const abi = JSON.parse(abiStr)
      const argsFn = (func._inputs ?? []).map((_, i) => args[func.name]?.[i] ?? '')

      if (func._ehLeitura) {
        const contrato = criarContrato(enderecoContrato, abi, provider)
        const res = await contrato[func.name](...argsFn)
        setResultados(prev => ({ ...prev, [func.name]: { ok: true, valor: formatarResultado(res) } }))
      } else {
        const wallet = importarPorChavePrivada(chavePrivada.trim()).connect(provider)
        const contrato = criarContrato(enderecoContrato, abi, wallet)
        const opcoes = func.stateMutability === 'payable' && args[func.name]?.['__value']
          ? { value: ethers.parseEther(args[func.name]['__value']) }
          : {}
        const tx = await contrato[func.name](...argsFn, opcoes)
        await tx.wait()
        setResultados(prev => ({ ...prev, [func.name]: { ok: true, valor: `✅ Tx: ${tx.hash}` } }))
      }
    } catch (e) {
      setResultados(prev => ({ ...prev, [func.name]: { ok: false, valor: e.message } }))
    } finally {
      setExecutando(prev => ({ ...prev, [func.name]: false }))
    }
  }

  const ABAS = [
    { id: 'analisar', label: '🔍 Analisar ABI' },
    { id: 'interagir', label: '⚡ Interagir' },
    { id: 'guia', label: '📚 O que é um Smart Contract?' },
  ]

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">📜 Smart Contracts</h1>
        <p className="text-gray-400 mt-1 text-sm">Analise, entenda e interaja com contratos inteligentes na Ethereum.</p>
      </div>

      {/* Abas */}
      <div className="flex gap-2 border-b border-eth-border pb-2">
        {ABAS.map(a => (
          <button key={a.id} onClick={() => setAba(a.id)}
            className={`px-4 py-2 rounded-t-lg text-sm font-medium transition-colors ${aba === a.id ? 'bg-eth-blue text-white' : 'text-gray-400 hover:text-white'}`}>
            {a.label}
          </button>
        ))}
      </div>

      {/* ABA: Analisar ABI */}
      {aba === 'analisar' && (
        <div className="space-y-4">
          <div className="card space-y-3">
            <div className="flex items-center justify-between">
              <label className="label mb-0">ABI do Contrato (JSON)</label>
              <button onClick={() => setAbiStr(ABI_EXEMPLO)} className="text-xs text-eth-blue hover:underline">
                Carregar exemplo
              </button>
            </div>
            <textarea
              value={abiStr}
              onChange={e => setAbiStr(e.target.value)}
              rows={8}
              placeholder='[{"type":"function","name":"..."}]'
              className="input-field font-mono text-xs resize-none"
            />
            {erroAbi && <p className="text-xs text-eth-red">❌ {erroAbi}</p>}
            <button onClick={handleAnalisarABI} disabled={!abiStr} className="btn-primary">
              🔍 Analisar ABI
            </button>
          </div>

          {funcoes.length > 0 && (
            <div className="space-y-3">
              <p className="text-sm text-gray-400">{funcoes.length} itens encontrados na ABI</p>
              {funcoes.map((func, i) => (
                <div key={i} className={`card space-y-2 ${
                  func.type === 'event' ? 'border-eth-purple/30' :
                  func._ehLeitura ? 'border-eth-blue/30' :
                  func.stateMutability === 'payable' ? 'border-eth-green/30' : 'border-yellow-700/30'
                }`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono font-semibold text-white">{func.name ?? '(constructor)'}</span>
                      <span className="ml-2 text-xs text-gray-500">{func.type}</span>
                    </div>
                    <span className="text-xs text-gray-400 text-right">{func._descricaoTipo}</span>
                  </div>

                  {func._inputs?.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Parâmetros de entrada:</p>
                      <div className="space-y-1">
                        {func._inputs.map((inp, j) => (
                          <div key={j} className="flex items-center gap-2 text-xs bg-eth-dark rounded px-2 py-1">
                            <code className="text-eth-blue font-mono">{inp.name || `param${j}`}</code>
                            <span className="text-gray-500">({inp.type})</span>
                            <span className="text-gray-400">— {inp._descricao}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {func._outputs?.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Retorna:</p>
                      <div className="space-y-1">
                        {func._outputs.map((out, j) => (
                          <div key={j} className="flex items-center gap-2 text-xs bg-eth-dark rounded px-2 py-1">
                            <code className="text-eth-green font-mono">{out.name || `saída${j}`}</code>
                            <span className="text-gray-500">({out.type})</span>
                            <span className="text-gray-400">— {out._descricao}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ABA: Interagir */}
      {aba === 'interagir' && (
        <div className="space-y-4">
          <div className="card space-y-3">
            <p className="text-sm font-medium text-white">Configuração da Conexão</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Rede</label>
                <select value={rede.id} onChange={e => setRede(REDES.find(r => r.id === Number(e.target.value)))} className="input-field">
                  {REDES.map(r => <option key={r.id} value={r.id}>{r.nome}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Endereço do Contrato</label>
                <input placeholder="0x..." value={enderecoContrato} onChange={e => setEnderecoContrato(e.target.value)} className="input-field font-mono text-sm" />
              </div>
            </div>
            <div>
              <label className="label">ABI do Contrato</label>
              <textarea value={abiStr} onChange={e => setAbiStr(e.target.value)} rows={4} placeholder='Cole a ABI JSON aqui...' className="input-field font-mono text-xs resize-none" />
            </div>
            <div>
              <label className="label">Chave Privada (para funções de escrita)</label>
              <input type="password" placeholder="0x... (opcional para leitura)" value={chavePrivada} onChange={e => setChavePrivada(e.target.value)} className="input-field font-mono" />
            </div>
            <button onClick={handleAnalisarABI} disabled={!abiStr} className="btn-secondary text-sm">
              🔍 Carregar funções da ABI
            </button>
          </div>

          {funcoes.filter(f => f.type === 'function').map((func, i) => (
            <div key={i} className={`card space-y-3 ${func._ehLeitura ? 'border-eth-blue/20' : 'border-yellow-700/20'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold">{func.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded ${func._ehLeitura ? 'bg-blue-900 text-eth-blue' : func.stateMutability === 'payable' ? 'bg-green-900 text-eth-green' : 'bg-yellow-900 text-yellow-300'}`}>
                    {func.stateMutability}
                  </span>
                </div>
                <span className="text-xs text-gray-500">{func._descricaoTipo}</span>
              </div>

              {func._inputs?.map((inp, j) => (
                <div key={j}>
                  <label className="label">{inp.name || `param${j}`} <span className="text-gray-600">({inp.type})</span></label>
                  <input
                    placeholder={inp._descricao}
                    value={args[func.name]?.[j] ?? ''}
                    onChange={e => setArg(func.name, j, e.target.value)}
                    className="input-field text-sm"
                  />
                </div>
              ))}

              {func.stateMutability === 'payable' && (
                <div>
                  <label className="label">Valor ETH a enviar</label>
                  <input
                    type="number" placeholder="0.0" min="0" step="0.001"
                    value={args[func.name]?.['__value'] ?? ''}
                    onChange={e => setArg(func.name, '__value', e.target.value)}
                    className="input-field text-sm"
                  />
                </div>
              )}

              <button
                onClick={() => handleExecutar(func)}
                disabled={executando[func.name] || !enderecoContrato || !abiStr || (!func._ehLeitura && !chavePrivada)}
                className={`text-sm ${func._ehLeitura ? 'btn-secondary' : 'btn-primary'}`}
              >
                {executando[func.name] ? '⏳ Executando...' : func._ehLeitura ? '👁️ Consultar' : '✏️ Executar'}
              </button>

              {resultados[func.name] && (
                <div className={`rounded-lg px-3 py-2 text-sm font-mono ${
                  resultados[func.name].ok ? 'bg-green-900/20 text-eth-green border border-eth-green/30' : 'bg-red-900/20 text-eth-red border border-eth-red/30'
                }`}>
                  {resultados[func.name].ok ? '✅ ' : '❌ '}{resultados[func.name].valor}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ABA: Guia */}
      {aba === 'guia' && (
        <div className="space-y-4 text-sm text-gray-300">
          <div className="card space-y-3">
            <h2 className="text-lg font-bold text-white">🤔 O que é um Smart Contract?</h2>
            <p>Um <strong className="text-white">contrato inteligente</strong> é um programa que roda diretamente na blockchain Ethereum. Ele executa automaticamente quando condições pré-definidas são atendidas — sem intermediários, sem possibilidade de censura.</p>
            <p>Pense como uma máquina de venda automática: você coloca o dinheiro, escolhe o produto, e a máquina executa o contrato automaticamente. Ninguém precisa confiar em ninguém.</p>
          </div>

          <div className="card space-y-3">
            <h2 className="text-base font-bold text-white">📋 O que é uma ABI?</h2>
            <p>ABI (<em>Application Binary Interface</em>) é o "manual de instruções" do contrato. Ela descreve:</p>
            <ul className="list-disc list-inside space-y-1 text-gray-400">
              <li>Quais funções o contrato tem</li>
              <li>Quais parâmetros cada função aceita</li>
              <li>O que cada função retorna</li>
              <li>Quais eventos o contrato emite</li>
            </ul>
            <p>Sem a ABI, você não consegue interagir com o contrato de forma legível.</p>
          </div>

          <div className="card space-y-3">
            <h2 className="text-base font-bold text-white">⚡ Tipos de Funções</h2>
            <div className="space-y-2">
              {[
                { badge: 'view', cor: 'bg-blue-900 text-eth-blue', desc: 'Apenas lê dados da blockchain. Gratuito, não gasta gas.' },
                { badge: 'pure', cor: 'bg-blue-900 text-eth-blue', desc: 'Apenas faz cálculos. Não acessa nem lê o estado da blockchain.' },
                { badge: 'nonpayable', cor: 'bg-yellow-900 text-yellow-300', desc: 'Altera o estado da blockchain. Gasta gas. Não aceita ETH.' },
                { badge: 'payable', cor: 'bg-green-900 text-eth-green', desc: 'Altera o estado e aceita ETH como pagamento. Gasta gas.' },
              ].map(({ badge, cor, desc }) => (
                <div key={badge} className="flex items-start gap-3 bg-eth-dark rounded-lg p-3">
                  <span className={`text-xs px-2 py-0.5 rounded font-mono ${cor} shrink-0`}>{badge}</span>
                  <span className="text-gray-400">{desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card space-y-3">
            <h2 className="text-base font-bold text-white">🔄 Como funciona uma transação de contrato?</h2>
            <div className="space-y-2">
              {[
                '1. Você chama uma função do contrato com os parâmetros necessários',
                '2. Sua carteira assina a transação com sua chave privada',
                '3. A transação é enviada para a rede Ethereum',
                '4. Mineradores/validadores incluem a transação em um bloco',
                '5. O código do contrato é executado por todos os nós da rede',
                '6. O resultado é gravado permanentemente na blockchain',
              ].map((passo, i) => (
                <div key={i} className="flex gap-3 bg-eth-dark rounded px-3 py-2 text-xs text-gray-400">
                  {passo}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
