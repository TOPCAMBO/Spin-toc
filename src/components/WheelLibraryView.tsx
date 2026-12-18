import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Folder,
  Menu,
  MoreHorizontal,
  Pencil,
  Play,
  Plus,
  Search,
  Settings,
  Share2,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { DEFAULT_WHEELS } from '../data/defaultWheels';
import { getTranslations } from '../data/translations';
import {
  AppLanguage,
  DisplayType,
  SortOrder,
  Wheel,
} from '../types/wheel';
import { formatRelativeTime } from '../utils/storage';
import { MiniWheelPreview } from './MiniWheelPreview';

interface WheelLibraryViewProps {
  wheels: Wheel[];
  customTags: string[];
  isDark: boolean;
  language: AppLanguage;
  displayType: DisplayType;
  sortOrder: SortOrder;
  onPlayWheel: (wheelId: string) => void;
  onEditWheel: (wheel: Wheel) => void;
  onDuplicateWheel: (wheel: Wheel) => void;
  onDeleteWheel: (wheelId: string) => void;
  onOpenWheelSettings: (wheelId: string) => void;
  onOpenQuickWheel: () => void;
  onOpenNewWheel: () => void;
  onOpenDrawer: () => void;
  onAddCustomTag: (tag: string) => void;
  onImportPresetWheel: (preset: Wheel) => void;
}

export const WheelLibraryView: React.FC<WheelLibraryViewProps> = ({
  wheels,
  customTags,
  isDark,
  language,
  displayType,
  sortOrder,
  onPlayWheel,
  onEditWheel,
  onDuplicateWheel,
  onDeleteWheel,
  onOpenWheelSettings,
  onOpenQuickWheel,
  onOpenNewWheel,
  onOpenDrawer,
  onAddCustomTag,
  onImportPresetWheel,
}) => {
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [presetModalOpen, setPresetModalOpen] = useState(false);
  const [addingTag, setAddingTag] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const [openCardMenuId, setOpenCardMenuId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const t = getTranslations(language);
  const isCompact = displayType === 'compact';

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2000);
  };

  const filteredWheels = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = wheels.filter((wheel) => {
      const wheelTags = wheel.tags ?? (wheel.isDefault ? ['Example'] : []);

      // Tag filter
      if (selectedTag === 'Example') {
        if (!wheelTags.includes('Example') && !wheel.isDefault) return false;
      } else if (selectedTag === 'Untagged') {
        if (wheelTags.length > 0) return false;
      } else if (selectedTag !== 'All') {
        if (!wheelTags.includes(selectedTag)) return false;
      }

      // Search query filter
      if (query) {
        const titleMatch = wheel.title.toLowerCase().includes(query);
        const sliceMatch = wheel.slices.some((s) =>
          s.label.toLowerCase().includes(query)
        );
        return titleMatch || sliceMatch;
      }

      return true;
    });

    return [...matched].sort((a, b) => {
      if (sortOrder === 'most_spun') {
        return b.totalSpins - a.totalSpins || (b.createdAt ?? 0) - (a.createdAt ?? 0);
      }
      if (sortOrder === 'alphabetical') {
        return a.title.localeCompare(b.title);
      }
      return (b.createdAt ?? 0) - (a.createdAt ?? 0);
    });
  }, [wheels, selectedTag, searchQuery, sortOrder]);

  const handleCreateTag = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTagInput.trim();
    if (!cleaned) return;
    onAddCustomTag(cleaned);
    setSelectedTag(cleaned);
    setNewTagInput('');
    setAddingTag(false);
  };

  const handleShareWheel = async (e: React.MouseEvent, wheel: Wheel) => {
    e.stopPropagation();
    const optionsList = wheel.slices
      .map((s) => `${s.emoji ? `${s.emoji} ` : ''}${s.label}`)
      .join(', ');
    const shareText = `${wheel.title}\nOptions: ${optionsList}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: wheel.title,
          text: shareText,
        });
        return;
      }
    } catch {
      // Fall back to clipboard copy
    }

    try {
      await navigator.clipboard.writeText(shareText);
      showToast(`Copied "${wheel.title}"`);
    } catch {
      showToast('Ready to share');
    }
  };

  return (
    <div
      className={`min-h-screen w-full transition-colors duration-200 ${
        isDark
          ? 'bg-[#181818] text-[#F5F5F5]'
          : 'bg-[#F2F3F5] text-[#1F2937]'
      }`}
      onClick={() => {
        if (openCardMenuId) setOpenCardMenuId(null);
      }}
    >
      {/* Top Green Header (#2E7D32) */}
      <header className="sticky top-0 z-30 w-full bg-[#2E7D32] text-white shadow-md">
        <div className="mx-auto grid h-16 w-full max-w-5xl grid-cols-[auto_1fr_auto] items-center gap-2 px-3 sm:px-5">
          {/* Left: Rounded App Icon */}
          <div className="flex items-center">
            <img
              src="/assets/aistudio/spin-funny-icon-1024_f4cb5fea.png"
              alt="Spin The Wheel"
              className="h-10 w-10 rounded-xl object-cover shadow-sm ring-1 ring-white/25 select-none"
            />
          </div>

          {/* Center: White Title + Smaller Subtitle */}
          <div className="min-w-0 text-center">
            <h1 className="font-display truncate text-lg font-extrabold leading-tight tracking-tight text-white sm:text-xl">
              {t.appTitle}
            </h1>
            <p className="truncate text-xs font-medium text-white/85">
              {t.appSubtitle}
            </p>
          </div>

          {/* Right: Search & Menu Icons */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => {
                setSearchOpen((v) => !v);
                if (searchOpen) setSearchQuery('');
              }}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 active:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                searchOpen ? 'bg-white/20' : ''
              }`}
              aria-label="Search wheels"
              title="Search"
            >
              <Search className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={onOpenDrawer}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 active:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Open menu"
              title="Menu"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Expandable Inline Search Bar */}
        {searchOpen && (
          <div className="border-t border-white/15 bg-[#266A2A] px-3 py-2.5 sm:px-5">
            <div
              className={`mx-auto flex max-w-5xl items-center gap-2 rounded-xl px-3 py-1.5 shadow-inner ${
                isDark
                  ? 'bg-[#1F1F1F] text-[#F5F5F5]'
                  : 'bg-white text-[#1F2937]'
              }`}
            >
              <Search
                className={`h-4 w-4 shrink-0 ${
                  isDark ? 'text-[#A3A3A3]' : 'text-[#757575]'
                }`}
              />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className={`h-8 min-w-0 flex-1 bg-transparent text-sm font-medium focus:outline-none ${
                  isDark
                    ? 'text-[#F5F5F5] placeholder-[#7A7A7A]'
                    : 'text-[#1F2937] placeholder-[#9CA3AF]'
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full ${
                    isDark
                      ? 'text-[#A3A3A3] hover:bg-white/10'
                      : 'text-[#757575] hover:bg-gray-100'
                  }`}
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="mx-auto flex w-full max-w-5xl flex-col px-3.5 pb-28 pt-3.5 sm:px-6 sm:pt-5">
        {/* Primary Action Pills: Bright Yellow QUICK WHEEL & Green Wheel Library */}
        <section className="mb-3.5 grid grid-cols-2 gap-3 sm:max-w-lg">
          <button
            type="button"
            onClick={onOpenQuickWheel}
            className="font-display inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full bg-[#FFC107] px-4 py-2.5 text-sm font-extrabold tracking-wide text-[#9A3412] shadow-[0_3px_10px_rgba(255,193,7,0.35)] transition-transform duration-150 hover:bg-[#FFCA28] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D32] sm:text-base whitespace-nowrap shrink-0"
          >
            <Zap className="h-4 w-4 fill-current" />
            <span>{t.quickWheel}</span>
          </button>

          <button
            type="button"
            onClick={() => setPresetModalOpen(true)}
            className="font-display inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#388E3C] px-4 py-2.5 text-sm font-bold text-white shadow-[0_3px_10px_rgba(46,125,50,0.3)] transition-transform duration-150 hover:bg-[#2E7D32] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107] sm:text-base whitespace-nowrap shrink-0"
          >
            <Folder className="h-4 w-4" />
            <span>{t.wheelLibrary}</span>
          </button>
        </section>

        {/* Horizontal Tag Filter Bar */}
        <section aria-label="Tag filters" className="mb-4">
          <div className="-mx-3.5 flex items-center gap-2 overflow-x-auto px-3.5 py-1 sm:mx-0 sm:px-0">
            {/* All (Active Yellow) */}
            <button
              type="button"
              onClick={() => setSelectedTag('All')}
              className={`inline-flex min-h-[34px] items-center rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                selectedTag === 'All'
                  ? 'bg-[#FFC107] text-white shadow-sm ring-2 ring-[#F59E0B]/40'
                  : isDark
                  ? 'bg-[#2C2C2C] text-[#D4D4D4] hover:bg-[#383838]'
                  : 'bg-[#E5E7EB] text-[#4B5563] hover:bg-[#D1D5DB]'
              }`}
            >
              {t.all}
            </button>

            {/* Example (Green) */}
            <button
              type="button"
              onClick={() => setSelectedTag('Example')}
              className={`inline-flex min-h-[34px] items-center rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                selectedTag === 'Example'
                  ? 'bg-[#2E7D32] text-white shadow-sm ring-2 ring-[#2E7D32]/35'
                  : 'bg-[#43A047] text-white/95 hover:bg-[#388E3C]'
              }`}
            >
              {t.example}
            </button>

            {/* Untagged (Slate Gray) */}
            <button
              type="button"
              onClick={() => setSelectedTag('Untagged')}
              className={`inline-flex min-h-[34px] items-center rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                selectedTag === 'Untagged'
                  ? 'bg-[#455A64] text-white shadow-sm ring-2 ring-[#455A64]/35'
                  : 'bg-[#607D8B] text-white/95 hover:bg-[#546E7A]'
              }`}
            >
              {t.untagged}
            </button>

            {/* User Custom Tags */}
            {customTags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`inline-flex min-h-[34px] items-center rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1976D2] text-white shadow-sm ring-2 ring-[#1976D2]/35'
                      : isDark
                      ? 'border border-[#3A3A3A] bg-[#242424] text-[#E5E5E5] hover:bg-[#2F2F2F]'
                      : 'border border-gray-300 bg-white text-[#374151] hover:bg-gray-50'
                  }`}
                >
                  {tag}
                </button>
              );
            })}

            {/* Dashed + add tag button */}
            <button
              type="button"
              onClick={() => setAddingTag((v) => !v)}
              className={`inline-flex min-h-[34px] items-center rounded-lg border border-dashed bg-transparent px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isDark
                  ? 'border-[#525252] text-[#A3A3A3] hover:border-[#8C8C8C] hover:text-white'
                  : 'border-[#9CA3AF] text-[#6B7280] hover:border-[#4B5563] hover:text-[#1F2937]'
              }`}
            >
              {t.addTag}
            </button>
          </div>

          {/* Inline Add Tag Input */}
          {addingTag && (
            <form
              onSubmit={handleCreateTag}
              className={`mt-2.5 flex max-w-xs items-center gap-2 rounded-xl border p-1.5 shadow-sm ${
                isDark
                  ? 'border-[#3A3A3A] bg-[#242424]'
                  : 'border-gray-300 bg-white'
              }`}
            >
              <input
                type="text"
                autoFocus
                maxLength={24}
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                placeholder="Tag name (e.g., Party, Work)"
                className={`h-9 min-w-0 flex-1 bg-transparent px-2 text-xs font-medium focus:outline-none ${
                  isDark
                    ? 'text-white placeholder-[#7A7A7A]'
                    : 'text-[#1F2937] placeholder-[#9CA3AF]'
                }`}
              />
              <button
                type="submit"
                className="inline-flex h-8 items-center rounded-lg bg-[#2E7D32] px-3 text-xs font-bold text-white hover:bg-[#256628]"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddingTag(false);
                  setNewTagInput('');
                }}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${
                  isDark
                    ? 'text-[#8C8C8C] hover:text-white'
                    : 'text-gray-400 hover:text-gray-700'
                }`}
                aria-label="Cancel add tag"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          )}
        </section>

        {/* Wheel Card List */}
        {filteredWheels.length === 0 ? (
          <div
            className={`flex flex-col items-center justify-center rounded-2xl border px-6 py-12 text-center shadow-xs ${
              isDark
                ? 'border-[#333333] bg-[#242424]'
                : 'border-gray-200 bg-white'
            }`}
          >
            <p className="font-display text-base font-bold">{t.noWheelsMatch}</p>
            <p
              className={`mt-1 max-w-xs text-xs ${
                isDark ? 'text-[#A3A3A3]' : 'text-[#6B7280]'
              }`}
            >
              Create a new wheel with the red + button or switch back to All
              wheels.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedTag('All');
                setSearchQuery('');
              }}
              className="mt-4 inline-flex min-h-[40px] items-center rounded-full bg-[#2E7D32] px-5 py-2 text-xs font-bold text-white hover:bg-[#256628]"
            >
              {t.showAllWheels}
            </button>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 md:grid-cols-2 ${
              isCompact ? 'gap-3' : 'gap-4'
            }`}
          >
            {filteredWheels.map((wheel) => {
              const menuIsOpen = openCardMenuId === wheel.id;

              return (
                <article
                  key={wheel.id}
                  onClick={() => onPlayWheel(wheel.id)}
                  className={`group relative flex cursor-pointer items-stretch justify-between overflow-hidden rounded-2xl border transition-shadow duration-150 ${
                    isCompact ? 'min-h-[132px]' : 'min-h-[164px]'
                  } ${
                    isDark
                      ? 'border-[#333333] bg-[#242424] text-[#F5F5F5] shadow-[0_2px_10px_rgba(0,0,0,0.3)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.45)]'
                      : 'border-gray-200/90 bg-white text-[#1F2937] shadow-[0_2px_10px_rgba(0,0,0,0.06)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.1)]'
                  }`}
                >
                  {/* Left Side: Green Status Dot + Bold Title, Metadata, Coral-Red Action Icons */}
                  <div
                    className={`flex min-w-0 flex-1 flex-col justify-between pr-2 ${
                      isCompact ? 'py-3 pl-4' : 'py-4 pl-5'
                    }`}
                  >
                    <div>
                      <div className="flex items-start gap-2">
                        <span
                          className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#43A047]"
                          aria-hidden="true"
                        />
                        <h2 className="font-display line-clamp-2 text-[17px] font-bold leading-snug">
                          {wheel.title}
                        </h2>
                      </div>

                      <div
                        className={`mt-2 space-y-0.5 text-xs font-medium ${
                          isDark ? 'text-[#A3A3A3]' : 'text-[#757575]'
                        }`}
                      >
                        <p className="tabular-nums">
                          {t.spinsLabel}: {wheel.totalSpins}
                        </p>
                        <p>
                          {t.usedLabel}:{' '}
                          {formatRelativeTime(wheel.lastUsedAt, language)}
                        </p>
                      </div>
                    </div>

                    {/* Three Small Coral-Red Action Icons (•••, Share, Settings) */}
                    <div
                      className="mt-2.5 flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="relative">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenCardMenuId(menuIsOpen ? null : wheel.id);
                          }}
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-[#C84B47] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84B47] ${
                            isDark ? 'hover:bg-white/10' : 'hover:bg-red-50'
                          }`}
                          aria-label={`More actions for ${wheel.title}`}
                          title="Edit or duplicate"
                        >
                          <MoreHorizontal className="h-5 w-5" />
                        </button>

                        {menuIsOpen && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className={`absolute bottom-10 left-0 z-30 w-40 overflow-hidden rounded-xl border py-1 shadow-xl ${
                              isDark
                                ? 'border-[#3C3C3C] bg-[#2A2A2A] text-[#F5F5F5]'
                                : 'border-gray-200 bg-white text-gray-700'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenCardMenuId(null);
                                onPlayWheel(wheel.id);
                              }}
                              className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-semibold ${
                                isDark ? 'hover:bg-white/10' : 'hover:bg-gray-50'
                              }`}
                            >
                              <Play className="h-3.5 w-3.5 text-[#2E7D32] dark:text-[#66BB6A]" />
                              Spin Wheel
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenCardMenuId(null);
                                onEditWheel(wheel);
                              }}
                              className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-semibold ${
                                isDark ? 'hover:bg-white/10' : 'hover:bg-gray-50'
                              }`}
                            >
                              <Pencil className="h-3.5 w-3.5 opacity-70" />
                              Edit Slices
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenCardMenuId(null);
                                onDuplicateWheel(wheel);
                                showToast('Duplicated wheel');
                              }}
                              className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-semibold ${
                                isDark ? 'hover:bg-white/10' : 'hover:bg-gray-50'
                              }`}
                            >
                              <Copy className="h-3.5 w-3.5 opacity-70" />
                              Duplicate
                            </button>
                            {wheels.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenCardMenuId(null);
                                  onDeleteWheel(wheel.id);
                                  showToast('Deleted wheel');
                                }}
                                className={`flex w-full items-center gap-2.5 border-t px-3.5 py-2 text-left text-xs font-semibold text-[#C84B47] ${
                                  isDark
                                    ? 'border-[#3A3A3A] hover:bg-red-500/10'
                                    : 'border-gray-100 hover:bg-red-50'
                                }`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleShareWheel(e, wheel)}
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-[#C84B47] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84B47] ${
                          isDark ? 'hover:bg-white/10' : 'hover:bg-red-50'
                        }`}
                        aria-label={`Share ${wheel.title}`}
                        title="Share wheel"
                      >
                        <Share2 className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenWheelSettings(wheel.id);
                        }}
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-[#C84B47] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84B47] ${
                          isDark ? 'hover:bg-white/10' : 'hover:bg-red-50'
                        }`}
                        aria-label={`Settings for ${wheel.title}`}
                        title="Wheel settings"
                      >
                        <Settings className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Right Side: Large Live Circular Preview Extending Cleanly to the Right Edge */}
                  <div
                    className={`relative flex shrink-0 items-center justify-end overflow-hidden ${
                      isCompact
                        ? 'w-[130px] sm:w-[142px]'
                        : 'w-[148px] sm:w-[162px]'
                    }`}
                  >
                    <div className="-mr-4 transition-transform duration-200 group-hover:scale-[1.03]">
                      <MiniWheelPreview
                        slices={wheel.slices}
                        size={isCompact ? 142 : 166}
                        showLabels={true}
                        textSize={wheel.textSize}
                        autoTextSize={wheel.autoTextSize !== false}
                        sliceRepeat={wheel.sliceRepeat ?? 1}
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Floating Red Circular '+' Action Button at Bottom-Right */}
      <button
        type="button"
        onClick={onOpenNewWheel}
        className="fixed bottom-6 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#C84B47] text-white shadow-[0_6px_20px_rgba(200,75,71,0.45)] transition-transform duration-150 hover:bg-[#B83E3A] active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#C84B47]/40 sm:right-8"
        aria-label="Create new custom wheel"
        title="Create new custom wheel"
      >
        <Plus className="h-7 w-7 stroke-[2.5]" />
      </button>

      {/* Preset Wheel Library Modal (Opened by Green "Wheel Library" Pill) */}
      {presetModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Preset Wheel Library"
          onClick={() => setPresetModalOpen(false)}
          className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl shadow-2xl sm:rounded-3xl ${
              isDark
                ? 'bg-[#1A1A1A] text-[#F5F5F5]'
                : 'bg-[#F2F3F5] text-[#1F2937]'
            }`}
          >
            <div className="flex items-center justify-between bg-[#2E7D32] px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <Folder className="h-5 w-5" />
                <div>
                  <h2 className="font-display text-base font-extrabold">
                    {t.wheelLibrary}
                  </h2>
                  <p className="text-xs text-white/80">
                    Tap any preset wheel to add & spin
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPresetModalOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15"
                aria-label="Close preset library"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {DEFAULT_WHEELS.map((preset) => (
                <div
                  key={preset.id}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 shadow-xs ${
                    isDark
                      ? 'border-[#333333] bg-[#242424]'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] font-bold text-[#2E7D32] dark:text-[#66BB6A]">
                      {preset.category}
                    </span>
                    <h3 className="font-display truncate text-sm font-bold">
                      {preset.title}
                    </h3>
                    <p
                      className={`mt-0.5 text-xs ${
                        isDark ? 'text-[#A3A3A3]' : 'text-gray-500'
                      }`}
                    >
                      {preset.slices.length} options
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onImportPresetWheel(preset);
                        setPresetModalOpen(false);
                      }}
                      className="mt-2.5 inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#388E3C] px-4 py-1 text-xs font-bold text-white hover:bg-[#2E7D32]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Use This Wheel
                    </button>
                  </div>

                  <MiniWheelPreview
                    slices={preset.slices}
                    size={86}
                    showLabels={false}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Subtle Bottom Copy/Action Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#1F2937] px-4 py-2 text-xs font-semibold text-white shadow-lg">
          <Check className="h-3.5 w-3.5 text-[#66BB6A]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
