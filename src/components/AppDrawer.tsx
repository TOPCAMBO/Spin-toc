import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  BookOpen,
  Check,
  ChevronDown,
  Contrast,
  FileText,
  Flag,
  FlaskConical,
  LifeBuoy,
  Lock,
  Maximize2,
  Moon,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { getTranslations } from '../data/translations';
import {
  AppLanguage,
  AppSettings,
  DisplayType,
  SortOrder,
  ThemeMode,
  Wheel,
  WheelSlice,
  Win100Mode,
} from '../types/wheel';
import { PWAInstallButton } from './PWAInstallButton';

interface AppDrawerProps {
  open: boolean;
  isDark: boolean;
  settings: AppSettings;
  activeWheel: Wheel;
  activeSlices: WheelSlice[];
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onToggleWin100: () => void;
  onWin100ModeChange: (mode: Win100Mode) => void;
  onWin100SliceChange: (sliceId: string) => void;
  onResetAllData: () => void;
}

type ExpandedDropdown = 'language' | 'display' | 'sort' | null;
type InfoDialogType = 'help' | 'privacy' | 'terms' | 'about' | null;

const GreenSwitch: React.FC<{
  checked: boolean;
  onChange: () => void;
  ariaLabel: string;
}> = ({ checked, onChange, ariaLabel }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    onClick={onChange}
    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D32] ${
      checked ? 'bg-[#66BB6A]/65' : 'bg-[#BDBDBD] dark:bg-[#4A4A4A]'
    }`}
  >
    <span
      className={`inline-block h-5 w-5 transform rounded-full shadow-md transition-transform duration-200 ${
        checked
          ? 'translate-x-6 bg-[#2E7D32]'
          : 'translate-x-1 bg-[#757575] dark:bg-[#9E9E9E]'
      }`}
    />
  </button>
);

const DRAWER_DURATION_PRESETS = [3, 5, 10, 15, 30] as const;

export const AppDrawer: React.FC<AppDrawerProps> = ({
  open,
  isDark,
  settings,
  activeWheel,
  activeSlices,
  onClose,
  onUpdateSettings,
  onToggleWin100,
  onWin100ModeChange,
  onWin100SliceChange,
  onResetAllData,
}) => {
  const [expanded, setExpanded] = useState<ExpandedDropdown>(null);
  const [infoDialog, setInfoDialog] = useState<InfoDialogType>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [customDurationInput, setCustomDurationInput] = useState(
    String(settings.spinDurationSec)
  );

  const t = getTranslations(settings.language);
  const isPresetDuration = (DRAWER_DURATION_PRESETS as readonly number[]).includes(
    settings.spinDurationSec
  );

  useEffect(() => {
    setCustomDurationInput(String(settings.spinDurationSec));
  }, [settings.spinDurationSec]);

  useEffect(() => {
    if (!open) {
      setExpanded(null);
      setConfirmingReset(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (infoDialog) {
          setInfoDialog(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, infoDialog, onClose]);

  if (!open) return null;

  const cardClass = isDark
    ? 'rounded-xl bg-[#242424] text-[#F5F5F5] shadow-sm border border-[#323232]'
    : 'rounded-xl bg-white text-[#1F2937] shadow-[0_1px_4px_rgba(0,0,0,0.07)] border border-gray-200/70';

  const dividerClass = isDark ? 'border-[#333333]' : 'border-gray-100';
  const mutedClass = isDark ? 'text-[#A3A3A3]' : 'text-[#757575]';
  const rowHoverClass = isDark ? 'hover:bg-white/5' : 'hover:bg-gray-50';

  const activeThemeLabel =
    settings.theme === 'light'
      ? t.light
      : settings.theme === 'dark'
      ? t.dark
      : t.system;

  const activeLanguageLabel =
    settings.language === 'km' ? 'ខ្មែរ' : 'English';

  const activeDisplayLabel =
    settings.displayType === 'comfortable' ? t.comfortable : t.compact;

  const activeSortLabel =
    settings.sortOrder === 'most_spun'
      ? t.sortMostSpun
      : settings.sortOrder === 'alphabetical'
      ? t.sortAlphabetical
      : t.sortNewest;

  const selectedWin100Slice =
    activeSlices.find((s) => s.id === settings.win100SliceId) ??
    activeSlices[0] ??
    null;

  const toggleDropdown = (key: ExpandedDropdown) => {
    setExpanded((curr) => (curr === key ? null : key));
  };

  const handleToggleVibration = () => {
    const next = !settings.vibrationEnabled;
    onUpdateSettings({ vibrationEnabled: next });
    if (next && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(18);
    }
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Settings and Menu Drawer"
        onClick={onClose}
        className="animate-backdrop-in fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]"
      >
        <aside
          onClick={(e) => e.stopPropagation()}
          className={`animate-drawer-in flex h-full w-[82vw] max-w-[380px] flex-col overflow-hidden shadow-2xl ${
            isDark ? 'bg-[#161616]' : 'bg-[#ECEEF0]'
          }`}
        >
          {/* Top Green Header (#2E7D32) */}
          <div className="flex shrink-0 items-center justify-between gap-3 bg-[#2E7D32] px-4 py-3.5 text-white shadow-sm">
            <div className="flex min-w-0 items-center gap-3">
              <img
                src="/assets/aistudio/spin-funny-icon-1024_f4cb5fea.png"
                alt="Spin The Wheel"
                className="h-11 w-11 shrink-0 rounded-xl object-cover shadow-sm ring-1 ring-white/25 select-none"
              />
              <div className="min-w-0">
                <div className="font-display truncate text-base font-extrabold leading-tight text-white">
                  {t.appTitle}
                </div>
                <div className="truncate text-xs font-medium text-white/85">
                  {t.appSubtitle}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 active:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Close menu drawer"
            >
              <ArrowRight className="h-6 w-6" />
            </button>
          </div>

          {/* Scrollable Settings & Menu Cards */}
          <div className="flex-1 space-y-3 overflow-y-auto p-3 pb-8">
            {/* 1. Theme Card */}
            <section className={`${cardClass} flex items-center justify-between gap-3 px-4 py-3`}>
              <div className="min-w-0">
                <div className={`text-xs font-medium ${mutedClass}`}>
                  {t.theme}
                </div>
                <div className="text-sm font-bold text-[#2E7D32] dark:text-[#66BB6A]">
                  {activeThemeLabel}
                </div>
              </div>

              <div
                className={`inline-flex items-center rounded-lg border p-0.5 ${
                  isDark
                    ? 'border-[#3A3A3A] bg-[#1A1A1A]'
                    : 'border-gray-200 bg-[#F4F5F7]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'light' as ThemeMode })}
                  aria-label="Light theme"
                  title={t.light}
                  className={`inline-flex h-8 w-9 items-center justify-center rounded-md transition-colors ${
                    settings.theme === 'light'
                      ? 'bg-[#2E7D32] text-white shadow-xs'
                      : 'text-[#2E7D32] dark:text-[#81C784] hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <Sun className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'dark' as ThemeMode })}
                  aria-label="Dark theme"
                  title={t.dark}
                  className={`inline-flex h-8 w-9 items-center justify-center rounded-md transition-colors ${
                    settings.theme === 'dark'
                      ? 'bg-[#2E7D32] text-white shadow-xs'
                      : 'text-[#2E7D32] dark:text-[#81C784] hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <Moon className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ theme: 'system' as ThemeMode })
                  }
                  className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
                    settings.theme === 'system'
                      ? 'bg-[#2E7D32] text-white shadow-xs'
                      : 'text-[#2E7D32] dark:text-[#81C784] hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <Contrast className="h-3.5 w-3.5" />
                  <span>{t.system}</span>
                </button>
              </div>
            </section>

            {/* 2. Home Menu Card */}
            <section className={`${cardClass} overflow-hidden`}>
              <div
                className={`border-b px-4 py-2.5 text-xs font-semibold ${dividerClass} ${mutedClass}`}
              >
                {t.homeMenu}
              </div>

              <div className={`divide-y ${dividerClass}`}>
                {/* Language Row */}
                <div>
                  <button
                    type="button"
                    onClick={() => toggleDropdown('language')}
                    className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${rowHoverClass}`}
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <Flag className="h-5 w-5 shrink-0 text-[#2E7D32] dark:text-[#66BB6A]" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium">{t.language}</div>
                        <div className={`text-xs ${mutedClass}`}>
                          {activeLanguageLabel}
                        </div>
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-150 ${mutedClass} ${
                        expanded === 'language' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {expanded === 'language' && (
                    <div
                      className={`space-y-1 px-4 pb-3 pt-1 ${
                        isDark ? 'bg-[#1D1D1D]' : 'bg-[#F8F9FA]'
                      }`}
                    >
                      {(
                        [
                          { id: 'en', label: 'English' },
                          { id: 'km', label: 'ខ្មែរ (Khmer)' },
                        ] as { id: AppLanguage; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            onUpdateSettings({ language: opt.id });
                            setExpanded(null);
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                            settings.language === opt.id
                              ? 'bg-[#2E7D32]/15 text-[#2E7D32] dark:text-[#81C784]'
                              : `${rowHoverClass}`
                          }`}
                        >
                          <span>{opt.label}</span>
                          {settings.language === opt.id && (
                            <Check className="h-4 w-4 text-[#2E7D32] dark:text-[#66BB6A]" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Display Type Row */}
                <div>
                  <button
                    type="button"
                    onClick={() => toggleDropdown('display')}
                    className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${rowHoverClass}`}
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <Maximize2 className="h-5 w-5 shrink-0 text-[#2E7D32] dark:text-[#66BB6A]" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium">
                          {t.displayType}
                        </div>
                        <div className={`text-xs ${mutedClass}`}>
                          {activeDisplayLabel}
                        </div>
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-150 ${mutedClass} ${
                        expanded === 'display' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {expanded === 'display' && (
                    <div
                      className={`space-y-1 px-4 pb-3 pt-1 ${
                        isDark ? 'bg-[#1D1D1D]' : 'bg-[#F8F9FA]'
                      }`}
                    >
                      {(
                        [
                          { id: 'compact', label: t.compact },
                          { id: 'comfortable', label: t.comfortable },
                        ] as { id: DisplayType; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            onUpdateSettings({ displayType: opt.id });
                            setExpanded(null);
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                            settings.displayType === opt.id
                              ? 'bg-[#2E7D32]/15 text-[#2E7D32] dark:text-[#81C784]'
                              : `${rowHoverClass}`
                          }`}
                        >
                          <span>{opt.label}</span>
                          {settings.displayType === opt.id && (
                            <Check className="h-4 w-4 text-[#2E7D32] dark:text-[#66BB6A]" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Sort Order Row */}
                <div>
                  <button
                    type="button"
                    onClick={() => toggleDropdown('sort')}
                    className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${rowHoverClass}`}
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <ArrowUpDown className="h-5 w-5 shrink-0 text-[#2E7D32] dark:text-[#66BB6A]" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium">{t.sortOrder}</div>
                        <div className={`text-xs ${mutedClass}`}>
                          {activeSortLabel}
                        </div>
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-150 ${mutedClass} ${
                        expanded === 'sort' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {expanded === 'sort' && (
                    <div
                      className={`space-y-1 px-4 pb-3 pt-1 ${
                        isDark ? 'bg-[#1D1D1D]' : 'bg-[#F8F9FA]'
                      }`}
                    >
                      {(
                        [
                          { id: 'newest', label: t.sortNewest },
                          { id: 'most_spun', label: t.sortMostSpun },
                          { id: 'alphabetical', label: t.sortAlphabetical },
                        ] as { id: SortOrder; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            onUpdateSettings({ sortOrder: opt.id });
                            setExpanded(null);
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                            settings.sortOrder === opt.id
                              ? 'bg-[#2E7D32]/15 text-[#2E7D32] dark:text-[#81C784]'
                              : `${rowHoverClass}`
                          }`}
                        >
                          <span>{opt.label}</span>
                          {settings.sortOrder === opt.id && (
                            <Check className="h-4 w-4 text-[#2E7D32] dark:text-[#66BB6A]" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Help Row */}
                <button
                  type="button"
                  onClick={() => setInfoDialog('help')}
                  className={`flex w-full items-center gap-3.5 px-4 py-3 text-left transition-colors ${rowHoverClass}`}
                >
                  <LifeBuoy className="h-5 w-5 shrink-0 text-[#2E7D32] dark:text-[#66BB6A]" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{t.help}</div>
                    <div className={`text-xs ${mutedClass}`}>{t.helpSub}</div>
                  </div>
                </button>

                {/* Privacy Policy Row */}
                <button
                  type="button"
                  onClick={() => setInfoDialog('privacy')}
                  className={`flex w-full items-center gap-3.5 px-4 py-3 text-left transition-colors ${rowHoverClass}`}
                >
                  <Lock className="h-5 w-5 shrink-0 text-[#2E7D32] dark:text-[#66BB6A]" />
                  <span className="text-sm font-medium">{t.privacyPolicy}</span>
                </button>

                {/* Terms & Conditions Row */}
                <button
                  type="button"
                  onClick={() => setInfoDialog('terms')}
                  className={`flex w-full items-center gap-3.5 px-4 py-3 text-left transition-colors ${rowHoverClass}`}
                >
                  <FileText className="h-5 w-5 shrink-0 text-[#2E7D32] dark:text-[#66BB6A]" />
                  <span className="text-sm font-medium">
                    {t.termsConditions}
                  </span>
                </button>

                {/* About the App Row */}
                <button
                  type="button"
                  onClick={() => setInfoDialog('about')}
                  className={`flex w-full items-center gap-3.5 px-4 py-3 text-left transition-colors ${rowHoverClass}`}
                >
                  <BookOpen className="h-5 w-5 shrink-0 text-[#2E7D32] dark:text-[#66BB6A]" />
                  <span className="text-sm font-medium">{t.aboutApp}</span>
                </button>
              </div>
            </section>

            {/* 3. Preferences Card */}
            <section className={`${cardClass} overflow-hidden`}>
              <div
                className={`border-b px-4 py-2.5 text-xs font-semibold ${dividerClass} ${mutedClass}`}
              >
                {t.preferences}
              </div>

              <div className={`divide-y ${dividerClass}`}>
                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{t.sound}</div>
                    <div className={`mt-0.5 text-xs ${mutedClass}`}>
                      {t.soundSub}
                    </div>
                  </div>
                  <GreenSwitch
                    checked={settings.soundEnabled}
                    onChange={() =>
                      onUpdateSettings({ soundEnabled: !settings.soundEnabled })
                    }
                    ariaLabel={t.sound}
                  />
                </div>

                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{t.vibration}</div>
                    <div className={`mt-0.5 text-xs ${mutedClass}`}>
                      {t.vibrationSub}
                    </div>
                  </div>
                  <GreenSwitch
                    checked={settings.vibrationEnabled}
                    onChange={handleToggleVibration}
                    ariaLabel={t.vibration}
                  />
                </div>

                {/* Spin Duration Control */}
                <div className="px-4 py-3.5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-medium">Spin Duration</div>
                      <div className={`mt-0.5 text-xs ${mutedClass}`}>
                        Time before the wheel lands (1–60s)
                      </div>
                    </div>
                    <span className="rounded-md bg-[#2E7D32]/15 px-2 py-0.5 text-xs font-bold text-[#2E7D32] dark:text-[#81C784] tabular-nums">
                      {settings.spinDurationSec}s
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-1.5">
                    {DRAWER_DURATION_PRESETS.map((sec) => {
                      const active = settings.spinDurationSec === sec;
                      return (
                        <button
                          key={sec}
                          type="button"
                          onClick={() =>
                            onUpdateSettings({ spinDurationSec: sec })
                          }
                          className={`min-h-[34px] rounded-lg border text-xs font-bold transition-colors tabular-nums ${
                            active
                              ? 'border-[#2E7D32] bg-[#2E7D32] text-white shadow-xs'
                              : isDark
                              ? 'border-[#3A3A3A] bg-[#1A1A1A] text-[#D4D4D4] hover:bg-[#2E2E2E]'
                              : 'border-gray-200 bg-[#F4F5F7] text-[#374151] hover:bg-gray-200/80'
                          }`}
                        >
                          {sec}s
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor="drawer-custom-duration"
                      className={`text-xs font-medium ${mutedClass}`}
                    >
                      Custom (1–60s)
                    </label>
                    <div
                      className={`flex h-9 w-24 items-center rounded-lg border px-2.5 transition-colors focus-within:border-[#2E7D32] ${
                        !isPresetDuration
                          ? 'border-[#2E7D32] ring-1 ring-[#2E7D32]/30'
                          : isDark
                          ? 'border-[#3A3A3A] bg-[#1A1A1A]'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      <input
                        id="drawer-custom-duration"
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
                            onUpdateSettings({ spinDurationSec: parsed });
                          }
                        }}
                        onBlur={() => {
                          const parsed = parseInt(customDurationInput, 10);
                          const clamped = Number.isNaN(parsed)
                            ? settings.spinDurationSec
                            : Math.max(1, Math.min(60, parsed));
                          onUpdateSettings({ spinDurationSec: clamped });
                          setCustomDurationInput(String(clamped));
                        }}
                        className="w-full min-w-0 bg-transparent text-right text-xs font-bold tabular-nums focus:outline-none"
                        aria-label="Custom spin duration in seconds"
                      />
                      <span className={`ml-1 text-[11px] font-semibold ${mutedClass}`}>
                        sec
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Version Card */}
            <section
              className={`${cardClass} flex items-center justify-between px-4 py-3`}
            >
              <div>
                <div className={`text-xs font-medium ${mutedClass}`}>
                  {t.version}
                </div>
                <div className="font-mono text-sm font-bold text-[#2E7D32] dark:text-[#66BB6A] tabular-nums">
                  1.0.0
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#2E7D32] dark:text-[#66BB6A]">
                <Check className="h-4 w-4 stroke-[2.5]" />
                <span>{t.upToDate}</span>
              </div>
            </section>

            {/* 4. Other Settings Card */}
            <section className={`${cardClass} overflow-hidden`}>
              <div
                className={`border-b px-4 py-2.5 text-xs font-semibold ${dividerClass} ${mutedClass}`}
              >
                {t.otherSettings}
              </div>

              <div className={`divide-y ${dividerClass}`}>
                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <div className="min-w-0">
                    <div className="text-sm font-medium">
                      {t.showWinnerOverlay}
                    </div>
                    <div className={`mt-0.5 text-xs ${mutedClass}`}>
                      {t.showWinnerOverlaySub}
                    </div>
                  </div>
                  <GreenSwitch
                    checked={settings.showWinnerOverlay}
                    onChange={() =>
                      onUpdateSettings({
                        showWinnerOverlay: !settings.showWinnerOverlay,
                      })
                    }
                    ariaLabel={t.showWinnerOverlay}
                  />
                </div>

                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <div className="min-w-0">
                    <div className="text-sm font-medium">
                      {t.dynamicTextSize}
                    </div>
                    <div className={`mt-0.5 text-xs ${mutedClass}`}>
                      {t.dynamicTextSizeSub}
                    </div>
                  </div>
                  <GreenSwitch
                    checked={settings.dynamicTextSize}
                    onChange={() =>
                      onUpdateSettings({
                        dynamicTextSize: !settings.dynamicTextSize,
                      })
                    }
                    ariaLabel={t.dynamicTextSize}
                  />
                </div>

                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <div className="min-w-0">
                    <div className="text-sm font-medium">
                      {t.optimizeWheelText}
                    </div>
                    <div className={`mt-0.5 text-xs ${mutedClass}`}>
                      {t.optimizeWheelTextSub}
                    </div>
                  </div>
                  <GreenSwitch
                    checked={settings.optimizeWheelText}
                    onChange={() =>
                      onUpdateSettings({
                        optimizeWheelText: !settings.optimizeWheelText,
                      })
                    }
                    ariaLabel={t.optimizeWheelText}
                  />
                </div>
              </div>
            </section>

            {/* 5. Experimental Card (Quick Actions + Win 100%) */}
            <section className={`${cardClass} overflow-hidden`}>
              <div
                className={`flex items-center gap-2 border-b px-4 py-2.5 text-xs font-semibold ${dividerClass} ${mutedClass}`}
              >
                <FlaskConical className="h-4 w-4 text-[#F59E0B]" />
                <span>{t.experimental}</span>
              </div>

              <div className={`divide-y ${dividerClass}`}>
                {/* Quick Actions After Spin */}
                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{t.quickActions}</div>
                    <div className={`mt-0.5 text-xs leading-relaxed ${mutedClass}`}>
                      {t.quickActionsSub}
                    </div>
                  </div>
                  <GreenSwitch
                    checked={settings.quickActionsAfterSpin}
                    onChange={() =>
                      onUpdateSettings({
                        quickActionsAfterSpin: !settings.quickActionsAfterSpin,
                      })
                    }
                    ariaLabel={t.quickActions}
                  />
                </div>

                {/* Win 100% (Predetermined Winner) */}
                <div className="px-4 py-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium">Win 100%</div>
                      <div className={`mt-0.5 text-xs ${mutedClass}`}>
                        {activeWheel.title}
                      </div>
                    </div>
                    <GreenSwitch
                      checked={settings.win100Enabled}
                      onChange={onToggleWin100}
                      ariaLabel="Win 100%"
                    />
                  </div>

                  {settings.win100Enabled && activeSlices.length > 0 && (
                    <div
                      className={`mt-3 space-y-2.5 rounded-xl border p-3 ${
                        isDark
                          ? 'border-[#353535] bg-[#1A1A1A]'
                          : 'border-gray-200 bg-[#F8F9FA]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {selectedWin100Slice && (
                          <span
                            className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/20"
                            style={{
                              backgroundColor: selectedWin100Slice.color,
                            }}
                          />
                        )}
                        <select
                          aria-label="Winning slice"
                          value={selectedWin100Slice?.id ?? ''}
                          onChange={(e) => onWin100SliceChange(e.target.value)}
                          className={`h-9 min-w-0 flex-1 rounded-lg border px-2.5 text-xs font-semibold focus:border-[#2E7D32] focus:outline-none ${
                            isDark
                              ? 'border-[#3E3E3E] bg-[#242424] text-white'
                              : 'border-gray-300 bg-white text-gray-900'
                          }`}
                        >
                          {activeSlices.map((slice) => (
                            <option key={slice.id} value={slice.id}>
                              {slice.emoji ? `${slice.emoji} ` : ''}
                              {slice.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div
                        className={`grid grid-cols-2 gap-1 rounded-lg p-0.5 ${
                          isDark ? 'bg-[#121212]' : 'bg-gray-200/70'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onWin100ModeChange('next_spin')}
                          className={`min-h-[32px] rounded-md px-2 text-[11px] font-bold transition-colors ${
                            settings.win100Mode === 'next_spin'
                              ? 'bg-[#2E7D32] text-white'
                              : mutedClass
                          }`}
                        >
                          Next spin only
                        </button>
                        <button
                          type="button"
                          onClick={() => onWin100ModeChange('every_spin')}
                          className={`min-h-[32px] rounded-md px-2 text-[11px] font-bold transition-colors ${
                            settings.win100Mode === 'every_spin'
                              ? 'bg-[#2E7D32] text-white'
                              : mutedClass
                          }`}
                        >
                          Every spin
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* 6. Data Preferences Card */}
            <section className={`${cardClass} overflow-hidden`}>
              <div
                className={`border-b px-4 py-2.5 text-xs font-semibold ${dividerClass} ${mutedClass}`}
              >
                {t.dataPreferences}
              </div>

              <div className="p-4">
                {!confirmingReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(true)}
                    className={`-mx-2 -my-1 flex w-[calc(100%+1rem)] items-center gap-3.5 rounded-lg px-2 py-2 text-left transition-colors ${rowHoverClass}`}
                  >
                    <Trash2 className="h-5 w-5 shrink-0 text-[#2E7D32] dark:text-[#66BB6A]" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium">
                        {t.resetAllData}
                      </div>
                      <div className={`mt-0.5 text-xs ${mutedClass}`}>
                        {t.resetAllDataSub}
                      </div>
                    </div>
                  </button>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-[#C84B47]">
                      Reset all custom wheels, tags, spin history, and settings
                      back to defaults?
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onResetAllData();
                          setConfirmingReset(false);
                          onClose();
                        }}
                        className="inline-flex min-h-[38px] flex-1 items-center justify-center rounded-lg bg-[#C84B47] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#B23B37]"
                      >
                        {t.confirmReset}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingReset(false)}
                        className={`inline-flex min-h-[38px] items-center justify-center rounded-lg border px-3.5 py-1.5 text-xs font-semibold ${
                          isDark
                            ? 'border-[#3A3A3A] text-gray-300 hover:bg-white/5'
                            : 'border-gray-300 text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        {t.cancel}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Optional PWA Install Action (auto-hides if installed or unsupported) */}
            <PWAInstallButton className="w-full" />
          </div>
        </aside>
      </div>

      {/* Info & Quick Guide Modal */}
      {infoDialog && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setInfoDialog(null)}
          className="animate-backdrop-in fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md overflow-hidden rounded-2xl shadow-2xl ${
              isDark
                ? 'border border-[#333333] bg-[#202020] text-[#F5F5F5]'
                : 'bg-white text-[#1F2937]'
            }`}
          >
            <div className="flex items-center justify-between bg-[#2E7D32] px-5 py-3.5 text-white">
              <h3 className="font-display text-base font-bold">
                {infoDialog === 'help'
                  ? t.help
                  : infoDialog === 'privacy'
                  ? t.privacyPolicy
                  : infoDialog === 'terms'
                  ? t.termsConditions
                  : t.aboutApp}
              </h3>
              <button
                type="button"
                onClick={() => setInfoDialog(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15"
                aria-label="Close dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 p-5 text-sm leading-relaxed">
              {infoDialog === 'help' && (
                <ul className="space-y-2.5 text-xs sm:text-sm">
                  <li>
                    <strong>Spin:</strong> Tap the center <em>Spin</em> button,
                    flick or drag the wheel directly, or press{' '}
                    <kbd className="rounded bg-black/10 px-1.5 py-0.5 font-mono text-xs dark:bg-white/10">
                      Space
                    </kbd>
                    .
                  </li>
                  <li>
                    <strong>Create & Quick Wheel:</strong> Tap the red{' '}
                    <strong>+</strong> button to build a custom wheel with
                    colors, emojis, and tags, or tap{' '}
                    <strong>QUICK WHEEL</strong> to paste a list fast.
                  </li>
                  <li>
                    <strong>Edit & Hide Slices:</strong> Tap the pie chart icon
                    in the Spin header to edit slices, or tap{' '}
                    <strong>Hide slice</strong> on the winner banner for
                    no-repeat rounds.
                  </li>
                  <li>
                    <strong>Share:</strong> Tap the share icon on any wheel card
                    or <strong>Share result</strong> on the winner overlay to
                    copy or share instantly.
                  </li>
                </ul>
              )}

              {infoDialog === 'privacy' && (
                <p className={`text-xs sm:text-sm ${mutedClass}`}>
                  Spin The Wheel stores all of your custom wheels, tags,
                  preferences, and spin history locally in your browser using{' '}
                  <code>localStorage</code>. No personal data, analytics, or
                  tracking scripts are sent to external servers, and the app
                  contains zero advertisements.
                </p>
              )}

              {infoDialog === 'terms' && (
                <p className={`text-xs sm:text-sm ${mutedClass}`}>
                  Spin The Wheel is provided for entertainment, games, group
                  decisions, and everyday random picks. You can create, edit,
                  and reset your local wheel data at any time from the Data
                  preferences menu.
                </p>
              )}

              {infoDialog === 'about' && (
                <div className="flex items-start gap-3.5">
                  <img
                    src="/assets/aistudio/spin-funny-icon-1024_f4cb5fea.png"
                    alt="Spin The Wheel"
                    className="h-14 w-14 shrink-0 rounded-2xl object-cover shadow-sm"
                  />
                  <div className="space-y-1 text-xs sm:text-sm">
                    <div className="font-display text-base font-bold">
                      Spin The Wheel — Random Picker
                    </div>
                    <div className="font-mono text-xs font-semibold text-[#2E7D32] dark:text-[#66BB6A]">
                      Version 1.0.0
                    </div>
                    <p className={mutedClass}>
                      Fast, ad-free decision wheel with smooth 60fps canvas
                      physics, synthesized Web Audio sounds, Khmer & English
                      support, and offline-ready PWA installation.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div
              className={`flex justify-end border-t px-5 py-3 ${dividerClass}`}
            >
              <button
                type="button"
                onClick={() => setInfoDialog(null)}
                className="inline-flex min-h-[40px] items-center rounded-xl bg-[#2E7D32] px-5 py-1.5 text-xs font-bold text-white hover:bg-[#256628]"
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
