import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart2,
  PieChart,
  Settings,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AppDrawer } from './components/AppDrawer';
import { QuickWheelModal } from './components/QuickWheelModal';
import {
  SpinWheelCanvas,
  SpinWheelHandle,
} from './components/SpinWheelCanvas';
import { StatsModal } from './components/StatsModal';
import {
  LiveWheelStylePatch,
  WheelEditorModal,
} from './components/WheelEditorModal';
import { WheelLibraryView } from './components/WheelLibraryView';
import { WinnerOverlay } from './components/WinnerOverlay';
import { getTranslations } from './data/translations';
import {
  AppSettings,
  PersistedState,
  SpinRecord,
  Wheel,
  WheelSlice,
  Win100Mode,
} from './types/wheel';
import { soundEngine } from './utils/soundEngine';
import {
  createFreshDefaultState,
  createId,
  getInitialState,
  savePersistedState,
} from './utils/storage';

type AppView = 'library' | 'spin';

export default function App() {
  const [state, setState] = useState<PersistedState>(() => getInitialState());
  // Outer Interface (Home / Wheel Library) -> tap any wheel to enter Inner Spin Screen
  const [view, setView] = useState<AppView>('library');

  // System dark-mode media query listener for Theme = "System"
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  // Active spin UI state
  const [isSpinning, setIsSpinning] = useState(false);
  const [pointerSlice, setPointerSlice] = useState<WheelSlice | null>(null);
  const [winnerSlice, setWinnerSlice] = useState<WheelSlice | null>(null);

  // Modal & drawer states
  const [showDrawer, setShowDrawer] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showQuickModal, setShowQuickModal] = useState(false);
  const [showFairModeModal, setShowFairModeModal] = useState(false);
  const [editorTarget, setEditorTarget] = useState<{
    open: boolean;
    wheel: Wheel | null;
  }>({ open: false, wheel: null });

  const wheelRef = useRef<SpinWheelHandle>(null);
  const autoHideTimeoutRef = useRef<number | null>(null);

  // Resolve effective dark mode & sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) =>
      setSystemPrefersDark(e.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const isDark =
    state.settings.theme === 'dark' ||
    (state.settings.theme === 'system' && systemPrefersDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Persist every state change to localStorage
  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  // Clean up any pending auto-hide timer on unmount
  useEffect(() => {
    return () => {
      if (autoHideTimeoutRef.current !== null) {
        window.clearTimeout(autoHideTimeoutRef.current);
      }
    };
  }, []);

  const activeWheel = useMemo(() => {
    return (
      state.wheels.find((w) => w.id === state.settings.activeWheelId) ??
      state.wheels[0]
    );
  }, [state.wheels, state.settings.activeWheelId]);

  const eliminatedIds = useMemo(() => {
    return new Set(state.eliminatedByWheel[activeWheel.id] ?? []);
  }, [state.eliminatedByWheel, activeWheel.id]);

  const activeSlices = useMemo(() => {
    const remaining = activeWheel.slices.filter((s) => !eliminatedIds.has(s.id));
    const visible = remaining.length > 0 ? remaining : activeWheel.slices;
    const isLinked = activeWheel.textColorLinked !== false;
    if (
      !activeWheel.freezeColors &&
      eliminatedIds.size > 0 &&
      activeWheel.styleColors &&
      activeWheel.styleColors.length > 0
    ) {
      const palette = activeWheel.styleColors;
      return visible.map((s, idx) => ({
        ...s,
        color: palette[idx % palette.length],
        textColor: isLinked ? undefined : s.textColor,
      }));
    }
    if (isLinked) {
      return visible.map((s) =>
        s.textColor ? { ...s, textColor: undefined } : s
      );
    }
    return visible;
  }, [
    activeWheel.slices,
    activeWheel.freezeColors,
    activeWheel.styleColors,
    activeWheel.textColorLinked,
    eliminatedIds,
  ]);

  const wheelSliceRepeat = Math.max(
    1,
    Math.min(5, Math.round(activeWheel.sliceRepeat ?? 1))
  );

  const wheelDisplaySlices = useMemo(() => {
    if (wheelSliceRepeat <= 1) return activeSlices;
    return Array.from({ length: wheelSliceRepeat }, () => activeSlices).flat();
  }, [activeSlices, wheelSliceRepeat]);

  const effectiveSpinDurationMs = useMemo(() => {
    return Math.max(1000, Math.min(60000, state.settings.spinDurationSec * 1000));
  }, [state.settings.spinDurationSec]);

  const predeterminedSliceId = useMemo(() => {
    if (!state.settings.win100Enabled || activeSlices.length === 0) {
      return null;
    }
    const chosen = activeSlices.find(
      (s) => s.id === state.settings.win100SliceId
    );
    return chosen ? chosen.id : activeSlices[0].id;
  }, [
    state.settings.win100Enabled,
    state.settings.win100SliceId,
    activeSlices,
  ]);

  const availableTags = useMemo(() => {
    const set = new Set<string>(['Example', ...state.customTags]);
    return Array.from(set);
  }, [state.customTags]);

  const anyModalOpen =
    showDrawer ||
    showStatsModal ||
    showQuickModal ||
    showFairModeModal ||
    editorTarget.open ||
    winnerSlice !== null;

  // Dismiss Fair Mode popup on Escape
  useEffect(() => {
    if (!showFairModeModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowFairModeModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showFairModeModal]);

  // Reset live subtitle when switching wheels
  useEffect(() => {
    if (autoHideTimeoutRef.current !== null) {
      window.clearTimeout(autoHideTimeoutRef.current);
      autoHideTimeoutRef.current = null;
    }
    setPointerSlice(null);
    setWinnerSlice(null);
  }, [activeWheel.id]);

  // Trigger a spin cleanly
  const handleStartSpin = useCallback(() => {
    if (isSpinning || activeSlices.length === 0) return;
    soundEngine.unlock();
    wheelRef.current?.triggerSpin(1, 1);
  }, [isSpinning, activeSlices.length]);

  // Space bar shortcut to spin when on Spin View with no modal open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || view !== 'spin' || anyModalOpen || isSpinning) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target.isContentEditable
        ) {
          return;
        }
      }
      e.preventDefault();
      handleStartSpin();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [view, anyModalOpen, isSpinning, handleStartSpin]);

  // Eliminate a slice temporarily for the active wheel (keeps at least 1 slice)
  const eliminateSlice = useCallback(
    (sliceId: string) => {
      setState((prev) => {
        const wheel = prev.wheels.find((w) => w.id === activeWheel.id);
        if (!wheel) return prev;
        const currentHidden = prev.eliminatedByWheel[activeWheel.id] ?? [];
        if (currentHidden.includes(sliceId)) return prev;
        const remainingCount =
          wheel.slices.length - (currentHidden.length + 1);
        if (remainingCount < 1) return prev;

        return {
          ...prev,
          eliminatedByWheel: {
            ...prev.eliminatedByWheel,
            [activeWheel.id]: [...currentHidden, sliceId],
          },
        };
      });
    },
    [activeWheel.id]
  );

  // Callbacks from SpinWheelCanvas
  const handleCanvasSpinStart = useCallback(() => {
    if (autoHideTimeoutRef.current !== null) {
      window.clearTimeout(autoHideTimeoutRef.current);
      autoHideTimeoutRef.current = null;
    }
    soundEngine.unlock();
    setIsSpinning(true);
    setWinnerSlice(null);
  }, []);

  const handleCanvasSliceTick = useCallback(
    (slice: WheelSlice, velocityNorm: number) => {
      setPointerSlice(slice);
      if (state.settings.soundEnabled) {
        soundEngine.playTick(
          velocityNorm,
          activeWheel.spinSound ?? 'default_tick'
        );
      }
      if (
        state.settings.vibrationEnabled &&
        typeof navigator !== 'undefined' &&
        navigator.vibrate
      ) {
        navigator.vibrate(10);
      }
    },
    [
      activeWheel.spinSound,
      state.settings.soundEnabled,
      state.settings.vibrationEnabled,
    ]
  );

  const handleCanvasSpinEnd = useCallback(
    (winner: WheelSlice) => {
      setIsSpinning(false);
      setPointerSlice(winner);

      if (state.settings.showWinnerOverlay) {
        setWinnerSlice(winner);
      } else if (
        state.settings.removeAfterLanding &&
        activeSlices.length > 1
      ) {
        autoHideTimeoutRef.current = window.setTimeout(() => {
          eliminateSlice(winner.id);
          autoHideTimeoutRef.current = null;
        }, 900);
      }

      if (state.settings.soundEnabled) {
        const effectiveWinnerSound =
          winner.winnerSound ?? activeWheel.winnerSound ?? 'default_fanfare';
        soundEngine.playWinnerSound(effectiveWinnerSound);
      }

      if (
        state.settings.vibrationEnabled &&
        typeof navigator !== 'undefined' &&
        navigator.vibrate
      ) {
        navigator.vibrate([30, 40, 60]);
      }

      const now = Date.now();
      const record: SpinRecord = {
        id: createId('spin'),
        wheelId: activeWheel.id,
        wheelTitle: activeWheel.title,
        sliceId: winner.id,
        sliceLabel: winner.label,
        sliceEmoji: winner.emoji,
        sliceColor: winner.color,
        timestamp: now,
      };

      setState((prev) => ({
        ...prev,
        wheels: prev.wheels.map((w) =>
          w.id === activeWheel.id
            ? { ...w, totalSpins: w.totalSpins + 1, lastUsedAt: now }
            : w
        ),
        history: [record, ...prev.history].slice(0, 200),
        settings:
          prev.settings.win100Enabled &&
          prev.settings.win100Mode === 'next_spin'
            ? { ...prev.settings, win100Enabled: false }
            : prev.settings,
      }));
    },
    [
      activeWheel.id,
      activeWheel.title,
      activeWheel.winnerSound,
      activeSlices.length,
      eliminateSlice,
      state.settings.removeAfterLanding,
      state.settings.showWinnerOverlay,
      state.settings.soundEnabled,
      state.settings.vibrationEnabled,
    ]
  );

  // Winner overlay handlers
  const handleCloseWinner = useCallback(() => {
    if (
      winnerSlice &&
      state.settings.removeAfterLanding &&
      activeSlices.length > 1
    ) {
      eliminateSlice(winnerSlice.id);
    }
    setWinnerSlice(null);
  }, [
    winnerSlice,
    state.settings.removeAfterLanding,
    activeSlices.length,
    eliminateSlice,
  ]);

  const handleRemoveWinnerSlice = useCallback(() => {
    if (winnerSlice && activeSlices.length > 1) {
      eliminateSlice(winnerSlice.id);
    }
    setWinnerSlice(null);
  }, [winnerSlice, activeSlices.length, eliminateSlice]);

  const handleSpinAgainFromOverlay = useCallback(() => {
    if (
      winnerSlice &&
      state.settings.removeAfterLanding &&
      activeSlices.length > 1
    ) {
      eliminateSlice(winnerSlice.id);
    }
    setWinnerSlice(null);
    window.setTimeout(() => {
      soundEngine.unlock();
      wheelRef.current?.triggerSpin(1, 1);
    }, 60);
  }, [
    winnerSlice,
    state.settings.removeAfterLanding,
    activeSlices.length,
    eliminateSlice,
  ]);

  const handleHideAndSpinAgainFromOverlay = useCallback(() => {
    if (winnerSlice && activeSlices.length > 1) {
      eliminateSlice(winnerSlice.id);
    }
    setWinnerSlice(null);
    window.setTimeout(() => {
      soundEngine.unlock();
      wheelRef.current?.triggerSpin(1, 1);
    }, 60);
  }, [winnerSlice, activeSlices.length, eliminateSlice]);

  // Settings handlers
  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  }, []);

  const handleResetAllData = useCallback(() => {
    setState(createFreshDefaultState());
    setPointerSlice(null);
    setWinnerSlice(null);
    setView('library');
  }, []);

  const handleToggleSound = () => {
    soundEngine.unlock();
    handleUpdateSettings({ soundEnabled: !state.settings.soundEnabled });
  };

  const handleSpinDurationChange = (seconds: number) => {
    const clamped = Math.max(1, Math.min(60, Math.round(seconds)));
    handleUpdateSettings({ spinDurationSec: clamped });
  };

  const handleToggleWin100 = (
    targetWheelId?: string,
    defaultSliceId?: string | null
  ) => {
    setState((prev) => {
      const wheelId = targetWheelId ?? prev.settings.activeWheelId;
      const isSwitchingWheel = wheelId !== prev.settings.activeWheelId;
      const nextEnabled = isSwitchingWheel ? true : !prev.settings.win100Enabled;
      const targetWheel =
        prev.wheels.find((w) => w.id === wheelId) ?? activeWheel;
      const fallbackSliceId =
        defaultSliceId ??
        targetWheel.slices[0]?.id ??
        activeSlices[0]?.id ??
        null;
      const currentValid =
        !isSwitchingWheel &&
        targetWheel.slices.some((s) => s.id === prev.settings.win100SliceId);

      return {
        ...prev,
        settings: {
          ...prev.settings,
          activeWheelId: wheelId,
          win100Enabled: nextEnabled,
          win100SliceId: nextEnabled
            ? currentValid
              ? prev.settings.win100SliceId
              : fallbackSliceId
            : prev.settings.win100SliceId,
        },
      };
    });
  };

  const handleWin100ModeChange = (mode: Win100Mode) => {
    handleUpdateSettings({ win100Mode: mode });
  };

  const handleWin100SliceChange = (sliceId: string, targetWheelId?: string) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...(targetWheelId ? { activeWheelId: targetWheelId } : {}),
        win100SliceId: sliceId,
      },
    }));
  };

  // Library & CRUD handlers
  const handlePlayWheel = (wheelId: string) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        activeWheelId: wheelId,
        win100Enabled:
          prev.settings.activeWheelId === wheelId
            ? prev.settings.win100Enabled
            : false,
        win100SliceId:
          prev.settings.activeWheelId === wheelId
            ? prev.settings.win100SliceId
            : null,
      },
    }));
    setView('spin');
  };

  const handleOpenWheelSettingsFromCard = (wheelId: string) => {
    const targetWheel = state.wheels.find((w) => w.id === wheelId) ?? null;
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        activeWheelId: wheelId,
        win100Enabled:
          prev.settings.activeWheelId === wheelId
            ? prev.settings.win100Enabled
            : false,
        win100SliceId:
          prev.settings.activeWheelId === wheelId
            ? prev.settings.win100SliceId
            : null,
      },
    }));
    if (targetWheel) {
      setEditorTarget({ open: true, wheel: targetWheel });
    }
  };

  const handleDuplicateWheel = (wheel: Wheel) => {
    const duplicate: Wheel = {
      ...wheel,
      id: createId('wheel'),
      title: `Copy of ${wheel.title}`,
      category: 'Custom',
      tags: [],
      isDefault: false,
      totalSpins: 0,
      lastUsedAt: null,
      createdAt: Date.now(),
      slices: wheel.slices.map((s) => ({ ...s, id: createId('sl') })),
    };
    setState((prev) => ({
      ...prev,
      wheels: [duplicate, ...prev.wheels],
    }));
  };

  const handleLiveStyleSync = useCallback(
    (wheelId: string, patch: LiveWheelStylePatch) => {
      const slicePatchById = patch.slices
        ? new Map(patch.slices.map((s) => [s.id, s]))
        : null;
      setState((prev) => ({
        ...prev,
        wheels: prev.wheels.map((w) => {
          if (w.id !== wheelId) return w;
          return {
            ...w,
            styleId: patch.styleId,
            styleColors: [...patch.styleColors],
            freezeColors: patch.freezeColors,
            textColorLinked: patch.textColorLinked,
            fairMode: patch.fairMode,
            textSize: patch.textSize,
            autoTextSize: patch.autoTextSize,
            sliceRepeat: patch.sliceRepeat,
            spinTimeMultiplier: patch.spinTimeMultiplier,
            spinSound: patch.spinSound,
            winnerSound: patch.winnerSound,
            slices: slicePatchById
              ? w.slices.map((s) => {
                  const updated = slicePatchById.get(s.id);
                  if (!updated) return s;
                  const nextSlice: WheelSlice = {
                    ...s,
                    color: updated.color,
                  };
                  if (patch.textColorLinked) {
                    delete nextSlice.textColor;
                  } else if (updated.textColor) {
                    nextSlice.textColor = updated.textColor;
                  } else {
                    delete nextSlice.textColor;
                  }
                  if (updated.winnerSound) {
                    nextSlice.winnerSound = updated.winnerSound;
                  } else {
                    delete nextSlice.winnerSound;
                  }
                  return nextSlice;
                })
              : w.slices,
          };
        }),
      }));
    },
    []
  );

  const handleSaveEditedWheel = (
    savedWheel: Wheel,
    isNew: boolean,
    openSpinView = false
  ) => {
    setState((prev) => {
      const nextWheels = isNew
        ? [savedWheel, ...prev.wheels]
        : prev.wheels.map((w) => (w.id === savedWheel.id ? savedWheel : w));

      const validSliceIds = new Set(savedWheel.slices.map((s) => s.id));
      const existingHidden = prev.eliminatedByWheel[savedWheel.id] ?? [];
      const cleanedHidden = existingHidden.filter((id) =>
        validSliceIds.has(id)
      );

      const switchActive = isNew || openSpinView;
      return {
        ...prev,
        wheels: nextWheels,
        eliminatedByWheel: {
          ...prev.eliminatedByWheel,
          [savedWheel.id]: cleanedHidden,
        },
        settings: switchActive
          ? {
              ...prev.settings,
              activeWheelId: savedWheel.id,
              win100Enabled:
                prev.settings.activeWheelId === savedWheel.id
                  ? prev.settings.win100Enabled
                  : false,
              win100SliceId:
                prev.settings.activeWheelId === savedWheel.id
                  ? prev.settings.win100SliceId
                  : null,
            }
          : prev.settings,
      };
    });
    setEditorTarget({ open: false, wheel: null });
    if (isNew || openSpinView) {
      setView('spin');
    }
  };

  const handleSaveAndSpinEditedWheel = (savedWheel: Wheel, isNew: boolean) => {
    handleSaveEditedWheel(savedWheel, isNew, true);
  };

  const handleDeleteWheel = (wheelId: string) => {
    setState((prev) => {
      if (prev.wheels.length <= 1) return prev;
      const remaining = prev.wheels.filter((w) => w.id !== wheelId);
      const nextActive =
        prev.settings.activeWheelId === wheelId
          ? remaining[0].id
          : prev.settings.activeWheelId;

      const nextElim = { ...prev.eliminatedByWheel };
      delete nextElim[wheelId];

      return {
        ...prev,
        wheels: remaining,
        eliminatedByWheel: nextElim,
        settings:
          prev.settings.activeWheelId === wheelId
            ? {
                ...prev.settings,
                activeWheelId: nextActive,
                win100Enabled: false,
                win100SliceId: null,
              }
            : { ...prev.settings, activeWheelId: nextActive },
      };
    });
    setEditorTarget({ open: false, wheel: null });
  };

  const handleLaunchQuickWheel = (
    title: string,
    slices: WheelSlice[],
    saveToCustom: boolean
  ) => {
    const quickId = saveToCustom ? createId('wheel') : 'wheel-quick-session';
    const quickWheel: Wheel = {
      id: quickId,
      title,
      category: 'Custom',
      tags: [],
      slices,
      isDefault: false,
      fairMode: true,
      totalSpins: 0,
      lastUsedAt: Date.now(),
      createdAt: Date.now(),
    };

    setState((prev) => {
      const exists = prev.wheels.some((w) => w.id === quickId);
      const nextWheels = exists
        ? prev.wheels.map((w) => (w.id === quickId ? quickWheel : w))
        : [quickWheel, ...prev.wheels];

      const nextElim = { ...prev.eliminatedByWheel };
      delete nextElim[quickId];

      return {
        ...prev,
        wheels: nextWheels,
        eliminatedByWheel: nextElim,
        settings: {
          ...prev.settings,
          activeWheelId: quickId,
          win100Enabled: false,
          win100SliceId: null,
        },
      };
    });

    setShowQuickModal(false);
    setView('spin');
  };

  const handleAddCustomTag = (tag: string) => {
    const reserved = new Set(['all', 'example', 'untagged']);
    if (reserved.has(tag.toLowerCase())) return;
    setState((prev) => {
      if (prev.customTags.some((t) => t.toLowerCase() === tag.toLowerCase())) {
        return prev;
      }
      return {
        ...prev,
        customTags: [...prev.customTags, tag],
      };
    });
  };

  const handleImportPresetWheel = (preset: Wheel) => {
    const imported: Wheel = {
      ...preset,
      id: createId('wheel'),
      tags: ['Example'],
      isDefault: false,
      fairMode: preset.fairMode ?? true,
      totalSpins: 0,
      lastUsedAt: Date.now(),
      createdAt: Date.now(),
      slices: preset.slices.map((s) => ({ ...s, id: createId('sl') })),
    };

    setState((prev) => ({
      ...prev,
      wheels: [imported, ...prev.wheels],
      settings: {
        ...prev.settings,
        activeWheelId: imported.id,
        win100Enabled: false,
        win100SliceId: null,
      },
    }));
    setView('spin');
  };

  const handleClearHistory = (scope: 'wheel' | 'all') => {
    setState((prev) => ({
      ...prev,
      history:
        scope === 'all'
          ? []
          : prev.history.filter((r) => r.wheelId !== activeWheel.id),
    }));
  };

  const t = getTranslations(state.settings.language);
  const isFairModeOn = activeWheel.fairMode !== false;
  const liveSubtitleText = pointerSlice
    ? `${pointerSlice.emoji ? `${pointerSlice.emoji} ` : ''}${pointerSlice.label}`
    : t.spinTheWheel;

  return (
    <div
      className={
        view === 'library'
          ? isDark
            ? 'min-h-screen bg-[#181818] text-[#F5F5F5]'
            : 'min-h-screen bg-[#F2F3F5] text-[#1F2937]'
          : 'bg-dark-checkered min-h-screen text-white'
      }
    >
      {view === 'library' ? (
        <WheelLibraryView
          wheels={state.wheels}
          customTags={state.customTags}
          isDark={isDark}
          language={state.settings.language}
          displayType={state.settings.displayType}
          sortOrder={state.settings.sortOrder}
          onPlayWheel={handlePlayWheel}
          onEditWheel={(w) => setEditorTarget({ open: true, wheel: w })}
          onDuplicateWheel={handleDuplicateWheel}
          onDeleteWheel={handleDeleteWheel}
          onOpenWheelSettings={handleOpenWheelSettingsFromCard}
          onOpenQuickWheel={() => setShowQuickModal(true)}
          onOpenNewWheel={() => setEditorTarget({ open: true, wheel: null })}
          onOpenDrawer={() => setShowDrawer(true)}
          onAddCustomTag={handleAddCustomTag}
          onImportPresetWheel={handleImportPresetWheel}
        />
      ) : (
        <div className="flex min-h-screen w-full flex-col">
          {/* Top Solid Green Header Bar (#388E3C) */}
          <header className="sticky top-0 z-30 w-full bg-[#388E3C] shadow-md">
            <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-2 sm:px-4">
              {/* Left: White Back Arrow to Wheel Library */}
              <button
                type="button"
                disabled={isSpinning}
                onClick={() => setView('library')}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 active:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50"
                aria-label="Back to Wheel Library"
                title="Back to Wheel Library"
              >
                <ArrowLeft className="h-6 w-6 stroke-[2.3]" />
              </button>

              {/* Right: 4 Evenly Spaced White Icons (Sound, Stats, Pie Editor, Settings Gear) */}
              <div className="flex items-center gap-1.5 sm:gap-2.5">
                <button
                  type="button"
                  onClick={handleToggleSound}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 active:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  aria-label={
                    state.settings.soundEnabled ? 'Mute sound' : 'Unmute sound'
                  }
                  title={state.settings.soundEnabled ? 'Sound On' : 'Sound Off'}
                >
                  {state.settings.soundEnabled ? (
                    <Volume2 className="h-6 w-6 stroke-[2.2]" />
                  ) : (
                    <VolumeX className="h-6 w-6 stroke-[2.2] opacity-75" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowStatsModal(true)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 active:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  aria-label="Open spin stats"
                  title="Spin Stats"
                >
                  <BarChart2 className="h-6 w-6 stroke-[2.3]" />
                </button>

                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={() =>
                    setEditorTarget({ open: true, wheel: activeWheel })
                  }
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 active:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50"
                  aria-label="Edit wheel slices"
                  title="Edit Wheel"
                >
                  <PieChart className="h-6 w-6 stroke-[2.2]" />
                </button>

                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={() =>
                    setEditorTarget({ open: true, wheel: activeWheel })
                  }
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 active:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50"
                  aria-label="Open wheel editor and settings"
                  title="Wheel Settings"
                >
                  <Settings className="h-6 w-6 stroke-[2.2]" />
                </button>
              </div>
            </div>
          </header>

          {/* Dark Textured Spin Area — Left-Aligned Title Row, Centered Status Heading, Large Glossy Wheel */}
          <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center px-3.5 pt-3.5 pb-12 sm:px-6 sm:pt-5">
            {/* Left-Aligned Title Row: White Bookmark "F" Icon (when Fair Mode ON) + Single-Line Title */}
            <div className="flex w-full items-center justify-start gap-2.5">
              {isFairModeOn && (
                <button
                  type="button"
                  onClick={() => setShowFairModeModal(true)}
                  className="inline-flex h-9 w-8 shrink-0 items-center justify-center rounded-lg transition-transform hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                  aria-label="Fair Mode information"
                  title="Fair Mode is ON — tap for info"
                >
                  <svg
                    viewBox="0 0 24 30"
                    className="h-7 w-6"
                    aria-hidden="true"
                  >
                    <path
                      d="M3.5 2.5C3.5 1.67 4.17 1 5 1h14c.83 0 1.5.67 1.5 1.5v25.2c0 .66-.74 1.05-1.28.67L12 23.3l-7.22 5.07c-.54.38-1.28-.01-1.28-.67V2.5z"
                      fill="#FFFFFF"
                    />
                    <text
                      x="12"
                      y="15.5"
                      textAnchor="middle"
                      fill="#242424"
                      fontSize="13"
                      fontWeight="800"
                      fontFamily="'Times New Roman', Times, serif"
                    >
                      F
                    </text>
                  </svg>
                </button>
              )}
              <h1 className="font-display min-w-0 flex-1 truncate text-left text-[21px] font-medium leading-snug tracking-tight text-white sm:text-2xl">
                {activeWheel.title}
              </h1>
            </div>

            {/* Large Centered Status Heading ("Spin the wheel" / Live Slice Under Pointer) */}
            <div
              aria-live="polite"
              className="mt-3 mb-5 flex min-h-[44px] w-full items-center justify-center px-2 text-center sm:mt-4 sm:mb-7"
            >
              <p className="truncate text-[30px] font-extrabold leading-tight tracking-tight text-[#757575] sm:text-[34px]">
                {liveSubtitleText}
              </p>
            </div>

            {/* Large Borderless Full-Width Interactive Canvas Wheel */}
            <div className="w-full">
              <SpinWheelCanvas
                ref={wheelRef}
                slices={wheelDisplaySlices}
                totalSliceCount={activeWheel.slices.length * wheelSliceRepeat}
                isSpinning={isSpinning}
                spinDurationMs={effectiveSpinDurationMs}
                predeterminedSliceId={predeterminedSliceId}
                dynamicTextSize={state.settings.dynamicTextSize}
                optimizeWheelText={state.settings.optimizeWheelText}
                textSize={activeWheel.textSize}
                autoTextSize={activeWheel.autoTextSize !== false}
                onSpinStart={handleCanvasSpinStart}
                onSliceTick={handleCanvasSliceTick}
                onSpinEnd={handleCanvasSpinEnd}
              />
            </div>
          </main>
        </div>
      )}

      {/* Right-Side Slide-Over Settings & Menu Drawer */}
      <AppDrawer
        open={showDrawer}
        isDark={isDark}
        settings={state.settings}
        activeWheel={activeWheel}
        activeSlices={activeSlices}
        onClose={() => setShowDrawer(false)}
        onUpdateSettings={handleUpdateSettings}
        onToggleWin100={() => handleToggleWin100()}
        onWin100ModeChange={handleWin100ModeChange}
        onWin100SliceChange={(sliceId) => handleWin100SliceChange(sliceId)}
        onResetAllData={handleResetAllData}
      />

      {/* Centered Winner Celebration Overlay */}
      {winnerSlice && (
        <WinnerOverlay
          wheelTitle={activeWheel.title}
          winner={winnerSlice}
          language={state.settings.language}
          canRemoveSlice={activeSlices.length > 1}
          alreadyScheduledRemoval={state.settings.removeAfterLanding}
          quickActionsAfterSpin={state.settings.quickActionsAfterSpin}
          getWheelRect={() => wheelRef.current?.getWheelRect() ?? null}
          onRemoveSlice={handleRemoveWinnerSlice}
          onSpinAgain={handleSpinAgainFromOverlay}
          onHideAndSpinAgain={handleHideAndSpinAgainFromOverlay}
          onClose={handleCloseWinner}
        />
      )}

      {/* Compact Fair Mode Info Popup */}
      {showFairModeModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fair-mode-modal-title"
          onClick={() => setShowFairModeModal(false)}
          className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm overflow-hidden rounded-2xl border border-[#343434] bg-[#1C1C1C] text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#2E2E2E] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <svg
                  viewBox="0 0 24 28"
                  className="h-6 w-5 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    d="M4 2.5C4 1.67 4.67 1 5.5 1h13c.83 0 1.5.67 1.5 1.5v23.2c0 .66-.74 1.05-1.28.67L12 21.7l-6.72 4.67c-.54.38-1.28-.01-1.28-.67V2.5z"
                    fill="#2E7D32"
                    stroke="#66BB6A"
                    strokeWidth="1.2"
                  />
                  <text
                    x="12"
                    y="15.5"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="'Times New Roman', Times, serif"
                  >
                    F
                  </text>
                </svg>
                <h2
                  id="fair-mode-modal-title"
                  className="font-display text-base font-bold text-white"
                >
                  Fair Mode
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowFairModeModal(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#9E9E9E] transition-colors hover:bg-[#2A2A2A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D32]"
                aria-label="Close Fair Mode dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-5 py-4 text-sm leading-relaxed text-[#D4D4D4]">
              When Fair Mode is ON, every slice has an equal probability of
              being selected and custom slice weights are disabled.
            </div>

            <div className="flex justify-end border-t border-[#2E2E2E] bg-[#161616] px-5 py-3">
              <button
                type="button"
                onClick={() => setShowFairModeModal(false)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#2E7D32] px-5 py-1.5 text-sm font-bold text-white transition-colors hover:bg-[#388E3C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#66BB6A]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Wheel Fast Entry Modal */}
      {showQuickModal && (
        <QuickWheelModal
          onClose={() => setShowQuickModal(false)}
          onLaunchQuickWheel={handleLaunchQuickWheel}
        />
      )}

      {/* Create / Edit Wheel Full-Screen Editor */}
      {editorTarget.open && (
        <WheelEditorModal
          wheel={editorTarget.wheel}
          isDark={isDark}
          availableTags={availableTags}
          canDelete={state.wheels.length > 1}
          spinDurationSec={state.settings.spinDurationSec}
          win100Enabled={
            state.settings.win100Enabled &&
            (editorTarget.wheel === null ||
              editorTarget.wheel.id === state.settings.activeWheelId)
          }
          win100Mode={state.settings.win100Mode}
          win100SliceId={
            editorTarget.wheel === null ||
            editorTarget.wheel.id === state.settings.activeWheelId
              ? state.settings.win100SliceId
              : null
          }
          onSpinDurationChange={handleSpinDurationChange}
          onToggleWin100={handleToggleWin100}
          onWin100ModeChange={handleWin100ModeChange}
          onWin100SliceChange={handleWin100SliceChange}
          onSave={handleSaveEditedWheel}
          onSaveAndSpin={handleSaveAndSpinEditedWheel}
          onLiveStyleSync={handleLiveStyleSync}
          onDelete={handleDeleteWheel}
          onClose={() => setEditorTarget({ open: false, wheel: null })}
        />
      )}

      {/* Spin Stats & History Modal */}
      {showStatsModal && (
        <StatsModal
          activeWheel={activeWheel}
          history={state.history}
          onClearHistory={handleClearHistory}
          onClose={() => setShowStatsModal(false)}
        />
      )}
    </div>
  );
}
