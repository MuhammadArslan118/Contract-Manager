
import React, { useState } from 'react';
import { 
  Play, 
  Send, 
  Loader2, 
  ChevronRight, 
  ChevronDown,
  ExternalLink,
  Cpu,
  Info,
  FileText,
  AlertTriangle
} from 'lucide-react';
import { ethers } from 'ethers';
import { AbiFunction, ContractState, WalletState } from '../types';
import { getContractInstance, getProvider, switchNetwork } from '../services/web3Service';
import { NETWORKS } from '../constants';
import ParameterInput from './ParameterInput';

interface FunctionCardProps {
  func: AbiFunction;
  contract: ContractState;
  wallet: WalletState;
  onConnect: () => void;
  addNotification: (msg: string, type?: any) => void;
}

const FunctionCard: React.FC<FunctionCardProps> = ({ 
  func, 
  contract, 
  wallet, 
  onConnect,
  addNotification 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [inputs, setInputs] = useState<Record<string, any>>({});
  const [payableValue, setPayableValue] = useState('');
  const [result, setResult] = useState<any>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const isRead = ['view', 'pure'].includes(func.stateMutability);
  const isPayable = func.stateMutability === 'payable';

  const handleInputChange = (path: string, value: any) => {
    setInputs(prev => ({ ...prev, [path]: value }));
  };

  const prepareArgs = (params: any[], currentPath = ''): any[] => {
    return params.map((p, i) => {
      const path = currentPath ? `${currentPath}.${i}` : `${i}`;
      const val = inputs[path];
      
      if (p.type.includes('[]')) {
        try {
          return val.split(',').map((s: string) => s.trim());
        } catch { return []; }
      }
      
      if (p.type === 'bool') return val === 'true';
      return val || "";
    });
  };

  const execute = async () => {
    if (!wallet.isConnected) {
      onConnect();
      return;
    }

    const networkConfig = NETWORKS[contract.network];
    // Ensure decimal comparison
    if (wallet.chainId !== networkConfig.id) {
      setLoading(true);
      try {
        await switchNetwork(networkConfig);
      } catch (err: any) {
        addNotification(`Please switch MetaMask to ${networkConfig.name}`, 'error');
        setLoading(false);
        return;
      }
      setLoading(false);
    }

    setLoading(true);
    setResult(null);
    setTxHash(null);
    setLocalError(null);

    try {
      const provider = await getProvider();
      const signer = await provider.getSigner();
      const instance = await getContractInstance(contract.address, contract.abi, isRead ? provider : signer);

      const args = prepareArgs(func.inputs);
      
      if (isRead) {
        const res = await (instance as any)[func.name](...args);
        setResult(res);
        addNotification(`Call successful: ${func.name}`, 'success');
      } else {
        const options: any = {};
        if (isPayable && payableValue) {
          options.value = ethers.parseEther(payableValue);
        }

        const tx = await (instance as any)[func.name](...args, options);
        setTxHash(tx.hash);
        addNotification('Transaction submitted', 'info');
        
        const receipt = await tx.wait();
        if (receipt.status === 1) {
          addNotification('Transaction confirmed!', 'success');
          setResult('Success: 1');
        } else {
          addNotification('Transaction reverted', 'error');
          setResult('Failed: 0');
        }
      }
    } catch (err: any) {
      console.error("Contract Error:", err);
      
      let errorMessage = "Execution failed";
      let detailMessage = null;

      // specific handling for ethers BAD_DATA / 0x result
      if (err.code === 'BAD_DATA' || (err.info && err.info.error && err.info.error.message?.includes('0x'))) {
        errorMessage = "Contract not found (0x response)";
        detailMessage = `The address ${contract.address} does not appear to have a contract deployed on ${NETWORKS[contract.network].name}. Please check the address and network selection.`;
      } else if (err.code === 'CALL_EXCEPTION') {
        errorMessage = "Call Exception (Reverted)";
        detailMessage = err.reason || "The contract call reverted. Ensure inputs are correct and you are on the right network.";
      } else if (err.code === 'ACTION_REJECTED') {
        errorMessage = "User rejected transaction";
      } else {
        errorMessage = err.reason || err.message || "Unknown Error";
      }

      setLocalError(detailMessage || errorMessage);
      addNotification(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`glass border rounded-2xl overflow-hidden transition-all duration-300 ${
      isExpanded ? 'ring-1 ring-blue-500/50 border-blue-500/50' : 'border-zinc-800'
    }`}>
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-zinc-800/30 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={`p-1.5 rounded-lg ${isRead ? 'bg-emerald-500/10 text-emerald-400' : 'bg-orange-500/10 text-orange-400'}`}>
            {isRead ? <FileText className="w-5 h-5" /> : <Send className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="font-bold text-lg flex items-center gap-2">
              {func.name}
              <span className="text-[10px] font-normal opacity-50 mono text-zinc-400">
                ({func.inputs.length} inputs)
              </span>
            </h3>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">
              {func.stateMutability}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {isExpanded ? <ChevronDown className="w-5 h-5 text-zinc-600" /> : <ChevronRight className="w-5 h-5 text-zinc-600" />}
        </div>
      </button>

      {isExpanded && (
        <div className="p-5 border-t border-zinc-800 space-y-6 animate-in slide-in-from-top-2">
          {func.inputs.length > 0 && (
            <div className="space-y-4">
              {func.inputs.map((param, i) => (
                <ParameterInput 
                  key={i}
                  param={param}
                  path={`${i}`}
                  onChange={handleInputChange}
                />
              ))}
            </div>
          )}

          {isPayable && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-orange-400 uppercase tracking-widest flex items-center gap-2">
                <Info className="w-3 h-3" />
                Ether Value (Payable)
              </label>
              <div className="relative">
                <input 
                  type="text"
                  placeholder="0.0"
                  value={payableValue}
                  onChange={(e) => setPayableValue(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 focus:outline-none focus:ring-1 focus:ring-orange-500 text-sm mono"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-600 uppercase">ETH</span>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-4">
            <button
              onClick={execute}
              disabled={loading}
              className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                loading ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' : 
                isRead ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/20' : 
                'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20'
              }`}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : isRead ? <Play className="w-5 h-5" /> : <Cpu className="w-5 h-5" />}
              {loading ? 'Executing...' : isRead ? 'Call Function' : 'Transact'}
            </button>

            {localError && (
              <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-xl space-y-1 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                   <p className="text-xs font-bold text-red-400 uppercase tracking-wider">Error Details</p>
                   <p className="text-sm text-red-200">{localError}</p>
                </div>
              </div>
            )}

            {txHash && (
              <div className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-800 flex items-center justify-between text-xs">
                <span className="text-zinc-500">Transaction Hash:</span>
                <a 
                  href={`${NETWORKS[contract.network].explorer}/tx/${txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:underline flex items-center gap-1 mono"
                >
                  {txHash.slice(0, 10)}...{txHash.slice(-8)}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}

            {result !== null && (
              <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl space-y-2 animate-in fade-in zoom-in-95">
                <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Output</p>
                <div className="text-sm mono text-emerald-400 break-words whitespace-pre-wrap">
                  {typeof result === 'bigint' ? result.toString() : 
                   typeof result === 'object' ? JSON.stringify(result, (k, v) => typeof v === 'bigint' ? v.toString() : v, 2) : 
                   result.toString()}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FunctionCard;
