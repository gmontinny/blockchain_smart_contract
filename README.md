# MyEtherWallet PT-BR — v4.0

> Reconstruído por **Giovanny Montinny**
> Baseado no MyEtherWallet original (kvhnuke / tayvano) — migrado de AngularJS legado para React 18 moderno, com foco em smart contracts e interface em Português Brasil.

---

## O que é

MyEtherWallet (MEW) é uma ferramenta gratuita, de código aberto e do lado do cliente para interagir com a rede Ethereum. Esta versão foi completamente reconstruída do zero com tecnologias modernas, mantendo a filosofia original: suas chaves privadas nunca saem do seu dispositivo.

---

## O que mudou na v4.0

| Aspecto | Versão Original (v3.x) | Esta Versão (v4.0) |
|---|---|---|
| Framework UI | AngularJS 1.x | React 18 |
| Build tool | Gulp + Browserify | Vite 6 |
| Estilos | CSS minificado legado | Tailwind CSS 3 |
| Ethereum lib | web3.js 0.x / ethers antigo | ethers.js 6.x |
| Módulos | CommonJS (bundle único) | ES Modules nativos |
| Testes | Nenhum | Vitest 2 — 71 testes |
| Idioma | Inglês | Português Brasil |
| Roteamento | Hash routing manual | React Router DOM 6 |

---

## Funcionalidades

- Geração de carteiras com mnemônico BIP-39 (12 palavras) e derivação HD (BIP-44)
- Acesso via chave privada, frase mnemônica ou arquivo Keystore (UTC/JSON)
- Exportação e importação de Keystore com senha (ethers.js `encryptKeystoreJson`)
- Envio de ETH com estimativa de gas e seletor de rede
- Análise visual de ABI de contratos inteligentes com descrições em PT-BR
- Interação com contratos (funções de leitura e escrita)
- Assinatura e broadcast de transações offline (air-gap)
- Suporte a Mainnet, Sepolia e Polygon

---

## Tecnologias

| Tecnologia | Versão | Uso |
|---|---|---|
| React | 18.3.x | Framework UI |
| Vite | 6.0.x | Build tool e dev server |
| Tailwind CSS | 3.4.x | Estilização utilitária |
| ethers.js | 6.13.x | Criptografia e interação Ethereum |
| React Router DOM | 6.28.x | Roteamento SPA |
| Vitest | 2.1.x | Testes unitários e de componentes |
| Testing Library | 16.x | Testes de componentes React |
| jsdom | 25.x | Ambiente DOM para testes |
| Node.js | 18+ LTS | Runtime de desenvolvimento |

---

## Arquitetura

```
src/
├── pages/                  → Páginas da aplicação (uma por rota)
│   ├── CarteiraNova.jsx    → Geração de carteira + exportação keystore
│   ├── AcessarCarteira.jsx → Importação via PK / mnemônico / keystore
│   ├── EnviarETH.jsx       → Envio de ETH com estimativa de gas
│   ├── SmartContract.jsx   → Análise de ABI, interação e guia educativo
│   └── TransacaoOffline.jsx→ Assinatura offline + broadcast
├── utils/                  → Lógica pura, sem dependência de React
│   ├── carteira.js         → Geração, importação, keystore, validação
│   ├── contrato.js         → Parser de ABI, deploy, interação
│   └── transacao.js        → Montagem, assinatura e envio de transações
├── tests/                  → Suíte de testes (71 testes, 4 arquivos)
│   ├── carteira.test.js    → 17 testes — utils de carteira
│   ├── contrato.test.js    → 21 testes — parser ABI e contratos
│   ├── transacao.test.js   → 13 testes — montagem e assinatura de tx
│   ├── componentes.test.jsx→ 20 testes — renderização dos componentes
│   └── setup.js            → Polyfill webcrypto para ambiente Node/jsdom
├── components/             → Componentes reutilizáveis (reservado)
├── hooks/                  → Custom hooks React (reservado)
├── App.jsx                 → Layout raiz: header, nav, aviso, footer
├── main.jsx                → Entry point com BrowserRouter
└── index.css               → Tailwind directives + classes utilitárias
```

### Rotas

| Rota | Componente | Descrição |
|---|---|---|
| `/` | CarteiraNova | Gerar nova carteira |
| `/acessar` | AcessarCarteira | Importar carteira existente |
| `/enviar` | EnviarETH | Enviar ETH |
| `/contrato` | SmartContract | Interagir com contratos |
| `/offline` | TransacaoOffline | Transações air-gap |

### Tema (Tailwind)

Cores customizadas no namespace `eth-*`:

| Token | Hex | Uso |
|---|---|---|
| `eth-dark` | `#0d1117` | Fundo da aplicação |
| `eth-card` | `#161b22` | Cards e header |
| `eth-border` | `#30363d` | Bordas |
| `eth-blue` | `#1c7cd5` | Ações primárias |
| `eth-green` | `#3fb950` | Sucesso |
| `eth-yellow` | `#d29922` | Avisos |
| `eth-red` | `#f85149` | Erros |
| `eth-purple` | `#8b5cf6` | Destaques |

Fontes: `Inter` (sans) e `JetBrains Mono` (mono, para endereços e chaves).

---

## Como Desenvolver

```bash
# Instalar dependências
npm install

# Rodar em modo desenvolvimento (hot reload)
npm run dev

# Rodar testes (71 testes)
npm test

# Rodar testes em modo watch
npm run test:watch

# Gerar build de produção
npm run build

# Pré-visualizar build
npm run preview
```

---

## Testes

71 testes distribuídos em 4 arquivos, todos passando:

```
✓ src/tests/carteira.test.js     (17 testes) — node
✓ src/tests/contrato.test.js     (21 testes) — node
✓ src/tests/transacao.test.js    (13 testes) — node
✓ src/tests/componentes.test.jsx (20 testes) — jsdom
```

Arquivos `.test.js` rodam em ambiente `node`; `.test.jsx` rodam em `jsdom` — configurado via `environmentMatchGlobs` no `vite.config.js`.

---

## Segurança

- Nunca compartilhe sua chave privada ou arquivo Keystore
- Sempre verifique a URL antes de acessar qualquer carteira online
- Use hardware wallets para grandes quantias
- Faça backup do Keystore em local seguro e offline
- Este app não faz requisições externas com seus dados — tudo roda no navegador

---

## Licença

MIT License — veja o arquivo `LICENSE` para detalhes.

---

## Créditos

- Projeto original: [kvhnuke](https://github.com/kvhnuke) e [tayvano](https://github.com/tayvano) — [MyEtherWallet](https://github.com/kvhnuke/etherwallet)
- Reconstrução React 18, tradução PT-BR e manutenção: **Giovanny Montinny**
