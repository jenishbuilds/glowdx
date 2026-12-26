export interface Concern {
  name: string;
  severity: number;
  confidence: number;
}

export interface Analysis {
  skin_type: string;
  skin_score?: number;
  concerns: Concern[];
  summary: string;
  morning_routine?: string[];
  evening_routine?: string[];
  recommendations: string[];
}

export interface HistoryItem {
  id: string;
  date: string;
  skin_type: string;
  skin_score: number;
  summary: string;
  concerns: Concern[];
  morning_routine?: string[];
  evening_routine?: string[];
  recommendations?: string[];
  thumbnail?: string;
}

const HISTORY_KEY = 'glowdx_history_v1';
const ROUTE_KEY = 'glowdx_route_v1';

export function getHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function fileToThumbnail(file: File, maxSide = 360): Promise<string | undefined> {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        try {
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(url);
            resolve(undefined);
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
          URL.revokeObjectURL(url);
          resolve(dataUrl);
        } catch {
          URL.revokeObjectURL(url);
          resolve(undefined);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(undefined);
      };
      img.src = url;
    } catch {
      resolve(undefined);
    }
  });
}

export function saveToHistory(
  analysis: Analysis,
  thumbnail?: string
): HistoryItem {
  const item: HistoryItem = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    date: new Date().toISOString(),
    skin_type: analysis.skin_type || 'Combination',
    skin_score: typeof analysis.skin_score === 'number' ? analysis.skin_score : 0,
    summary: analysis.summary || '',
    concerns: analysis.concerns || [],
    morning_routine: analysis.morning_routine || [],
    evening_routine: analysis.evening_routine || [],
    recommendations: analysis.recommendations || [],
    thumbnail,
  };

  const existing = getHistory();
  const updated = [item, ...existing].slice(0, 5);

  const attempts: HistoryItem[][] = [
    updated,
    updated.map((h) => ({ ...h, thumbnail: undefined })),
    updated.slice(0, 3).map((h) => ({ ...h, thumbnail: undefined })),
    updated.slice(0, 1).map((h) => ({ ...h, thumbnail: undefined })),
  ];

  for (const attempt of attempts) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(attempt));
      return item;
    } catch {
      // keep trying slimmer payload
    }
  }
  return item;
}

export function clearHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // ignore
  }
}

export function getRoute(): string {
  try {
    return localStorage.getItem(ROUTE_KEY) || 'home';
  } catch {
    return 'home';
  }
}

export function setRoute(route: string) {
  try {
    localStorage.setItem(ROUTE_KEY, route);
  } catch {
    // ignore
  }
}