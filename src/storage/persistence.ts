import type { Difficulty, WordQuestion } from '../game/types';

export interface GameSettings {
  difficulty: Difficulty;
  muted: boolean;
  volume: number;
}

export interface PersistedWordBank {
  id: string;
  name: string;
  questions: WordQuestion[];
  updatedAt: number;
}

const SETTINGS_KEY = 'word-tug-of-war:settings';
const DB_NAME = 'word-tug-of-war';
const DB_VERSION = 1;
const BANK_STORE = 'wordBanks';

export const DEFAULT_SETTINGS: GameSettings = {
  difficulty: 'easy',
  muted: false,
  volume: 0.7,
};

export function loadSettings(storage: Storage | undefined = getLocalStorage()): GameSettings {
  if (!storage) return DEFAULT_SETTINGS;

  try {
    const raw = storage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;

    return {
      difficulty: isDifficulty(parsed.difficulty) ? parsed.difficulty : DEFAULT_SETTINGS.difficulty,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : DEFAULT_SETTINGS.muted,
      volume: clampVolume(parsed.volume),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(
  settings: Partial<GameSettings>,
  storage: Storage | undefined = getLocalStorage(),
): GameSettings {
  const current = loadSettings(storage);
  const next: GameSettings = {
    ...current,
    ...settings,
    difficulty: isDifficulty(settings.difficulty) ? settings.difficulty : current.difficulty,
    volume: settings.volume === undefined ? current.volume : clampVolume(settings.volume),
  };

  storage?.setItem(SETTINGS_KEY, JSON.stringify(next));
  return next;
}

export async function saveWordBank(bank: PersistedWordBank): Promise<void> {
  const db = await openDatabase();
  await requestToPromise(db.transaction(BANK_STORE, 'readwrite').objectStore(BANK_STORE).put(bank));
  db.close();
}

export async function loadWordBank(id: string): Promise<PersistedWordBank | null> {
  const db = await openDatabase();
  const bank = await requestToPromise<PersistedWordBank | undefined>(
    db.transaction(BANK_STORE, 'readonly').objectStore(BANK_STORE).get(id),
  );
  db.close();
  return bank ?? null;
}

export async function listWordBanks(): Promise<PersistedWordBank[]> {
  const db = await openDatabase();
  const banks = await requestToPromise<PersistedWordBank[]>(
    db.transaction(BANK_STORE, 'readonly').objectStore(BANK_STORE).getAll(),
  );
  db.close();
  return banks;
}

export async function deleteWordBank(id: string): Promise<void> {
  const db = await openDatabase();
  await requestToPromise(db.transaction(BANK_STORE, 'readwrite').objectStore(BANK_STORE).delete(id));
  db.close();
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this environment.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(BANK_STORE)) {
        db.createObjectStore(BANK_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function getLocalStorage(): Storage | undefined {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage;
  } catch {
    return undefined;
  }
}

function isDifficulty(value: unknown): value is Difficulty {
  return value === 'easy' || value === 'medium' || value === 'hard';
}

function clampVolume(value: unknown): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return DEFAULT_SETTINGS.volume;
  return Math.min(1, Math.max(0, value));
}
