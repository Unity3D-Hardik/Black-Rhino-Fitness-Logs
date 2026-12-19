import { exercises, validateData } from "./domain";
import type { AppData } from "./domain";
import { testingMode } from "./runtimeMode";

export const sheetsConfigKey = "form-journal-sheets-v1";

const envDefaultUrl = (import.meta.env.VITE_SHEETS_WEBAPP_URL ?? "").trim();

export type SheetsSyncConfig = {
  url: string;
  key: string;
  autoSync: boolean;
  lastSyncedAt?: string;
  disconnected?: boolean;
};

export function defaultSheetsConfig(): SheetsSyncConfig {
  if (testingMode) return { url: "", key: "", autoSync: false };
  return {
    url: envDefaultUrl,
    key: "",
    autoSync: true,
  };
}

export function loadSheetsConfig(): SheetsSyncConfig {
  if (testingMode) return defaultSheetsConfig();
  try {
    const raw = localStorage.getItem(sheetsConfigKey);
    if (!raw) return defaultSheetsConfig();
    const parsed = JSON.parse(raw) as Partial<SheetsSyncConfig>;
    const savedUrl = typeof parsed.url === "string" ? parsed.url.trim() : "";
    const resolvedUrl = savedUrl || (parsed.disconnected ? "" : envDefaultUrl);
    return {
      url: resolvedUrl,
      key: typeof parsed.key === "string" ? parsed.key : "",
      autoSync: typeof parsed.autoSync === "boolean" ? parsed.autoSync : true,
      ...(parsed.disconnected ? { disconnected: true } : {}),
      ...(typeof parsed.lastSyncedAt === "string" && parsed.lastSyncedAt
        ? { lastSyncedAt: parsed.lastSyncedAt }
        : {}),
    };
  } catch {
    return defaultSheetsConfig();
  }
}

export function saveSheetsConfig(config: SheetsSyncConfig): void {
  if (testingMode)
    throw new Error("Google Sheets sync is disabled in testing mode.");
  localStorage.setItem(sheetsConfigKey, JSON.stringify(config));
}

export function isValidSyncUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === "https:" ||
      (parsed.protocol === "http:" &&
        (parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost"))
    );
  } catch {
    return false;
  }
}

const exerciseNameMap = Object.fromEntries(
  exercises.map((exercise) => [exercise.id, exercise.name]),
);

export async function pullFromSheet(
  config: SheetsSyncConfig,
): Promise<{ empty: boolean; data: AppData | null; fetchedAt?: string }> {
  if (testingMode)
    throw new Error("Google Sheets sync is disabled in testing mode.");
  const target = new URL(config.url.trim());
  if (config.key.trim()) {
    target.searchParams.set("key", config.key.trim());
  }
  const response = await fetch(target.toString(), {
    method: "GET",
    redirect: "follow",
  });
  if (!response.ok) {
    throw new Error(`Google Sheet returned HTTP ${response.status}.`);
  }
  const payload = (await response.json()) as {
    ok?: boolean;
    empty?: boolean;
    data?: unknown;
    error?: string;
    fetchedAt?: string;
  };
  if (!payload.ok) {
    throw new Error(payload.error || "Could not read from Google Sheet.");
  }
  if (payload.empty || !payload.data) {
    return {
      empty: true,
      data: null,
      ...(payload.fetchedAt ? { fetchedAt: payload.fetchedAt } : {}),
    };
  }
  return {
    empty: false,
    data: validateData(payload.data),
    ...(payload.fetchedAt ? { fetchedAt: payload.fetchedAt } : {}),
  };
}

export async function pushToSheet(
  config: SheetsSyncConfig,
  data: AppData,
): Promise<{ savedAt?: string }> {
  if (testingMode)
    throw new Error("Google Sheets sync is disabled in testing mode.");
  const response = await fetch(config.url.trim(), {
    method: "POST",
    redirect: "follow",
    // text/plain avoids CORS preflight (OPTIONS) which Google Apps Script does not handle
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      key: config.key.trim(),
      data,
      exerciseNames: exerciseNameMap,
    }),
  });
  if (!response.ok) {
    throw new Error(`Google Sheet returned HTTP ${response.status}.`);
  }
  const payload = (await response.json()) as {
    ok?: boolean;
    error?: string;
    savedAt?: string;
  };
  if (!payload.ok) {
    throw new Error(payload.error || "Could not write to Google Sheet.");
  }
  return payload.savedAt ? { savedAt: payload.savedAt } : {};
}
