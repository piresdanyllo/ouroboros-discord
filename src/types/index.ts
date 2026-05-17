export type RotationSide = "Norte" | "Direita" | "Sul" | "Esquerda";

export interface RotationReference {
  date: string; // YYYY-MM-DD
  index: number; // 0..3
}
