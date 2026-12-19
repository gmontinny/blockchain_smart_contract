import { ethers } from 'ethers'

/**
 * Tipos Solidity → descrição humana em PT-BR
 */
const TIPO_DESCRICAO = {
  address: 'Endereço Ethereum (0x...)',
  uint256: 'Número inteiro positivo (256 bits)',
  uint: 'Número inteiro positivo',
  int256: 'Número inteiro (positivo ou negativo)',
  bool: 'Verdadeiro ou Falso',
  string: 'Texto',
  bytes: 'Dados binários',
  bytes32: 'Dados binários fixos (32 bytes)',
}

const MUTABILIDADE_DESCRICAO = {
  view: '👁️ Leitura — não gasta gas, não altera estado',
  pure: '🔢 Puro — apenas cálculo, sem acesso ao estado',
  nonpayable: '✏️ Escrita — altera estado, gasta gas',
  payable: '💰 Pagável — altera estado e aceita ETH',
}

/**
 * Analisa ABI e retorna funções com descrição humana
 * @param {string|object[]} abi
 * @returns {object[]}
 */
export function analisarABI(abi) {
  const parsed = typeof abi === 'string' ? JSON.parse(abi) : abi
  return parsed
    .filter(item => item.type === 'function' || item.type === 'event' || item.type === 'constructor')
    .map(item => ({
      ...item,
      _descricaoTipo: item.type === 'function'
        ? MUTABILIDADE_DESCRICAO[item.stateMutability] ?? item.stateMutability
        : item.type === 'event' ? '📡 Evento — emitido pelo contrato' : '🏗️ Construtor — executado no deploy',
      _ehLeitura: item.stateMutability === 'view' || item.stateMutability === 'pure',
      _inputs: (item.inputs ?? []).map(inp => ({
        ...inp,
        _descricao: TIPO_DESCRICAO[inp.type] ?? inp.type,
      })),
      _outputs: (item.outputs ?? []).map(out => ({
        ...out,
        _descricao: TIPO_DESCRICAO[out.type] ?? out.type,
      })),
    }))
}

/**
 * Cria instância de contrato conectada a um provider/signer
 * @param {string} endereco
 * @param {object[]} abi
 * @param {ethers.Signer|ethers.Provider} signerOuProvider
 * @returns {ethers.Contract}
 */
export function criarContrato(endereco, abi, signerOuProvider) {
  return new ethers.Contract(endereco, abi, signerOuProvider)
}

/**
 * Faz deploy de um contrato
 * @param {object[]} abi
 * @param {string} bytecode
 * @param {ethers.Signer} signer
 * @param {any[]} args - argumentos do construtor
 * @returns {Promise<ethers.ContractDeployTransaction>}
 */
export async function deployContrato(abi, bytecode, signer, args = []) {
  const factory = new ethers.ContractFactory(abi, bytecode, signer)
  const contrato = await factory.deploy(...args)
  await contrato.waitForDeployment()
  return contrato
}

/**
 * Chama função de leitura (view/pure) do contrato
 * @param {ethers.Contract} contrato
 * @param {string} nomeFuncao
 * @param {any[]} args
 * @returns {Promise<any>}
 */
export async function chamarLeitura(contrato, nomeFuncao, args = []) {
  return contrato[nomeFuncao](...args)
}

/**
 * Executa função de escrita do contrato
 * @param {ethers.Contract} contrato
 * @param {string} nomeFuncao
 * @param {any[]} args
 * @param {object} opcoes - { value, gasLimit }
 * @returns {Promise<ethers.TransactionResponse>}
 */
export async function executarEscrita(contrato, nomeFuncao, args = [], opcoes = {}) {
  return contrato[nomeFuncao](...args, opcoes)
}

/**
 * Valida se uma string é ABI JSON válida
 * @param {string} abiStr
 * @returns {{ valido: boolean, erro?: string }}
 */
export function validarABI(abiStr) {
  try {
    const parsed = JSON.parse(abiStr)
    if (!Array.isArray(parsed)) return { valido: false, erro: 'ABI deve ser um array JSON' }
    new ethers.Interface(parsed)
    return { valido: true }
  } catch (e) {
    return { valido: false, erro: e.message }
  }
}

/**
 * Formata resultado de contrato para exibição
 * @param {any} valor
 * @returns {string}
 */
export function formatarResultado(valor) {
  if (valor === null || valor === undefined) return '—'
  if (typeof valor === 'bigint') return valor.toString()
  if (Array.isArray(valor)) return valor.map(formatarResultado).join(', ')
  return String(valor)
}
