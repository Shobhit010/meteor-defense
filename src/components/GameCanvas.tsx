import React, { useEffect, useRef } from 'react';
import { GameState, Vector2, Meteor, Explosion, LaserBeam } from '../types';

interface GameCanvasProps {
  gameState: GameState;
  onCanvasClick: (pos: Vector2) => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, onCanvasClick }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const gameStateRef = useRef(gameState);

  // Keep ref in sync with prop for the animation loop
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      const state = gameStateRef.current;
      const { width, height } = canvas;
      const centerX = width / 2;
      const centerY = height / 2;

      ctx.clearRect(0, 0, width, height);

      // 1. Draw Starfield (Static-ish)
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 100; i++) {
        const x = (Math.sin(i * 123.45) * 0.5 + 0.5) * width;
        const y = (Math.cos(i * 678.9) * 0.5 + 0.5) * height;
        const size = Math.random() * 1.5;
        ctx.globalAlpha = 0.2 + Math.random() * 0.3;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1.0;

      // 2. Draw Planet
      const planetRadius = 60;
      
      // Outer Glow
      const glow = ctx.createRadialGradient(centerX, centerY, planetRadius, centerX, centerY, planetRadius + 40);
      glow.addColorStop(0, 'rgba(0, 242, 255, 0.2)');
      glow.addColorStop(1, 'rgba(0, 242, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(centerX, centerY, planetRadius + 40, 0, Math.PI * 2);
      ctx.fill();

      // Shield if active
      if (state.shieldActive) {
        ctx.strokeStyle = '#00f2ff';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(centerX, centerY, planetRadius + 20, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        
        ctx.fillStyle = 'rgba(0, 242, 255, 0.1)';
        ctx.beginPath();
        ctx.arc(centerX, centerY, planetRadius + 20, 0, Math.PI * 2);
        ctx.fill();
      }

      // Planet Body
      ctx.fillStyle = '#0a0a0a';
      ctx.beginPath();
      ctx.arc(centerX, centerY, planetRadius, 0, Math.PI * 2);
      ctx.fill();
      
      // Planet Atmosphere Rim
      ctx.strokeStyle = '#00f2ff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(centerX, centerY, planetRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Planet Surface Detail (Simple arcs)
      ctx.strokeStyle = 'rgba(0, 242, 255, 0.1)';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, planetRadius * 0.8, planetRadius * (0.2 + i * 0.15), 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3. Draw Meteors
      state.activeMeteors.forEach(meteor => {
        const { position, radius, rotation, type, health, maxHealth } = meteor;
        
        // Trajectory Arc
        ctx.strokeStyle = type === 'EXTINCT' ? 'rgba(255, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.05)';
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(position.x, position.y);
        ctx.lineTo(centerX, centerY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Meteor Body
        ctx.save();
        ctx.translate(position.x, position.y);
        ctx.rotate(rotation);
        
        if (type === 'EXTINCT') {
          // Extinction level object: Huge, glowing, cratered
          const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
          gradient.addColorStop(0, '#331111');
          gradient.addColorStop(0.8, '#1a0505');
          gradient.addColorStop(1, '#ff0000');
          ctx.fillStyle = gradient;
          ctx.strokeStyle = '#ff4444';
          ctx.shadowBlur = 20;
          ctx.shadowColor = '#ff0000';
        } else if (type === 'CLUSTER') {
          // Cluster: Multiple small rocks bound together
          ctx.fillStyle = '#4a4a4a';
          ctx.strokeStyle = '#00f2ff';
          ctx.lineWidth = 1;
        } else {
          ctx.fillStyle = type === 'HEAVY' ? '#444' : '#666';
          ctx.strokeStyle = health < maxHealth ? '#ff4444' : '#888';
        }
        
        ctx.lineWidth = 1;
        
        // Draw irregular polygon for meteor
        ctx.beginPath();
        const sides = type === 'EXTINCT' ? 12 : (type === 'CLUSTER' ? 5 : 6);
        for (let i = 0; i < sides; i++) {
          const angle = (i / sides) * Math.PI * 2;
          const r = radius * (0.8 + Math.sin(i * 1.5) * 0.2);
          const px = Math.cos(angle) * r;
          const py = Math.sin(angle) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Add "sub-rocks" for cluster visual
        if (type === 'CLUSTER') {
          for (let i = 0; i < 3; i++) {
            const angle = (i / 3) * Math.PI * 2;
            const dist = radius * 0.5;
            ctx.beginPath();
            ctx.arc(Math.cos(angle) * dist, Math.sin(angle) * dist, radius * 0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
        
        ctx.restore();

        // Health Bar for EXTINCT or HEAVY
        if (type === 'EXTINCT' || type === 'HEAVY') {
          const barWidth = radius * 2;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
          ctx.fillRect(position.x - radius, position.y - radius - 10, barWidth, 3);
          ctx.fillStyle = type === 'EXTINCT' ? '#ff0000' : '#00f2ff';
          ctx.fillRect(position.x - radius, position.y - radius - 10, barWidth * (health / maxHealth), 3);
        }

        // Distance Indicator Overlay
        if (meteor.distance < 300) {
          ctx.font = '10px JetBrains Mono';
          ctx.fillStyle = meteor.distance < 150 ? '#ff4444' : '#00f2ff';
          ctx.fillText(`${Math.round(meteor.distance)}km`, position.x + radius + 5, position.y);
        }
      });

      // 4. Draw Lasers
      ctx.lineWidth = 2;
      state.lasers.forEach(laser => {
        ctx.strokeStyle = `rgba(0, 242, 255, ${laser.life})`;
        ctx.beginPath();
        ctx.moveTo(laser.start.x, laser.start.y);
        ctx.lineTo(laser.end.x, laser.end.y);
        ctx.stroke();
        
        // Hit point glow
        ctx.fillStyle = `rgba(255, 255, 255, ${laser.life})`;
        ctx.beginPath();
        ctx.arc(laser.end.x, laser.end.y, 3, 0, Math.PI * 2);
        ctx.fill();
      });

      // 5. Draw Explosions
      state.explosions.forEach(exp => {
        ctx.globalAlpha = exp.life;
        ctx.fillStyle = exp.color;
        ctx.beginPath();
        ctx.arc(exp.position.x, exp.position.y, exp.radius * (1 - exp.life * 0.5), 0, Math.PI * 2);
        ctx.fill();
        
        // Shockwave ring
        ctx.strokeStyle = exp.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(exp.position.x, exp.position.y, exp.radius * (1 + (1 - exp.life) * 2), 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.globalAlpha = 1.0;

      animationFrameId = requestAnimationFrame(render);
    };

    const handleResize = () => {
      if (containerRef.current && canvas) {
        canvas.width = containerRef.current.clientWidth;
        canvas.height = containerRef.current.clientHeight;
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();
    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []); // Only run once on mount

  const handleClick = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    onCanvasClick({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden bg-[#050505]">
      <div className="absolute inset-0 grid-overlay pointer-events-none opacity-20" />
      <div className="scanline pointer-events-none" />
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        className="block w-full h-full cursor-crosshair"
      />
    </div>
  );
};

export default GameCanvas;
