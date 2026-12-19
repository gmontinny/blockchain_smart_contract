import { ethers } from 'ethers'

/**
 * Cria provider RPC
 * @param {string} rpcUrl
 * @returns {ethers.JsonRpcProvider}
 */
export function criarProvider(rpcUrl) {
  return new ethers.JsonRpcProvider(rpcUrl)
}

/**
 * Busca saldo de um endereço
 * @param {string} endereco
 * @param {ethers.Provider} provider
 * @returns {Promise<string>} saldo em ETH
 */
export async function buscarSaldo(endereco, provider) {
  const saldo = await provider.getBalance(endereco)
  return ethers.formatEther(saldo)
}

/**
 * Estima gas para uma transação
 * @param {object} tx
 * @param {ethers.Provider} provider
 * @returns {Promise<bigint>}
 */
export async function estimarGas(tx, provider) {
  return provider.estimateGas(tx)
}

/**
 * Assina transação offline (sem broadcast)
 * @param {ethers.Wallet} wallet
 * @param {object} txParams - { to, value, data, gasLimit, gasPrice, nonce, chainId }
 * @returns {Promise<string>} transação assinada em hex
 */
export async function assinarTransacaoOffline(wallet, txParams) {
  return wallet.signTransaction(txParams)
}

/**
 * Envia transação já assinada para a rede
 * @param {string} txAssinada
 * @param {ethers.Provider} provider
 * @returns {Promise<ethers.TransactionResponse>}
 */
export async function enviarTransacaoAssinada(txAssinada, provider) {
  return provider.broadcastTransaction(txAssinada)
}

/**
 * Monta objeto de transação para envio de ETH
 * @param {string} para
 * @param {string} valorEth
 * @param {object} opcoes - { gasLimit, gasPrice, nonce, chainId, data }
 * @returns {object}
 */
export function montarTxETH(para, valorEth, opcoes = {}) {
  return {
    to: para,
    value: ethers.parseEther(valorEth),
    gasLimit: opcoes.gasLimit ?? 21000n,
    gasPrice: opcoes.gasPrice ? ethers.parseUnits(String(opcoes.gasPrice), 'gwei') : undefined,
    nonce: opcoes.nonce,
    chainId: opcoes.chainId,
    data: opcoes.data ?? '0x',
  }
}

/**
 * Converte wei para gwei para exibição
 * @param {bigint|string} wei
 * @returns {string}
 */
export function weiParaGwei(wei) {
  return ethers.formatUnits(BigInt(wei), 'gwei')
}

/**
 * Converte gwei para wei
 * @param {string|number} gwei
 * @returns {bigint}
 */
export function gweiParaWei(gwei) {
  return ethers.parseUnits(String(gwei), 'gwei')
}

/**
 * Calcula custo total da transação em ETH
 * @param {bigint} gasLimit
 * @param {bigint} gasPrice - em wei
 * @returns {string} custo em ETH
 */
export function calcularCustoGas(gasLimit, gasPrice) {
  return ethers.formatEther(gasLimit * gasPrice)
}
