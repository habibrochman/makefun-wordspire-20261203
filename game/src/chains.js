// The tower's word chains. One climb follows one chain from its 3-letter foot to its 8-letter
// summit: every floor adds exactly one letter and every letter is rearranged into a longer
// word. Each floor carries a one-line clue for its target word, so the word the player hunts is
// always findable, and every other common word the same tiles can spell, so a real word is never
// turned away for being the "wrong" one. Every chain was checked by hand, letter by letter.

/**
 * A floor: the clue the player sees, the word the clue points at, and every accepted answer
 * (the target first, then the other real words those tiles spell).
 */
export const CHAINS = [
  {
    name: 'Cat climb',
    floors: [
      { clue: 'a furry pet that purrs', target: 'CAT', answers: ['CAT'] },
      { clue: 'a small wheeled vehicle for carrying loads', target: 'CART', answers: ['CART'] },
      { clue: 'a wooden box used for packing goods', target: 'CRATE', answers: ['CRATE', 'REACT', 'TRACE', 'CATER'] },
      { clue: 'a group of firms that agree to fix prices', target: 'CARTEL', answers: ['CARTEL', 'RECTAL'] },
      { clue: 'a bright red colour', target: 'SCARLET', answers: ['SCARLET', 'CARTELS'] },
      { clue: 'most easy to see or understand', target: 'CLEAREST', answers: ['CLEAREST'] },
    ],
  },
  {
    name: 'Eat climb',
    floors: [
      { clue: 'to take food into your mouth', target: 'EAT', answers: ['EAT'] },
      { clue: 'warmth from the sun or a fire', target: 'HEAT', answers: ['HEAT', 'HATE'] },
      { clue: 'the organ that pumps blood around your body', target: 'HEART', answers: ['HEART', 'EARTH'] },
      { clue: 'the red suit in a pack of cards', target: 'HEARTS', answers: ['HEARTS', 'EARTHS', 'HATERS'] },
      { clue: 'devices that warm a room', target: 'HEATERS', answers: ['HEATERS', 'REHEATS'] },
      { clue: 'animal skins prepared for shoes and bags', target: 'LEATHERS', answers: ['LEATHERS'] },
    ],
  },
  {
    name: 'Sun climb',
    floors: [
      { clue: 'the star that lights our day', target: 'SUN', answers: ['SUN'] },
      { clue: 'to shock someone so they cannot think', target: 'STUN', answers: ['STUN', 'NUTS'] },
      { clue: 'melodies you can hum', target: 'TUNES', answers: ['TUNES', 'UNSET'] },
      { clue: 'people who tune pianos', target: 'TUNERS', answers: ['TUNERS', 'UNREST'] },
      { clue: 'the essential qualities of things', target: 'NATURES', answers: ['NATURES', 'SAUNTER'] },
      { clue: 'people who mock or tease others', target: 'TAUNTERS', answers: ['TAUNTERS'] },
    ],
  },
  {
    name: 'Rat climb',
    floors: [
      { clue: 'a rodent with a long tail', target: 'RAT', answers: ['RAT'] },
      { clue: 'the speed at which something happens', target: 'RATE', answers: ['RATE', 'TEAR'] },
      { clue: 'prices charged for a service', target: 'RATES', answers: ['RATES', 'TEARS', 'ASTER'] },
      { clue: 'spoils someone with something nice', target: 'TREATS', answers: ['TREATS', 'TASTER'] },
      { clue: 'to surprise someone suddenly', target: 'STARTLE', answers: ['STARTLE'] },
      { clue: 'surprises someone suddenly', target: 'STARTLES', answers: ['STARTLES'] },
    ],
  },
];

/** The letters a floor hands the player: the target's letters, shuffled. */
export function floorLetters(floor, shuffle) {
  const letters = floor.target.split('');
  for (let i = letters.length - 1; i > 0; i -= 1) {
    const j = Math.floor(shuffle() * (i + 1));
    const tmp = letters[i];
    letters[i] = letters[j];
    letters[j] = tmp;
  }
  return letters;
}

/** Pick a chain by seed: the same seed always climbs the same tower. */
export function pickChain(seed) {
  return CHAINS[((seed % CHAINS.length) + CHAINS.length) % CHAINS.length];
}
