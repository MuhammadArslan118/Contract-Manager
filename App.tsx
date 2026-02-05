
import React, { useState, useEffect, useCallback } from 'react';
import { 
  ShieldCheck, 
  Wallet, 
  Terminal, 
  FileJson, 
  Network, 
  RefreshCcw, 
  AlertCircle,
  Code2,
  ExternalLink
} from 'lucide-react';
import { ethers } from 'ethers';
import { NetworkId, ContractState, WalletState } from './types';
import { NETWORKS } from './constants';
import { getProvider, switchNetwork, validateAddress, parseAbi } from './services/web3Service';
import Navbar from './components/Navbar';
import AbiInput from './components/AbiInput';
import ContractDashboard from './components/ContractDashboard';
import Notification from './components/Notification';

export default function App() {
  const [wallet, setWallet] = useState<WalletState>({
    address: null,
    chainId: null,
    isConnected: false,
    isMetaMask: typeof window !== 'undefined' && !!window.ethereum
  });

  const [contractState, setContractState] = useState<ContractState>({
    address: '',
    abi: [],
    network: NetworkId.SEPOLIA,
    isReady: false
  });

  const [notifications, setNotifications] = useState<{ id: number; message: string; type: 'success' | 'error' | 'info' }[]>([]);

  const addNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const connectWallet = useCallback(async () => {
    try {
      const provider = await getProvider();
      const accounts = await provider.send('eth_requestAccounts', []);
      const network = await provider.getNetwork();
      
      setWallet({
        address: accounts[0],
        chainId: network.chainId.toString(),
        isConnected: true,
        isMetaMask: true
      });
      addNotification('Wallet connected!', 'success');
    } catch (err: any) {
      addNotification(err.message || 'Failed to connect wallet', 'error');
    }
  }, []);

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts: any) => {
        if (accounts.length > 0) {
          setWallet(prev => ({ ...prev, address: accounts[0], isConnected: true }));
        } else {
          setWallet(prev => ({ ...prev, address: null, isConnected: false }));
        }
      });

      window.ethereum.on('chainChanged', (chainId: string) => {
        setWallet(prev => ({ ...prev, chainId: parseInt(chainId, 16).toString() }));
      });
    }
  }, []);

  const handleGenerateUI = (address: string, abi: any[], network: NetworkId) => {
    if (!validateAddress(address)) {
      addNotification('Invalid contract address', 'error');
      return;
    }
    if (abi.length === 0) {
      addNotification('ABI cannot be empty', 'error');
      return;
    }
    setContractState({ address, abi, network, isReady: true });
    addNotification('Interface generated successfully', 'success');
  };

  const handleReset = () => {
    setContractState(prev => ({ ...prev, isReady: false }));
  };

  return (
    <div className="min-h-screen pb-20">
      <Navbar 
        wallet={wallet} 
        onConnect={connectWallet} 
        network={NETWORKS[contractState.network]} 
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        {!contractState.isReady ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in duration-700">
            <div className="space-y-6">
              <div className="flex items-center space-x-3 mb-2">
                <div className="p-3 bg-blue-500/10 rounded-xl">
                  <Terminal className="w-6 h-6 text-blue-400" />
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-white">EtherFlow</h1>
              </div>
              <p className="text-zinc-400 text-lg">
                Dynamic Ethereum Smart Contract Interface Generator. Load any ABI and start interacting instantly.
              </p>
              
              <div className="glass p-6 rounded-2xl space-y-4">
                <div className="flex items-center space-x-2 text-blue-400 font-semibold mb-2">
                  <ShieldCheck className="w-5 h-5" />
                  <span>How to use</span>
                </div>
                <ol className="space-y-3 text-zinc-300">
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-zinc-800 rounded-full text-xs font-bold">1</span>
                    <span>Connect your MetaMask wallet.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-zinc-800 rounded-full text-xs font-bold">2</span>
                    <span>Enter the deployed contract address.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-zinc-800 rounded-full text-xs font-bold">3</span>
                    <span>Upload or paste the contract's JSON ABI.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-zinc-800 rounded-full text-xs font-bold">4</span>
                    <span>Switch to the target network and generate the UI.</span>
                  </li>
                </ol>
              </div>

              <div className="flex items-center space-x-2 text-zinc-500 text-sm italic">
                <AlertCircle className="w-4 h-4" />
                <span>Supports Sepolia & Base Sepolia</span>
              </div>
            </div>

            <div className="glass rounded-2xl overflow-hidden shadow-2xl">
              <AbiInput 
                onGenerate={handleGenerateUI} 
                initialNetwork={contractState.network}
              />
            </div>
          </div>
        ) : (
          <ContractDashboard 
            contract={contractState} 
            wallet={wallet} 
            onReset={handleReset} 
            addNotification={addNotification}
            onConnect={connectWallet}
          />
        )}
      </main>

      {/* Notifications Portal */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
        {notifications.map(notif => (
          <Notification key={notif.id} {...notif} />
        ))}
      </div>
    </div>
  );
}
