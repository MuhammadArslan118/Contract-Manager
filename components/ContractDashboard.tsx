
import React, { useState, useMemo } from 'react';
import { 
  ArrowLeft, 
  Search, 
  Code, 
  FileText, 
  Settings, 
  Layers,
  Activity,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import { ContractState, WalletState, AbiFunction } from '../types';
import FunctionCard from './FunctionCard';
import { NETWORKS } from '../constants';

interface ContractDashboardProps {
  contract: ContractState;
  wallet: WalletState;
  onReset: () => void;
  onConnect: () => void;
  addNotification: (msg: string, type?: any) => void;
}

const ContractDashboard: React.FC<ContractDashboardProps> = ({ 
  contract, 
  wallet, 
  onReset, 
  onConnect,
  addNotification 
}) => {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'read' | 'write'>('all');

  const functions = useMemo(() => {
    return contract.abi
      .filter((item: any) => item.type === 'function')
      .map((item: any) => ({
        name: item.name,
        type: item.type,
        stateMutability: item.stateMutability,
        inputs: item.inputs || [],
        outputs: item.outputs || []
      })) as AbiFunction[];
  }, [contract.abi]);

  const readFunctions = functions.filter(f => ['view', 'pure'].includes(f.stateMutability));
  const writeFunctions = functions.filter(f => !['view', 'pure'].includes(f.stateMutability));

  const filteredFunctions = useMemo(() => {
    let list = activeTab === 'all' ? functions : activeTab === 'read' ? readFunctions : writeFunctions;
    if (search) {
      list = list.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));
    }
    return list;
  }, [activeTab, functions, readFunctions, writeFunctions, search]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <button 
            onClick={onReset}
            className="text-zinc-500 hover:text-white flex items-center gap-1 text-sm transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Load different contract
          </button>
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Code className="w-6 h-6 text-blue-400" />
            </div>
            <span className="mono text-lg break-all">{contract.address}</span>
          </h2>
          <div className="flex items-center gap-3 pt-1">
            <span className="px-2 py-0.5 bg-zinc-800 text-zinc-400 rounded-md text-[10px] font-bold uppercase tracking-wider">
              {NETWORKS[contract.network].name}
            </span>
            <a 
              href={`${NETWORKS[contract.network].explorer}/address/${contract.address}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-500 hover:text-blue-400 transition-colors"
            >
              <Activity className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input 
              type="text"
              placeholder="Search functions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 w-full md:w-64 transition-all"
            />
          </div>
        </div>
      </div>

      <div className="flex border-b border-zinc-800">
        {[
          { id: 'all', label: 'All Functions', count: functions.length },
          { id: 'read', label: 'Read Only', count: readFunctions.length },
          { id: 'write', label: 'Write / Transaction', count: writeFunctions.length }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-6 py-4 text-sm font-semibold transition-all relative ${
              activeTab === tab.id ? 'text-blue-400' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <span className="flex items-center gap-2">
              {tab.label}
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                activeTab === tab.id ? 'bg-blue-400/20 text-blue-400' : 'bg-zinc-800 text-zinc-500'
              }`}>
                {tab.count}
              </span>
            </span>
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500"></div>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
        {filteredFunctions.length > 0 ? (
          filteredFunctions.map((func, idx) => (
            <FunctionCard 
              key={`${func.name}-${idx}`} 
              func={func} 
              contract={contract}
              wallet={wallet}
              onConnect={onConnect}
              addNotification={addNotification}
            />
          ))
        ) : (
          <div className="col-span-full py-20 text-center">
            <div className="inline-flex p-6 bg-zinc-900/50 rounded-full mb-4">
              <Layers className="w-10 h-10 text-zinc-700" />
            </div>
            <h3 className="text-xl font-semibold text-zinc-400">No functions found</h3>
            <p className="text-zinc-600 mt-2">Try adjusting your search or filter</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContractDashboard;
