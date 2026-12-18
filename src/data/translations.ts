import { AppLanguage } from '../types/wheel';

export interface Translations {
  appTitle: string;
  appSubtitle: string;
  quickWheel: string;
  wheelLibrary: string;
  all: string;
  example: string;
  untagged: string;
  addTag: string;
  spinsLabel: string;
  usedLabel: string;
  recently: string;
  never: string;
  spinTheWheel: string;
  shareResult: string;
  resultCopied: string;
  hideSlice: string;
  tapToClose: string;
  sliceHiddenNextSpin: string;
  swipeHint: string;
  searchPlaceholder: string;
  noWheelsMatch: string;
  showAllWheels: string;
  theme: string;
  light: string;
  dark: string;
  system: string;
  homeMenu: string;
  language: string;
  displayType: string;
  compact: string;
  comfortable: string;
  sortOrder: string;
  sortNewest: string;
  sortMostSpun: string;
  sortAlphabetical: string;
  help: string;
  helpSub: string;
  privacyPolicy: string;
  termsConditions: string;
  aboutApp: string;
  preferences: string;
  sound: string;
  soundSub: string;
  vibration: string;
  vibrationSub: string;
  version: string;
  upToDate: string;
  otherSettings: string;
  showWinnerOverlay: string;
  showWinnerOverlaySub: string;
  dynamicTextSize: string;
  dynamicTextSizeSub: string;
  optimizeWheelText: string;
  optimizeWheelTextSub: string;
  experimental: string;
  quickActions: string;
  quickActionsSub: string;
  dataPreferences: string;
  resetAllData: string;
  resetAllDataSub: string;
  confirmReset: string;
  cancel: string;
}

const EN: Translations = {
  appTitle: 'Spin The Wheel',
  appSubtitle: 'Random Picker',
  quickWheel: 'QUICK WHEEL',
  wheelLibrary: 'Wheel Library',
  all: 'All',
  example: 'Example',
  untagged: 'Untagged',
  addTag: '+ add tag',
  spinsLabel: 'Spins',
  usedLabel: 'Used',
  recently: 'Recently',
  never: 'Never',
  spinTheWheel: 'Spin the wheel',
  shareResult: 'Share result',
  resultCopied: 'Result copied!',
  hideSlice: 'Hide slice',
  tapToClose: 'Tap anywhere to close',
  sliceHiddenNextSpin: 'Slice hidden on next spin · Tap anywhere to close',
  swipeHint: 'Swipe ← hide · → spin again · ↑ both',
  searchPlaceholder: 'Search wheels or slice names...',
  noWheelsMatch: 'No wheels match this filter',
  showAllWheels: 'Show All Wheels',
  theme: 'Theme',
  light: 'Light',
  dark: 'Dark',
  system: 'System',
  homeMenu: 'Home menu',
  language: 'Language',
  displayType: 'Display type',
  compact: 'Compact',
  comfortable: 'Comfortable',
  sortOrder: 'Sort order',
  sortNewest: 'Date created - newest',
  sortMostSpun: 'Most spun',
  sortAlphabetical: 'Alphabetical',
  help: 'Help',
  helpSub: 'How to spin, edit, create, share wheels?',
  privacyPolicy: 'Privacy policy',
  termsConditions: 'Terms & Conditions',
  aboutApp: 'About the app',
  preferences: 'Preferences',
  sound: 'Sound',
  soundSub: 'Sound effects when spinning the wheel',
  vibration: 'Vibration',
  vibrationSub: 'Vibration effects when spinning the wheel',
  version: 'Version',
  upToDate: 'UP TO DATE',
  otherSettings: 'Other settings',
  showWinnerOverlay: 'Show winner overlay',
  showWinnerOverlaySub:
    'Display a full screen overlay when the wheel lands on a slice',
  dynamicTextSize: 'Dynamic text size',
  dynamicTextSizeSub: 'Scale up wheel text when wheel slices are hidden',
  optimizeWheelText: 'Optimize wheel text',
  optimizeWheelTextSub:
    'Improve performance and visuals by rendering excessively large wheel text as lines',
  experimental: 'Experimental',
  quickActions: 'Quick actions after spin',
  quickActionsSub:
    'Swipe left to hide slice, right to spin again, or up to do both straight from the winner overlay.',
  dataPreferences: 'Data preferences',
  resetAllData: 'Reset all data',
  resetAllDataSub: 'Reset wheels, spin counts, and settings to default',
  confirmReset: 'Confirm Reset',
  cancel: 'Cancel',
};

const KM: Translations = {
  appTitle: 'Spin The Wheel',
  appSubtitle: 'កម្មវិធីបង្វិលកង់ចៃដន្យ',
  quickWheel: 'បង្វិលរហ័ស',
  wheelLibrary: 'បណ្ណាល័យកង់',
  all: 'ទាំងអស់',
  example: 'ឧទាហរណ៍',
  untagged: 'គ្មានស្លាក',
  addTag: '+ បន្ថែមស្លាក',
  spinsLabel: 'ចំនួនបង្វិល',
  usedLabel: 'ប្រើចុងក្រោយ',
  recently: 'ថ្មីៗនេះ',
  never: 'មិនទាន់ប្រើ',
  spinTheWheel: 'បង្វិលកង់',
  shareResult: 'ចែករំលែកលទ្ធផល',
  resultCopied: 'បានចម្លងលទ្ធផល!',
  hideSlice: 'លាក់ផ្នែកនេះ',
  tapToClose: 'ចុចកន្លែងណាក៏បានដើម្បីបិទ',
  sliceHiddenNextSpin: 'ផ្នែកនេះនឹងត្រូវលាក់ · ចុចដើម្បីបិទ',
  swipeHint: 'អូស ← លាក់ · → បង្វិលម្តងទៀត · ↑ ទាំងពីរ',
  searchPlaceholder: 'ស្វែងរកកង់ ឬ ឈ្មោះផ្នែក...',
  noWheelsMatch: 'មិនមានកង់ត្រូវនឹងការស្វែងរកទេ',
  showAllWheels: 'បង្ហាញកង់ទាំងអស់',
  theme: 'រូបរាង',
  light: 'ភ្លឺ',
  dark: 'ងងឹត',
  system: 'តាមប្រព័ន្ធ',
  homeMenu: 'ម៉ឺនុយដើម',
  language: 'ភាសា',
  displayType: 'របៀបបង្ហាញ',
  compact: 'បង្រួម',
  comfortable: 'ទូលាយ',
  sortOrder: 'លំដាប់តម្រៀប',
  sortNewest: 'ថ្ងៃបង្កើត - ថ្មីបំផុត',
  sortMostSpun: 'បង្វិលច្រើនជាងគេ',
  sortAlphabetical: 'តាមអក្ខរក្រម',
  help: 'ជំនួយ',
  helpSub: 'របៀបបង្វិល កែសម្រួល បង្កើត និងចែករំលែកកង់?',
  privacyPolicy: 'គោលការណ៍ឯកជនភាព',
  termsConditions: 'លក្ខខណ្ឌប្រើប្រាស់',
  aboutApp: 'អំពីកម្មវិធី',
  preferences: 'ចំណូលចិត្ត',
  sound: 'សំឡេង',
  soundSub: 'សំឡេងនៅពេលបង្វិលកង់',
  vibration: 'រំញ័រ',
  vibrationSub: 'រំញ័រនៅពេលបង្វិលកង់',
  version: 'ជំនាន់',
  upToDate: 'ទាន់សម័យ',
  otherSettings: 'ការកំណត់ផ្សេងៗ',
  showWinnerOverlay: 'បង្ហាញផ្ទាំងអ្នកឈ្នះ',
  showWinnerOverlaySub: 'បង្ហាញផ្ទាំងពេញអេក្រង់ពេលកង់ឈប់',
  dynamicTextSize: 'ទំហំអក្សរស្វ័យប្រវត្តិ',
  dynamicTextSizeSub: 'ពង្រីកអក្សរលើកង់ពេលលាក់ផ្នែកខ្លះ',
  optimizeWheelText: 'បង្កើនប្រសិទ្ធភាពអក្សរកង់',
  optimizeWheelTextSub: 'បង្ហាញអក្សរជាបន្ទាត់ពេលមានផ្នែកច្រើនពេក',
  experimental: 'មុខងារពិសោធន៍',
  quickActions: 'សកម្មភាពរហ័សក្រោយបង្វិល',
  quickActionsSub:
    'អូសឆ្វេងដើម្បីលាក់ផ្នែក អូសស្តាំដើម្បីបង្វិលម្តងទៀត ឬអូសឡើងលើដើម្បីធ្វើទាំងពីរ។',
  dataPreferences: 'ទិន្នន័យ',
  resetAllData: 'កំណត់ទិន្នន័យឡើងវិញ',
  resetAllDataSub: 'កំណត់កង់ ចំនួនបង្វិល និងការកំណត់ទៅដើមវិញ',
  confirmReset: 'បញ្ជាក់ការកំណត់ឡើងវិញ',
  cancel: 'បោះបង់',
};

export function getTranslations(lang: AppLanguage): Translations {
  return lang === 'km' ? KM : EN;
}
