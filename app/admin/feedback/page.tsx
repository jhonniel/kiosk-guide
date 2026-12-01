import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/admin-page-auth";
import { FeedbackEmoji } from "@/components/kiosk/feedback-emoji";
import {
  FEEDBACK_QUESTION_IDS,
  FEEDBACK_QUESTIONS,
  averageFeedbackScore,
  feedbackScoreLabelEn,
  parseFeedbackAnswers,
} from "@/features/feedback/questions";
import { cn } from "@/lib/utils";
import { formatManilaDateTime } from "@/features/analytics/range";
import { AdminPage, AdminPageHeader } from "@/components/admin/admin-page";

function average(values: number[]) {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function ScoreChip({ score }: { score: number | undefined }) {
  if (score == null) return <span className="text-gray-300">—</span>;
  return (
    <span className="inline-flex items-center gap-1.5" title={feedbackScoreLabelEn(score)}>
      <FeedbackEmoji value={score} className="h-6 w-6" />
      <span className="font-semibold text-kiosk-navy">{score}</span>
    </span>
  );
}

export default async function AdminFeedbackPage() {
  await requireAdminPage("manage_feedback");
  const items = await db.feedback.findMany({ orderBy: { createdAt: "desc" } });

  const rows = items.map((item) => {
    const scores = parseFeedbackAnswers(item.answers);
    const surveyOverall = averageFeedbackScore(scores);
    return {
      ...item,
      scores,
      /** Prefer stored rating; fall back to average of the 5 answers. */
      overall: item.rating ?? surveyOverall ?? undefined,
    };
  });

  const surveyed = rows.filter((row) => Object.keys(row.scores).length > 0);
  const questionAverages = FEEDBACK_QUESTIONS.map((question) => ({
    question,
    value: average(
      surveyed
        .map((row) => row.scores[question.id])
        .filter((score): score is number => typeof score === "number")
    ),
  }));

  const overallScores = rows
    .map((row) => row.overall)
    .filter((score): score is number => typeof score === "number");
  const overallAverage = average(overallScores);

  /** Average across every answered survey question (true overall experience). */
  const allQuestionScores = surveyed.flatMap((row) =>
    FEEDBACK_QUESTION_IDS.map((id) => row.scores[id]).filter(
      (score): score is number => typeof score === "number"
    )
  );
  const experienceAverage = average(allQuestionScores) ?? overallAverage;

  const distribution = [5, 4, 3, 2, 1].map((score) => {
    const count = overallScores.filter((value) => Math.round(value) === score).length;
    return {
      score,
      count,
      percent: overallScores.length ? (count / overallScores.length) * 100 : 0,
    };
  });
  const positiveCount = overallScores.filter((score) => score >= 4).length;
  const positivePercent = overallScores.length ? (positiveCount / overallScores.length) * 100 : null;

  return (
    <AdminPage>
      <AdminPageHeader
        title="Feedback"
        description="Overall kiosk experience and per-question survey results. Times are Philippine time."
      />

      {/* Overall summary — first thing admins see */}
      <div className="rounded-xl border bg-gradient-to-br from-kiosk-navy to-slate-800 p-6 text-white shadow-sm">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            {experienceAverage != null ? (
              <FeedbackEmoji value={experienceAverage} className="h-20 w-20 shrink-0 drop-shadow" />
            ) : null}
            <div>
              <p className="text-sm font-medium uppercase tracking-wide text-white/70">Overall experience</p>
              <p className="mt-1 text-5xl font-bold tabular-nums">
                {experienceAverage != null ? experienceAverage.toFixed(1) : "—"}
                <span className="text-xl font-medium text-white/50"> / 5</span>
              </p>
              {experienceAverage != null ? (
                <p className="mt-1 text-base text-kiosk-green">{feedbackScoreLabelEn(experienceAverage)}</p>
              ) : (
                <p className="mt-1 text-sm text-white/50">No ratings yet</p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 sm:min-w-[280px]">
            <div className="rounded-lg bg-white/10 px-3 py-3 text-center backdrop-blur">
              <p className="text-2xl font-bold tabular-nums">{rows.length}</p>
              <p className="text-[11px] text-white/60">Responses</p>
            </div>
            <div className="rounded-lg bg-white/10 px-3 py-3 text-center backdrop-blur">
              <p className="text-2xl font-bold tabular-nums">{surveyed.length}</p>
              <p className="text-[11px] text-white/60">Surveys</p>
            </div>
            <div className="rounded-lg bg-white/10 px-3 py-3 text-center backdrop-blur">
              <p className="text-2xl font-bold tabular-nums">
                {positivePercent != null ? `${Math.round(positivePercent)}%` : "—"}
              </p>
              <p className="text-[11px] text-white/60">Good+</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-semibold text-kiosk-navy">Overall rating breakdown</h2>
          {overallScores.length === 0 ? (
            <p className="text-sm text-gray-400">No overall ratings yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {distribution.map(({ score, count, percent }) => (
                <li key={score} className="flex items-center gap-3">
                  <div className="flex w-28 shrink-0 items-center gap-2">
                    <FeedbackEmoji value={score} className="h-6 w-6" />
                    <span className="text-xs text-gray-600">{feedbackScoreLabelEn(score)}</span>
                  </div>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-kiosk-green"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <div className="w-16 shrink-0 text-right text-sm tabular-nums text-gray-600">
                    {count} <span className="text-xs text-gray-400">({Math.round(percent)}%)</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-semibold text-kiosk-navy">Average per question</h2>
          <ul className="space-y-3">
            {questionAverages.map(({ question, value }) => (
              <li key={question.id} className="flex items-center gap-3">
                <div className="w-40 shrink-0 text-sm text-gray-700 sm:w-48">{question.short}</div>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-orange-500 via-yellow-400 to-green-500"
                    style={{ width: value != null ? `${((value - 1) / 4) * 100}%` : "0%" }}
                  />
                </div>
                <div className="flex w-20 shrink-0 items-center justify-end gap-1.5 sm:w-24">
                  {value != null ? (
                    <>
                      <FeedbackEmoji value={value} className="h-6 w-6" />
                      <span className="text-sm font-semibold tabular-nums text-kiosk-navy">
                        {value.toFixed(1)}
                      </span>
                    </>
                  ) : (
                    <span className="text-sm text-gray-300">No data</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Date</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Name</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Overall</th>
              {FEEDBACK_QUESTIONS.map((question) => (
                <th key={question.id} className="px-4 py-3 text-left font-semibold text-gray-600">
                  {question.short}
                </th>
              ))}
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Comment</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={FEEDBACK_QUESTIONS.length + 4} className="px-4 py-8 text-center text-gray-400">
                  No feedback yet.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="border-b align-top last:border-0 hover:bg-gray-50">
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                    {formatManilaDateTime(row.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    {row.name || <span className="text-gray-400">Anonymous</span>}
                    {row.email ? <div className="text-xs text-gray-400">{row.email}</div> : null}
                  </td>
                  <td className="px-4 py-3">
                    <ScoreChip score={row.overall} />
                  </td>
                  {FEEDBACK_QUESTIONS.map((question) => (
                    <td key={question.id} className="px-4 py-3">
                      <ScoreChip score={row.scores[question.id]} />
                    </td>
                  ))}
                  <td className={cn("max-w-sm px-4 py-3", !row.message && "text-gray-300")}>
                    {row.message || "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminPage>
  );
}
