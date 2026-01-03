export enum DiceType {
  D6 = 'D6',
  D8 = 'D8',
  D12 = 'D12',
  D20 = 'D20',
}

export enum MaterialType {
  RESIN = 'Resin',
  GOLD = 'Gold',
  GLASS = 'Glass',
  CYBER = 'Cyber',
}

export interface DiceConfig {
  type: DiceType;
  color: string;
  material: MaterialType;
}

export interface PhysicsProps {
  position: [number, number, number];
  rotation: [number, number, number];
  velocity?: [number, number, number];
  angularVelocity?: [number, number, number];
}