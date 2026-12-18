export interface WheelStylePreset {
  id: string;
  name: string;
  colors: string[];
  tag?: string;
}

export interface WheelStylePack {
  id: string;
  title: string;
  presets: WheelStylePreset[];
}

/**
 * Default 5-color palette:
 * Light Blue, Teal, Deep Navy, Yellow, and Orange.
 */
export const DEFAULT_STYLE_ID = 'colorful-default';

export const DEFAULT_STYLE_COLORS: string[] = [
  '#8ECAE6', // Light Blue
  '#219EBC', // Teal
  '#023047', // Deep Navy
  '#FFB703', // Yellow
  '#FB8500', // Orange
];

export const WHEEL_STYLE_PACKS: WheelStylePack[] = [
  {
    id: 'colorful',
    title: 'Colorful styles pack',
    presets: [
      {
        id: DEFAULT_STYLE_ID,
        name: 'Ocean & Sunset',
        colors: [...DEFAULT_STYLE_COLORS],
      },
      {
        id: 'colorful-tropical',
        name: 'Tropical Pop',
        colors: ['#FF595E', '#FFCA3A', '#8AC926', '#1982C4', '#6A4C93'],
      },
      {
        id: 'colorful-carnival',
        name: 'Candy Carnival',
        colors: ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#C77DFF'],
      },
      {
        id: 'colorful-neon',
        name: 'Retro Neon',
        colors: ['#F72585', '#7209B7', '#3A0CA3', '#4361EE', '#4CC9F0'],
      },
      {
        id: 'colorful-pastel',
        name: 'Pastel Meadow',
        colors: ['#FFADAD', '#FFD6A5', '#FDFFB6', '#CAFFBF', '#9BF6FF', '#BDB2FF'],
      },
      {
        id: 'colorful-fiesta',
        name: 'Summer Fiesta',
        colors: ['#E63946', '#F1FAEE', '#A8DADC', '#457B9D', '#1D3557'],
      },
      {
        id: 'colorful-sunrise',
        name: 'Vibrant Sunrise',
        colors: ['#264653', '#2A9D8F', '#E9C46A', '#F4A261', '#E76F51'],
      },
      {
        id: 'colorful-arcade',
        name: 'Arcade Punch',
        colors: ['#FF006E', '#8338EC', '#3A86FF', '#FFBE0B', '#FB5607'],
      },
      {
        id: 'colorful-berry-mint',
        name: 'Berry & Mint',
        colors: ['#540D6E', '#EE4266', '#FFD23F', '#3BCEAC', '#0EAD69'],
      },
      {
        id: 'colorful-citrus',
        name: 'Citrus Splash',
        colors: ['#F94144', '#F8961E', '#F9C74F', '#90BE6D', '#577590'],
      },
      {
        id: 'colorful-aurora',
        name: 'Northern Aurora',
        colors: ['#2B2D42', '#8D99AE', '#EDF2F4', '#EF233C', '#D90429'],
      },
      {
        id: 'colorful-confetti',
        name: 'Party Confetti',
        colors: ['#06D6A0', '#118AB2', '#073B4C', '#FFD166', '#EF476F'],
      },
      {
        id: 'colorful-botanical',
        name: 'Botanical Bloom',
        colors: ['#606C38', '#283618', '#FEFAE0', '#DDA15E', '#BC6C25'],
      },
      {
        id: 'colorful-sorbet',
        name: 'Fruit Sorbet',
        colors: ['#FF9F1C', '#FFBF69', '#FFFFFF', '#CBF3F0', '#2EC4B6'],
      },
      {
        id: 'colorful-prism',
        name: 'Rainbow Prism',
        colors: ['#E53935', '#FB8C00', '#FDD835', '#43A047', '#1E88E5', '#8E24AA'],
      },
    ],
  },
  {
    id: 'green',
    title: 'Green tones',
    presets: [
      {
        id: 'green-vivid',
        name: 'Fresh Meadow',
        colors: ['#70E000', '#38B000', '#2E9B00', '#007200', '#004B23'],
      },
      {
        id: 'green-emerald',
        name: 'Emerald Grove',
        colors: ['#D8F3DC', '#95D5B2', '#52B788', '#2D6A4F', '#1B4332'],
      },
      {
        id: 'green-mint',
        name: 'Cool Mint',
        colors: ['#A7F3D0', '#6EE7B7', '#34D399', '#10B981', '#047857'],
      },
      {
        id: 'green-forest',
        name: 'Deep Forest',
        colors: ['#B7E4C7', '#74C69D', '#40916C', '#2D6A4F', '#081C15'],
      },
      {
        id: 'green-olive',
        name: 'Sage & Olive',
        colors: ['#E9F5DB', '#CFE1B9', '#97A97C', '#718355', '#386641'],
      },
      {
        id: 'green-lime',
        name: 'Electric Lime',
        colors: ['#ECFCCB', '#BEF264', '#84CC16', '#4D7C0F', '#365314'],
      },
    ],
  },
  {
    id: 'yellow',
    title: 'Yellow tones',
    presets: [
      {
        id: 'yellow-sun',
        name: 'Golden Sun',
        colors: ['#FFF3B0', '#FFE066', '#FFC300', '#FFB703', '#E09F3E'],
      },
      {
        id: 'yellow-honey',
        name: 'Honey Amber',
        colors: ['#FEF9C3', '#FEF08A', '#FDE047', '#FACC15', '#EAB308'],
      },
      {
        id: 'yellow-lemon',
        name: 'Lemon Zest',
        colors: ['#FFFDE7', '#FFF59D', '#FFEE58', '#FDD835', '#F9A825'],
      },
      {
        id: 'yellow-marigold',
        name: 'Warm Marigold',
        colors: ['#FFF8D6', '#FFE169', '#FAD643', '#EDC531', '#DBB42C'],
      },
      {
        id: 'yellow-citrus',
        name: 'Sunbeam Citrus',
        colors: ['#FFF1A8', '#FFD166', '#FFCA3A', '#F4A261', '#F7B801'],
      },
      {
        id: 'yellow-butter',
        name: 'Buttercream Gold',
        colors: ['#FEF3C7', '#FDE68A', '#FCD34D', '#FBBF24', '#F59E0B'],
      },
    ],
  },
  {
    id: 'red',
    title: 'Red tones',
    presets: [
      {
        id: 'red-crimson',
        name: 'Crimson Ruby',
        colors: ['#E63946', '#D90429', '#A4133C', '#800F2F', '#590D22'],
      },
      {
        id: 'red-scarlet',
        name: 'Scarlet Flame',
        colors: ['#EF4444', '#DC2626', '#B91C1C', '#991B1B', '#7F1D1D'],
      },
      {
        id: 'red-coral',
        name: 'Deep Coral',
        colors: ['#F25C54', '#E5383B', '#BA181B', '#A4161A', '#660708'],
      },
      {
        id: 'red-berry',
        name: 'Ruby Berry',
        colors: ['#E11D48', '#BE123C', '#9F1239', '#881337', '#4C0519'],
      },
      {
        id: 'red-garnet',
        name: 'Garnet Velvet',
        colors: ['#D62828', '#B5172D', '#9B111E', '#780000', '#4A0404'],
      },
      {
        id: 'red-cherry',
        name: 'Dark Cherry',
        colors: ['#C9184A', '#A4133C', '#800F2F', '#590D22', '#3A0616'],
      },
    ],
  },
  {
    id: 'blue',
    title: 'Blue tones',
    presets: [
      {
        id: 'blue-ocean',
        name: 'Deep Ocean',
        colors: ['#CAF0F8', '#90E0EF', '#00B4D8', '#0077B6', '#03045E'],
      },
      {
        id: 'blue-royal',
        name: 'Royal Cobalt',
        colors: ['#DBEAFE', '#93C5FD', '#3B82F6', '#1D4ED8', '#1E3A8A'],
      },
      {
        id: 'blue-sky',
        name: 'Arctic Sky',
        colors: ['#E0F2FE', '#7DD3FC', '#38BDF8', '#0284C7', '#075985'],
      },
      {
        id: 'blue-cyan',
        name: 'Electric Cyan',
        colors: ['#CFFAFE', '#67E8F9', '#06B6D4', '#0E7490', '#164E63'],
      },
      {
        id: 'blue-navy',
        name: 'Midnight Navy',
        colors: ['#A9D6E5', '#61A5C2', '#2C7DA0', '#01497C', '#012A4A'],
      },
      {
        id: 'blue-indigo',
        name: 'Sapphire Mist',
        colors: ['#E0E7FF', '#A5B4FC', '#6366F1', '#4338CA', '#312E81'],
      },
    ],
  },
];

/**
 * Curated offline-ready trending & themed palettes for the "Online" tab
 * so they work seamlessly offline in Android/Capacitor builds.
 */
export const ONLINE_CURATED_STYLES: WheelStylePreset[] = [
  {
    id: 'online-tokyo-neon',
    name: 'Tokyo Midnight',
    tag: 'Trending',
    colors: ['#FF2A85', '#7B2CBF', '#240046', '#00F5D4', '#00BBF9'],
  },
  {
    id: 'online-sunset-drive',
    name: 'Sunset Drive',
    tag: 'Popular',
    colors: ['#FF9E00', '#FF6D00', '#FF0054', '#9D0208', '#370617'],
  },
  {
    id: 'online-sakura',
    name: 'Sakura Blossom',
    tag: 'Seasonal',
    colors: ['#FFE5EC', '#FFB3C6', '#FF8FAB', '#FB6F92', '#6D2E46'],
  },
  {
    id: 'online-matcha',
    name: 'Matcha Latte',
    tag: 'Cozy',
    colors: ['#F4F1DE', '#CDEAC0', '#81B29A', '#3D405B', '#E07A5F'],
  },
  {
    id: 'online-cyberpunk',
    name: 'Cyber Glow',
    tag: 'Gaming',
    colors: ['#FEE440', '#F15BB5', '#9B5DE5', '#00BBF9', '#00F5D4'],
  },
  {
    id: 'online-autumn',
    name: 'Autumn Harvest',
    tag: 'Warm',
    colors: ['#F6BD60', '#F28482', '#9A031E', '#5F0F40', '#E36414'],
  },
  {
    id: 'online-royal-gold',
    name: 'Royal Casino',
    tag: 'Classic',
    colors: ['#14213D', '#FCA311', '#E5E5E5', '#1B4332', '#9B2226'],
  },
  {
    id: 'online-ocean-coral',
    name: 'Coral Reef',
    tag: 'Tropical',
    colors: ['#006D77', '#83C5BE', '#EDF6F9', '#FFDDD2', '#E29578'],
  },
  {
    id: 'online-galaxy',
    name: 'Galaxy Nebula',
    tag: 'Space',
    colors: ['#10002B', '#3C096C', '#7B2CBF', '#C77DFF', '#E0AAFF'],
  },
  {
    id: 'online-mocha',
    name: 'Espresso Café',
    tag: 'Minimal',
    colors: ['#EDE0D4', '#E6CCB2', '#DDB892', '#B08968', '#7F5539'],
  },
  {
    id: 'online-khmer-gold',
    name: 'Temple Gold & Silk',
    tag: 'Featured',
    colors: ['#FFD166', '#D4A017', '#1B4332', '#9B2226', '#005F73'],
  },
  {
    id: 'online-ice-pop',
    name: 'Glacier Pop',
    tag: 'Fresh',
    colors: ['#56CFE1', '#48BFE3', '#5E60CE', '#7400B8', '#80FFDB'],
  },
];

function hslToHex(h: number, s: number, l: number): string {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lNorm - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 60) {
    r = c;
    g = x;
  } else if (h < 120) {
    r = x;
    g = c;
  } else if (h < 180) {
    g = c;
    b = x;
  } else if (h < 240) {
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Generates a vibrant, well-contrasted 5-color random wheel palette.
 */
export function generateRandomStylePalette(): WheelStylePreset {
  const baseHue = Math.floor(Math.random() * 360);
  const steps = [0, 38, 175, 215, 290];
  const lightness = [74, 52, 22, 60, 48];
  const saturations = [72, 78, 76, 86, 84];

  const colors = steps.map((offset, idx) =>
    hslToHex((baseHue + offset) % 360, saturations[idx], lightness[idx])
  );

  return {
    id: `random-${Date.now().toString(36)}`,
    name: 'Randomized Style',
    colors,
  };
}
