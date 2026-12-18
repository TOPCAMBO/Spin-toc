import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronDown,
  Globe,
  Palette,
  Plus,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react';
import { getContrastTextColor } from '../data/defaultWheels';
import {
  ONLINE_CURATED_STYLES,
  WHEEL_STYLE_PACKS,
  WheelStylePreset,
} from '../data/wheelStyles';
import { SavedWheelStyle } from '../types/wheel';
import {
  createId,
  getSavedStyles,
  saveSavedStyles,
} from '../utils/storage';

interface WheelStyleModalProps {
  open: boolean;
  activeStyleId: string;
  activeColors: string[];
  freezeColors: boolean;
  onApplyPreset: (preset: WheelStylePreset) => void;
  onRandomizeStyle: () => void;
  onClose: () => void;
}

type StyleTab = 'general' | 'saved' | 'online';

const SwatchPillBar: React.FC<{
  colors: string[];
  heightClass?: string;
}> = ({ colors, heightClass = 'h-9' }) => (
  <div
    className={`flex w-full overflow-hidden rounded-full border border-white/10 shadow-inner ${heightClass}`}
  >
    {colors.map((hex, i) => {
      const ink = getContrastTextColor(hex);
      return (
        <div
          key={`${hex}-${i}`}
          className="flex flex-1 items-center justify-center"
          style={{ backgroundColor: hex }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: ink }}
            aria-hidden="true"
          />
        </div>
      );
    })}
  </div>
);

export const WheelStyleModal: React.FC<WheelStyleModalProps> = ({
  open,
  activeStyleId,
  activeColors,
  freezeColors,
  onApplyPreset,
  onRandomizeStyle,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<StyleTab>('general');
  const [expandedPacks, setExpandedPacks] = useState<Record<string, boolean>>({
    colorful: false,
  });
  const [savedStyles, setSavedStyles] = useState<SavedWheelStyle[]>(() =>
    getSavedStyles()
  );
  const [saveName, setSaveName] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSavedStyles(getSavedStyles());
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const togglePack = (packId: string) => {
    setExpandedPacks((prev) => ({
      ...prev,
      [packId]: !prev[packId],
    }));
  };

  const handleSaveCurrentPalette = (e: React.FormEvent) => {
    e.preventDefault();
    const label =
      saveName.trim() || `Saved Style ${savedStyles.length + 1}`;
    const newEntry: SavedWheelStyle = {
      id: createId('saved-style'),
      name: label,
      colors: [...activeColors],
      createdAt: Date.now(),
    };
    const next = [newEntry, ...savedStyles];
    setSavedStyles(next);
    saveSavedStyles(next);
    setSaveName('');
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1500);
  };

  const handleDeleteSavedStyle = (id: string) => {
    const next = savedStyles.filter((item) => item.id !== id);
    setSavedStyles(next);
    saveSavedStyles(next);
  };

  const colorsMatch = (a: string[], b: string[]) =>
    a.length === b.length &&
    a.every((hex, i) => hex.toLowerCase() === b[i].toLowerCase());

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wheel-style-modal-title"
      onClick={onClose}
      className="animate-backdrop-in fixed inset-0 z-[60] flex items-end justify-center bg-black/75 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-[#2B3345] bg-[#161A23] text-[#F8FAFC] shadow-2xl sm:rounded-3xl"
      >
        {/* Header & Segmented 3-Tab Bar */}
        <div className="border-b border-[#242B3A] px-5 pb-3.5 pt-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2E7D32]/25 text-[#66BB6A]">
                <Palette className="h-4 w-4" />
              </span>
              <div>
                <h3
                  id="wheel-style-modal-title"
                  className="font-display text-lg font-extrabold text-white"
                >
                  Wheel Style
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  {freezeColors
                    ? 'Freeze ON — applies to new slices'
                    : 'Tap any palette to apply immediately'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#94A3B8] transition-colors hover:bg-[#222836] hover:text-white"
              aria-label="Close Wheel Style picker"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* 3-Tab Segmented Bar: General | Saved | Online */}
          <div
            role="tablist"
            aria-label="Wheel style categories"
            className="mt-3.5 grid grid-cols-3 gap-1 rounded-full border border-[#252C3B] bg-[#0F1218] p-1"
          >
            {(
              [
                { id: 'general', label: 'General' },
                { id: 'saved', label: 'Saved' },
                { id: 'online', label: 'Online' },
              ] as { id: StyleTab; label: string }[]
            ).map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[36px] rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                    isSelected
                      ? 'bg-[#2E7D32] text-white shadow-sm'
                      : 'text-[#94A3B8] hover:text-white'
                  }`}
                >
                  {tab.label}
                  {tab.id === 'saved' && savedStyles.length > 0 && (
                    <span className="ml-1 opacity-80">({savedStyles.length})</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Tab Content */}
        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-5">
          {/* GENERAL TAB: Expandable Style Pack Cards */}
          {activeTab === 'general' &&
            WHEEL_STYLE_PACKS.map((pack) => {
              const isExpanded = Boolean(expandedPacks[pack.id]);
              const primaryPreset = pack.presets[0];
              const extraCount = Math.max(0, pack.presets.length - 1);
              const packHasActive = pack.presets.some(
                (p) =>
                  p.id === activeStyleId || colorsMatch(p.colors, activeColors)
              );

              return (
                <div
                  key={pack.id}
                  className={`overflow-hidden rounded-2xl border transition-colors ${
                    packHasActive
                      ? 'border-[#2E7D32]/80 bg-[#131A17]'
                      : 'border-[#252C3B] bg-[#11151E]'
                  }`}
                >
                  {/* Pack Header & Primary Swatch Pill Preview */}
                  <div className="p-3.5">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => togglePack(pack.id)}
                        className="flex min-w-0 items-center gap-2 text-left"
                      >
                        <span className="font-display truncate text-sm font-bold text-[#F8FAFC]">
                          {pack.title}
                        </span>
                        {packHasActive && (
                          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2E7D32] text-white">
                            <Check className="h-3 w-3 stroke-[3]" />
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => togglePack(pack.id)}
                        aria-expanded={isExpanded}
                        className={`inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold transition-colors ${
                          isExpanded
                            ? 'border-[#2E7D32] bg-[#2E7D32] text-white'
                            : 'border-[#334155] bg-[#1A202E] text-[#CBD5E1] hover:border-[#4CAF50] hover:text-white'
                        }`}
                      >
                        <span>+{extraCount}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-150 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {/* Clicking main pill bar either applies primary or expands */}
                    <button
                      type="button"
                      onClick={() => onApplyPreset(primaryPreset)}
                      className="block w-full rounded-full transition-transform active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#66BB6A]"
                      aria-label={`Apply ${primaryPreset.name} from ${pack.title}`}
                    >
                      <SwatchPillBar
                        colors={primaryPreset.colors}
                        heightClass="h-10"
                      />
                    </button>
                  </div>

                  {/* Expanded Palette List Inside Pack */}
                  {isExpanded && (
                    <div className="space-y-2 border-t border-[#202634] bg-[#0D1017] px-3.5 py-3">
                      {pack.presets.map((preset) => {
                        const isSelected =
                          activeStyleId === preset.id ||
                          colorsMatch(preset.colors, activeColors);
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => onApplyPreset(preset)}
                            className={`flex w-full flex-col gap-1.5 rounded-xl border p-2 text-left transition-all ${
                              isSelected
                                ? 'border-[#4CAF50] bg-[#2E7D32]/20 ring-1 ring-[#4CAF50]/35'
                                : 'border-[#222938] bg-[#131823] hover:border-[#3A455C]'
                            }`}
                          >
                            <div className="flex w-full items-center justify-between px-1">
                              <span className="text-xs font-bold text-[#F8FAFC]">
                                {preset.name}
                              </span>
                              {isSelected && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#81C784]">
                                  <Check className="h-3 w-3 stroke-[2.5]" />
                                  Active
                                </span>
                              )}
                            </div>
                            <SwatchPillBar
                              colors={preset.colors}
                              heightClass="h-8"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

          {/* SAVED TAB: Save Current Palette & Manage Saved Palettes */}
          {activeTab === 'saved' && (
            <div className="space-y-3.5">
              {/* Save Current Wheel Palette Card */}
              <form
                onSubmit={handleSaveCurrentPalette}
                className="rounded-2xl border border-[#252C3B] bg-[#11151E] p-3.5"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#CBD5E1]">
                    Current Wheel Palette
                  </span>
                  {justSaved && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#66BB6A]">
                      <Check className="h-3.5 w-3.5" />
                      Saved!
                    </span>
                  )}
                </div>

                <SwatchPillBar colors={activeColors} heightClass="h-9" />

                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={32}
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                    placeholder="Palette name (optional)"
                    className="h-10 min-w-0 flex-1 rounded-xl border border-[#2C3446] bg-[#0F1218] px-3 text-xs font-medium text-white placeholder-[#64748B] focus:border-[#4CAF50] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#2E7D32] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#388E3C] whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                    Save Style
                  </button>
                </div>
              </form>

              {/* Saved Palettes List */}
              {savedStyles.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#2B3345] bg-[#11151E]/60 px-6 py-10 text-center">
                  <Bookmark className="mb-2 h-7 w-7 text-[#64748B]" />
                  <p className="text-sm font-bold text-[#CBD5E1]">
                    No saved styles yet
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-[#94A3B8]">
                    Tap &ldquo;Save Style&rdquo; above to keep your current wheel
                    colors or any randomized palette for later.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {savedStyles.map((saved) => {
                    const isSelected =
                      activeStyleId === saved.id ||
                      colorsMatch(saved.colors, activeColors);
                    return (
                      <div
                        key={saved.id}
                        className={`rounded-2xl border p-3 transition-colors ${
                          isSelected
                            ? 'border-[#4CAF50] bg-[#2E7D32]/15'
                            : 'border-[#252C3B] bg-[#11151E]'
                        }`}
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-bold text-[#F8FAFC]">
                            {saved.name}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {isSelected && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#81C784]">
                                <Check className="h-3.5 w-3.5" />
                                Active
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteSavedStyle(saved.id)}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-[#2A1720] hover:text-[#FB7185]"
                              aria-label={`Delete saved style ${saved.name}`}
                              title="Delete saved style"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onApplyPreset({
                              id: saved.id,
                              name: saved.name,
                              colors: saved.colors,
                            })
                          }
                          className="block w-full rounded-full transition-transform active:scale-[0.99]"
                          aria-label={`Apply saved style ${saved.name}`}
                        >
                          <SwatchPillBar colors={saved.colors} heightClass="h-9" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ONLINE TAB: Curated Offline-Ready Trending & Themed Palettes */}
          {activeTab === 'online' && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 rounded-xl border border-[#252C3B] bg-[#11151E] px-3 py-2 text-xs text-[#94A3B8]">
                <Globe className="h-4 w-4 shrink-0 text-[#66BB6A]" />
                <span>
                  Curated trending &amp; themed palettes — bundled for instant
                  offline use.
                </span>
              </div>

              {ONLINE_CURATED_STYLES.map((preset) => {
                const isSelected =
                  activeStyleId === preset.id ||
                  colorsMatch(preset.colors, activeColors);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onApplyPreset(preset)}
                    className={`flex w-full flex-col gap-2 rounded-2xl border p-3 text-left transition-all ${
                      isSelected
                        ? 'border-[#4CAF50] bg-[#2E7D32]/18 ring-1 ring-[#4CAF50]/35'
                        : 'border-[#252C3B] bg-[#11151E] hover:border-[#3A455C]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2 px-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#F8FAFC]">
                          {preset.name}
                        </span>
                        {preset.tag && (
                          <span className="rounded-full bg-[#2E7D32]/20 px-2 py-0.5 text-[10px] font-bold text-[#81C784]">
                            {preset.tag}
                          </span>
                        )}
                      </div>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#81C784]">
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                          Active
                        </span>
                      )}
                    </div>

                    <SwatchPillBar colors={preset.colors} heightClass="h-9" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Controls: Style Randomizer + Centered CLOSE Button with Yellow Left Accent Bar */}
        <div className="space-y-3 border-t border-[#242B3A] bg-[#121620] px-5 py-3.5">
          {/* Style Randomizer Button with Green Shuffle Icon */}
          <button
            type="button"
            onClick={onRandomizeStyle}
            className="flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#2C3446] bg-[#191F2C] px-4 py-2 text-sm font-bold text-[#F8FAFC] transition-colors hover:border-[#4CAF50]/60 hover:bg-[#1E2635] active:scale-[0.99]"
          >
            <Shuffle className="h-4 w-4 text-[#66BB6A]" />
            <span>Style Randomizer</span>
          </button>

          {/* Centered Rounded CLOSE Button with Subtle Vertical Yellow Accent Bar on Left Edge */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={onClose}
              className="relative inline-flex min-h-[44px] min-w-[168px] items-center justify-center overflow-hidden rounded-xl border border-[#334155] bg-[#1D2331] px-8 py-2 text-sm font-extrabold tracking-wider text-white shadow-sm transition-colors hover:bg-[#252D3E] active:scale-[0.98]"
            >
              <span
                className="absolute inset-y-0 left-0 w-1.5 bg-[#FFC107]"
                aria-hidden="true"
              />
              <span>CLOSE</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
