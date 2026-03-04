import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Zap, Target, Activity, AlertTriangle } from 'lucide-react';
import { GameState } from '../types';

interface HUDProps {
  gameState: GameState;
  onActivateShield: () => void;
  onActivatePulse: () => void;
}

const HUD: React.FC<HUDProps> = ({ gameState, onActivateShield, onActivatePulse }) => {
  const healthPercent = (gameState.planetHealth / 100) * 100;
  const energyPercent = (gameState.energy / gameState.maxEnergy) * 100;
  const shieldPercent = gameState.shieldEnergy;

  return (
    <div className="absolute inset-0 pointer-events-none p-6 font-mono flex flex-col justify-between">
      {/* Top Bar: Status & Score */}
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3 bg-black/40 border border-white/10 p-3 rounded-sm backdrop-blur-md">
            <Activity className="w-4 h-4 text-[#00f2ff]" />
            <div>
              <div className="text-[10px] text-white/40 uppercase tracking-widest">Planetary Integrity</div>
              <div className="flex items-center gap-2">
                <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-[#00f2ff]"
                    initial={{ width: '100%' }}
                    animate={{ width: `${healthPercent}%` }}
                    style={{ backgroundColor: healthPercent < 30 ? '#ff4444' : '#00f2ff' }}
                  />
                </div>
                <span className={`text-xs ${healthPercent < 30 ? 'text-[#ff4444]' : 'text-[#00f2ff]'}`}>
                  {Math.round(healthPercent)}%
                </span>
              </div>
            </div>
          </div>
          
          <AnimatePresence>
            {gameState.activeMeteors.some(m => m.distance < 200) && (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex items-center gap-2 bg-red-500/20 border border-red-500/50 p-2 rounded-sm"
              >
                <AlertTriangle className="w-4 h-4 text-red-500 animate-pulse" />
                <span className="text-[10px] text-red-500 font-bold uppercase tracking-tighter">
                  Proximity Warning: Impact Imminent
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="text-right">
          <div className="text-[10px] text-white/40 uppercase tracking-widest">Defense Score</div>
          <div className="text-4xl font-bold text-white crt-glow">
            {gameState.score.toLocaleString().padStart(6, '0')}
          </div>
        </div>
      </div>

      {/* Bottom Bar: Controls & Energy */}
      <div className="flex justify-between items-end">
        <div className="flex gap-4">
          {/* Shield Control */}
          <div className="flex flex-col gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); onActivateShield(); }}
              className={`pointer-events-auto p-4 border transition-all duration-200 group relative ${
                gameState.shieldActive 
                ? 'bg-[#00f2ff] border-[#00f2ff] text-black' 
                : 'bg-black/40 border-white/10 text-white/60 hover:border-[#00f2ff] hover:text-[#00f2ff]'
              }`}
            >
              <Shield className="w-6 h-6" />
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-[#00f2ff] rounded-full animate-ping opacity-75" />
            </button>
            <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#00f2ff]" 
                style={{ width: `${shieldPercent}%` }}
              />
            </div>
            <span className="text-[8px] text-white/40 uppercase text-center">Shield [S]</span>
          </div>

          {/* Pulse Control */}
          <div className="flex flex-col gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); onActivatePulse(); }}
              disabled={gameState.energy < 30}
              className={`pointer-events-auto p-4 border transition-all duration-200 relative ${
                gameState.energy >= 30
                ? 'bg-black/40 border-white/10 text-white/60 hover:border-amber-500 hover:text-amber-500'
                : 'bg-black/20 border-white/5 text-white/20 cursor-not-allowed'
              }`}
            >
              <Zap className="w-6 h-6" />
            </button>
            <span className="text-[8px] text-white/40 uppercase text-center">Pulse [P]</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-3 bg-black/40 border border-white/10 p-3 rounded-sm backdrop-blur-md">
            <div className="text-right">
              <div className="text-[10px] text-white/40 uppercase tracking-widest">Reactor Energy</div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-amber-500">{Math.round(energyPercent)}%</span>
                <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-amber-500"
                    initial={{ width: '100%' }}
                    animate={{ width: `${energyPercent}%` }}
                  />
                </div>
              </div>
            </div>
            <Target className="w-4 h-4 text-amber-500" />
          </div>
          
          <div className="text-[9px] text-white/20 uppercase">
            Orbital Defense System v4.2 // Sector 7G
          </div>
        </div>
      </div>

      {/* Crosshair Overlay (Visual only) */}
      <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
        <div className="w-64 h-64 border border-white rounded-full flex items-center justify-center">
          <div className="w-32 h-32 border border-white rounded-full" />
          <div className="absolute w-full h-[1px] bg-white" />
          <div className="absolute w-[1px] h-full bg-white" />
        </div>
      </div>
    </div>
  );
};

export default HUD;
