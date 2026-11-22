// Französisches Blatt für Schwimmen, Mau-Mau und Durak: Farben, Kartennamen und das Skatblatt.
export const SUITS = ["♣", "♠", "♥", "♦"];
export const SUIT_NAMES = ["Kreuz", "Pik", "Herz", "Karo"];
export const isRed = (suitIndex) => suitIndex >= 2; // Herz und Karo

// Im Text ausgeschrieben („Pik Ass“), auf der Karte selbst steht das Kürzel
const RANK_WORDS = { B: "Bube", D: "Dame", K: "König", A: "Ass" };
export const rankName = (r) => RANK_WORDS[r] ?? r;

// „1 Karte“, „5 Karten“
export const cardCount = (n) => `${n} ${n === 1 ? "Karte" : "Karten"}`;

// Skatblatt (Schwimmen, Mau-Mau) mit 32 Karten: id 0..31,
// Farbe = floor(id / 8) (Kreuz, Pik, Herz, Karo), Wert = id % 8 (7, 8, 9, 10, B, D, K, A)
export const RANKS = ["7", "8", "9", "10", "B", "D", "K", "A"];
export const suit = (id) => Math.floor(id / 8);
export const rank = (id) => id % 8;
export const cardName = (id) => `${SUIT_NAMES[suit(id)]} ${rankName(RANKS[rank(id)])}`;
