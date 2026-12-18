/**
 * Google Apps Script backend for Form — Personal Fitness Journal.
 *
 * Setup:
 * 1. Open your Google Sheet:
 *    https://docs.google.com/spreadsheets/d/197t39xt5vxmElAnKr96oIDPTzr8TdUlbDA_eE8--tv8/edit
 * 2. Click Extensions -> Apps Script.
 * 3. Replace the contents of Code.gs with this file and save.
 * 4. Optional: Set SYNC_KEY below to a private passcode (must match Settings in the app).
 * 5. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Copy the Web App URL (ending in /exec) and paste it into
 *    Settings & backups -> Google Sheets Sync in the app.
 */

const SPREADSHEET_ID = "197t39xt5vxmElAnKr96oIDPTzr8TdUlbDA_eE8--tv8";
const SYNC_KEY = ""; // Optional: set a private passcode here, e.g. "my-secret-pin"

const SHEET_NAMES = {
  workouts: "Workouts",
  entries: "WorkoutEntries",
  health: "Health",
  coach: "CoachProfile",
};

function getSpreadsheet_() {
  return (
    SpreadsheetApp.getActiveSpreadsheet() ||
    SpreadsheetApp.openById(SPREADSHEET_ID)
  );
}

function getExpectedKey_() {
  const propKey =
    PropertiesService.getScriptProperties().getProperty("SYNC_KEY");
  return (propKey || SYNC_KEY || "").trim();
}

function isAuthorized_(providedKey) {
  const expected = getExpectedKey_();
  if (!expected) return true;
  return String(providedKey || "").trim() === expected;
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function formatDateCell_(value, tz) {
  if (value instanceof Date) {
    return Utilities.formatDate(value, tz, "yyyy-MM-dd");
  }
  return String(value || "").trim();
}

function formatTimeCell_(value, tz) {
  if (value instanceof Date) {
    return Utilities.formatDate(value, tz, "HH:mm");
  }
  return String(value || "").trim();
}

function ensureSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  }
  return sheet;
}

function readAllData_() {
  const ss = getSpreadsheet_();
  const tz =
    ss.getSpreadsheetTimeZone() || Session.getScriptTimeZone() || "UTC";

  const workoutsSheet = ss.getSheetByName(SHEET_NAMES.workouts);
  const entriesSheet = ss.getSheetByName(SHEET_NAMES.entries);
  const healthSheet = ss.getSheetByName(SHEET_NAMES.health);
  const coachSheet = ss.getSheetByName(SHEET_NAMES.coach);

  if (!workoutsSheet && !entriesSheet && !healthSheet && !coachSheet) {
    return { empty: true, data: null };
  }

  const entriesByWorkout = {};
  if (entriesSheet && entriesSheet.getLastRow() > 1) {
    const rows = entriesSheet
      .getRange(
        2, 1, entriesSheet.getLastRow() - 1,
        Math.max(10, Math.min(13, entriesSheet.getLastColumn()))
      )
      .getValues();
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const workoutId = String(row[0] || "").trim();
      const exerciseId = String(row[3] || "").trim();
      if (!workoutId || !exerciseId) continue;
      if (!entriesByWorkout[workoutId]) entriesByWorkout[workoutId] = [];
      const entry = {
        exerciseId: exerciseId,
        minutes: Number(row[5] || 0),
        sets: Number(row[6] || 0),
        reps: Number(row[7] || 0),
        weight: Number(row[8] || 0),
      };
      const stepsVal = row[9];
      if (
        stepsVal !== "" &&
        stepsVal !== null &&
        stepsVal !== undefined &&
        Number(stepsVal) > 0
      ) {
        entry.steps = Number(stepsVal);
      }
      if (row[10]) entry.start = formatTimeCell_(row[10], tz);
      if (row[11]) entry.end = formatTimeCell_(row[11], tz);
      if (row[12]) entry.liveId = String(row[12]).trim();
      entriesByWorkout[workoutId].push(entry);
    }
  }

  const workouts = [];
  if (workoutsSheet && workoutsSheet.getLastRow() > 1) {
    const rows = workoutsSheet
      .getRange(2, 1, workoutsSheet.getLastRow() - 1, 10)
      .getValues();
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const id = String(row[0] || "").trim();
      if (!id) continue;
      const workout = {
        id: id,
        date: formatDateCell_(row[1], tz),
        title: String(row[2] || "").trim(),
        start: formatTimeCell_(row[3], tz),
        end: formatTimeCell_(row[4], tz),
        notes: String(row[5] || ""),
        entries: entriesByWorkout[id] || [],
      };
      const coachingStage = String(row[6] || "").trim();
      if (coachingStage) {
        workout.coachingStage = coachingStage;
      }
      const effort = row[7];
      const technique = String(row[8] || "").trim();
      const recovery = String(row[9] || "").trim();
      if (effort !== "" && effort !== null && technique && recovery) {
        workout.feedback = {
          effort: Number(effort),
          technique: technique,
          recovery: recovery,
        };
      }
      workouts.push(workout);
    }
  }

  const health = [];
  if (healthSheet && healthSheet.getLastRow() > 1) {
    const rows = healthSheet
      .getRange(2, 1, healthSheet.getLastRow() - 1, 7)
      .getValues();
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const id = String(row[0] || "").trim();
      if (!id) continue;
      health.push({
        id: id,
        date: formatDateCell_(row[1], tz),
        time: formatTimeCell_(row[2], tz),
        kind: String(row[3] || "").trim(),
        value: Number(row[4]),
        context: String(row[5] || ""),
        notes: String(row[6] || ""),
      });
    }
  }

  let coach = undefined;
  if (coachSheet && coachSheet.getLastRow() > 1) {
    const row = coachSheet.getRange(2, 1, 1, 10).getValues()[0];
    if (String(row[0] || "").trim()) {
      coach = {
        goal: String(row[0]).trim(),
        days: String(row[1] || "")
          .split(",")
          .map(function (d) {
            return Number(d.trim());
          })
          .filter(function (d) {
            return !isNaN(d);
          }),
        sessionMinutes: Number(row[2]),
        experience: String(row[3] || "").trim(),
        challenge: String(row[4] || "").trim(),
        diabetes: row[5] === true || String(row[5]).toLowerCase() === "true",
        needsReview: row[6] === true || String(row[6]).toLowerCase() === "true",
        restrictions: String(row[7] || ""),
        stage: String(row[8] || "foundation").trim(),
        stageStartedOn: formatDateCell_(row[9], tz),
      };
    }
  }

  if (workouts.length === 0 && health.length === 0 && !coach) {
    return { empty: true, data: null };
  }

  const data = {
    version: 1,
    workouts: workouts,
    health: health,
  };
  if (coach) {
    data.coach = coach;
  }
  return { empty: false, data: data };
}

function writeSheetRows_(sheet, headers, rows, textColumns) {
  if (sheet.getMaxColumns() < headers.length) {
    sheet.insertColumnsAfter(
      sheet.getMaxColumns(),
      headers.length - sheet.getMaxColumns()
    );
  }
  sheet.clearContents();
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  if (rows.length > 0) {
    if (textColumns && textColumns.length > 0) {
      for (let i = 0; i < textColumns.length; i++) {
        sheet.getRange(2, textColumns[i], rows.length, 1).setNumberFormat("@");
      }
    }
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }
}

function writeAllData_(data, exerciseNames) {
  const ss = getSpreadsheet_();

  const workoutsHeaders = [
    "id",
    "date",
    "title",
    "start",
    "end",
    "notes",
    "coachingStage",
    "effort",
    "technique",
    "recovery",
  ];
  const entriesHeaders = [
    "workoutId",
    "date",
    "title",
    "exerciseId",
    "exerciseName",
    "minutes",
    "sets",
    "reps",
    "weight",
    "steps",
    "start",
    "end",
    "liveId",
  ];
  const healthHeaders = [
    "id",
    "date",
    "time",
    "kind",
    "value",
    "context",
    "notes",
  ];
  const coachHeaders = [
    "goal",
    "days",
    "sessionMinutes",
    "experience",
    "challenge",
    "diabetes",
    "needsReview",
    "restrictions",
    "stage",
    "stageStartedOn",
  ];

  const workoutsSheet = ensureSheet_(ss, SHEET_NAMES.workouts, workoutsHeaders);
  const entriesSheet = ensureSheet_(ss, SHEET_NAMES.entries, entriesHeaders);
  const healthSheet = ensureSheet_(ss, SHEET_NAMES.health, healthHeaders);
  const coachSheet = ensureSheet_(ss, SHEET_NAMES.coach, coachHeaders);

  const workoutRows = [];
  const entryRows = [];
  const workouts = data.workouts || [];
  for (let i = 0; i < workouts.length; i++) {
    const w = workouts[i];
    workoutRows.push([
      w.id,
      w.date,
      w.title,
      w.start,
      w.end,
      w.notes || "",
      w.coachingStage || "",
      w.feedback ? w.feedback.effort : "",
      w.feedback ? w.feedback.technique : "",
      w.feedback ? w.feedback.recovery : "",
    ]);
    const entries = w.entries || [];
    for (let j = 0; j < entries.length; j++) {
      const e = entries[j];
      entryRows.push([
        w.id,
        w.date,
        w.title,
        e.exerciseId,
        (exerciseNames && exerciseNames[e.exerciseId]) || e.exerciseId,
        e.minutes || 0,
        e.sets || 0,
        e.reps || 0,
        e.weight || 0,
        e.steps || "",
        e.start || "",
        e.end || "",
        e.liveId || "",
      ]);
    }
  }

  const healthRows = (data.health || []).map(function (h) {
    return [
      h.id,
      h.date,
      h.time,
      h.kind,
      h.value,
      h.context || "",
      h.notes || "",
    ];
  });

  const coachRows = data.coach
    ? [
        [
          data.coach.goal,
          (data.coach.days || []).join(","),
          data.coach.sessionMinutes,
          data.coach.experience,
          data.coach.challenge,
          Boolean(data.coach.diabetes),
          Boolean(data.coach.needsReview),
          data.coach.restrictions || "",
          data.coach.stage,
          data.coach.stageStartedOn,
        ],
      ]
    : [];

  // Format date/time/id columns as plain text (@) so Sheets preserves YYYY-MM-DD and HH:mm
  writeSheetRows_(workoutsSheet, workoutsHeaders, workoutRows, [1, 2, 4, 5]);
  writeSheetRows_(entriesSheet, entriesHeaders, entryRows, [1, 2, 4, 11, 12, 13]);
  writeSheetRows_(healthSheet, healthHeaders, healthRows, [1, 2, 3]);
  writeSheetRows_(coachSheet, coachHeaders, coachRows, [2, 10]);
}

function doGet(e) {
  try {
    const key = e && e.parameter ? e.parameter.key : "";
    if (!isAuthorized_(key)) {
      return jsonResponse_({ ok: false, error: "Invalid sync key." });
    }
    const result = readAllData_();
    return jsonResponse_({
      ok: true,
      empty: result.empty,
      data: result.data,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const body = JSON.parse(e.postData.contents);
    if (!isAuthorized_(body.key)) {
      return jsonResponse_({ ok: false, error: "Invalid sync key." });
    }
    if (
      !body.data ||
      body.data.version !== 1 ||
      !Array.isArray(body.data.workouts)
    ) {
      return jsonResponse_({ ok: false, error: "Invalid journal payload." });
    }
    writeAllData_(body.data, body.exerciseNames || {});
    return jsonResponse_({
      ok: true,
      savedAt: new Date().toISOString(),
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  } finally {
    lock.releaseLock();
  }
}
