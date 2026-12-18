import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Aperture,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronRight,
  Clock,
  HelpCircle,
  Link2,
  Music,
  Palette,
  Pencil,
  Play,
  PlusCircle,
  Search,
  Shuffle,
  Snowflake,
  Trash2,
  Unlink2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  ARCADE_POP_COLORS,
  EMOJI_PRESETS,
  getContrastTextColor,
  WHEEL_CATEGORIES,
} from '../data/defaultWheels';
import {
  DEFAULT_STYLE_COLORS,
  DEFAULT_STYLE_ID,
  generateRandomStylePalette,
  WheelStylePreset,
} from '../data/wheelStyles';
import {
  SpinTickSoundType,
  Wheel,
  WheelCategory,
  WheelSlice,
  Win100Mode,
  WinnerSoundType,
} from '../types/wheel';
import {
  SPIN_TICK_SOUND_OPTIONS,
  soundEngine,
  WINNER_SOUND_OPTIONS,
} from '../utils/soundEngine';
import { createId } from '../utils/storage';
import { MiniWheelPreview } from './MiniWheelPreview';
import { WheelSoundsModal } from './WheelSoundsModal';
import { WheelStyleModal } from './WheelStyleModal';

export interface LiveWheelStylePatch {
  styleId: string;
  styleColors: string[];
  freezeColors: boolean;
  textColorLinked: boolean;
  fairMode: boolean;
  textSize: number;
  autoTextSize: boolean;
  sliceRepeat: number;
  spinTimeMultiplier: number;
  spinSound: SpinTickSoundType;
  winnerSound: WinnerSoundType;
  slices?: WheelSlice[];
}

interface WheelEditorModalProps {
  wheel: Wheel | null; // null = create new custom wheel
  isDark?: boolean;
  availableTags: string[];
  canDelete: boolean;
  spinDurationSec: number;
  win100Enabled: boolean;
  win100Mode: Win100Mode;
  win100SliceId: string | null;
  onSpinDurationChange: (seconds: number) => void;
  onToggleWin100: (wheelId?: string, defaultSliceId?: string | null) => void;
  onWin100ModeChange: (mode: Win100Mode) => void;
  onWin100SliceChange: (sliceId: string, wheelId?: string) => void;
  onSave: (savedWheel: Wheel, isNew: boolean) => void;
  onSaveAndSpin?: (savedWheel: Wheel, isNew: boolean) => void;
  onLiveStyleSync?: (wheelId: string, patch: LiveWheelStylePatch) => void;
  onDelete?: (wheelId: string) => void;
  onClose: () => void;
}

const DURATION_PRESETS = [3, 5, 10, 15, 30] as const;

const TEXT_COLOR_SWATCHES = [
  '#FFFFFF',
  '#111827',
  '#FACC15',
  '#FF5252',
  '#4ADE80',
  '#38BDF8',
  '#E879F9',
  '#FB923C',
  '#1E3A8A',
  '#7F1D1D',
  '#064E3B',
  '#581C87',
];

function makeDefaultSlices(palette: string[]): WheelSlice[] {
  return [
    {
      id: createId('sl'),
      label: 'Option 1',
      emoji: '',
      color: palette[0 % palette.length],
    },
    {
      id: createId('sl'),
      label: 'Option 2',
      emoji: '',
      color: palette[1 % palette.length],
    },
    {
      id: createId('sl'),
      label: 'Option 3',
      emoji: '',
      color: palette[2 % palette.length],
    },
    {
      id: createId('sl'),
      label: 'Option 4',
      emoji: '',
      color: palette[3 % palette.length],
    },
  ];
}

function applyPaletteToSlices(
  list: WheelSlice[],
  palette: string[],
  textColorLinked: boolean
): WheelSlice[] {
  if (palette.length === 0) return list;
  return list.map((s, idx) => ({
    ...s,
    color: palette[idx % palette.length],
    textColor: textColorLinked ? undefined : s.textColor,
  }));
}

function getWinnerSoundMeta(soundId: WinnerSoundType): {
  label: string;
  shortLabel: string;
  index: number;
} {
  const idx = WINNER_SOUND_OPTIONS.findIndex((o) => o.id === soundId);
  const opt = WINNER_SOUND_OPTIONS[idx >= 0 ? idx : 0];
  return {
    label: opt.label,
    shortLabel: opt.id === 'default_fanfare' ? 'Default' : opt.label,
    index: idx >= 0 ? idx + 1 : 1,
  };
}

function getSpinSoundMeta(soundId: SpinTickSoundType): {
  label: string;
  shortLabel: string;
  index: number;
} {
  const idx = SPIN_TICK_SOUND_OPTIONS.findIndex((o) => o.id === soundId);
  const opt = SPIN_TICK_SOUND_OPTIONS[idx >= 0 ? idx : 0];
  return {
    label: opt.label,
    shortLabel: opt.id === 'default_tick' ? 'Default' : opt.label,
    index: idx >= 0 ? idx + 1 : 1,
  };
}

/** Green bookmark/ribbon icon containing the bold letter "F" for Fair Mode */
const FairBookmarkIcon: React.FC<{ active?: boolean; className?: string }> = ({
  active = true,
  className = 'h-6 w-5',
}) => (
  <svg
    viewBox="0 0 24 28"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M4 2.5C4 1.67 4.67 1 5.5 1H18.5C19.33 1 20 1.67 20 2.5V25.5L12 20.5L4 25.5V2.5Z"
      fill={active ? '#4CAF50' : '#6B7280'}
      stroke={active ? '#388E3C' : '#4B5563'}
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <text
      x="12"
      y="14.5"
      textAnchor="middle"
      dominantBaseline="central"
      fill="#1F1F1F"
      fontSize="13"
      fontWeight="800"
      fontFamily="'Times New Roman', Times, serif"
    >
      F
    </text>
  </svg>
);

/** Circular arrow icon wrapping the letter "A" for Auto Text Size toggle */
const AutoTextSizeIcon: React.FC<{ active: boolean; className?: string }> = ({
  active,
  className = 'h-6 w-6',
}) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M22.5 14A8.5 8.5 0 1 1 19.6 7.6"
      stroke={active ? '#4CAF50' : '#757575'}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M19.8 4.6L20.4 8.2L16.8 8.3"
      stroke={active ? '#4CAF50' : '#757575'}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <text
      x="14"
      y="15.2"
      textAnchor="middle"
      dominantBaseline="central"
      fill={active ? '#4CAF50' : '#757575'}
      fontSize="11"
      fontWeight="800"
      fontFamily="'Times New Roman', Times, serif"
    >
      A
    </text>
  </svg>
);

/** Crossed-out snowflake icon shown when Freeze Color is OFF */
const CrossedSnowflakeIcon: React.FC<{ className?: string }> = ({
  className = 'h-4 w-4',
}) => (
  <span className={`relative inline-flex items-center justify-center ${className}`}>
    <Snowflake className="h-full w-full text-[#4CAF50] opacity-80" aria-hidden="true" />
    <svg
      viewBox="0 0 20 20"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <line
        x1="3"
        y1="3"
        x2="17"
        y2="17"
        stroke="#EF5350"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  </span>
);

export const WheelEditorModal: React.FC<WheelEditorModalProps> = ({
  wheel,
  availableTags,
  canDelete,
  spinDurationSec,
  win100Enabled,
  win100Mode,
  win100SliceId,
  onSpinDurationChange,
  onToggleWin100,
  onWin100ModeChange,
  onWin100SliceChange,
  onSave,
  onSaveAndSpin,
  onLiveStyleSync,
  onDelete,
  onClose,
}) => {
  const isNew = wheel === null;
  const titleInputRef = useRef<HTMLInputElement>(null);
  const swatchBarRef = useRef<HTMLDivElement>(null);

  const initialStyleColors =
    wheel?.styleColors && wheel.styleColors.length > 0
      ? [...wheel.styleColors]
      : [...DEFAULT_STYLE_COLORS];

  const [title, setTitle] = useState(wheel?.title ?? '');
  const [category, setCategory] = useState<WheelCategory>(
    wheel?.category ?? 'Custom'
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(
    wheel?.tags ?? []
  );
  const [styleId, setStyleId] = useState<string>(
    wheel?.styleId ?? DEFAULT_STYLE_ID
  );
  const [styleColors, setStyleColors] = useState<string[]>(initialStyleColors);
  const [freezeColors, setFreezeColors] = useState<boolean>(
    wheel?.freezeColors ?? false
  );
  const [textColorLinked, setTextColorLinked] = useState<boolean>(
    wheel?.textColorLinked ?? true
  );
  const [fairMode, setFairMode] = useState<boolean>(wheel?.fairMode ?? true);
  const [textSize, setTextSize] = useState<number>(wheel?.textSize ?? 22);
  const [autoTextSize, setAutoTextSize] = useState<boolean>(
    wheel?.autoTextSize ?? true
  );
  const [sliceRepeat, setSliceRepeat] = useState<number>(
    wheel?.sliceRepeat ?? 1
  );
  const spinTimeMultiplier = wheel?.spinTimeMultiplier ?? 1;
  const [spinSound, setSpinSound] = useState<SpinTickSoundType>(
    wheel?.spinSound ?? 'default_tick'
  );
  const [winnerSound, setWinnerSound] = useState<WinnerSoundType>(
    wheel?.winnerSound ?? 'default_fanfare'
  );
  const [slices, setSlices] = useState<WheelSlice[]>(() =>
    wheel
      ? wheel.slices.map((s) => ({ ...s }))
      : makeDefaultSlices(initialStyleColors)
  );

  // Editor UI states
  const [isDirty, setIsDirty] = useState<boolean>(isNew);
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [editingSliceId, setEditingSliceId] = useState<string | null>(null);
  const [sliceSheetTab, setSliceSheetTab] = useState<
    'colors' | 'sound' | 'emoji'
  >('colors');
  const [styleModalOpen, setStyleModalOpen] = useState(false);
  const [soundsModalOpen, setSoundsModalOpen] = useState(false);
  const [freezeHelpOpen, setFreezeHelpOpen] = useState(false);
  const [fairModeHelpOpen, setFairModeHelpOpen] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [customDurationInput, setCustomDurationInput] = useState(
    String(spinDurationSec)
  );

  useEffect(() => {
    setCustomDurationInput(String(spinDurationSec));
  }, [spinDurationSec]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (fairModeHelpOpen) {
          setFairModeHelpOpen(false);
        } else if (editingSliceId) {
          setEditingSliceId(null);
        } else if (soundsModalOpen) {
          setSoundsModalOpen(false);
        } else if (styleModalOpen) {
          setStyleModalOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    onClose,
    styleModalOpen,
    soundsModalOpen,
    fairModeHelpOpen,
    editingSliceId,
  ]);

  const resolvedSlicesForPreview = useMemo(() => {
    return slices.map((s) => ({
      ...s,
      textColor: textColorLinked
        ? getContrastTextColor(s.color)
        : s.textColor || getContrastTextColor(s.color),
    }));
  }, [slices, textColorLinked]);

  const validSlices = slices.filter((s) => s.label.trim().length > 0);
  const previewValidSlices = resolvedSlicesForPreview.filter(
    (s) => s.label.trim().length > 0
  );
  const totalPreviewCount =
    (previewValidSlices.length > 0
      ? previewValidSlices.length
      : slices.length) * sliceRepeat;
  const canSave = title.trim().length > 0 && validSlices.length >= 2;

  const filteredSlices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return slices;
    return slices.filter(
      (s) =>
        s.label.toLowerCase().includes(q) || s.emoji.toLowerCase().includes(q)
    );
  }, [slices, searchQuery]);

  const editingSlice = useMemo(
    () => slices.find((s) => s.id === editingSliceId) ?? null,
    [slices, editingSliceId]
  );
  const editingSliceIdx = useMemo(
    () =>
      editingSliceId ? slices.findIndex((s) => s.id === editingSliceId) : -1,
    [slices, editingSliceId]
  );

  // If the current wheel's slices use more unique colors than the 5-color default style bar,
  // display the active palette colors cleanly (and show the circular ">" scroll button when > 5 colors)
  const displaySwatchColors = useMemo(() => {
    const uniqueSliceColors = Array.from(new Set(slices.map((s) => s.color)));
    if (
      styleColors.length <= 5 &&
      uniqueSliceColors.length > 5 &&
      styleId === DEFAULT_STYLE_ID
    ) {
      return uniqueSliceColors;
    }
    return styleColors;
  }, [slices, styleColors, styleId]);

  const handleScrollSwatches = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = swatchBarRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 2) return;
    if (el.scrollLeft >= maxScroll - 4) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      el.scrollBy({ left: el.clientWidth * 0.65, behavior: 'smooth' });
    }
  };

  const persistLiveIfExisting = (overrides: {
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
    slices?: WheelSlice[];
  }) => {
    if (!isNew && wheel && onLiveStyleSync) {
      onLiveStyleSync(wheel.id, {
        styleId: overrides.styleId ?? styleId,
        styleColors: [...(overrides.styleColors ?? styleColors)],
        freezeColors: overrides.freezeColors ?? freezeColors,
        textColorLinked: overrides.textColorLinked ?? textColorLinked,
        fairMode: overrides.fairMode ?? fairMode,
        textSize: overrides.textSize ?? textSize,
        autoTextSize: overrides.autoTextSize ?? autoTextSize,
        sliceRepeat: overrides.sliceRepeat ?? sliceRepeat,
        spinTimeMultiplier: overrides.spinTimeMultiplier ?? spinTimeMultiplier,
        spinSound: overrides.spinSound ?? spinSound,
        winnerSound: overrides.winnerSound ?? winnerSound,
        slices: overrides.slices,
      });
    }
  };

  const buildResultWheel = (): Wheel => {
    const cleanedSlices: WheelSlice[] = validSlices.map((s) => ({
      id: s.id,
      label: s.label.trim(),
      emoji: s.emoji.trim(),
      color: s.color,
      ...(textColorLinked ? {} : s.textColor ? { textColor: s.textColor } : {}),
      ...(s.winnerSound ? { winnerSound: s.winnerSound } : {}),
    }));

    return {
      id: wheel?.id ?? createId('wheel'),
      title: title.trim() || 'Untitled Wheel',
      category,
      tags: selectedTags,
      slices: cleanedSlices,
      styleId,
      styleColors: [...styleColors],
      freezeColors,
      textColorLinked,
      fairMode,
      textSize,
      autoTextSize,
      sliceRepeat,
      spinTimeMultiplier,
      spinSound,
      winnerSound,
      isDefault: wheel?.isDefault ?? false,
      totalSpins: wheel?.totalSpins ?? 0,
      lastUsedAt: wheel?.lastUsedAt ?? null,
      createdAt: wheel?.createdAt ?? Date.now(),
    };
  };

  const handleSaveClick = () => {
    if (!canSave) {
      titleInputRef.current?.focus();
      return;
    }
    onSave(buildResultWheel(), isNew);
  };

  const handleSpinNowClick = () => {
    if (!canSave) {
      titleInputRef.current?.focus();
      return;
    }
    const result = buildResultWheel();
    if (onSaveAndSpin) {
      onSaveAndSpin(result, isNew);
    } else {
      onSave(result, isNew);
    }
  };

  const updateSlice = (
    id: string,
    patch: Partial<WheelSlice>,
    syncLive = false
  ) => {
    setIsDirty(true);
    setSlices((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, ...patch } : s));
      if (syncLive) {
        persistLiveIfExisting({ slices: next });
      }
      return next;
    });
  };

  const handlePickSliceTextColor = (id: string, hex: string | undefined) => {
    setIsDirty(true);
    if (hex && textColorLinked) {
      const nextSlices = slices.map((s) =>
        s.id === id
          ? { ...s, textColor: hex }
          : { ...s, textColor: s.textColor || getContrastTextColor(s.color) }
      );
      setTextColorLinked(false);
      setSlices(nextSlices);
      persistLiveIfExisting({ textColorLinked: false, slices: nextSlices });
      return;
    }

    const nextSlices = slices.map((s) =>
      s.id === id ? { ...s, textColor: hex } : s
    );
    setSlices(nextSlices);
    persistLiveIfExisting({ slices: nextSlices });
  };

  const handleToggleTextColorLinked = () => {
    const nextLinked = !textColorLinked;
    setIsDirty(true);
    setTextColorLinked(nextLinked);
    const nextSlices = slices.map((s) => ({
      ...s,
      textColor: nextLinked
        ? undefined
        : s.textColor || getContrastTextColor(s.color),
    }));
    setSlices(nextSlices);
    persistLiveIfExisting({ textColorLinked: nextLinked, slices: nextSlices });
  };

  const handleApplyStylePreset = (preset: WheelStylePreset) => {
    const nextColors = [...preset.colors];
    setIsDirty(true);
    setStyleId(preset.id);
    setStyleColors(nextColors);
    if (!freezeColors) {
      const updatedSlices = applyPaletteToSlices(
        slices,
        nextColors,
        textColorLinked
      );
      setSlices(updatedSlices);
      persistLiveIfExisting({
        styleId: preset.id,
        styleColors: nextColors,
        slices: updatedSlices,
      });
    } else {
      persistLiveIfExisting({
        styleId: preset.id,
        styleColors: nextColors,
      });
    }
  };

  const handleStyleRandomizer = () => {
    const randomPreset = generateRandomStylePalette();
    handleApplyStylePreset(randomPreset);
  };

  const handleToggleFreeze = () => {
    const nextFreeze = !freezeColors;
    setIsDirty(true);
    setFreezeColors(nextFreeze);
    if (!nextFreeze) {
      const updatedSlices = applyPaletteToSlices(
        slices,
        styleColors,
        textColorLinked
      );
      setSlices(updatedSlices);
      persistLiveIfExisting({
        freezeColors: nextFreeze,
        slices: updatedSlices,
      });
    } else {
      persistLiveIfExisting({ freezeColors: nextFreeze });
    }
  };

  const handleToggleFairMode = () => {
    const nextFair = !fairMode;
    setIsDirty(true);
    setFairMode(nextFair);
    persistLiveIfExisting({ fairMode: nextFair });
  };

  const handleTextSizeChange = (val: number) => {
    setIsDirty(true);
    setTextSize(val);
    setAutoTextSize(false);
    persistLiveIfExisting({ textSize: val, autoTextSize: false });
  };

  const handleToggleAutoTextSize = () => {
    const nextAuto = !autoTextSize;
    setIsDirty(true);
    setAutoTextSize(nextAuto);
    persistLiveIfExisting({ autoTextSize: nextAuto });
  };

  const handleSliceRepeatChange = (val: number) => {
    setIsDirty(true);
    setSliceRepeat(val);
    persistLiveIfExisting({ sliceRepeat: val });
  };

  const handleChangeSpinSound = (nextSound: SpinTickSoundType) => {
    setIsDirty(true);
    setSpinSound(nextSound);
    persistLiveIfExisting({ spinSound: nextSound });
  };

  const handleChangeWinnerSound = (nextSound: WinnerSoundType) => {
    setIsDirty(true);
    setWinnerSound(nextSound);
    persistLiveIfExisting({ winnerSound: nextSound });
  };

  const handleAddSlice = () => {
    const newId = createId('sl');
    setIsDirty(true);
    setSlices((prev) => {
      const nextColor = styleColors[prev.length % styleColors.length];
      return [
        ...prev,
        {
          id: newId,
          label: `Option ${prev.length + 1}`,
          emoji: '',
          color: nextColor,
          textColor: textColorLinked
            ? undefined
            : getContrastTextColor(nextColor),
        },
      ];
    });
    setSliceSheetTab('colors');
    setEditingSliceId(newId);
  };

  const handleRemoveSlice = (id: string) => {
    if (slices.length <= 2) return;
    setIsDirty(true);
    setSlices((prev) => {
      const next = prev.filter((s) => s.id !== id);
      return freezeColors
        ? next
        : applyPaletteToSlices(next, styleColors, textColorLinked);
    });
    if (editingSliceId === id) setEditingSliceId(null);
  };

  const handleMoveSlice = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= slices.length) return;
    setIsDirty(true);
    setSlices((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return freezeColors
        ? copy
        : applyPaletteToSlices(copy, styleColors, textColorLinked);
    });
  };

  const handleSortSlices = () => {
    const nextAsc = !sortAsc;
    setSortAsc(nextAsc);
    setIsDirty(true);
    setSlices((prev) => {
      const copy = [...prev].sort((a, b) =>
        nextAsc
          ? a.label.localeCompare(b.label)
          : b.label.localeCompare(a.label)
      );
      return freezeColors
        ? copy
        : applyPaletteToSlices(copy, styleColors, textColorLinked);
    });
  };

  const handleShuffleSlices = () => {
    setIsDirty(true);
    setSlices((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return freezeColors
        ? copy
        : applyPaletteToSlices(copy, styleColors, textColorLinked);
    });
  };

  const toggleTag = (tag: string) => {
    setIsDirty(true);
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const slicePickerColors = Array.from(
    new Set([...styleColors, ...ARCADE_POP_COLORS])
  );
  const winnerSoundMeta = getWinnerSoundMeta(winnerSound);
  const spinSoundMeta = getSpinSoundMeta(spinSound);

  // Dark charcoal crosshatch (#222222) + dark rounded cards (#2C2C2C) + green (#4CAF50) accents
  const cardCls =
    'rounded-2xl bg-[#2C2C2C] shadow-[0_3px_12px_rgba(0,0,0,0.38)]';
  const dividerCls = 'border-[#3C3C3C]';

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isNew ? 'Create Wheel' : 'Edit Wheel'}
        className="bg-dark-checkered fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#222222] text-white"
      >
        {/* Top Green Header Bar (#388E3C): Back | ✓ SAVE | Search | SPIN ▶ */}
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between bg-[#388E3C] px-2 text-white shadow-md sm:px-4">
          <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-2">
            {/* Left: White Back Arrow */}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 active:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Back"
              title="Back"
            >
              <ArrowLeft className="h-6 w-6 stroke-[2.3]" />
            </button>

            {/* Right: ✓ SAVE, 🔍 Search, SPIN ▶ */}
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <button
                type="button"
                onClick={handleSaveClick}
                disabled={!canSave}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-bold tracking-wide transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-45 ${
                  isDirty && canSave
                    ? 'bg-white text-[#2E7D32] shadow-xs hover:bg-[#F3FAF4]'
                    : 'bg-[#A5D6A7]/70 text-[#2E6B31] hover:bg-[#A5D6A7]/85'
                }`}
              >
                <Check className="h-4 w-4 stroke-[2.6]" />
                <span>SAVE</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSearchOpen((v) => !v);
                  if (searchOpen) setSearchQuery('');
                }}
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  searchOpen
                    ? 'bg-white/25 text-white'
                    : 'text-white hover:bg-white/15'
                }`}
                aria-label="Search slices"
                title="Search slices"
              >
                <Search className="h-5 w-5 stroke-[2.3]" />
              </button>

              <button
                type="button"
                onClick={handleSpinNowClick}
                disabled={!canSave}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-2 py-1 text-sm font-bold tracking-wide text-white transition-colors hover:bg-white/15 active:bg-white/20 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-45"
                title="Save and spin this wheel"
              >
                <span>SPIN</span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#388E3C] shadow-xs">
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Dark Editor Canvas */}
        <div className="flex-1 overflow-y-auto px-2.5 py-3 sm:px-5 sm:py-4">
          <div className="mx-auto w-full max-w-4xl space-y-3 pb-8">
            {/* Full-Width Dark Title Card with Bold White Title & Green Pencil Icon */}
            <div
              className={`${cardCls} flex items-center justify-between gap-2 px-4 py-3`}
            >
              <input
                ref={titleInputRef}
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setIsDirty(true);
                }}
                placeholder="Enter wheel title..."
                maxLength={60}
                aria-label="Wheel title"
                className="min-w-0 flex-1 bg-transparent text-base font-bold text-white placeholder-[#8E8E8E] focus:outline-none sm:text-lg"
              />
              <button
                type="button"
                onClick={() => {
                  titleInputRef.current?.focus();
                  titleInputRef.current?.select();
                }}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#4CAF50] transition-colors hover:bg-[#4CAF50]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4CAF50]"
                aria-label="Edit wheel title"
                title="Edit wheel title"
              >
                <Pencil className="h-5 w-5" />
              </button>
            </div>

            {/* Collapsible Slice Search Bar */}
            {searchOpen && (
              <div
                className={`${cardCls} flex items-center gap-2 px-3.5 py-2.5`}
              >
                <Search
                  className="h-4 w-4 shrink-0 text-[#4CAF50]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter slices by name..."
                  className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder-[#8E8E8E] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#9E9E9E] hover:bg-white/10 hover:text-white"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            {/* 2-Column Dark Layout matching Screenshot */}
            <div className="grid grid-cols-2 items-start gap-2.5 sm:gap-4">
              {/* LEFT COLUMN: 4 Stacked Dark Cards (Preview, Sliders, Sounds, Fair Mode) + Compact Details */}
              <div className="min-w-0 space-y-2.5 sm:space-y-3.5">
                {/* 1. Preview (N) Card */}
                <section className={`${cardCls} p-3 sm:p-4`}>
                  <div className="mb-2 flex items-center justify-between gap-1">
                    <h3 className="truncate text-sm font-semibold text-[#F5F5F5] tabular-nums sm:text-base">
                      Preview ({totalPreviewCount})
                    </h3>
                    <button
                      type="button"
                      onClick={handleToggleAutoTextSize}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[#4CAF50]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4CAF50]"
                      aria-label={
                        autoTextSize
                          ? 'Auto text size enabled — tap to use manual slider'
                          : 'Manual text size — tap to restore Auto text size'
                      }
                      title={
                        autoTextSize
                          ? 'Auto Text Size: ON'
                          : 'Auto Text Size: OFF (tap to reset)'
                      }
                    >
                      <AutoTextSizeIcon
                        active={autoTextSize}
                        className="h-6 w-6"
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-center py-1">
                    <button
                      type="button"
                      onClick={handleSpinNowClick}
                      disabled={!canSave}
                      className="group relative flex w-full max-w-[168px] items-center justify-center rounded-full transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4CAF50]"
                      aria-label="Preview wheel. Tap to save and spin."
                      title="Tap to save & spin"
                    >
                      <MiniWheelPreview
                        slices={
                          previewValidSlices.length > 0
                            ? previewValidSlices
                            : resolvedSlicesForPreview
                        }
                        size={168}
                        showLabels={true}
                        textSize={textSize}
                        autoTextSize={autoTextSize}
                        sliceRepeat={sliceRepeat}
                      />
                    </button>
                  </div>
                </section>

                {/* 2. Sliders Card: Text size, Slice repeat, Spin time */}
                <section
                  className={`${cardCls} space-y-3.5 p-3 sm:space-y-4 sm:p-4`}
                >
                  {/* Text size */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-1 text-xs sm:text-sm">
                      <label
                        htmlFor="editor-text-size"
                        className="font-medium text-[#E5E5E5]"
                      >
                        Text size
                      </label>
                      <span className="font-bold text-[#4CAF50] tabular-nums">
                        {textSize}
                      </span>
                    </div>
                    <input
                      id="editor-text-size"
                      type="range"
                      min={10}
                      max={40}
                      step={1}
                      value={textSize}
                      onChange={(e) =>
                        handleTextSizeChange(Number(e.target.value))
                      }
                      className="h-1.5 w-full cursor-pointer accent-[#4CAF50]"
                    />
                  </div>

                  {/* Slice repeat */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-1 text-xs sm:text-sm">
                      <label
                        htmlFor="editor-slice-repeat"
                        className="font-medium text-[#E5E5E5]"
                      >
                        Slice repeat
                      </label>
                      <span className="font-bold text-[#4CAF50] tabular-nums">
                        {sliceRepeat}
                      </span>
                    </div>
                    <input
                      id="editor-slice-repeat"
                      type="range"
                      min={1}
                      max={5}
                      step={1}
                      value={sliceRepeat}
                      onChange={(e) =>
                        handleSliceRepeatChange(Number(e.target.value))
                      }
                      className="h-1.5 w-full cursor-pointer accent-[#4CAF50]"
                    />
                  </div>
                </section>

                {/* 3. Spin Duration Card (3s, 5s, 10s, 15s, 30s + Custom 1–60s) */}
                <section className={`${cardCls} space-y-2.5 p-3 sm:p-4`}>
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <Clock className="h-4 w-4 shrink-0 text-[#4CAF50]" />
                      <h3 className="truncate text-sm font-semibold text-[#F5F5F5] sm:text-base">
                        Spin Duration
                      </h3>
                    </div>
                    <span className="shrink-0 rounded-md bg-[#4CAF50]/15 px-1.5 py-0.5 text-xs font-bold text-[#4CAF50] tabular-nums">
                      {spinDurationSec}s
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                    {DURATION_PRESETS.map((sec) => {
                      const active = spinDurationSec === sec;
                      return (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => onSpinDurationChange(sec)}
                          className={`min-h-[34px] rounded-lg border text-xs font-bold transition-colors tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4CAF50] ${
                            active
                              ? 'border-[#4CAF50] bg-[#388E3C] text-white shadow-xs'
                              : 'border-[#3E3E3E] bg-[#222222] text-[#D4D4D4] hover:border-[#555555] hover:text-white'
                          }`}
                        >
                          {sec}s
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <label
                      htmlFor="editor-custom-spin-duration"
                      className="truncate text-[11px] font-medium text-[#BDBDBD] sm:text-xs"
                    >
                      Custom (1–60s)
                    </label>
                    <div
                      className={`flex h-8 w-20 shrink-0 items-center rounded-lg border bg-[#222222] px-2 transition-colors focus-within:border-[#4CAF50] ${
                        !(DURATION_PRESETS as readonly number[]).includes(
                          spinDurationSec
                        )
                          ? 'border-[#4CAF50] ring-1 ring-[#4CAF50]/30'
                          : 'border-[#3E3E3E]'
                      }`}
                    >
                      <input
                        id="editor-custom-spin-duration"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={60}
                        step={1}
                        value={customDurationInput}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setCustomDurationInput(raw);
                          const parsed = parseInt(raw, 10);
                          if (
                            !Number.isNaN(parsed) &&
                            parsed >= 1 &&
                            parsed <= 60
                          ) {
                            onSpinDurationChange(parsed);
                          }
                        }}
                        onBlur={() => {
                          const parsed = parseInt(customDurationInput, 10);
                          const clamped = Number.isNaN(parsed)
                            ? spinDurationSec
                            : Math.max(1, Math.min(60, parsed));
                          onSpinDurationChange(clamped);
                          setCustomDurationInput(String(clamped));
                        }}
                        className="w-full min-w-0 bg-transparent text-right text-xs font-bold text-white tabular-nums focus:outline-none"
                        aria-label="Custom spin duration in seconds"
                      />
                      <span className="ml-1 text-[11px] font-semibold text-[#9E9E9E]">
                        s
                      </span>
                    </div>
                  </div>
                </section>

                {/* 3. Sounds Card */}
                <section className={`${cardCls} p-3 sm:p-4`}>
                  <div
                    className={`mb-2.5 flex items-center justify-between gap-1 border-b pb-2 ${dividerCls}`}
                  >
                    <h3 className="text-sm font-semibold text-[#F5F5F5] sm:text-base">
                      Sounds
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSoundsModalOpen(true)}
                      className="text-xs font-bold text-[#4CAF50] transition-opacity hover:opacity-85 sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4CAF50]"
                    >
                      Change
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {/* Row 1: Music-note icon + Spin / Tick Sound + #N */}
                    <button
                      type="button"
                      onClick={() => {
                        if (spinSound !== 'mute') {
                          soundEngine.previewTickSound(spinSound);
                        } else {
                          setSoundsModalOpen(true);
                        }
                      }}
                      className="flex w-full items-center justify-between gap-1.5 rounded-lg py-0.5 text-left transition-colors hover:bg-white/6"
                      title={`Spin sound: ${spinSoundMeta.label} (tap to preview)`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <Music className="h-4 w-4 shrink-0 text-[#4CAF50]" />
                        <span className="truncate text-xs font-medium text-[#E5E5E5] sm:text-sm">
                          {spinSoundMeta.shortLabel}
                        </span>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-[#4CAF50] tabular-nums sm:text-sm">
                        #{spinSoundMeta.index}
                      </span>
                    </button>

                    {/* Row 2: Wheel / Celebration icon + Winner Sound + #N */}
                    <button
                      type="button"
                      onClick={() => {
                        if (winnerSound !== 'mute') {
                          soundEngine.playWinnerSound(winnerSound);
                        } else {
                          setSoundsModalOpen(true);
                        }
                      }}
                      className="flex w-full items-center justify-between gap-1.5 rounded-lg py-0.5 text-left transition-colors hover:bg-white/6"
                      title={`Winner sound: ${winnerSoundMeta.label} (tap to preview)`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <Aperture className="h-4 w-4 shrink-0 text-[#4CAF50]" />
                        <span className="truncate text-xs font-medium text-[#E5E5E5] sm:text-sm">
                          {winnerSoundMeta.shortLabel}
                        </span>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-[#4CAF50] tabular-nums sm:text-sm">
                        #{winnerSoundMeta.index}
                      </span>
                    </button>
                  </div>
                </section>

                {/* 4. Fair Mode Card */}
                <section className={`${cardCls} p-3 sm:p-4`}>
                  <div className="flex items-center gap-2">
                    <FairBookmarkIcon
                      active={fairMode}
                      className="h-6 w-5 shrink-0"
                    />
                    <h3 className="truncate text-sm font-semibold text-[#F5F5F5] sm:text-base">
                      Fair Mode
                    </h3>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-1.5">
                    <span
                      className={`text-sm font-extrabold tracking-wide ${
                        fairMode ? 'text-[#4CAF50]' : 'text-[#8E8E8E]'
                      }`}
                    >
                      {fairMode ? 'ON' : 'OFF'}
                    </span>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={fairMode}
                      aria-label="Toggle Fair Mode"
                      onClick={handleToggleFairMode}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4CAF50] ${
                        fairMode ? 'bg-[#2E6B31]' : 'bg-[#424242]'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full shadow-sm transition-transform duration-200 ${
                          fairMode
                            ? 'translate-x-5 bg-[#4CAF50]'
                            : 'translate-x-0.5 bg-[#BDBDBD]'
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => setFairModeHelpOpen(true)}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#4CAF50] transition-colors hover:bg-[#4CAF50]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4CAF50]"
                      aria-label="About Fair Mode"
                      title="About Fair Mode"
                    >
                      <HelpCircle className="h-5 w-5" />
                    </button>
                  </div>
                </section>

                {/* 6. Win 100% Card (Toggle + Guaranteed Winning Slice Selector) */}
                {(() => {
                  const selectableSlices =
                    validSlices.length > 0 ? validSlices : slices;
                  const selectedWinSlice =
                    selectableSlices.find((s) => s.id === win100SliceId) ??
                    selectableSlices[0] ??
                    null;

                  return (
                    <section className={`${cardCls} space-y-2.5 p-3 sm:p-4`}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <Zap
                            className={`h-4 w-4 shrink-0 ${
                              win100Enabled
                                ? 'text-[#4CAF50]'
                                : 'text-[#8E8E8E]'
                            }`}
                          />
                          <h3 className="truncate text-sm font-semibold text-[#F5F5F5] sm:text-base">
                            Win 100%
                          </h3>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={win100Enabled}
                          aria-label="Toggle Win 100%"
                          onClick={() =>
                            onToggleWin100(
                              wheel?.id,
                              selectedWinSlice?.id ?? null
                            )
                          }
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4CAF50] ${
                            win100Enabled ? 'bg-[#2E6B31]' : 'bg-[#424242]'
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 transform rounded-full shadow-sm transition-transform duration-200 ${
                              win100Enabled
                                ? 'translate-x-5 bg-[#4CAF50]'
                                : 'translate-x-0.5 bg-[#BDBDBD]'
                            }`}
                          />
                        </button>
                      </div>

                      {win100Enabled && selectableSlices.length > 0 && (
                        <div className="space-y-2 border-t border-[#3C3C3C] pt-2.5">
                          <label
                            htmlFor="editor-win100-slice"
                            className="block text-[11px] font-semibold text-[#BDBDBD]"
                          >
                            Guaranteed Winner
                          </label>
                          <div className="flex items-center gap-1.5">
                            {selectedWinSlice && (
                              <span
                                className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/25"
                                style={{
                                  backgroundColor: selectedWinSlice.color,
                                }}
                                aria-hidden="true"
                              />
                            )}
                            <select
                              id="editor-win100-slice"
                              value={selectedWinSlice?.id ?? ''}
                              onChange={(e) =>
                                onWin100SliceChange(e.target.value, wheel?.id)
                              }
                              className="h-9 min-w-0 flex-1 rounded-xl border border-[#3E3E3E] bg-[#222222] px-2 text-xs font-semibold text-white focus:border-[#4CAF50] focus:outline-none"
                            >
                              {selectableSlices.map((slice) => (
                                <option key={slice.id} value={slice.id}>
                                  {slice.emoji ? `${slice.emoji} ` : ''}
                                  {slice.label || 'Untitled'}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#222222] p-0.5">
                            <button
                              type="button"
                              onClick={() => onWin100ModeChange('next_spin')}
                              className={`min-h-[30px] rounded-lg px-1.5 text-[11px] font-bold transition-colors ${
                                win100Mode === 'next_spin'
                                  ? 'bg-[#388E3C] text-white'
                                  : 'text-[#9E9E9E] hover:text-white'
                              }`}
                            >
                              Next spin
                            </button>
                            <button
                              type="button"
                              onClick={() => onWin100ModeChange('every_spin')}
                              className={`min-h-[30px] rounded-lg px-1.5 text-[11px] font-bold transition-colors ${
                                win100Mode === 'every_spin'
                                  ? 'bg-[#388E3C] text-white'
                                  : 'text-[#9E9E9E] hover:text-white'
                              }`}
                            >
                              Every spin
                            </button>
                          </div>
                        </div>
                      )}
                    </section>
                  );
                })()}

                {/* Compact Category, Tags & Delete Wheel Card */}
                <section className={`${cardCls} space-y-2.5 p-3 sm:p-4`}>
                  <div>
                    <label
                      htmlFor="editor-wheel-category"
                      className="mb-1 block text-xs font-semibold text-[#BDBDBD]"
                    >
                      Category
                    </label>
                    <select
                      id="editor-wheel-category"
                      value={category}
                      onChange={(e) => {
                        setCategory(e.target.value as WheelCategory);
                        setIsDirty(true);
                      }}
                      className="h-9 w-full rounded-xl border border-[#3E3E3E] bg-[#222222] px-2.5 text-xs font-semibold text-white focus:border-[#4CAF50] focus:outline-none"
                    >
                      {WHEEL_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {availableTags.length > 0 && (
                    <div>
                      <span className="mb-1 block text-xs font-semibold text-[#BDBDBD]">
                        Tags
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {availableTags.map((tag) => {
                          const active = selectedTags.includes(tag);
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => toggleTag(tag)}
                              className={`rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
                                active
                                  ? 'bg-[#388E3C] text-white'
                                  : 'border border-[#3E3E3E] bg-[#222222] text-[#BDBDBD] hover:text-white'
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {!isNew && canDelete && onDelete && (
                    <div className={`border-t pt-2.5 ${dividerCls}`}>
                      {confirmingDelete ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onDelete(wheel.id)}
                            className="rounded-lg bg-[#EF4444] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#DC2626]"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmingDelete(false)}
                            className="rounded-lg px-2 py-1.5 text-xs font-semibold text-[#BDBDBD] hover:text-white"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmingDelete(true)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EF5350] hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete Wheel</span>
                        </button>
                      )}
                    </div>
                  )}
                </section>
              </div>

              {/* RIGHT COLUMN: 2 Stacked Dark Cards (Style Card & Slices Card) */}
              <div className="min-w-0 space-y-2.5 sm:space-y-3.5">
                {/* 1. Style Card */}
                <section className={`${cardCls} p-3 sm:p-4`}>
                  <div className="mb-2.5 flex items-center justify-between gap-1">
                    <h3 className="text-sm font-semibold text-[#F5F5F5] sm:text-base">
                      Style
                    </h3>
                    <button
                      type="button"
                      onClick={() => setStyleModalOpen(true)}
                      className="text-xs font-bold text-[#4CAF50] transition-opacity hover:opacity-85 sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4CAF50]"
                    >
                      Change
                    </button>
                  </div>

                  {/* Active Palette Swatch Bar with Optional Circular ">" Scroll Indicator (> 5 Colors) */}
                  <div className="relative overflow-hidden rounded-xl shadow-inner">
                    <div
                      ref={swatchBarRef}
                      onClick={() => setStyleModalOpen(true)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setStyleModalOpen(true);
                        }
                      }}
                      aria-label="Active wheel style palette. Tap to change."
                      className="flex h-9 w-full cursor-pointer overflow-x-auto sm:h-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                      {displaySwatchColors.map((hex, idx) => {
                        const ink = getContrastTextColor(hex);
                        const isMulti = displaySwatchColors.length > 5;
                        return (
                          <div
                            key={`${hex}-${idx}`}
                            className={`flex items-center justify-center ${
                              isMulti ? 'w-[18.5%] shrink-0' : 'flex-1'
                            }`}
                            style={{ backgroundColor: hex }}
                          >
                            {freezeColors ? (
                              <Snowflake
                                className="h-3.5 w-3.5 stroke-[2.2] sm:h-4 sm:w-4"
                                style={{ color: ink }}
                                aria-hidden="true"
                              />
                            ) : (
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: ink }}
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {displaySwatchColors.length > 5 && (
                      <button
                        type="button"
                        onClick={handleScrollSwatches}
                        className="absolute top-1/2 right-1 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#1B1B1B]/80 text-white shadow-sm backdrop-blur-xs transition-colors hover:bg-[#1B1B1B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4CAF50]"
                        aria-label="Scroll palette colors"
                        title="Scroll palette colors"
                      >
                        <ChevronRight className="h-3.5 w-3.5 stroke-[2.5]" />
                      </button>
                    )}
                  </div>

                  {/* Freeze: crossed-snowflake OFF / snowflake ON + ? Icon */}
                  <div className="mt-2.5 flex items-center justify-between gap-1">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="text-xs font-medium text-[#E5E5E5] sm:text-sm">
                        Freeze:
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={freezeColors}
                        onClick={handleToggleFreeze}
                        className={`inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-xs font-extrabold transition-colors sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4CAF50] ${
                          freezeColors
                            ? 'text-[#4CAF50] hover:bg-[#4CAF50]/12'
                            : 'text-[#4CAF50]/85 hover:bg-white/6'
                        }`}
                      >
                        {freezeColors ? (
                          <>
                            <Snowflake
                              className="h-3.5 w-3.5 text-[#4CAF50]"
                              aria-hidden="true"
                            />
                            <span>ON</span>
                          </>
                        ) : (
                          <>
                            <CrossedSnowflakeIcon className="h-4 w-4" />
                            <span>OFF</span>
                          </>
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setFreezeHelpOpen((v) => !v)}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#4CAF50] transition-colors hover:bg-[#4CAF50]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4CAF50]"
                      aria-label="What does Freeze Color do?"
                      aria-expanded={freezeHelpOpen}
                      title="About Freeze Color"
                    >
                      <HelpCircle className="h-5 w-5" />
                    </button>
                  </div>

                  {freezeHelpOpen && (
                    <div className="mt-2 rounded-xl border border-[#4CAF50]/35 bg-[#222222] px-2.5 py-2 text-[11px] leading-relaxed text-[#D4D4D4]">
                      <strong>Freeze ON</strong> locks each slice&apos;s color
                      even when slices are sorted, shuffled, or hidden. Turn{' '}
                      <strong>OFF</strong> to auto-apply the Style palette in
                      order.
                    </div>
                  )}
                </section>

                {/* 2. Slices Card (Sort, Shuffle, Add + Full-Color Slice Pills with Subtle Lighter Left Strip) */}
                <section className={`${cardCls} flex flex-col p-3 sm:p-4`}>
                  {/* Slices Header */}
                  <div
                    className={`mb-2.5 flex items-center justify-between gap-1 border-b pb-2 ${dividerCls}`}
                  >
                    <h3 className="text-sm font-semibold text-[#F5F5F5] sm:text-base">
                      Slices
                    </h3>

                    <div className="flex items-center gap-0.5 sm:gap-1">
                      <button
                        type="button"
                        onClick={handleSortSlices}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4CAF50] transition-colors hover:bg-[#4CAF50]/15 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4CAF50]"
                        aria-label="Sort slices alphabetically"
                        title={sortAsc ? 'Sort A–Z' : 'Sort Z–A'}
                      >
                        <ArrowUpDown className="h-4 w-4 sm:h-5 sm:w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleShuffleSlices}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4CAF50] transition-colors hover:bg-[#4CAF50]/15 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4CAF50]"
                        aria-label="Shuffle slices"
                        title="Shuffle slices"
                      >
                        <Shuffle className="h-4 w-4 sm:h-5 sm:w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleAddSlice}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4CAF50] transition-colors hover:bg-[#4CAF50]/15 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4CAF50]"
                        aria-label="Add new slice"
                        title="Add new slice"
                      >
                        <PlusCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                      </button>
                    </div>
                  </div>

                  {/* Scrollable Vertical List of Full-Color Slice Pills */}
                  <div className="max-h-[540px] space-y-2 overflow-y-auto pr-0.5">
                    {filteredSlices.length === 0 ? (
                      <p className="py-4 text-center text-xs text-[#9E9E9E]">
                        No slices match &ldquo;{searchQuery}&rdquo;
                      </p>
                    ) : (
                      filteredSlices.map((slice) => {
                        const autoInk = getContrastTextColor(slice.color);
                        const effectiveInk = textColorLinked
                          ? autoInk
                          : slice.textColor || autoInk;

                        return (
                          <button
                            key={slice.id}
                            type="button"
                            onClick={() => {
                              setSliceSheetTab('colors');
                              setEditingSliceId(slice.id);
                            }}
                            style={{
                              backgroundColor: slice.color,
                              color: effectiveInk,
                            }}
                            className="group relative flex min-h-[46px] w-full items-center overflow-hidden rounded-xl text-left shadow-xs transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                          >
                            {/* Subtle Lighter Vertical Strip on Left Edge matching Screenshot */}
                            <span
                              className="w-2.5 shrink-0 self-stretch bg-white/25"
                              aria-hidden="true"
                            />
                            <span className="flex min-w-0 flex-1 items-center justify-between gap-1.5 px-2.5 py-2">
                              <span className="truncate text-sm font-bold leading-snug sm:text-base">
                                {slice.label || 'Untitled'}
                                {slice.emoji ? ` ${slice.emoji}` : ''}
                              </span>
                              {slice.winnerSound && (
                                <span
                                  className="shrink-0 text-xs opacity-90"
                                  title={`Custom sound: ${getWinnerSoundMeta(slice.winnerSound).label}`}
                                  aria-label="Has custom winner sound"
                                >
                                  🎵
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>

                  {/* Text ↔ Color Link Toggle at Bottom of Slices List */}
                  <div
                    className={`mt-3 flex items-center justify-between gap-1.5 border-t pt-2.5 ${dividerCls}`}
                  >
                    <div className="flex min-w-0 items-center gap-1.5">
                      {textColorLinked ? (
                        <Link2
                          className="h-3.5 w-3.5 shrink-0 text-[#4CAF50]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Unlink2
                          className="h-3.5 w-3.5 shrink-0 text-[#9E9E9E]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="truncate text-[11px] font-bold text-[#E5E5E5] sm:text-xs">
                        Text ↔ Color
                      </span>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={textColorLinked}
                      onClick={handleToggleTextColorLinked}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4CAF50] ${
                        textColorLinked
                          ? 'bg-[#388E3C] text-white'
                          : 'bg-[#3E3E3E] text-[#BDBDBD]'
                      }`}
                    >
                      {textColorLinked ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tap-to-Edit Slice Sheet (Label, Background Color, "Aa" Text Color, 🎵 Per-Slice Sound, Emoji, Reorder/Delete) */}
      {editingSlice && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-slice-sheet-title"
          onClick={() => setEditingSliceId(null)}
          className="animate-backdrop-in fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-0 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-[#3C3C3C] bg-[#242424] text-white shadow-2xl sm:rounded-3xl"
          >
            {/* Sheet Header */}
            <div className="flex items-center justify-between border-b border-[#343434] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span
                  className="h-5 w-5 rounded-md border border-white/20"
                  style={{ backgroundColor: editingSlice.color }}
                />
                <h3
                  id="edit-slice-sheet-title"
                  className="font-display text-base font-extrabold text-white"
                >
                  Edit Slice {editingSliceIdx >= 0 ? `#${editingSliceIdx + 1}` : ''}
                </h3>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={editingSliceIdx <= 0}
                  onClick={() => handleMoveSlice(editingSliceIdx, -1)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#BDBDBD] hover:bg-white/10 hover:text-white disabled:opacity-30"
                  aria-label="Move slice up"
                  title="Move up"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={
                    editingSliceIdx < 0 || editingSliceIdx >= slices.length - 1
                  }
                  onClick={() => handleMoveSlice(editingSliceIdx, 1)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#BDBDBD] hover:bg-white/10 hover:text-white disabled:opacity-30"
                  aria-label="Move slice down"
                  title="Move down"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={slices.length <= 2}
                  onClick={() => handleRemoveSlice(editingSlice.id)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#EF5350] hover:bg-[#EF5350]/15 disabled:opacity-30"
                  aria-label="Delete slice"
                  title="Delete slice"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingSliceId(null)}
                  className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#BDBDBD] hover:bg-white/10 hover:text-white"
                  aria-label="Close slice editor"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Live Colored Preview Input + Quick Tabs (Colors/Aa, 🎵 Sound, Emoji) */}
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {(() => {
                const autoInk = getContrastTextColor(editingSlice.color);
                const effectiveInk = textColorLinked
                  ? autoInk
                  : editingSlice.textColor || autoInk;

                return (
                  <>
                    {/* Live Preview Input */}
                    <div>
                      <label
                        htmlFor="slice-label-input"
                        className="mb-1.5 block text-xs font-semibold text-[#D4D4D4]"
                      >
                        Slice Label (Live Preview)
                      </label>
                      <input
                        id="slice-label-input"
                        type="text"
                        autoFocus
                        value={editingSlice.label}
                        onChange={(e) =>
                          updateSlice(editingSlice.id, {
                            label: e.target.value,
                          })
                        }
                        placeholder="Enter slice text..."
                        maxLength={44}
                        style={{
                          backgroundColor: editingSlice.color,
                          color: effectiveInk,
                          caretColor: effectiveInk,
                        }}
                        className="h-12 w-full rounded-xl border border-black/25 px-3.5 text-base font-bold shadow-inner placeholder:text-current/55 focus:border-[#4CAF50] focus:outline-none focus:ring-2 focus:ring-[#4CAF50]"
                      />
                    </div>

                    {/* Segmented Controls: Colors / Aa | 🎵 Sound | Emoji */}
                    <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#1A1A1A] p-1">
                      <button
                        type="button"
                        onClick={() => setSliceSheetTab('colors')}
                        className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-colors ${
                          sliceSheetTab === 'colors'
                            ? 'bg-[#388E3C] text-white'
                            : 'text-[#BDBDBD] hover:text-white'
                        }`}
                      >
                        <Palette className="h-3.5 w-3.5" />
                        <span>Colors / Aa</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSliceSheetTab('sound')}
                        className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-colors ${
                          sliceSheetTab === 'sound'
                            ? 'bg-[#388E3C] text-white'
                            : 'text-[#BDBDBD] hover:text-white'
                        }`}
                      >
                        <span aria-hidden="true">🎵</span>
                        <span>Sound</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSliceSheetTab('emoji')}
                        className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-colors ${
                          sliceSheetTab === 'emoji'
                            ? 'bg-[#388E3C] text-white'
                            : 'text-[#BDBDBD] hover:text-white'
                        }`}
                      >
                        <span>{editingSlice.emoji || '😊'}</span>
                        <span>Emoji</span>
                      </button>
                    </div>

                    {/* Tab 1: Background Color & "Aa" Text Color */}
                    {sliceSheetTab === 'colors' && (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#E5E5E5]">
                              Background Color
                            </span>
                            <span className="font-mono text-[11px] text-[#9E9E9E]">
                              {editingSlice.color.toUpperCase()}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {slicePickerColors.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                onClick={() =>
                                  updateSlice(
                                    editingSlice.id,
                                    { color: hex },
                                    true
                                  )
                                }
                                className={`h-8 w-8 rounded-lg border-2 transition-transform hover:scale-110 ${
                                  editingSlice.color.toLowerCase() ===
                                  hex.toLowerCase()
                                    ? 'scale-110 border-white'
                                    : 'border-transparent'
                                }`}
                                style={{ backgroundColor: hex }}
                                aria-label={`Background color ${hex}`}
                              />
                            ))}
                            <label className="ml-auto flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#3E3E3E] bg-[#2C2C2C] px-2.5 py-1 text-xs font-semibold text-[#E5E5E5]">
                              <span>Custom</span>
                              <input
                                type="color"
                                value={editingSlice.color}
                                onChange={(e) =>
                                  updateSlice(
                                    editingSlice.id,
                                    { color: e.target.value },
                                    true
                                  )
                                }
                                className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                              />
                            </label>
                          </div>
                        </div>

                        <div className="space-y-2 border-t border-[#343434] pt-3.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#E5E5E5]">
                              Text Color (Aa)
                            </span>
                            <div className="flex items-center gap-2">
                              {!textColorLinked && editingSlice.textColor && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handlePickSliceTextColor(
                                      editingSlice.id,
                                      undefined
                                    )
                                  }
                                  className="text-xs font-semibold text-[#4CAF50] hover:underline"
                                >
                                  Reset Auto
                                </button>
                              )}
                              <span className="font-mono text-[11px] text-[#9E9E9E]">
                                {effectiveInk.toUpperCase()}
                              </span>
                            </div>
                          </div>

                          {textColorLinked && (
                            <p className="rounded-xl border border-[#4CAF50]/35 bg-[#1B1B1B] px-3 py-2 text-[11px] text-[#A5D6A7]">
                              <strong>Text ↔ Color</strong> is linked for auto
                              contrast. Picking a text color below unlinks it
                              automatically.
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-2">
                            {TEXT_COLOR_SWATCHES.map((hex) => {
                              const selected =
                                effectiveInk.toLowerCase() ===
                                hex.toLowerCase();
                              return (
                                <button
                                  key={hex}
                                  type="button"
                                  onClick={() =>
                                    handlePickSliceTextColor(
                                      editingSlice.id,
                                      hex
                                    )
                                  }
                                  className={`flex h-8 w-8 items-center justify-center rounded-lg border-2 text-xs font-extrabold transition-transform hover:scale-110 ${
                                    selected
                                      ? 'scale-110 border-[#FACC15]'
                                      : 'border-[#444444]'
                                  }`}
                                  style={{ backgroundColor: hex }}
                                  aria-label={`Text color ${hex}`}
                                >
                                  <span
                                    style={{ color: getContrastTextColor(hex) }}
                                  >
                                    Aa
                                  </span>
                                </button>
                              );
                            })}
                            <label className="ml-auto flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#3E3E3E] bg-[#2C2C2C] px-2.5 py-1 text-xs font-semibold text-[#E5E5E5]">
                              <span>Custom</span>
                              <input
                                type="color"
                                value={effectiveInk}
                                onChange={(e) =>
                                  handlePickSliceTextColor(
                                    editingSlice.id,
                                    e.target.value
                                  )
                                }
                                className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Tab 2: Per-Slice Winner Sound */}
                    {sliceSheetTab === 'sound' && (
                      <div className="space-y-2">
                        <p className="text-xs text-[#BDBDBD]">
                          Assign a custom celebration sound when the wheel lands
                          on this slice.
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            updateSlice(
                              editingSlice.id,
                              { winnerSound: undefined },
                              true
                            )
                          }
                          className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-colors ${
                            !editingSlice.winnerSound
                              ? 'border-[#4CAF50] bg-[#388E3C]/25 text-white'
                              : 'border-[#383838] bg-[#2C2C2C] text-[#D4D4D4] hover:border-[#4E4E4E]'
                          }`}
                        >
                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                              !editingSlice.winnerSound
                                ? 'border-[#4CAF50] bg-[#388E3C] text-white'
                                : 'border-[#666666]'
                            }`}
                          >
                            {!editingSlice.winnerSound && (
                              <Check className="h-2.5 w-2.5 stroke-[3]" />
                            )}
                          </span>
                          <span>
                            Default (Wheel: {winnerSoundMeta.label})
                          </span>
                        </button>

                        <div className="space-y-1.5">
                          {WINNER_SOUND_OPTIONS.map((opt) => {
                            const selected = editingSlice.winnerSound === opt.id;
                            const isMute = opt.id === 'mute';
                            return (
                              <div
                                key={opt.id}
                                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-colors ${
                                  selected
                                    ? 'border-[#4CAF50] bg-[#388E3C]/25'
                                    : 'border-[#383838] bg-[#2C2C2C] hover:border-[#4E4E4E]'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateSlice(
                                      editingSlice.id,
                                      { winnerSound: opt.id },
                                      true
                                    );
                                    if (!isMute) {
                                      soundEngine.playWinnerSound(opt.id);
                                    }
                                  }}
                                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                                >
                                  <span
                                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                      selected
                                        ? 'border-[#4CAF50] bg-[#388E3C] text-white'
                                        : 'border-[#666666]'
                                    }`}
                                  >
                                    {selected && (
                                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                                    )}
                                  </span>
                                  <span className="truncate text-xs font-bold text-white">
                                    {opt.label}
                                  </span>
                                </button>

                                {isMute ? (
                                  <span className="inline-flex h-8 w-8 items-center justify-center text-[#757575]">
                                    <VolumeX className="h-4 w-4" />
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      soundEngine.playWinnerSound(opt.id)
                                    }
                                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#3E3E3E] bg-[#222222] text-[#FACC15] hover:border-[#FACC15] hover:text-white"
                                    aria-label={`Preview ${opt.label}`}
                                  >
                                    <Play className="h-3.5 w-3.5 fill-current" />
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Tab 3: Emoji Picker */}
                    {sliceSheetTab === 'emoji' && (
                      <div className="space-y-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateSlice(editingSlice.id, { emoji: '' })
                            }
                            className={`flex h-9 items-center rounded-lg border px-2.5 text-xs font-bold ${
                              !editingSlice.emoji
                                ? 'border-[#4CAF50] bg-[#388E3C]/25 text-white'
                                : 'border-[#3E3E3E] bg-[#2C2C2C] text-[#BDBDBD] hover:text-white'
                            }`}
                          >
                            None
                          </button>
                          {EMOJI_PRESETS.map((em) => (
                            <button
                              key={em}
                              type="button"
                              onClick={() =>
                                updateSlice(editingSlice.id, { emoji: em })
                              }
                              className={`flex h-9 w-9 items-center justify-center rounded-lg text-lg transition-colors hover:bg-white/10 ${
                                editingSlice.emoji === em
                                  ? 'bg-[#383838] ring-1 ring-[#4CAF50]'
                                  : ''
                              }`}
                            >
                              {em}
                            </button>
                          ))}
                        </div>
                        <input
                          type="text"
                          value={editingSlice.emoji}
                          onChange={(e) =>
                            updateSlice(editingSlice.id, {
                              emoji: e.target.value.slice(0, 4),
                            })
                          }
                          placeholder="Or type any custom emoji..."
                          className="h-10 w-full rounded-xl border border-[#3E3E3E] bg-[#2C2C2C] px-3 text-sm text-white placeholder-[#8E8E8E] focus:border-[#4CAF50] focus:outline-none"
                        />
                      </div>
                    )}
                  </>
                );
              })()}
            </div>

            {/* Sheet Footer */}
            <div className="flex justify-end border-t border-[#343434] bg-[#1E1E1E] px-5 py-3">
              <button
                type="button"
                onClick={() => setEditingSliceId(null)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#388E3C] px-6 py-2 text-xs font-extrabold tracking-wide text-white hover:bg-[#43A047]"
              >
                DONE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tabbed Wheel Style Picker Modal */}
      <WheelStyleModal
        open={styleModalOpen}
        activeStyleId={styleId}
        activeColors={styleColors}
        freezeColors={freezeColors}
        onApplyPreset={handleApplyStylePreset}
        onRandomizeStyle={handleStyleRandomizer}
        onClose={() => setStyleModalOpen(false)}
      />

      {/* Wheel Sounds Picker Modal (Spin/Tick & Winner Celebration Sounds) */}
      <WheelSoundsModal
        open={soundsModalOpen}
        spinSound={spinSound}
        winnerSound={winnerSound}
        onChangeSpinSound={handleChangeSpinSound}
        onChangeWinnerSound={handleChangeWinnerSound}
        onClose={() => setSoundsModalOpen(false)}
      />

      {/* Fair Mode Info Popup (Opened via ? Icon in Fair Mode Card) */}
      {fairModeHelpOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fair-mode-help-title"
          onClick={() => setFairModeHelpOpen(false)}
          className="animate-backdrop-in fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm overflow-hidden rounded-2xl border border-[#3C3C3C] bg-[#242424] text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#343434] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <FairBookmarkIcon active={true} className="h-6 w-5 shrink-0" />
                <h3
                  id="fair-mode-help-title"
                  className="font-display text-base font-bold text-white"
                >
                  Fair Mode
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setFairModeHelpOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#BDBDBD] hover:bg-white/10 hover:text-white"
                aria-label="Close Fair Mode info"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-5 py-4 text-sm leading-relaxed text-[#D4D4D4]">
              When Fair Mode is ON, every slice has an equal probability of
              being selected and custom slice weights are disabled.
            </div>

            <div className="flex justify-end border-t border-[#343434] bg-[#1E1E1E] px-5 py-3">
              <button
                type="button"
                onClick={() => setFairModeHelpOpen(false)}
                className="inline-flex min-h-[38px] items-center justify-center rounded-xl bg-[#388E3C] px-5 py-1.5 text-xs font-bold text-white hover:bg-[#43A047]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
