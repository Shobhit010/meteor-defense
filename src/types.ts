
export enum GameStatus {
  START = 'START',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
}

export enum MeteorType {
  STANDARD = 'STANDARD',
  FAST = 'FAST',
  HEAVY = 'HEAVY',
  CLUSTER = 'CLUSTER',
  EXTINCT = 'EXTINCT',
}

export enum DefenseType {
  LASER = 'LASER',
  SHIELD = 'SHIELD',
  PULSE = 'PULSE',
}

export interface Vector2 {
  x: number;
  y: number;
}

export interface Meteor {
  id: string;
  type: MeteorType;
  position: Vector2;
  velocity: Vector2;
  radius: number;
  health: number;
  maxHealth: number;
  rotation: number;
  rotationSpeed: number;
  distance: number; // Distance to planet
  isWarning: boolean;
}

export interface Explosion {
  id: string;
  position: Vector2;
  radius: number;
  life: number; // 0 to 1
  color: string;
}

export interface LaserBeam {
  id: string;
  start: Vector2;
  end: Vector2;
  life: number;
}

export interface GameState {
  status: GameStatus;
  score: number;
  planetHealth: number;
  energy: number;
  maxEnergy: number;
  difficulty: number;
  lastMeteorSpawn: number;
  activeMeteors: Meteor[];
  explosions: Explosion[];
  lasers: LaserBeam[];
  shieldActive: boolean;
  shieldEnergy: number;
}
