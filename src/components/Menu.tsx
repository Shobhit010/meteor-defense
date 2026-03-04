import React from 'react';
import { motion } from 'motion/react';
import { Play, RotateCcw, ShieldAlert } from 'lucide-react';
import { GameStatus } from '../types';

interface MenuProps {
  status: GameStatus;
  score: number;
  onStart: () => void;
}

const Menu: React.FC<MenuProps> = ({ status, score, onStart }) => {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-[#0a0a0a] border border-white/10 p-8 rounded-sm shadow-2xl text-center font-mono"
      >
        {status === GameStatus.START ? (
          <>
            <div className="mb-8">
              <div className="flex justify-center mb-4">
                <div className="p-4 rounded-full bg-[#00f2ff]/10 border border-[#00f2ff]/30">
                  <ShieldAlert className="w-12 h-12 text-[#00f2ff]" />
                </div>
              </div>
              <h1 className="text-3xl font-bold text-white mb-2 tracking-tighter uppercase">Meteor Defense</h1>
              <p className="text-white/40 text-sm leading-relaxed">
                The planet is under threat. As the Orbital Defense Commander, your mission is to intercept incoming cosmic debris and ensure planetary survival.
              </p>
            </div>

            <div className="space-y-4 mb-8 text-left">
              <div className="flex items-start gap-3 text-xs text-white/60">
                <div className="w-1.5 h-1.5 rounded-full bg-[#00f2ff] mt-1" />
                <span>Click meteors to deploy high-intensity laser interceptors.</span>
              </div>
              <div className="flex items-start gap-3 text-xs text-white/60">
                <div className="w-1.5 h-1.5 rounded-full bg-[#00f2ff] mt-1" />
                <span>Activate shields [S] to absorb impacts when overwhelmed.</span>
              </div>
              <div className="flex items-start gap-3 text-xs text-white/60">
                <div className="w-1.5 h-1.5 rounded-full bg-[#00f2ff] mt-1" />
                <span>Manage reactor energy carefully. Every action has a cost.</span>
              </div>
            </div>

            <button
              onClick={onStart}
              className="w-full py-4 bg-[#00f2ff] text-black font-bold uppercase tracking-widest hover:bg-white transition-colors flex items-center justify-center gap-2 group"
            >
              <Play className="w-4 h-4 fill-current" />
              Initialize Defense
            </button>
          </>
        ) : (
          <>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-red-500 mb-2 uppercase tracking-tighter">Planetary Failure</h2>
              <div className="text-5xl font-bold text-white mb-4 crt-glow">
                {score.toLocaleString()}
              </div>
              <p className="text-white/40 text-sm">
                The atmosphere has collapsed. The mission has ended.
              </p>
            </div>

            <button
              onClick={onStart}
              className="w-full py-4 border border-white/20 text-white font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Re-establish Link
            </button>
          </>
        )}

        <div className="mt-8 pt-6 border-t border-white/5 flex justify-between items-center text-[10px] text-white/20 uppercase">
          <span>Secure Channel 01</span>
          <span>Earth Defense Command</span>
        </div>
      </motion.div>
    </div>
  );
};

export default Menu;
