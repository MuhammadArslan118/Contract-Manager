
import { NetworkId, NetworkConfig } from './types';

export const NETWORKS: Record<NetworkId, NetworkConfig> = {
  [NetworkId.SEPOLIA]: {
    id: NetworkId.SEPOLIA,
    name: 'Ethereum Sepolia',
    chainId: '0xaa36a7',
    rpcUrl: 'https://rpc.sepolia.org',
    explorer: 'https://sepolia.etherscan.io',
    symbol: 'ETH'
  },
  [NetworkId.BASE_SEPOLIA]: {
    id: NetworkId.BASE_SEPOLIA,
    name: 'Base Sepolia',
    chainId: '0x14a34',
    rpcUrl: 'https://sepolia.base.org',
    explorer: 'https://sepolia.basescan.org',
    symbol: 'ETH'
  }
};
