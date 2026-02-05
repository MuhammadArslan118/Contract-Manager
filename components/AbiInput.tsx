
import React, { useState } from 'react';
import { FileJson, Hash, Terminal, Network, UploadCloud, Info } from 'lucide-react';
import { NetworkId } from '../types';
import { NETWORKS } from '../constants';
import { parseAbi, validateAddress } from '../services/web3Service';

interface AbiInputProps {
  onGenerate: (address: string, abi: any[], network: NetworkId) => void;
  initialNetwork: NetworkId;
}

const AbiInput: React.FC<AbiInputProps> = ({ onGenerate, initialNetwork }) => {
  const [address, setAddress] = useState('');
  const [abiText, setAbiText] = useState('');
  const [network, setNetwork] = useState<NetworkId>(initialNetwork);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        setAbiText(text);
        setError(null);
      } catch (err) {
        setError('Error reading file');
      }
    };
    reader.readAsText(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateAddress(address.trim())) {
      setError('Invalid Ethereum address format');
      return;
    }

    try {
      const parsed = parseAbi(abiText);
      onGenerate(address.trim(), parsed, network);
    } catch (err: any) {
      setError(err.message || 'Failed to parse ABI');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-8 space-y-6">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-zinc-400 mb-2 flex items-center gap-2">
            <Hash className="w-4 h-4 text-blue-400" />
            Contract Address
          </label>
          <input
            type="text"
            placeholder="0x..."
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-white mono"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-zinc-400 mb-2 flex items-center gap-2">
            <Network className="w-4 h-4 text-purple-400" />
            Target Network
          </label>
          <div className="grid grid-cols-2 gap-3">
            {Object.values(NETWORKS).map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setNetwork(n.id as NetworkId)}
                className={`flex flex-col items-start px-4 py-3 rounded-xl border transition-all ${
                  network === n.id 
                    ? 'bg-blue-600/10 border-blue-500 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.2)]' 
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <span className="text-xs font-bold uppercase tracking-wider opacity-60">Network</span>
                <span className="font-semibold">{n.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-zinc-400 flex items-center gap-2">
              <FileJson className="w-4 h-4 text-emerald-400" />
              Contract ABI (JSON)
            </label>
            <div className="relative cursor-pointer">
              <input
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <span className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1 bg-blue-500/10 px-2 py-1 rounded">
                <UploadCloud className="w-3 h-3" />
                Upload JSON
              </span>
            </div>
          </div>
          <textarea
            value={abiText}
            onChange={(e) => setAbiText(e.target.value)}
            placeholder='[{"inputs":[],"name":"owner","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"}...]'
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 h-48 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-white mono text-sm resize-none"
            required
          />
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl flex items-start gap-3 text-sm animate-in slide-in-from-top-2">
          <Info className="w-5 h-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <button
        type="submit"
        className="w-full bg-white hover:bg-zinc-200 text-zinc-950 font-bold py-4 rounded-xl transition-all shadow-xl hover:shadow-2xl active:scale-95 flex items-center justify-center gap-2 text-lg"
      >
        <Terminal className="w-5 h-5" />
        Generate Interface
      </button>
    </form>
  );
};

export default AbiInput;
