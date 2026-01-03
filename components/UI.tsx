import React from 'react';
import { DiceConfig, DiceType, MaterialType } from '../types';
import { Dices, Cuboid, Hexagon, Circle, Diamond, Sparkles, Box, RefreshCcw } from 'lucide-react';

interface UIProps {
  config: DiceConfig;
  setConfig: React.Dispatch<React.SetStateAction<DiceConfig>>;
  onRoll: () => void;
}

const UI: React.FC<UIProps> = ({ config, setConfig, onRoll }) => {
  
  const colors = [
    { name: 'Pure White', value: '#ffffff' },
    { name: 'Ruby Red', value: '#e11d48' },
    { name: 'Deep Ocean', value: '#0ea5e9' },
    { name: 'Emerald', value: '#10b981' },
    { name: 'Obsidian', value: '#1f2937' },
  ];

  const DiceIcons = {
    [DiceType.D6]: Box,
    [DiceType.D8]: Diamond,
    [DiceType.D12]: Hexagon, // Approx
    [DiceType.D20]: Circle,  // Approx
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 z-10">
      
      {/* Header */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div>
          <h1 className="text-3xl font-light tracking-tight text-slate-800">Pure Luck</h1>
          <p className="text-slate-400 text-sm">High Fidelity Physics Demo</p>
        </div>
        
        {/* Roll Button (Main CTA) */}
        <button 
          onClick={onRoll}
          className="group relative flex items-center justify-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-full shadow-lg hover:shadow-xl hover:scale-105 hover:bg-black transition-all duration-300 active:scale-95"
        >
          <RefreshCcw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-700" />
          <span className="font-medium tracking-wide">ROLL DICE</span>
        </button>
      </div>

      {/* Controls Panel */}
      <div className="bg-white/80 backdrop-blur-md p-6 rounded-3xl shadow-2xl border border-white/50 w-full max-w-sm pointer-events-auto self-end">
        
        {/* Dice Type Selection */}
        <div className="mb-6">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 block">Shape</label>
          <div className="flex gap-2 justify-between">
            {Object.values(DiceType).map((type) => {
              const Icon = DiceIcons[type] || Dices;
              return (
                <button
                  key={type}
                  onClick={() => setConfig({ ...config, type })}
                  className={`flex-1 h-12 rounded-xl flex items-center justify-center transition-all ${
                    config.type === type 
                      ? 'bg-slate-900 text-white shadow-md scale-105' 
                      : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                  }`}
                  title={type}
                >
                  <Icon className="w-5 h-5" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Material Selection */}
        <div className="mb-6">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 block">Material</label>
          <div className="grid grid-cols-2 gap-3">
             {Object.values(MaterialType).map((mat) => (
               <button
                 key={mat}
                 onClick={() => setConfig({ ...config, material: mat })}
                 className={`px-4 py-3 rounded-xl text-sm font-medium transition-all text-left flex items-center gap-2 ${
                    config.material === mat
                    ? 'bg-indigo-50 text-indigo-900 ring-2 ring-indigo-500 ring-offset-2'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                 }`}
               >
                 <Sparkles className={`w-4 h-4 ${config.material === mat ? 'text-indigo-500' : 'text-slate-300'}`} />
                 {mat}
               </button>
             ))}
          </div>
        </div>

        {/* Color Selection */}
        <div>
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 block">Finish</label>
          <div className="flex gap-3">
            {colors.map((c) => (
              <button
                key={c.name}
                onClick={() => setConfig({ ...config, color: c.value })}
                className={`w-10 h-10 rounded-full border-2 transition-transform hover:scale-110 ${
                  config.color === c.value ? 'border-slate-900 scale-110' : 'border-transparent'
                }`}
                style={{ backgroundColor: c.value }}
                title={c.name}
                aria-label={c.name}
              />
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default UI;