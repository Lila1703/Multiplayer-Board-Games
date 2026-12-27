// Würfel-Animation für Die3D: Der Würfel dreht sich (spins) und hüpft dabei kurz (bounce).

export const ROLL_MS = 1050; // so lange dauert ein Wurf, bis der Würfel ruhig liegt

// Für den nächsten Wurf zwei oder drei Umdrehungen mehr
export const addSpins = (spins) => spins + 2 + Math.floor(Math.random() * 2);

export function bounce(el) {
  el?.animate([
    { transform: "translateY(0) rotate(0deg)" },
    { transform: "translateY(-36px) rotate(-14deg)", offset: 0.25 },
    { transform: "translateY(0) rotate(10deg)", offset: 0.5 },
    { transform: "translateY(-12px) rotate(-6deg)", offset: 0.7 },
    { transform: "translateY(0) rotate(0deg)" },
  ], { duration: 950, easing: "ease-out" });
}
