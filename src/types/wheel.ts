export type WheelCategory =
  | 'Food & Money'
  | 'Party'
  | 'Comedy'
  | 'Chill'
  | 'Custom';

export type LandingSoundType =
  | 'random'
  | 'fanfare'
  | 'rimshot'
  | 'boing'
  | 'sad_trombone';

export type SpinTickSoundType =
  | 'default_tick'
  | 'wooden_click'
  | 'pop'
  | 'arcade_beep'
  | 'soft_bell'
  | 'mute';

export type WinnerSoundType =
  | 'default_fanfare'
  | 'cheerful_chime'
  | 'victory_trumpet'
  | 'party_pop'
  | 'cash_register'
  | 'mute';

export type ThemeMode = 'light' | 'dark' | 'system';
export type AppLanguage = 'en' | 'km';
export type DisplayType = 'compact' | 'comfortable';
export type SortOrder = 'newest' | 'most_spun' | 'alphabetical';

export interface WheelSlice {
  id: string;
  label: string;
  emoji: string;
  color: string;
  textColor?: string;
  winnerSound?: WinnerSoundType;
}

export interface SavedWheelStyle {
  id: string;
  name: string;
  colors: string[];
  createdAt: number;
}

export interface Wheel {
  id: string;
  title: string;
  category: WheelCategory;
  tags?: string[];
  slices: WheelSlice[];
  styleId?: string;
  styleColors?: string[];
  freezeColors?: boolean;
  textColorLinked?: boolean;
  fairMode?: boolean;
  textSize?: number;
  autoTextSize?: boolean;
  sliceRepeat?: number;
  spinTimeMultiplier?: number;
  spinSound?: SpinTickSoundType;
  winnerSound?: WinnerSoundType;
  isDefault?: boolean;
  totalSpins: number;
  lastUsedAt: number | null;
  createdAt: number;
}

export interface SpinRecord {
  id: string;
  wheelId: string;
  wheelTitle: string;
  sliceId: string;
  sliceLabel: string;
  sliceEmoji: string;
  sliceColor: string;
  timestamp: number;
}

export type Win100Mode = 'next_spin' | 'every_spin';

export interface AppSettings {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  landingSound: LandingSoundType;
  spinDurationSec: number;
  removeAfterLanding: boolean;
  activeWheelId: string;
  win100Enabled: boolean;
  win100Mode: Win100Mode;
  win100SliceId: string | null;
  theme: ThemeMode;
  language: AppLanguage;
  displayType: DisplayType;
  sortOrder: SortOrder;
  showWinnerOverlay: boolean;
  dynamicTextSize: boolean;
  optimizeWheelText: boolean;
  quickActionsAfterSpin: boolean;
}

export interface PersistedState {
  version: number;
  wheels: Wheel[];
  customTags: string[];
  history: SpinRecord[];
  eliminatedByWheel: Record<string, string[]>;
  settings: AppSettings;
}
