import { LandingSoundType, Wheel, WheelCategory } from '../types/wheel';
import { DEFAULT_STYLE_COLORS } from './wheelStyles';

export const WHEEL_CATEGORIES: WheelCategory[] = [
  'Food & Money',
  'Party',
  'Comedy',
  'Chill',
  'Custom',
];

/**
 * Default 5-color palette:
 * Light Blue (#8ECAE6), Teal (#219EBC), Deep Navy (#023047), Yellow (#FFB703), and Orange (#FB8500).
 */
export const CLASSIC_WHEEL_COLORS: string[] = [...DEFAULT_STYLE_COLORS];

/**
 * Full color swatch palette for the Wheel Editor (leads with the 5 classic colors).
 */
export const ARCADE_POP_COLORS: string[] = [
  ...CLASSIC_WHEEL_COLORS,
  '#4FC3F7', // Bright Sky
  '#00897B', // Deep Teal
  '#283593', // Indigo Navy
  '#FFCA28', // Warm Gold
  '#F4511E', // Deep Orange
  '#E53935', // Crimson Red
  '#43A047', // Classic Green
];

export const EMOJI_PRESETS: string[] = [
  '🍕', '🍔', '🍣', '🌮', '💸', '💳', '🎲', '🎉',
  '🎤', '🕺', '🔥', '😂', '🤡', '💀', '🚀', '⚡',
  '🎯', '🏆', '🍻', '☕', '🍿', '🎮', '🛋️', '🌴',
  '🧠', '👀', '👑', '💣', '🎁', '🌈', '⭐', '🙈',
];

export const LANDING_SOUND_OPTIONS: { value: LandingSoundType; label: string }[] = [
  { value: 'random', label: 'Random Funny' },
  { value: 'fanfare', label: 'Fanfare' },
  { value: 'rimshot', label: 'Rimshot (Ba-Dum-Tss)' },
  { value: 'boing', label: 'Cartoon Boing' },
  { value: 'sad_trombone', label: 'Sad Trombone' },
];

export interface QuickTemplate {
  id: string;
  label: string;
  title: string;
  options: string[];
}

export const QUICK_TEMPLATES: QuickTemplate[] = [
  {
    id: 'yes-no',
    label: 'Yes / No',
    title: 'Yes or No?',
    options: ['YES', 'NO', 'Maybe', 'Definitely', 'No Way', 'Spin Again'],
  },
  {
    id: 'dice',
    label: 'Numbers 1–6',
    title: 'Lucky Number 1–6',
    options: ['1', '2', '3', '4', '5', '6'],
  },
  {
    id: 'food',
    label: 'Quick Cravings',
    title: 'What Should We Eat?',
    options: ['Pizza', 'Tacos', 'Burgers', 'Sushi', 'Ramen', 'Thai'],
  },
  {
    id: 'chore',
    label: 'Who Goes First?',
    title: 'Who Goes First?',
    options: ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5'],
  },
];

/**
 * Computes crisp contrast ink: white text on dark navy / deep dark slices,
 * and bold black text on light sky blue, teal, golden yellow, and orange slices.
 */
export function getContrastTextColor(hexColor: string): '#111111' | '#FFFFFF' {
  const clean = hexColor.replace('#', '');
  const expanded =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (expanded.length !== 6) return '#FFFFFF';

  const r = parseInt(expanded.slice(0, 2), 16) / 255;
  const g = parseInt(expanded.slice(2, 4), 16) / 255;
  const b = parseInt(expanded.slice(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  const luminance =
    0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

  // Dark navy (#1A237E ≈ 0.028) & deep reds/blues get crisp white; sky/teal/gold/orange get bold black
  return luminance > 0.22 ? '#111111' : '#FFFFFF';
}

export function getNextArcadeColor(index: number): string {
  return CLASSIC_WHEEL_COLORS[index % CLASSIC_WHEEL_COLORS.length];
}

const now = Date.now();

export const DEFAULT_WHEELS: Wheel[] = [
  {
    id: 'wheel-lunch-bill',
    title: 'Who Pays for Lunch?',
    category: 'Food & Money',
    isDefault: true,
    totalSpins: 14,
    lastUsedAt: now - 1000 * 60 * 18,
    createdAt: now - 1000 * 60 * 60 * 24 * 6,
    slices: [
      { id: 'lb-1', label: 'Person on Left', emoji: '', color: CLASSIC_WHEEL_COLORS[0] },
      { id: 'lb-2', label: 'Last to Arrive', emoji: '', color: CLASSIC_WHEEL_COLORS[1] },
      { id: 'lb-3', label: 'Split It Evenly', emoji: '', color: CLASSIC_WHEEL_COLORS[2] },
      { id: 'lb-4', label: 'Lowest Battery', emoji: '', color: CLASSIC_WHEEL_COLORS[3] },
      { id: 'lb-5', label: 'Who Suggested', emoji: '', color: CLASSIC_WHEEL_COLORS[4] },
      { id: 'lb-6', label: 'Spinner Pays', emoji: '', color: CLASSIC_WHEEL_COLORS[0] },
      { id: 'lb-7', label: 'Rock Paper', emoji: '', color: CLASSIC_WHEEL_COLORS[1] },
      { id: 'lb-8', label: 'Free Pass', emoji: '', color: CLASSIC_WHEEL_COLORS[2] },
      { id: 'lb-9', label: 'Tallest Pays', emoji: '', color: CLASSIC_WHEEL_COLORS[3] },
      { id: 'lb-10', label: 'Spin Again', emoji: '', color: CLASSIC_WHEEL_COLORS[4] },
    ],
  },
  {
    id: 'wheel-party-dares',
    title: 'Funny Party Dares',
    category: 'Party',
    isDefault: true,
    totalSpins: 9,
    lastUsedAt: now - 1000 * 60 * 60 * 5,
    createdAt: now - 1000 * 60 * 60 * 24 * 5,
    slices: [
      { id: 'pd-1', label: 'Sing a Chorus', emoji: '🎤', color: CLASSIC_WHEEL_COLORS[0] },
      { id: 'pd-2', label: '10 Squats', emoji: '🏋️', color: CLASSIC_WHEEL_COLORS[1] },
      { id: 'pd-3', label: 'Funny Accent', emoji: '🎭', color: CLASSIC_WHEEL_COLORS[2] },
      { id: 'pd-4', label: 'Robot Dance', emoji: '🤖', color: CLASSIC_WHEEL_COLORS[3] },
      { id: 'pd-5', label: 'Tell a Dad Joke', emoji: '🤡', color: CLASSIC_WHEEL_COLORS[4] },
      { id: 'pd-6', label: 'Compliment All', emoji: '💖', color: CLASSIC_WHEEL_COLORS[0] },
      { id: 'pd-7', label: 'Last Photo', emoji: '📸', color: CLASSIC_WHEEL_COLORS[1] },
      { id: 'pd-8', label: 'Mime a Job', emoji: '🎬', color: CLASSIC_WHEEL_COLORS[2] },
    ],
  },
  {
    id: 'wheel-late-excuses',
    title: 'Fake Excuses for Being Late',
    category: 'Comedy',
    isDefault: true,
    totalSpins: 11,
    lastUsedAt: now - 1000 * 60 * 60 * 22,
    createdAt: now - 1000 * 60 * 60 * 24 * 4,
    slices: [
      { id: 'le-1', label: 'Rogue Goose', emoji: '🪿', color: CLASSIC_WHEEL_COLORS[0] },
      { id: 'le-2', label: 'Cat Hid Keys', emoji: '🐱', color: CLASSIC_WHEEL_COLORS[1] },
      { id: 'le-3', label: 'Time-Loop', emoji: '🌀', color: CLASSIC_WHEEL_COLORS[2] },
      { id: 'le-4', label: 'Shy Elevator', emoji: '🛗', color: CLASSIC_WHEEL_COLORS[3] },
      { id: 'le-5', label: 'GPS Glitched', emoji: '🧭', color: CLASSIC_WHEEL_COLORS[4] },
      { id: 'le-6', label: 'Shoe Rebelled', emoji: '👟', color: CLASSIC_WHEEL_COLORS[0] },
      { id: 'le-7', label: 'Petted a Dog', emoji: '🐕', color: CLASSIC_WHEEL_COLORS[1] },
    ],
  },
  {
    id: 'wheel-fake-decision',
    title: 'The Fake Decision Maker',
    category: 'Comedy',
    isDefault: true,
    totalSpins: 7,
    lastUsedAt: now - 1000 * 60 * 60 * 40,
    createdAt: now - 1000 * 60 * 60 * 24 * 3,
    slices: [
      { id: 'fd-1', label: 'Yes (Ignore)', emoji: '👀', color: CLASSIC_WHEEL_COLORS[0] },
      { id: 'fd-2', label: 'Absolutely Not', emoji: '🚫', color: CLASSIC_WHEEL_COLORS[1] },
      { id: 'fd-3', label: 'Flip a Coin', emoji: '🪙', color: CLASSIC_WHEEL_COLORS[2] },
      { id: 'fd-4', label: 'For the Plot', emoji: '🔥', color: CLASSIC_WHEEL_COLORS[3] },
      { id: 'fd-5', label: 'Ask Tomorrow', emoji: '🔮', color: CLASSIC_WHEEL_COLORS[4] },
    ],
  },
  {
    id: 'wheel-dinner-cravings',
    title: 'Friday Night Dinner',
    category: 'Food & Money',
    isDefault: true,
    totalSpins: 5,
    lastUsedAt: now - 1000 * 60 * 60 * 52,
    createdAt: now - 1000 * 60 * 60 * 24 * 2,
    slices: [
      { id: 'dn-1', label: 'Pizza', emoji: '🍕', color: CLASSIC_WHEEL_COLORS[0] },
      { id: 'dn-2', label: 'Street Tacos', emoji: '🌮', color: CLASSIC_WHEEL_COLORS[1] },
      { id: 'dn-3', label: 'Sushi', emoji: '🍣', color: CLASSIC_WHEEL_COLORS[2] },
      { id: 'dn-4', label: 'Burgers', emoji: '🍔', color: CLASSIC_WHEEL_COLORS[3] },
      { id: 'dn-5', label: 'Spicy Ramen', emoji: '🍜', color: CLASSIC_WHEEL_COLORS[4] },
    ],
  },
  {
    id: 'wheel-weekend-chill',
    title: 'Weekend Chill Plan',
    category: 'Chill',
    isDefault: true,
    totalSpins: 4,
    lastUsedAt: now - 1000 * 60 * 60 * 76,
    createdAt: now - 1000 * 60 * 60 * 24 * 1,
    slices: [
      { id: 'wc-1', label: 'Movie Night', emoji: '🍿', color: CLASSIC_WHEEL_COLORS[0] },
      { id: 'wc-2', label: 'Café Crawl', emoji: '☕', color: CLASSIC_WHEEL_COLORS[1] },
      { id: 'wc-3', label: 'Board Games', emoji: '🎲', color: CLASSIC_WHEEL_COLORS[2] },
      { id: 'wc-4', label: 'Sunset Walk', emoji: '🌇', color: CLASSIC_WHEEL_COLORS[3] },
      { id: 'wc-5', label: 'Long Nap', emoji: '🛋️', color: CLASSIC_WHEEL_COLORS[4] },
    ],
  },
];
