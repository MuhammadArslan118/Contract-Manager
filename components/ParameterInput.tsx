
import React from 'react';
import { FunctionParam } from '../types';

interface ParameterInputProps {
  param: FunctionParam;
  path: string;
  onChange: (path: string, value: any) => void;
}

const ParameterInput: React.FC<ParameterInputProps> = ({ param, path, onChange }) => {
  const isAddress = param.type.includes('address');
  const isNumber = param.type.includes('uint') || param.type.includes('int');
  const isBool = param.type === 'bool';
  const isArray = param.type.includes('[]');

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center px-1">
        <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest">
          {param.name || 'unnamed'} <span className="opacity-50 lowercase ml-1">({param.type})</span>
        </label>
      </div>

      {isBool ? (
        <select 
          onChange={(e) => onChange(path, e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm mono text-white"
        >
          <option value="false">False</option>
          <option value="true">True</option>
        </select>
      ) : (
        <input
          type="text"
          placeholder={isArray ? 'item1, item2, ...' : isAddress ? '0x...' : isNumber ? '123' : 'string value'}
          onChange={(e) => onChange(path, e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm mono text-white placeholder:text-zinc-700"
        />
      )}
    </div>
  );
};

export default ParameterInput;
