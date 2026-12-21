import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createContext, runInContext } from "node:vm";
import { initialData } from "../src/domain.ts";

test("Apps Script round-trips exercise times and reads legacy ten-column sheets", () => {
  class Sheet {
    rows: unknown[][] = [];
    columns = 10;
    getLastRow() {
      return this.rows.length;
    }
    getLastColumn() {
      return Math.max(0, ...this.rows.map((row) => row.length));
    }
    getMaxColumns() {
      return this.columns;
    }
    insertColumnsAfter(_after: number, count: number) {
      this.columns += count;
    }
    setFrozenRows() {}
    clearContents() {
      this.rows = [];
    }
    getRange(row: number, col: number, height: number, width: number) {
      return {
        setValues: (values: unknown[][]) => {
          for (let r = 0; r < height; r++) {
            this.rows[row - 1 + r] ??= [];
            for (let c = 0; c < width; c++)
              this.rows[row - 1 + r]![col - 1 + c] = values[r]![c];
          }
        },
        getValues: () =>
          Array.from({ length: height }, (_, r) =>
            Array.from(
              { length: width },
              (_, c) => this.rows[row - 1 + r]?.[col - 1 + c] ?? "",
            ),
          ),
        setFontWeight() {},
        setNumberFormat() {},
      };
    }
  }
  const sheets = new Map<string, Sheet>();
  const spreadsheet = {
    getSpreadsheetTimeZone: () => "UTC",
    getSheetByName: (name: string) => sheets.get(name) ?? null,
    insertSheet: (name: string) => {
      const sheet = new Sheet();
      sheets.set(name, sheet);
      return sheet;
    },
  };
  const data = initialData();
  Object.assign(data.workouts[0]!.entries[0]!, {
    start: "08:00",
    end: "08:10",
    liveId: "test-entry",
  });
  const context = createContext({
    SpreadsheetApp: { getActiveSpreadsheet: () => spreadsheet },
    Session: { getScriptTimeZone: () => "UTC" },
    payload: data,
  });
  runInContext(
    readFileSync(join("google-apps-script", "Code.gs"), "utf8"),
    context,
  );
  runInContext("writeAllData_(payload, {})", context);
  const roundTrip = JSON.parse(
    JSON.stringify(runInContext("readAllData_().data", context)),
  );
  assert.deepEqual(
    roundTrip.workouts[0].entries[0],
    data.workouts[0]!.entries[0],
  );
  const entrySheet = sheets.get("WorkoutEntries")!;
  assert.equal(entrySheet.columns, 13);
  entrySheet.rows = entrySheet.rows.map((row) => row.slice(0, 10));
  const legacy = JSON.parse(
    JSON.stringify(runInContext("readAllData_().data", context)),
  );
  assert.equal(legacy.workouts[0].entries[0].minutes, 10);
  assert.equal(legacy.workouts[0].entries[0].start, undefined);
});
