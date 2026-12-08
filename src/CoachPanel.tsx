import { useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Dumbbell,
  LockKeyhole,
  Settings2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  exercises,
  localDate,
  parseDate,
  stages,
  trainingGoals,
  weekdays,
} from "./domain";
import type { CoachProfile, Exercise, Workout } from "./domain";
import {
  coachOverview,
  stageDetails,
  stageReadiness,
  strengthSchedule,
} from "./coach";
import type { CoachSession } from "./coach";

type Props = {
  profile: CoachProfile;
  workouts: Workout[];
  onExercise: (exercise: Exercise) => void;
};
const shortDate = (date: string) =>
  parseDate(date).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

function SafetyNote({ profile }: { profile: CoachProfile }) {
  return (
    <div className="coach-safety">
      <ShieldCheck size={18} />
      <p>
        {profile.diabetes
          ? "You report diabetes. Review this routine and your exercise/glucose-monitoring plan with your clinician before increasing intensity. Follow your care plan; this app never adjusts food, medication, or workouts using glucose readings. Stop if unwell and seek appropriate help."
          : "A log-based coach cannot assess your form or medical fitness. Have a qualified trainer check unfamiliar movements and follow any clinician restrictions. Stop if you have pain or feel unwell."}
      </p>
    </div>
  );
}
function MovementList({
  session,
  onExercise,
  compact = false,
}: {
  session: CoachSession;
  onExercise: Props["onExercise"];
  compact?: boolean;
}) {
  const movements =
    compact && session.kind === "strength"
      ? session.movements
          .filter((item) =>
            exercises.some(
              (exercise) =>
                exercise.id === item.exerciseId &&
                exercise.category === "Strength",
            ),
          )
          .slice(0, 3)
      : session.movements;
  return (
    <div className="coach-movements">
      {movements.map((item, index) => {
        const exercise = exercises.find(
          (exercise) => exercise.id === item.exerciseId,
        )!;
        return (
          <button
            key={item.exerciseId}
            onClick={() => onExercise(exercise)}
            className="coach-movement"
          >
            <img src={exercise.image} alt="" loading="lazy" />
            <span className="coach-movement-copy">
              <strong>
                <span>{String(index + 1).padStart(2, "0")}</span>{" "}
                {exercise.name}
              </strong>
              <b>
                {compact ? item.prescription.split(";")[0] : item.prescription}
              </b>
              {!compact && (
                <>
                  <small>{item.cue}</small>
                  {item.lastLoad && (
                    <small className="coach-last-load">{item.lastLoad}</small>
                  )}
                </>
              )}
            </span>
            <ChevronRight size={15} />
          </button>
        );
      })}
    </div>
  );
}
export function DailyCoachCard({
  profile,
  workouts,
  onExercise,
  onOpenCoach,
}: Props & { onOpenCoach: () => void }) {
  const overview = coachOverview(profile, workouts, localDate());
  return (
    <section
      className="panel plan-card coach-daily"
      aria-labelledby="daily-suggestions-title"
    >
      <div className="section-heading">
        <span className="section-eyebrow">
          <Sparkles size={16} /> YOUR TRAINING COACH
        </span>
        <span className="soft-tag">
          {stageDetails[profile.stage].name.split(" · ")[0]}
        </span>
      </div>
      <h2 id="daily-suggestions-title">
        {overview.completed
          ? "Tomorrow’s exercise suggestions"
          : "Today’s exercise suggestions"}
      </h2>
      <p>
        {overview.completed
          ? "Workout logged. No additional workout needed today."
          : `${profile.goal} · ${profile.sessionMinutes}-minute session budget`}
      </p>
      <div className="plan-status">
        <Dumbbell size={16} />
        <span>
          {overview.completed ? "Tomorrow" : "Today"} ·{" "}
          {shortDate(overview.session.date)} · {overview.session.title}
        </span>
      </div>
      <p>{overview.session.reason}</p>
      <MovementList
        session={overview.session}
        onExercise={onExercise}
        compact
      />
      {overview.nextStrength &&
        overview.nextStrength.date !== overview.session.date && (
          <button className="coach-next-strength" onClick={onOpenCoach}>
            <span>
              NEXT STRENGTH ·{" "}
              {shortDate(overview.nextStrength.date).toUpperCase()}
            </span>
            <strong>{overview.nextStrength.title}</strong>
            <small>
              {overview.nextStrength.movements
                .filter((item) =>
                  exercises.some(
                    (exercise) =>
                      exercise.id === item.exerciseId &&
                      exercise.category === "Strength",
                  ),
                )
                .map(
                  (item) =>
                    exercises.find(
                      (exercise) => exercise.id === item.exerciseId,
                    )!.name,
                )
                .join(" · ")}
            </small>
          </button>
        )}
      <p className="coach-challenge">{overview.session.challenge}</p>
      {profile.diabetes && (
        <p className="coach-mini-safety">
          Diabetes: follow your clinician’s exercise and monitoring plan. No
          glucose-based prescriptions.
        </p>
      )}
      <button className="button primary full-width" onClick={onOpenCoach}>
        Open my program & roadmap <ArrowRight size={16} />
      </button>
    </section>
  );
}

function ProfileForm({
  profile,
  onSave,
  onCancel,
}: {
  profile?: CoachProfile | undefined;
  onSave: (profile: CoachProfile) => boolean;
  onCancel?: () => void;
}) {
  const [days, setDays] = useState(profile?.days ?? [0, 2, 4]);
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!days.length) {
      setError("Choose at least one gym day.");
      return;
    }
    const form = new FormData(event.currentTarget);
    const goal = trainingGoals.find((goal) => goal === form.get("goal"));
    const experience = (["new", "returning", "experienced"] as const).find(
      (value) => value === form.get("experience"),
    );
    const challenge = (["steady", "challenging"] as const).find(
      (value) => value === form.get("challenge"),
    );
    if (!goal || !experience || !challenge) {
      setError("Choose a valid goal, experience, and coaching style.");
      return;
    }
    const next: CoachProfile = {
      goal,
      days: [...days].sort((a, b) => a - b),
      sessionMinutes: Number(form.get("sessionMinutes")),
      experience,
      challenge,
      diabetes: form.get("diabetes") === "on",
      needsReview: form.get("needsReview") === "on",
      restrictions: String(form.get("restrictions")).trim(),
      stage: profile?.stage ?? "foundation",
      stageStartedOn: profile?.stageStartedOn ?? localDate(),
    };
    if (!onSave(next))
      setError(
        "Could not save your profile. Check browser storage or restore your journal in Settings. Your entries remain here.",
      );
  }
  return (
    <form className="form coach-profile-form" onSubmit={submit}>
      <h2>
        {profile
          ? "Update your coaching profile"
          : "Build your coaching profile"}
      </h2>
      <p>
        Private on this device. No level is inferred from your weight or glucose
        readings.
      </p>
      <label>
        Main goal
        <select name="goal" defaultValue={profile?.goal ?? trainingGoals[0]}>
          {trainingGoals.map((goal) => (
            <option key={goal}>{goal}</option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend>Preferred gym days</legend>
        <div className="coach-days">
          {weekdays.map((day, index) => (
            <label key={day}>
              <input
                type="checkbox"
                checked={days.includes(index)}
                onChange={() =>
                  setDays(
                    days.includes(index)
                      ? days.filter((day) => day !== index)
                      : [...days, index],
                  )
                }
              />
              {day}
            </label>
          ))}
        </div>
        <p>
          Early stages use up to three nonconsecutive strength days. Other
          chosen days are deliberately easier.
        </p>
      </fieldset>
      <div className="form-row">
        <label>
          Session budget (minutes)
          <input
            name="sessionMinutes"
            type="number"
            min="30"
            max="120"
            step="1"
            defaultValue={profile?.sessionMinutes ?? 60}
            required
          />
        </label>
        <label>
          Prior training experience
          <select name="experience" defaultValue={profile?.experience ?? "new"}>
            <option value="new">No prior regular training</option>
            <option value="returning">Returning after a break</option>
            <option value="experienced">Previously trained consistently</option>
          </select>
        </label>
      </div>
      <label>
        Coaching style
        <select
          name="challenge"
          defaultValue={profile?.challenge ?? "challenging"}
        >
          <option value="steady">Supportive and steady</option>
          <option value="challenging">Challenging but sustainable</option>
        </select>
      </label>
      <div className="coach-checkboxes">
        <label>
          <input
            type="checkbox"
            name="diabetes"
            defaultChecked={profile?.diabetes ?? false}
          />
          Show diabetes-specific safety reminders
        </label>
        <label>
          <input
            type="checkbox"
            name="needsReview"
            defaultChecked={profile?.needsReview ?? false}
          />
          I have pain, symptoms, or exercise restrictions needing professional
          review
        </label>
      </div>
      <label>
        Trainer/clinician restrictions or movements to avoid
        <textarea
          name="restrictions"
          rows={2}
          maxLength={2000}
          defaultValue={profile?.restrictions ?? ""}
          placeholder="Optional. Do not include diagnoses or medications."
        />
      </label>
      <p>
        Free-text notes do not automatically change exercise selection. If you
        have an unresolved restriction, check “needing professional review”
        above to pause suggestions.
      </p>
      <p className="info-note">
        The starting stage is Foundation: the app has not assessed your
        technique. Higher stages require recorded feedback, readiness
        milestones, and an explicit trainer-review confirmation. These are app
        milestones, not validated fitness classifications.
      </p>
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      <div className="modal-footer">
        {onCancel && (
          <button type="button" className="button secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="button primary">
          <Check size={16} />
          Save coaching profile
        </button>
      </div>
    </form>
  );
}

export default function CoachPage({
  profile,
  workouts,
  onSave,
  onExercise,
  onLog,
}: {
  profile: CoachProfile | undefined;
  workouts: Workout[];
  onSave: (profile: CoachProfile) => boolean;
  onExercise: Props["onExercise"];
  onLog: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [trainerConfirmed, setTrainerConfirmed] = useState(false);
  const [message, setMessage] = useState("");
  if (!profile || editing)
    return (
      <section className="panel">
        <ProfileForm
          profile={profile}
          onSave={(next) => {
            const saved = onSave(next);
            if (saved) setEditing(false);
            return saved;
          }}
          {...(profile ? { onCancel: () => setEditing(false) } : {})}
        />
      </section>
    );
  const today = localDate();
  const overview = coachOverview(profile, workouts, today);
  const readiness = stageReadiness(profile, workouts, today);
  const strengthDays = strengthSchedule(profile);
  const nextStrength = overview.nextStrength;
  const stage = stageDetails[profile.stage];
  return (
    <div className="coach-page">
      <section className="panel coach-assessment">
        <span className="stat-icon purple">
          <Dumbbell size={22} />
        </span>
        <div>
          <span className="eyebrow">YOUR PROVISIONAL TRAINING STAGE</span>
          <h2>{stage.name}</h2>
          <p>
            {profile.experience === "new"
              ? `You report no prior regular training and have ${workouts.length} logged sessions. Start with technique and consistency—not maximum weights.`
              : "Your previous experience is noted, but logs cannot verify current technique or readiness. Start conservatively and review with a trainer."}
          </p>
          <p>
            <strong>{profile.goal}</strong> · {profile.days.length} preferred
            days · {strengthDays.length} planned strength days · up to{" "}
            {profile.sessionMinutes} min per visit
          </p>
        </div>
        <button
          className="button secondary small"
          onClick={() => setEditing(true)}
        >
          <Settings2 size={15} />
          Edit profile
        </button>
      </section>
      <SafetyNote profile={profile} />
      {profile.restrictions && (
        <div className="panel coach-note">
          <strong>Your recorded restrictions / notes</strong>
          <p>{profile.restrictions}</p>
        </div>
      )}
      <section className="panel coach-session">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              {overview.completed
                ? `TOMORROW’S PLAN · ${shortDate(overview.session.date).toUpperCase()}`
                : "TODAY’S PLAN"}
            </span>
            <h2>{overview.session.title}</h2>
          </div>
          <span className="soft-tag">{overview.session.kind}</span>
        </div>
        {overview.completed && (
          <p className="coach-completed">
            <Check size={16} />
            Today is logged. No extra session needed.
          </p>
        )}
        <p>{overview.session.reason}</p>
        <MovementList session={overview.session} onExercise={onExercise} />
        <p className="coach-challenge">{overview.session.challenge}</p>
        <button className="button primary" onClick={onLog}>
          Log actual workout <ArrowRight size={16} />
        </button>
        <p className="small-text">
          Plans are suggestions, not completed records. Enter the sets, weights,
          reps, or steps you actually performed.
        </p>
      </section>
      {nextStrength && nextStrength.date !== overview.session.date && (
        <section className="panel coach-session">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                NEXT STRENGTH SESSION ·{" "}
                {shortDate(nextStrength.date).toUpperCase()}
              </span>
              <h2>{nextStrength.title}</h2>
            </div>
            <Dumbbell size={20} />
          </div>
          <p>{nextStrength.reason}</p>
          <MovementList session={nextStrength} onExercise={onExercise} />
          <p className="coach-challenge">{nextStrength.challenge}</p>
        </section>
      )}
      <section className="panel coach-week">
        <h2>Your weekly structure</h2>
        <p>
          Scheduled intent, not a record of what you did. Recovery can override
          a strength day based on actual logs and feedback.
        </p>
        <div className="coach-week-grid">
          {overview.week.map((session) => (
            <div key={session.date} className={session.kind}>
              <strong>
                {weekdays[(parseDate(session.date).getDay() + 6) % 7]!.slice(
                  0,
                  3,
                )}
              </strong>
              <span>
                {session.kind === "strength"
                  ? session.title.split(" · ")[0]
                  : session.kind === "review"
                    ? "Review first"
                    : session.kind === "rest"
                      ? "Rest"
                      : "Easy / mobility"}
              </span>
              {workouts.some((workout) => workout.date === session.date) && (
                <small>Workout logged</small>
              )}
            </div>
          ))}
        </div>
      </section>
      <section className="panel coach-roadmap">
        <div className="section-heading">
          <div>
            <h2>Your roadmap: beginner to advanced+</h2>
            <p>
              Earn readiness with evidence. No automatic promotions or arbitrary
              fitness scores.
            </p>
          </div>
          <Sparkles size={20} />
        </div>
        <div className="coach-stages">
          {stages.map((id, index) => {
            const current = id === profile.stage;
            const unlocked = index < stages.indexOf(profile.stage);
            return (
              <article className={current ? "current" : ""} key={id}>
                <span className="coach-stage-icon">
                  {unlocked ? (
                    <Check size={17} />
                  ) : current ? (
                    <Dumbbell size={17} />
                  ) : (
                    <LockKeyhole size={17} />
                  )}
                </span>
                <div>
                  <h3>
                    {stageDetails[id].name}
                    {current && <span className="soft-tag">You are here</span>}
                  </h3>
                  <p>{stageDetails[id].focus}</p>
                  <small>
                    {stageDetails[id].sets} working sets ·{" "}
                    {stageDetails[id].reps} reps ·{" "}
                    {stageDetails[id].strengthDays} strength days maximum
                    {stageDetails[id].sessions > 0
                      ? ` · Before next-stage review: ${stageDetails[id].sessions} reviewed strength days across at least ${stageDetails[id].weeks} weeks in this stage`
                      : " · In-person specialist programming required"}
                  </small>
                </div>
              </article>
            );
          })}
        </div>
        <div className="coach-readiness">
          <h3>Current readiness evidence</h3>
          <p>
            {readiness.reviewedDays} / {readiness.requiredDays || "—"} reviewed
            strength days · {readiness.elapsedWeeks} /{" "}
            {readiness.requiredWeeks || "—"} weeks in this stage
          </p>
          <p>
            A reviewed day needs logged strength work, confident form, effort at
            or below 7/10, and feeling recovered. Unrated workouts do not count
            as readiness evidence. Pain or feeling unwell blocks advancement.
          </p>
          {readiness.next && (
            <>
              <label className="coach-confirm">
                <input
                  type="checkbox"
                  checked={trainerConfirmed}
                  onChange={(event) =>
                    setTrainerConfirmed(event.target.checked)
                  }
                />
                I have reviewed my technique and next-stage readiness with a
                qualified trainer, and followed any clinician exercise
                restrictions.
              </label>
              <button
                className="button secondary"
                disabled={!readiness.eligible || !trainerConfirmed}
                onClick={() => {
                  if (
                    !readiness.eligible ||
                    !trainerConfirmed ||
                    !readiness.next
                  )
                    return;
                  if (
                    onSave({
                      ...profile,
                      stage: readiness.next,
                      stageStartedOn: today,
                    })
                  ) {
                    setTrainerConfirmed(false);
                    setMessage(
                      "Stage updated after your explicit readiness review.",
                    );
                  } else
                    setMessage(
                      "Could not save the stage change. Your current stage is unchanged.",
                    );
                }}
              >
                Move to {stageDetails[readiness.next].name.split(" · ")[0]}
              </button>
            </>
          )}
          {!readiness.eligible && readiness.next && (
            <p className="small-text">
              Keep practicing and collect feedback. Meeting these milestones
              only makes a review available; it does not prove advanced ability.
            </p>
          )}
          {message && <p role="status">{message}</p>}
        </div>
      </section>
      <section className="panel coach-progression">
        <h2>How your coach pushes you</h2>
        <div className="guidance-grid">
          <div>
            <h3>1. Own the movement</h3>
            <p>
              Controlled reps, a stable setup, and honest feedback come before
              more weight. Stop a set when form breaks—not after.
            </p>
          </div>
          <div>
            <h3>2. Earn the next rep</h3>
            <p>
              Repeat a comfortable load until you reach the top of the rep range
              across your work sets with good form and reps in reserve. Then ask
              your trainer about the smallest suitable load increase.
            </p>
          </div>
          <div>
            <h3>3. Recover and report</h3>
            <p>
              Log effort, technique confidence, and symptoms after each session.
              No guilt for rest days. Never “make up” missed sessions by
              doubling work.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
