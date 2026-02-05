
import React from 'react';
import { Wallet, LogOut, ChevronDown, Activity } from 'lucide-react';
import { WalletState, NetworkConfig } from '../types';

interface NavbarProps {
  wallet: WalletState;
  onConnect: () => void;
  network: NetworkConfig;
}

const Navbar: React.FC<NavbarProps> = ({ wallet, onConnect, network }) => {
  const formatAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  return (
    <nav className="sticky top-0 z-40 w-full glass border-b border-zinc-800 px-4 py-3">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight hidden sm:block">EtherFlow</span>
        </div>

        <div className="flex items-center space-x-4">
          {wallet.isConnected ? (
            <div className="flex items-center space-x-2">
              <div className="hidden md:flex flex-col items-end mr-2">
                <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">Network</span>
                <span className="text-xs font-semibold text-blue-400">{network.name}</span>
              </div>
              <div className="flex items-center bg-zinc-900/50 border border-zinc-800 rounded-full pl-3 pr-1 py-1">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3 animate-pulse"></div>
                <span className="text-sm font-medium mr-3 mono">{formatAddress(wallet.address!)}</span>
                <button 
                  onClick={() => window.location.reload()}
                  className="p-1 hover:bg-zinc-800 rounded-full transition-colors"
                >
                  <LogOut className="w-4 h-4 text-zinc-400" />
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={onConnect}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-full font-semibold transition-all hover:scale-105 active:scale-95"
            >
              <Wallet className="w-4 h-4" />
              <span>Connect Wallet</span>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
