import { Routes, Route, NavLink } from 'react-router-dom'
import CarteiraNova from './pages/CarteiraNova.jsx'
import AcessarCarteira from './pages/AcessarCarteira.jsx'
import EnviarETH from './pages/EnviarETH.jsx'
import SmartContract from './pages/SmartContract.jsx'
import TransacaoOffline from './pages/TransacaoOffline.jsx'

const NAV = [
  { to: '/', label: '🔑 Nova Carteira' },
  { to: '/acessar', label: '🔓 Acessar' },
  { to: '/enviar', label: '📤 Enviar ETH' },
  { to: '/contrato', label: '📜 Smart Contract' },
  { to: '/offline', label: '✈️ Offline' },
]

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-eth-border bg-eth-card sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/images/logo-myetherwallet.svg" alt="MEW" className="h-8 w-auto" onError={e => { e.target.style.display = 'none' }} />
            <div>
              <span className="font-bold text-white text-lg">MyEtherWallet</span>
              <span className="text-xs text-gray-400 ml-2">PT-BR v4.0</span>
            </div>
          </div>
          <span className="text-xs text-gray-500">por Giovanny Montinny</span>
        </div>
        <nav className="max-w-6xl mx-auto px-4 pb-2 flex gap-1 overflow-x-auto">
          {NAV.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-eth-blue text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      {/* Aviso de segurança */}
      <div className="bg-yellow-900/30 border-b border-yellow-700/50 text-yellow-300 text-xs text-center py-2 px-4">
        ⚠️ Nunca compartilhe sua chave privada. Este app roda 100% no seu navegador — suas chaves nunca saem do seu dispositivo.
      </div>

      {/* Conteúdo */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <Routes>
          <Route path="/" element={<CarteiraNova />} />
          <Route path="/acessar" element={<AcessarCarteira />} />
          <Route path="/enviar" element={<EnviarETH />} />
          <Route path="/contrato" element={<SmartContract />} />
          <Route path="/offline" element={<TransacaoOffline />} />
        </Routes>
      </main>

      <footer className="border-t border-eth-border text-center text-xs text-gray-600 py-4">
        MyEtherWallet PT-BR — Giovanny Montinny — MIT License — Baseado no original de kvhnuke &amp; tayvano
      </footer>
    </div>
  )
}
