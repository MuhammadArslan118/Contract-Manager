
import { ethers, BrowserProvider, Contract } from 'ethers';
import { NetworkConfig } from '../types';

export const getProvider = async () => {
  if (!window.ethereum) throw new Error('MetaMask not detected');
  return new BrowserProvider(window.ethereum);
};

export const switchNetwork = async (config: NetworkConfig) => {
  if (!window.ethereum) return;

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: config.chainId }],
    });
  } catch (error: any) {
    if (error.code === 4902) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: config.chainId,
            chainName: config.name,
            rpcUrls: [config.rpcUrl],
            nativeCurrency: { name: config.symbol, symbol: config.symbol, decimals: 18 },
            blockExplorerUrls: [config.explorer],
          },
        ],
      });
    } else {
      throw error;
    }
  }
};

export const validateAddress = (address: string): boolean => {
  return ethers.isAddress(address);
};

export const parseAbi = (abiStr: string): any[] => {
  try {
    const parsed = JSON.parse(abiStr);
    // Handle cases where the ABI is nested in an object (like Hardhat artifacts)
    return Array.isArray(parsed) ? parsed : (parsed.abi || []);
  } catch (e) {
    throw new Error('Invalid JSON format for ABI');
  }
};

export const getContractInstance = async (address: string, abi: any[], signerOrProvider: any) => {
  return new Contract(address, abi, signerOrProvider);
};
