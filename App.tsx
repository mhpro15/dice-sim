import React, { useState, Suspense } from 'react';
import { Canvas, ThreeElements } from '@react-three/fiber';
import Scene from './components/Scene';
import UI from './components/UI';
import { DiceConfig, DiceType, MaterialType } from './types';

declare global {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

function App() {
  const [triggerRoll, setTriggerRoll] = useState(0);
  const [config, setConfig] = useState<DiceConfig>({
    type: DiceType.D6,
    material: MaterialType.RESIN,
    color: '#e11d48'
  });

  const handleRoll = () => {
    setTriggerRoll(prev => prev + 1);
  };

  return (
    <div className="w-full h-screen bg-white relative overflow-hidden font-sans">
      <UI config={config} setConfig={setConfig} onRoll={handleRoll} />
      
      {/* alpha: true allows the CSS white background to be seen, avoiding WebGL tone mapping turning white to gray */}
      <Canvas shadows dpr={[1, 2]} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}>
        <Suspense fallback={null}>
          <Scene config={config} triggerRoll={triggerRoll} />
        </Suspense>
      </Canvas>
      
      <div className="absolute bottom-4 left-6 text-slate-300 text-xs pointer-events-none">
        React Three Fiber • Cannon.js • Tailwind
      </div>
    </div>
  );
}

export default App;