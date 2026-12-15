import { SSC_SUBJECTS, getSyllabus, syllabusTopicCount } from "./studyUtils.js";

/**
 * Calculates subject completion percentages and statistics from app state
 * @param {Record<string, any>} state 
 * @returns {Record<string, any>}
 */
export function computeSubjectCompletion(state = {}) {
  const syllabusProgress = state.ssc_syllabus || {};
  const customSyllabus = state.ssc_custom_syllabus_v1 || state.ssc_custom_syllabus || {};
  const customSubjects = state.ssc_custom_subjects_v1 || state.ssc_custom_subjects || [];

  const allSubjects = [
    ...SSC_SUBJECTS,
    ...(Array.isArray(customSubjects) ? customSubjects : []),
  ];

  const subjectResults = {};
  let totalAllTopics = 0;
  let totalAllChecked = 0;

  for (const sub of allSubjects) {
    let subTopics = [];
    if (customSyllabus && customSyllabus[sub.id]) {
      subTopics = customSyllabus[sub.id];
    } else {
      subTopics = getSyllabus(sub.id) || [];
    }

    let subTotalCount = 0;
    let subCheckedCount = 0;

    for (const heading of subTopics) {
      const headingTopics = Array.isArray(heading.topics) ? heading.topics : [];
      for (const topic of headingTopics) {
        subTotalCount++;
        const topicId = `${sub.id}_${topic}`.toLowerCase().replace(/[^a-z0-9]/g, "_");
        if (syllabusProgress[topicId] || syllabusProgress[topic]) {
          subCheckedCount++;
        }
      }
    }

    // If no headings found, fallback to standard count
    if (subTotalCount === 0) {
      subTotalCount = syllabusTopicCount(sub.id) || 30;
    }

    const percentage = subTotalCount > 0 ? Math.round((subCheckedCount / subTotalCount) * 100) : 0;
    subjectResults[sub.id] = {
      name: sub.name || sub.id,
      checkedCount: subCheckedCount,
      totalCount: subTotalCount,
      percentage: Math.min(percentage, 100),
    };

    totalAllTopics += subTotalCount;
    totalAllChecked += subCheckedCount;
  }

  const overallPercentage = totalAllTopics > 0 ? Math.round((totalAllChecked / totalAllTopics) * 100) : 0;

  return {
    overallPercentage: Math.min(overallPercentage, 100),
    totalTopics: totalAllTopics,
    completedTopics: totalAllChecked,
    subjects: subjectResults,
  };
}

/**
 * Calculates quiz and mock test scores summary
 * @param {Record<string, any>} state 
 * @returns {Record<string, any>}
 */
export function computeQuizScores(state = {}) {
  const mocks = Array.isArray(state.ssc_mocks) ? state.ssc_mocks : [];
  const mockResultsV2 = Array.isArray(state.ssc_mock_results_v2) ? state.ssc_mock_results_v2 : [];
  const fullMockV2 = Array.isArray(state.ssc_full_mock_v2) ? state.ssc_full_mock_v2 : [];
  const allQuizDrafts = Array.isArray(state.ssc_all_quiz_drafts) ? state.ssc_all_quiz_drafts : [];

  const combinedTests = [...mockResultsV2, ...mocks, ...fullMockV2];
  const totalAttempts = combinedTests.length;

  let totalScore = 0;
  let maxScore = 0;
  let totalQuestionsAttempted = 0;
  let totalCorrect = 0;

  for (const test of combinedTests) {
    const score = Number(test.score || test.totalScore || test.marks || 0);
    const total = Number(test.totalQuestions || test.maxMarks || 100);
    const correct = Number(test.correctCount || test.correct || 0);

    totalScore += score;
    if (score > maxScore) maxScore = score;
    totalQuestionsAttempted += total;
    totalCorrect += correct;
  }

  const averageScore = totalAttempts > 0 ? Math.round((totalScore / totalAttempts) * 10) / 10 : 0;
  const overallAccuracy = totalQuestionsAttempted > 0 ? Math.round((totalCorrect / totalQuestionsAttempted) * 100) : 0;

  return {
    totalAttempts,
    averageScore,
    highestScore: maxScore,
    totalQuestionsAttempted,
    totalCorrect,
    overallAccuracy,
    activeDraftsCount: allQuizDrafts.length,
    recentTests: combinedTests.slice(-10).map((t) => ({
      id: t.id || t.testId || Date.now().toString(),
      title: t.title || t.subject || "Quiz / Mock",
      score: t.score || t.totalScore || 0,
      total: t.totalQuestions || t.maxMarks || 0,
      date: t.date || t.timestamp || new Date().toISOString(),
    })),
  };
}

/**
 * Calculates study statistics and sessions summary
 * @param {Record<string, any>} state 
 * @returns {Record<string, any>}
 */
export function computeStudyStatistics(state = {}) {
  const sessions = Array.isArray(state.ssc_sessions) ? state.ssc_sessions : [];
  const tasks = Array.isArray(state.ssc_tasks) ? state.ssc_tasks : [];
  const streakLog = state.ssc_streak_log || {};
  const calcStats = state.ssc_calc_stats_v1 || {};

  let totalDurationMinutes = 0;
  for (const sess of sessions) {
    totalDurationMinutes += Number(sess.duration || sess.minutes || 0);
  }

  const completedTasks = tasks.filter((t) => t.status === "completed" || t.done).length;

  return {
    totalStudyMinutes: totalDurationMinutes,
    totalStudyHours: Math.round((totalDurationMinutes / 60) * 10) / 10,
    totalSessionsCount: sessions.length,
    completedTasksCount: completedTasks,
    totalTasksCount: tasks.length,
    currentStreakDays: Object.keys(streakLog).length,
    speedMathDrillsCount: Number(calcStats.totalDrills || calcStats.count || 0),
    lastActivity: new Date().toISOString(),
  };
}
