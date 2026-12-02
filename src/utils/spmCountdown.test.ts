import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_SPM_PAPERS,
  SPM_EXAM_DAYS,
  SPM_SUBJECTS,
} from '../data/spmSchedule';
import {
  filterExamDays,
  getCountdownSummary,
  getPaperStatus,
  splitDurationMs,
} from './spmCountdown';

test('SPM 2026 schedule matches 9 subjects, 9 exam days, and 19 papers', () => {
  assert.equal(SPM_SUBJECTS.length, 9);
  assert.equal(SPM_EXAM_DAYS.length, 9);
  assert.equal(ALL_SPM_PAPERS.length, 19);

  const restDays = SPM_EXAM_DAYS.filter((d) => d.restDaysBefore > 0).map(
    (d) => d.restDaysBefore
  );
  assert.deepEqual(restDays, [3, 1, 11, 1]);
});

test('splitDurationMs decomposes milliseconds accurately', () => {
  const twoDaysThreeHours =
    2 * 86400 * 1000 + 3 * 3600 * 1000 + 14 * 60 * 1000 + 9 * 1000;
  const result = splitDurationMs(twoDaysThreeHours);
  assert.equal(result.days, 2);
  assert.equal(result.hours, 3);
  assert.equal(result.minutes, 14);
  assert.equal(result.seconds, 9);
});

test('getCountdownSummary selects Biologi Kertas 1 on Dec 2 morning MYT', () => {
  // 2026-12-01T17:31:13-08:00 corresponds to 2026-12-02T09:31:13+08:00?
  // Wait: let's test before Biologi Kertas 1: 2026-12-02T06:15:00+08:00
  const beforeBioMs = Date.parse('2026-12-02T06:15:00+08:00');
  const summary = getCountdownSummary(beforeBioMs);

  assert.equal(summary.targetPaper?.code, '4551/1');
  assert.equal(summary.targetStatus, 'upcoming');
  assert.equal(summary.breakdown.days, 0);
  assert.equal(summary.breakdown.hours, 2);
  assert.equal(summary.breakdown.minutes, 0);
  assert.equal(summary.completedCount, 11);
  assert.equal(summary.upcomingCount, 8);
  assert.equal(summary.remainingExamDays, 4);
});

test('getCountdownSummary handles in-progress paper and pinned paper', () => {
  const duringBio1Ms = Date.parse('2026-12-02T08:45:00+08:00');
  const activePaper = ALL_SPM_PAPERS.find((p) => p.code === '4551/1')!;
  assert.equal(getPaperStatus(activePaper, duringBio1Ms), 'in-progress');

  const liveSummary = getCountdownSummary(duringBio1Ms);
  assert.equal(liveSummary.targetPaper?.code, '4551/1');
  assert.equal(liveSummary.targetStatus, 'in-progress');
  assert.equal(liveSummary.breakdown.minutes, 45);

  const pinnedSummary = getCountdownSummary(duringBio1Ms, '3472-2');
  assert.equal(pinnedSummary.targetPaper?.code, '3472/2');
  assert.equal(pinnedSummary.targetStatus, 'upcoming');
});

test('getCountdownSummary handles post-exam completion cleanly', () => {
  const afterAllMs = Date.parse('2026-12-20T12:00:00+08:00');
  const summary = getCountdownSummary(afterAllMs);
  assert.equal(summary.targetPaper, null);
  assert.equal(summary.targetStatus, 'all-completed');
  assert.equal(summary.completedCount, 19);
  assert.equal(summary.progressPercent, 100);
});

test('filterExamDays filters by status and subject accurately', () => {
  const midExamMs = Date.parse('2026-12-02T06:00:00+08:00');
  const upcomingDays = filterExamDays(SPM_EXAM_DAYS, midExamMs, 'upcoming', 'all');
  assert.equal(upcomingDays.length, 4);

  const completedDays = filterExamDays(SPM_EXAM_DAYS, midExamMs, 'completed', 'all');
  assert.equal(completedDays.length, 5);

  const physicsDays = filterExamDays(SPM_EXAM_DAYS, midExamMs, 'all', 'fiz');
  assert.equal(physicsDays.length, 1);
  assert.equal(physicsDays[0].papers.length, 2);
});
