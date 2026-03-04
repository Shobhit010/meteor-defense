/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  GameStatus, 
  GameState, 
  Meteor, 
  MeteorType, 
  Vector2, 
  Explosion, 
  LaserBeam 
} from './types';
import GameCanvas from './components/GameCanvas';
import HUD from './components/HUD';
import Menu from './components/Menu';

const INITIAL_STATE: GameState = {
  status: GameStatus.START,
  score: 0,
  planetHealth: 100,
  energy: 100,
  maxEnergy: 100,
  difficulty: 1,
  lastMeteorSpawn: 0,
  activeMeteors: [],
  explosions: [],
  lasers: [],
  shieldActive: false,
  shieldEnergy: 100,
};

const PLANET_RADIUS = 60;
const SHIELD_RADIUS = 80;

export default function App() {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const gameLoopRef = useRef<number>(0);
  const lastUpdateRef = useRef<number>(0);

  const spawnMeteor = useCallback((difficulty: number) => {
    const angle = Math.random() * Math.PI * 2;
    // Dynamic distance based on screen size to ensure they spawn just off-screen
    const distance = Math.max(window.innerWidth, window.innerHeight) * 0.6 + 100;
    const x = Math.cos(angle) * distance + window.innerWidth / 2;
    const y = Math.sin(angle) * distance + window.innerHeight / 2;

    const targetX = window.innerWidth / 2;
    const targetY = window.innerHeight / 2;
    
    const dx = targetX - x;
    const dy = targetY - y;
    const mag = Math.sqrt(dx * dx + dy * dy);
    
    const typeRoll = Math.random();
    let type = MeteorType.STANDARD;
    let radius = 15 + Math.random() * 10;
    let health = 1;
    let speedMult = 1;

    if (difficulty > 5 && typeRoll > 0.98) {
      type = MeteorType.EXTINCT;
      radius = 60 + Math.random() * 20;
      health = 15;
      speedMult = 0.3;
    } else if (typeRoll > 0.9) {
      type = MeteorType.HEAVY;
      radius = 30 + Math.random() * 15;
      health = 3;
      speedMult = 0.7;
    } else if (typeRoll > 0.8) {
      type = MeteorType.CLUSTER;
      radius = 25 + Math.random() * 10;
      health = 2;
      speedMult = 0.8;
    } else if (typeRoll > 0.65) {
      type = MeteorType.FAST;
      radius = 10 + Math.random() * 5;
      health = 1;
      speedMult = 2.2;
    }

    const speed = (1 + Math.random() * 1.5) * (1 + difficulty * 0.1) * speedMult;

    const newMeteor: Meteor = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      position: { x, y },
      velocity: { x: (dx / mag) * speed, y: (dy / mag) * speed },
      radius,
      health,
      maxHealth: health,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.05,
      distance: mag,
      isWarning: false,
    };

    return newMeteor;
  }, []);

  const update = useCallback((time: number) => {
    if (gameState.status !== GameStatus.PLAYING) return;

    const dt = time - lastUpdateRef.current;
    lastUpdateRef.current = time;

    setGameState(prev => {
      const nextState = { ...prev };
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;

      // 1. Spawn Meteors
      let currentMeteors = [...prev.activeMeteors];
      const spawnInterval = Math.max(500, 2000 - prev.difficulty * 100);
      if (time - prev.lastMeteorSpawn > spawnInterval) {
        currentMeteors.push(spawnMeteor(prev.difficulty));
        nextState.lastMeteorSpawn = time;
        nextState.difficulty += 0.05;
      }

      // 2. Update Meteors (using the list that includes any newly spawned ones)
      nextState.activeMeteors = currentMeteors.map(m => {
        const nextPos = {
          x: m.position.x + m.velocity.x,
          y: m.position.y + m.velocity.y,
        };
        const dx = centerX - nextPos.x;
        const dy = centerY - nextPos.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        return {
          ...m,
          position: nextPos,
          distance: dist,
          rotation: m.rotation + m.rotationSpeed,
        };
      });

      // 3. Check Collisions
      const collisions: Meteor[] = [];
      nextState.activeMeteors = nextState.activeMeteors.filter(m => {
        const hitRadius = nextState.shieldActive ? SHIELD_RADIUS : PLANET_RADIUS;
        if (m.distance < hitRadius + m.radius) {
          collisions.push(m);
          return false;
        }
        return true;
      });

      // Handle Damage
      collisions.forEach(m => {
        if (nextState.shieldActive) {
          nextState.shieldEnergy = Math.max(0, nextState.shieldEnergy - 20);
          if (nextState.shieldEnergy <= 0) nextState.shieldActive = false;
        } else {
          nextState.planetHealth = Math.max(0, nextState.planetHealth - (m.type === MeteorType.HEAVY ? 20 : 10));
        }
        
        // Add impact explosion
        nextState.explosions.push({
          id: Math.random().toString(),
          position: m.position,
          radius: m.radius * 2,
          life: 1,
          color: '#ff4444',
        });
      });

      if (nextState.planetHealth <= 0) {
        nextState.status = GameStatus.GAME_OVER;
      }

      // 4. Update Explosions
      nextState.explosions = prev.explosions
        .map(e => ({ ...e, life: e.life - 0.02 }))
        .filter(e => e.life > 0);

      // 5. Update Lasers
      nextState.lasers = prev.lasers
        .map(l => ({ ...l, life: l.life - 0.1 }))
        .filter(l => l.life > 0);

      // 6. Energy Regen
      nextState.energy = Math.min(prev.maxEnergy, prev.energy + 0.1);
      
      // Shield Energy Regen
      if (!nextState.shieldActive) {
        nextState.shieldEnergy = Math.min(100, nextState.shieldEnergy + 0.05);
      }

      return nextState;
    });

    gameLoopRef.current = requestAnimationFrame(update);
  }, [gameState.status, spawnMeteor]);

  useEffect(() => {
    if (gameState.status === GameStatus.PLAYING) {
      lastUpdateRef.current = performance.now();
      gameLoopRef.current = requestAnimationFrame(update);
    } else {
      cancelAnimationFrame(gameLoopRef.current);
    }
    return () => cancelAnimationFrame(gameLoopRef.current);
  }, [gameState.status, update]);

  const handleStart = () => {
    setGameState({
      ...INITIAL_STATE,
      status: GameStatus.PLAYING,
      lastMeteorSpawn: performance.now(),
    });
  };

  const handleCanvasClick = (pos: Vector2) => {
    if (gameState.status !== GameStatus.PLAYING) return;
    if (gameState.energy < 5) return;

    setGameState(prev => {
      const next = { ...prev };
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;

      // Find meteor at click
      let hitMeteorId: string | null = null;
      next.activeMeteors = prev.activeMeteors.map(m => {
        const dx = pos.x - m.position.x;
        const dy = pos.y - m.position.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < m.radius + 20 && !hitMeteorId) {
          hitMeteorId = m.id;
          const newHealth = m.health - 1;
          
          if (newHealth <= 0) {
            next.score += m.type === MeteorType.EXTINCT ? 2500 : (m.type === MeteorType.HEAVY ? 500 : 100);
            
            // Fragmentation Logic for CLUSTER
            if (m.type === MeteorType.CLUSTER) {
              for (let i = 0; i < 3; i++) {
                const angle = (i / 3) * Math.PI * 2 + Math.random();
                const fragSpeed = 2;
                next.activeMeteors.push({
                  id: Math.random().toString(36).substr(2, 9),
                  type: MeteorType.STANDARD,
                  position: { ...m.position },
                  velocity: { 
                    x: m.velocity.x + Math.cos(angle) * fragSpeed, 
                    y: m.velocity.y + Math.sin(angle) * fragSpeed 
                  },
                  radius: 12,
                  health: 1,
                  maxHealth: 1,
                  rotation: Math.random() * Math.PI * 2,
                  rotationSpeed: (Math.random() - 0.5) * 0.1,
                  distance: m.distance,
                  isWarning: false
                });
              }
            }

            next.explosions.push({
              id: Math.random().toString(),
              position: m.position,
              radius: m.type === MeteorType.EXTINCT ? m.radius * 4 : m.radius * 2.5,
              life: 1,
              color: m.type === MeteorType.EXTINCT ? '#ff0000' : '#00f2ff',
            });
            return null;
          }
          return { ...m, health: newHealth };
        }
        return m;
      }).filter(Boolean) as Meteor[];

      // Add laser beam
      next.lasers.push({
        id: Math.random().toString(),
        start: { x: centerX, y: centerY },
        end: pos,
        life: 1,
      });

      next.energy -= 5;
      return next;
    });
  };

  const toggleShield = useCallback(() => {
    setGameState(prev => {
      if (prev.shieldEnergy < 10 && !prev.shieldActive) return prev;
      return { ...prev, shieldActive: !prev.shieldActive };
    }, []);
  }, []);

  const activatePulse = useCallback(() => {
    setGameState(prev => {
      if (prev.energy < 30) return prev;
      
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;

      const nextMeteors = prev.activeMeteors.filter(m => {
        if (m.distance < 300) {
          prev.score += 50;
          prev.explosions.push({
            id: Math.random().toString(),
            position: m.position,
            radius: m.radius * 3,
            life: 1,
            color: '#ffb300',
          });
          return false;
        }
        return true;
      });

      prev.explosions.push({
        id: 'pulse',
        position: { x: centerX, y: centerY },
        radius: 300,
        life: 1,
        color: 'rgba(255, 179, 0, 0.3)',
      });

      return {
        ...prev,
        energy: prev.energy - 30,
        activeMeteors: nextMeteors,
      };
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 's') toggleShield();
      if (e.key.toLowerCase() === 'p') activatePulse();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleShield, activatePulse]);

  return (
    <main className="w-screen h-screen relative bg-[#050505] overflow-hidden">
      <GameCanvas 
        gameState={gameState} 
        onCanvasClick={handleCanvasClick} 
      />
      
      <HUD 
        gameState={gameState} 
        onActivateShield={toggleShield}
        onActivatePulse={activatePulse}
      />

      {(gameState.status === GameStatus.START || gameState.status === GameStatus.GAME_OVER) && (
        <Menu 
          status={gameState.status} 
          score={gameState.score} 
          onStart={handleStart} 
        />
      )}
    </main>
  );
}
