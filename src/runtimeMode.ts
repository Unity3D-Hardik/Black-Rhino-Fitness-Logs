import { storageKey } from "./domain";

export const testingMode =
  new URLSearchParams(window.location.search).get("mode") === "test";
export const journalStorageKey = testingMode
  ? "form-journal-test-v1"
  : storageKey;

export function switchTestingMode(): void {
  const url = new URL(window.location.href);
  if (testingMode) url.searchParams.delete("mode");
  else url.searchParams.set("mode", "test");
  url.searchParams.delete("sheet");
  window.location.assign(url.toString());
}
