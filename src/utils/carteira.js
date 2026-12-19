import { ethers } from 'ethers'

/**
 * Gera uma nova carteira aleatória
 * @returns {{ address, privateKey, mnemonic }}
 */
export function gerarCarteira() {
  // Usa Uint8Array para garantir compatibilidade com ethers v6 em Node.js
  const entropy = new Uint8Array(16)
  crypto.getRandomValues(entropy)
  const mnemonic = ethers.Mnemonic.fromEntropy(entropy)
  const wallet = ethers.HDNodeWallet.fromMnemonic(mnemonic)
  return {
    address: wallet.address,
    privateKey: wallet.privateKey,
    mnemonic: mnemonic.phrase,
  }
}

/**
 * Importa carteira a partir de chave privada
 * @param {string} chavePrivada
 * @returns {ethers.Wallet}
 */
export function importarPorChavePrivada(chavePrivada) {
  return new ethers.Wallet(chavePrivada)
}

/**
 * Importa carteira a partir de frase mnemônica
 * @param {string} mnemonic
 * @returns {ethers.Wallet}
 */
export function importarPorMnemonic(mnemonic) {
  return ethers.HDNodeWallet.fromPhrase(mnemonic)
}

/**
 * Criptografa carteira em formato Keystore (UTC/JSON)
 * @param {ethers.Wallet} wallet
 * @param {string} senha
 * @returns {Promise<string>} JSON keystore
 */
export async function exportarKeystore(wallet, senha) {
  return wallet.encrypt(senha)
}

/**
 * Importa carteira a partir de Keystore JSON
 * @param {string} keystoreJson
 * @param {string} senha
 * @returns {Promise<ethers.Wallet>}
 */
export async function importarKeystore(keystoreJson, senha) {
  return ethers.Wallet.fromEncryptedJson(keystoreJson, senha)
}

/**
 * Valida se um endereço Ethereum é válido
 * @param {string} endereco
 * @returns {boolean}
 */
export function validarEndereco(endereco) {
  return ethers.isAddress(endereco)
}

/**
 * Formata endereço com checksum EIP-55
 * @param {string} endereco
 * @returns {string}
 */
export function formatarEndereco(endereco) {
  return ethers.getAddress(endereco)
}

/**
 * Abrevia endereço para exibição: 0x1234...abcd
 * @param {string} endereco
 * @returns {string}
 */
export function abreviarEndereco(endereco) {
  if (!endereco) return ''
  return `${endereco.slice(0, 6)}...${endereco.slice(-4)}`
}
