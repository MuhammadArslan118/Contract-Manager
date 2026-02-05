
// Add ethereum property to Window interface to fix TypeScript errors across the application
declare global {
  interface Window {
    ethereum?: any;
  }
}

export enum NetworkId {
  SEPOLIA = '11155111',
  BASE_SEPOLIA = '84532'
}

export interface NetworkConfig {
  id: NetworkId;
  name: string;
  chainId: string;
  rpcUrl: string;
  explorer: string;
  symbol: string;
}

export interface ContractState {
  address: string;
  abi: any[];
  network: NetworkId;
  isReady: boolean;
}

export interface WalletState {
  address: string | null;
  chainId: string | null;
  isConnected: boolean;
  isMetaMask: boolean;
}

export interface FunctionParam {
  name: string;
  type: string;
  components?: FunctionParam[];
}

export interface AbiFunction {
  name: string;
  type: string;
  stateMutability: 'view' | 'pure' | 'nonpayable' | 'payable';
  inputs: FunctionParam[];
  outputs: FunctionParam[];
}