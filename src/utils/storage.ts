import { CLASSIC_WHEEL_COLORS, DEFAULT_WHEELS } from '../data/defaultWheels';
import { DEFAULT_STYLE_COLORS, DEFAULT_STYLE_ID } from '../data/wheelStyles';
import {
  AppLanguage,
  PersistedState,
  SavedWheelStyle,
  Wheel,
} from '../types/wheel';

const STORAGE_KEY = 'spin_the_wheel_arcade_v1';
const SAVED_STYLES_KEY = 'spin_the_wheel_saved_styles_v1';
const CURRENT_VERSION = 4;

export function createId(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

function withDefaultTags(wheels: Wheel[]): Wheel[] {
  return wheels.map((w) => ({
    ...w,
    tags: Array.isArray(w.tags) ? w.tags : w.isDefault ? ['Example'] : [],
    styleId: w.styleId ?? DEFAULT_STYLE_ID,
    styleColors:
      Array.isArray(w.styleColors) && w.styleColors.length > 0
        ? w.styleColors
        : [...DEFAULT_STYLE_COLORS],
    freezeColors: typeof w.freezeColors === 'boolean' ? w.freezeColors : false,
    textColorLinked:
      typeof w.textColorLinked === 'boolean' ? w.textColorLinked : true,
    fairMode: typeof w.fairMode === 'boolean' ? w.fairMode : true,
    textSize:
      typeof w.textSize === 'number' && Number.isFinite(w.textSize)
        ? Math.max(10, Math.min(40, Math.round(w.textSize)))
        : 22,
    autoTextSize:
      typeof w.autoTextSize === 'boolean' ? w.autoTextSize : true,
    sliceRepeat:
      typeof w.sliceRepeat === 'number' && Number.isFinite(w.sliceRepeat)
        ? Math.max(1, Math.min(5, Math.round(w.sliceRepeat)))
        : 1,
    spinTimeMultiplier:
      typeof w.spinTimeMultiplier === 'number' &&
      Number.isFinite(w.spinTimeMultiplier)
        ? Math.max(1, Math.min(5, Math.round(w.spinTimeMultiplier)))
        : 1,
    spinSound: w.spinSound ?? 'default_tick',
    winnerSound: w.winnerSound ?? 'default_fanfare',
  }));
}

export function createFreshDefaultState(): PersistedState {
  const seededWheels = withDefaultTags(
    DEFAULT_WHEELS.map((w) => ({
      ...w,
      slices: w.slices.map((s) => ({ ...s })),
    }))
  );
  return {
    version: CURRENT_VERSION,
    wheels: seededWheels,
    customTags: [],
    history: [],
    eliminatedByWheel: {},
    settings: {
      soundEnabled: true,
      vibrationEnabled: false,
      landingSound: 'random',
      spinDurationSec: 5,
      removeAfterLanding: false,
      activeWheelId: seededWheels[0].id,
      win100Enabled: false,
      win100Mode: 'next_spin',
      win100SliceId: null,
      theme: 'system',
      language: 'en',
      displayType: 'compact',
      sortOrder: 'newest',
      showWinnerOverlay: true,
      dynamicTextSize: true,
      optimizeWheelText: true,
      quickActionsAfterSpin: false,
    },
  };
}

export function getInitialState(): PersistedState {
  const fallback = createFreshDefaultState();
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;

    let wheels =
      Array.isArray(parsed.wheels) && parsed.wheels.length > 0
        ? parsed.wheels
        : fallback.wheels;

    if ((parsed.version ?? 1) < 2) {
      const defaultMap = new Map(DEFAULT_WHEELS.map((w) => [w.id, w]));
      wheels = wheels.map((w) => {
        if (w.isDefault && defaultMap.has(w.id)) {
          const updated = defaultMap.get(w.id)!;
          return {
            ...updated,
            totalSpins: w.totalSpins,
            lastUsedAt: w.lastUsedAt,
          };
        }
        return {
          ...w,
          slices: w.slices.map((s, idx) => ({
            ...s,
            color:
              s.color || CLASSIC_WHEEL_COLORS[idx % CLASSIC_WHEEL_COLORS.length],
          })),
        };
      });
    }

    wheels = withDefaultTags(wheels);

    const activeWheelExists = wheels.some(
      (w) => w.id === parsed.settings?.activeWheelId
    );

    return {
      version: CURRENT_VERSION,
      wheels,
      customTags: Array.isArray(parsed.customTags) ? parsed.customTags : [],
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 200) : [],
      eliminatedByWheel:
        parsed.eliminatedByWheel && typeof parsed.eliminatedByWheel === 'object'
          ? parsed.eliminatedByWheel
          : {},
      settings: {
        soundEnabled: parsed.settings?.soundEnabled ?? true,
        vibrationEnabled: parsed.settings?.vibrationEnabled ?? false,
        landingSound: parsed.settings?.landingSound ?? 'random',
        spinDurationSec:
          typeof parsed.settings?.spinDurationSec === 'number' &&
          Number.isFinite(parsed.settings.spinDurationSec)
            ? Math.max(1, Math.min(60, Math.round(parsed.settings.spinDurationSec)))
            : 5,
        removeAfterLanding: parsed.settings?.removeAfterLanding ?? false,
        activeWheelId: activeWheelExists
          ? (parsed.settings?.activeWheelId as string)
          : wheels[0].id,
        win100Enabled: parsed.settings?.win100Enabled ?? false,
        win100Mode: parsed.settings?.win100Mode ?? 'next_spin',
        win100SliceId: parsed.settings?.win100SliceId ?? null,
        theme: parsed.settings?.theme ?? 'system',
        language: parsed.settings?.language ?? 'en',
        displayType: parsed.settings?.displayType ?? 'compact',
        sortOrder: parsed.settings?.sortOrder ?? 'newest',
        showWinnerOverlay: parsed.settings?.showWinnerOverlay ?? true,
        dynamicTextSize: parsed.settings?.dynamicTextSize ?? true,
        optimizeWheelText: parsed.settings?.optimizeWheelText ?? true,
        quickActionsAfterSpin: parsed.settings?.quickActionsAfterSpin ?? false,
      },
    };
  } catch {
    return fallback;
  }
}

export function savePersistedState(state: PersistedState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getSavedStyles(): SavedWheelStyle[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_STYLES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedWheelStyle =>
        item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        Array.isArray(item.colors) &&
        item.colors.length > 0
    );
  } catch {
    return [];
  }
}

export function saveSavedStyles(styles: SavedWheelStyle[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVED_STYLES_KEY, JSON.stringify(styles));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function formatRelativeTime(
  timestamp: number | null,
  lang: AppLanguage = 'en'
): string {
  if (!timestamp) return lang === 'km' ? 'មិនទាន់ប្រើ' : 'Never';
  const diffMs = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 60) return lang === 'km' ? 'ថ្មីៗនេះ' : 'Recently';
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return lang === 'km' ? `${hours} ម៉ោងមុន` : `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return lang === 'km' ? '1 ថ្ងៃមុន' : '1 day ago';
  if (days < 30) return lang === 'km' ? `${days} ថ្ងៃមុន` : `${days} days ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function formatClockTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}
