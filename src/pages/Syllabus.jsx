import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronDown, CheckCircle2, RefreshCw, Clock, ArrowLeft, ListChecks, Pencil, Plus } from "lucide-react";
import { getSubjectById, getSyllabus, syllabusTopicId, syllabusTopicCount, formatHours, getColor, loadCustomSyllabusFromStorage } from "@/lib/studyUtils";
import { getSyllabusProgress, setSyllabusTopic, getSessions, getMocks, getPausedQuizByTopic, getQuizDraftsByTopic } from "@/lib/storage";
import { TopicRow } from "@/components/TopicRow";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { SyllabusEditor } from "@/components/SyllabusEditor";
import { SubjectCardDetail } from "@/components/SubjectCardDetail";
import { DeletedItemsModal } from "@/components/DeletedItemsModal";
import { ensureSubjectBankLoaded, getHeadingQuestionCount, getTopicQuestionCount } from "@/data/defaultTopicQuizzes";
import { buildCompletedQuizMap, lookupCompletedQuiz } from "@/utils/quizLogHydrator";

const PAGE_SIZE = 20;

function toRomanNumeral(num) {
  if (!num || num <= 0) return "I";
  const lookup = [
    { value: 1000, symbol: "M" },
    { value: 900, symbol: "CM" },
    { value: 500, symbol: "D" },
    { value: 400, symbol: "CD" },
    { value: 100, symbol: "C" },
    { value: 90, symbol: "XC" },
    { value: 50, symbol: "L" },
    { value: 40, symbol: "XL" },
    { value: 10, symbol: "X" },
    { value: 9, symbol: "IX" },
    { value: 5, symbol: "V" },
    { value: 4, symbol: "IV" },
    { value: 1, symbol: "I" },
  ];
  let roman = "";
  for (const { value, symbol } of lookup) {
    while (num >= value) {
      roman += symbol;
      num -= value;
    }
  }
  return roman || "I";
}

function cleanHeadingTitle(rawTitle = "") {
  return String(rawTitle || "").replace(/^[IVXLCDM]+\.\s*/i, "").trim();
}

export default function Syllabus() {
  const { subjectId } = useParams();
  const subject = getSubjectById(subjectId);
  const [syllabus, setSyllabus] = useState(() => getSyllabus(subjectId));
  const [progress, setProgress] = useState(() => getSyllabusProgress("cgl"));
  const [open, setOpen] = useState({});
  const [visibleLimits, setVisibleLimits] = useState({});
  const [celebrate, setCelebrate] = useState(null);
  const [editing, setEditing] = useState(null); // null | heading | "new"
  const [detailType, setDetailType] = useState(null);
  const [sessions, setSessions] = useState(() => getSessions());
  const [trashOpen, setTrashOpen] = useState(false);
  const [metaVersion, setMetaVersion] = useState(0);

  const reconcileProgressWithMocks = useCallback((curSyl, rawProgress) => {
    const merged = { ...(rawProgress || {}) };
    if (!Array.isArray(curSyl)) return merged;
    const quizIndex = buildCompletedQuizMap(getMocks());
    for (const h of curSyl) {
      for (let i = 0; i < (h.topics || []).length; i++) {
        const id = syllabusTopicId(subjectId, h, i);
        const t = h.topics[i];
        const existing = merged[id] || {};
        const topicMocks = lookupCompletedQuiz(quizIndex, {
          subjectId,
          topic: t,
          headingId: h.id,
          topicId: id,
        });

        if (topicMocks && topicMocks.length > 0) {
          if (!existing.mocked) {
            const latest = topicMocks[0];
            merged[id] = {
              ...existing,
              mocked: true,
              mocked_date: existing.mocked_date || latest.date,
              mockScore: existing.mockScore ?? latest.accuracy,
            };
          }
        }
      }
    }
    return merged;
  }, [subjectId]);

  const refreshSyllabus = useCallback(() => {
    const nextSyl = getSyllabus(subjectId);
    setSyllabus(nextSyl);
    setProgress(reconcileProgressWithMocks(nextSyl, getSyllabusProgress("cgl")));
    setSessions(getSessions());
    setMetaVersion((v) => v + 1);
  }, [subjectId, reconcileProgressWithMocks]);

  useEffect(() => {
    refreshSyllabus();
    if (subjectId === "ga" || subjectId === "full_mock") {
      ensureSubjectBankLoaded(subjectId);
    }
    loadCustomSyllabusFromStorage().then(refreshSyllabus).catch(() => {});

    let debounceTimer;
    const handleStorage = (e) => {
      const key = e?.detail?.key;
      const keys = e?.detail?.keys;
      if (
        key === "active_quiz_session" ||
        key === "ssc_quiz_session" ||
        key === "apex_surge_last_updated" ||
        key === "ssc_syllabus_progress"
      ) {
        return;
      }
      if (
        key &&
        !key.includes("syllabus") &&
        !key.includes("cpo_topic") &&
        !key.includes("selected_exam") &&
        !key.includes("session") &&
        !key.includes("mock") &&
        !key.includes("draft") &&
        !key.includes("paused") &&
        !keys?.some((k) => k.includes("syllabus") || k.includes("cpo_topic") || k.includes("selected_exam") || k.includes("session") || k.includes("mock") || k.includes("paused"))
      ) {
        return;
      }
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(refreshSyllabus, 80);
    };

    window.addEventListener("ssc-storage", handleStorage);
    window.addEventListener("ssc-exam-changed", refreshSyllabus);
    window.addEventListener("ssc-question-bank-loaded", refreshSyllabus);
    window.addEventListener("apex-storage-hydrated", refreshSyllabus);
    window.addEventListener("apex-surge-restore-completed", refreshSyllabus);
    return () => {
      clearTimeout(debounceTimer);
      window.removeEventListener("ssc-storage", handleStorage);
      window.removeEventListener("ssc-exam-changed", refreshSyllabus);
      window.removeEventListener("ssc-question-bank-loaded", refreshSyllabus);
      window.removeEventListener("apex-storage-hydrated", refreshSyllabus);
      window.removeEventListener("apex-surge-restore-completed", refreshSyllabus);
    };
  }, [subjectId, refreshSyllabus]);

  const completedQuizMap = useMemo(() => {
    return buildCompletedQuizMap(getMocks());
     
  }, [metaVersion, subjectId]);

  const topicTimes = useMemo(() => {
    const map = {};
    const normToCanonical = new Map();
    const idToCanonical = new Map();

    const norm = (str) =>
      String(str || "")
        .replace(/^\[SSC\s+(?:CGL|CPO)\]\s*/i, "")
        .replace(/\s*\([^)]*\)\s*$/g, "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

    for (const h of syllabus) {
      for (let i = 0; i < (h.topics || []).length; i++) {
        const t = h.topics[i];
        const id = syllabusTopicId(subjectId, h, i);
        idToCanonical.set(id, t);
        const cleanSlug = String(t || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_");
        idToCanonical.set(`${subjectId}__${h.id || "general"}__${cleanSlug}`, t);
        const n = norm(t);
        if (n && !normToCanonical.has(n)) {
          normToCanonical.set(n, t);
        }
      }
    }

    for (const s of sessions) {
      if (!s || s.session_type === "break") continue;
      if (String(s.subject_id || "").toLowerCase() !== String(subjectId || "").toLowerCase()) continue;
      const dur = Number(s.duration_seconds) || 0;
      if (dur <= 0) continue;

      let canonicalTopic = null;
      if (s.topic_id && idToCanonical.has(s.topic_id)) {
        canonicalTopic = idToCanonical.get(s.topic_id);
      } else if (s.topic) {
        if (normToCanonical.has(norm(s.topic))) {
          canonicalTopic = normToCanonical.get(norm(s.topic));
        } else {
          canonicalTopic = s.topic;
        }
      }
      if (canonicalTopic) {
        map[canonicalTopic] = (map[canonicalTopic] || 0) + dur;
      }
    }

    // Also include duration_seconds from completed topic mocks via O(1) index lookup
    for (const h of syllabus) {
      for (let i = 0; i < (h.topics || []).length; i++) {
        const t = h.topics[i];
        if (!map[t]) {
          const id = syllabusTopicId(subjectId, h, i);
          const mocks = lookupCompletedQuiz(completedQuizMap, {
            subjectId,
            topic: t,
            headingId: h.id,
            topicId: id,
            exam: "cgl",
          });
          const mockDur = Array.isArray(mocks)
            ? mocks.reduce((acc, m) => acc + (Number(m.duration_seconds ?? m.timeTaken) || 0), 0)
            : 0;
          if (mockDur > 0) {
            map[t] = mockDur;
          }
        }
      }
    }

    return map;
  }, [sessions, subjectId, syllabus, completedQuizMap]);

  // Only compute paused/drafts/mocks metadata for currently expanded headings using O(1) lookup
  const topicMetaMap = useMemo(() => {
    const map = {};
    for (const h of syllabus) {
      if (!open[h.id]) continue;
      for (let i = 0; i < h.topics.length; i++) {
        const id = syllabusTopicId(subjectId, h, i);
        const t = h.topics[i];
        const attempts = lookupCompletedQuiz(completedQuizMap, {
          subjectId,
          topic: t,
          headingId: h.id,
          topicId: id,
        });
        map[id] = {
          pausedSession: getPausedQuizByTopic(subjectId, t, h.id, id),
          drafts: getQuizDraftsByTopic(subjectId, t, h.id, id),
          quizCount: attempts.length,
          attempts,
        };
      }
    }
    return map;
     
  }, [syllabus, subjectId, metaVersion, open, completedQuizMap]);

  const subjectTime = useMemo(() => Object.values(topicTimes).reduce((a, b) => a + b, 0), [topicTimes]);

  const detailItems = useMemo(() => {
    if (!detailType) return [];
    const items = [];
    for (const h of syllabus) {
      for (let i = 0; i < h.topics.length; i++) {
        const id = syllabusTopicId(subjectId, h, i);
        const p = progress[id] || {};
        const topicName = h.topics[i];
        if (detailType === "topic" && p.covered === true) {
          items.push({ label: topicName, value: h.title });
        } else if (detailType === "revised" && p.revised) {
          items.push({ label: topicName, value: h.title });
        } else if (detailType === "quiz" && p.mocked) {
          const attempts = lookupCompletedQuiz(completedQuizMap, {
            subjectId: subject.id,
            topic: topicName,
            headingId: h.id,
            topicId: id,
          });
          const best = attempts.reduce((m, x) => Math.max(m, x.accuracy || 0), 0);
          items.push({ label: topicName, value: `${best}%` });
        } else if (detailType === "time" && (topicTimes[topicName] || 0) > 0) {
          items.push({ label: topicName, value: formatHours(topicTimes[topicName]), _raw: topicTimes[topicName] });
        }
      }
    }
    if (detailType === "time") items.sort((a, b) => b._raw - a._raw);
    return items;
  }, [detailType, syllabus, progress, topicTimes, subjectId, subject, completedQuizMap]);

  const detailTitle = { topic: "Completed Topics", revised: "Revised Topics", quiz: "Quiz Topics", time: "Time per Topic" }[detailType] || "";

  // Static sorted structure using lightweight question count metadata (0 question bank chunk loads!)
  const baseSortedSyllabus = useMemo(() => {
    if (!syllabus || !syllabus.length) return [];
    return syllabus
      .map((heading, originalIdx) => {
        const hTotalQCount = getHeadingQuestionCount({
          subjectId,
          heading,
          headingId: heading.id,
          topics: heading.topics,
          exam: "cgl",
        });
        const cleanTitle = cleanHeadingTitle(heading.title);

        const isHistoryHeading =
          ["ancient-history", "medieval-history", "modern-history"].includes(heading.id) ||
          /^(?:ancient|medieval|modern)\s+history/i.test(cleanTitle);

        const topicsWithMeta = heading.topics.map((topic, ti) => {
          const id = syllabusTopicId(subjectId, heading, ti);
          const qCount = getTopicQuestionCount({
            subjectId,
            topicTitle: topic,
            headingId: heading.id,
            topicId: id,
            exam: "cgl",
          });
          return {
            topic,
            originalTi: ti,
            id,
            qCount,
          };
        });

        let sortedTopics;
        if (isHistoryHeading || subjectId === "full_mock") {
          sortedTopics = topicsWithMeta;
        } else {
          sortedTopics = [...topicsWithMeta].sort((a, b) => {
            if (b.qCount !== a.qCount) {
              return b.qCount - a.qCount;
            }
            return a.originalTi - b.originalTi;
          });
        }

        return {
          ...heading,
          originalIdx,
          hTotalQCount,
          cleanTitle,
          sortedTopics,
        };
      })
      .sort((a, b) => {
        if (subjectId === "full_mock") {
          return a.originalIdx - b.originalIdx;
        }
        if (b.hTotalQCount !== a.hTotalQCount) {
          return b.hTotalQCount - a.hTotalQCount;
        }
        return a.originalIdx - b.originalIdx;
      })
      .map((heading, sortIdx) => {
        const roman = toRomanNumeral(sortIdx + 1);
        const dynamicTitle = `${roman}. ${heading.cleanTitle}`;
        return {
          ...heading,
          sortIdx,
          roman,
          dynamicTitle,
        };
      });
     
  }, [syllabus, subjectId, metaVersion]);

  const sortedSyllabus = useMemo(() => {
    return baseSortedSyllabus.map((heading) => {
      let hCovered = 0;
      for (let i = 0; i < heading.topics.length; i++) {
        if (progress[syllabusTopicId(subjectId, heading, i)]?.covered === true) hCovered++;
      }
      return {
        ...heading,
        hCovered,
      };
    });
  }, [baseSortedSyllabus, progress, subjectId]);

  const syllabusRef = useRef(syllabus);
  syllabusRef.current = syllabus;

  const updateTopic = useCallback((id, patch) => {
    let title = null;
    let matchedHeadingId = null;
    for (const h of syllabusRef.current) {
      for (let i = 0; i < h.topics.length; i++) {
        if (syllabusTopicId(subjectId, h, i) === id) {
          title = h.topics[i];
          matchedHeadingId = h.id;
        }
      }
    }

    // Protect attended quiz progress: NEVER allow patch.mocked === false to untick or delete mock records.
    if (patch && patch.mocked === false) {
      const safePatch = { ...patch };
      delete safePatch.mocked;
      if (Object.keys(safePatch).length > 0) {
        setSyllabusTopic(id, safePatch, "cgl");
      }
    } else {
      setSyllabusTopic(id, patch, "cgl");
    }

    const fresh = reconcileProgressWithMocks(
      syllabusRef.current,
      getSyllabusProgress("cgl") || {}
    );
    setProgress({ ...fresh });
    setSessions(getSessions());
    setMetaVersion((v) => v + 1);
    const p = fresh[id] || {};
    if (p.covered === true && p.revised && title) {
      const idx = buildCompletedQuizMap(getMocks());
      const attempts = lookupCompletedQuiz(idx, {
        subjectId: subject?.id,
        topic: title,
        headingId: matchedHeadingId,
        topicId: id,
      });
      const best = attempts.reduce((m, x) => Math.max(m, x.accuracy || 0), 0);
      if (best >= 80) setCelebrate(title);
    }
  }, [subjectId, subject?.id, reconcileProgressWithMocks]);

  const handleQuizComplete = useCallback((topicId, mode) => {
    const cur = getSyllabusProgress("cgl")[topicId] || {};
    const key = mode === "mock" ? "mockAttempts" : "quizAttempts";
    updateTopic(topicId, { mocked: true, [key]: (cur[key] || 0) + 1 });
    setMetaVersion((v) => v + 1);
  }, [updateTopic]);

  if (!subject || syllabus.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10 text-center space-y-4">
        <ListChecks className="w-10 h-10 text-muted-foreground mx-auto" />
        <p className="text-sm text-muted-foreground">No detailed syllabus tracker for this subject yet.</p>
        <Link to="/subjects" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Subjects
        </Link>
      </div>
    );
  }

  const total = syllabusTopicCount(subjectId, "cgl");
  let covered = 0, revised = 0, mockLogged = 0;
  for (const h of syllabus) {
    for (let i = 0; i < h.topics.length; i++) {
      const p = progress[syllabusTopicId(subjectId, h, i)] || {};
      if (p.covered === true) covered++;
      if (p.revised) revised++;
      if (p.mocked) mockLogged++;
    }
  }

  const accent = getColor(subject.color);

  return (
    <div className="max-w-2xl mx-auto px-5 py-3 md:py-6 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link to="/subjects" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-1.5 active:opacity-70 transition-opacity">
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </Link>
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${accent.dot}`} />
            <h1 className="text-xl md:text-2xl font-semibold tracking-tight">{subject.name}</h1>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2.5">
        <SummaryCard icon={CheckCircle2} color="text-emerald-500" value={`${covered}/${total}`} label="Topic" onClick={() => setDetailType("topic")} />
        <SummaryCard icon={RefreshCw} color="text-amber-500" value={`${revised}/${total}`} label="Revised" onClick={() => setDetailType("revised")} />
        <SummaryCard icon={ListChecks} color="text-primary" value={`${mockLogged}/${total}`} label="Quiz" onClick={() => setDetailType("quiz")} />
        <SummaryCard icon={Clock} color="text-amber-400" value={formatHours(subjectTime)} label="Time" onClick={() => setDetailType("time")} />
      </div>

      <div className="rounded-xl border border-border bg-card p-3">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-sm font-medium">Overall coverage</span>
          <span className="text-sm font-bold tabular-nums">{total > 0 ? Math.round((covered / total) * 100) : 0}%</span>
        </div>
        <div className="h-2.5 rounded-full bg-muted overflow-hidden">
          <div className={`h-full ${accent.solid} rounded-full transition-all duration-150`} style={{ width: `${total > 0 ? (covered / total) * 100 : 0}%` }} />
        </div>
      </div>

      <div className="space-y-2.5">
        {(() => {
          const renderHeadingCard = (heading, customIdx = null) => {
            const isOpen = !!open[heading.id];
            const displayTitle =
              customIdx !== null
                ? `${toRomanNumeral(customIdx + 1)}. ${heading.cleanTitle}`
                : heading.dynamicTitle;

            const allTopicsForHeading =
              heading.sortedTopics ||
              heading.topics.map((t, ti) => ({
                topic: t,
                originalTi: ti,
                id: syllabusTopicId(subjectId, heading, ti),
                qCount: 0,
              }));
            const currentLimit = visibleLimits[heading.id] || PAGE_SIZE;
            const visibleTopics = isOpen ? allTopicsForHeading.slice(0, currentLimit) : [];
            const remainingCount = allTopicsForHeading.length - visibleTopics.length;

            return (
              <div key={heading.id} className="rounded-xl border border-border bg-card overflow-hidden transition-colors shadow-2xs">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setOpen((o) => ({ ...o, [heading.id]: !o[heading.id] }))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setOpen((o) => ({ ...o, [heading.id]: !o[heading.id] }));
                    }
                  }}
                  className="w-full px-3.5 py-2.5 hover:bg-accent/40 transition-colors cursor-pointer text-left select-none"
                >
                  <div className="w-full">
                    <h2 className="font-semibold text-sm sm:text-[15px] leading-snug text-foreground break-words">
                      {displayTitle}
                      {heading.hTotalQCount > 0 && (
                        <span className="text-muted-foreground/60 font-normal text-xs ml-1.5 whitespace-nowrap">
                          ({heading.hTotalQCount})
                        </span>
                      )}
                    </h2>
                  </div>

                  <div className="flex items-center justify-between gap-2.5 mt-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[11px] text-muted-foreground font-medium whitespace-nowrap">
                        {heading.hCovered}/{heading.topics.length} covered
                      </span>
                      <div className="w-16 sm:w-24 h-1.5 rounded-full bg-muted overflow-hidden shrink-0">
                        <div
                          className={`h-full ${accent.solid} rounded-full transition-all duration-150`}
                          style={{ width: `${heading.topics.length ? (heading.hCovered / heading.topics.length) * 100 : 0}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditing(heading);
                        }}
                        className="p-1 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        title="Edit section"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <div className="p-0.5 text-muted-foreground">
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {isOpen && (
                  <div className="px-4 pb-2.5 pt-0.5 border-t border-border/40">
                    {visibleTopics.map((item, displayIdx) => {
                      const { topic, id } = item;
                      return (
                        <TopicRow
                          key={id}
                          subject={subject}
                          topicId={id}
                          headingId={heading.id}
                          headingTitle={displayTitle}
                          index={displayIdx + 1}
                          title={topic}
                          qCount={item.qCount}
                          progress={progress[id]}
                          timeSpent={topicTimes[topic] || 0}
                          onUpdate={updateTopic}
                          onQuizComplete={handleQuizComplete}
                          pausedSession={topicMetaMap[id]?.pausedSession}
                          drafts={topicMetaMap[id]?.drafts}
                          quizCount={topicMetaMap[id]?.quizCount}
                          topicAttempts={topicMetaMap[id]?.attempts}
                        />
                      );
                    })}
                    {remainingCount > 0 && (
                      <div className="pt-2 pb-1 flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setVisibleLimits((prev) => ({
                              ...prev,
                              [heading.id]: (prev[heading.id] || PAGE_SIZE) + PAGE_SIZE,
                            }))
                          }
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary/10 hover:bg-primary/15 text-primary transition-colors cursor-pointer"
                        >
                          Show {Math.min(PAGE_SIZE, remainingCount)} more ({remainingCount} remaining)
                        </button>
                        {remainingCount > PAGE_SIZE && (
                          <button
                            type="button"
                            onClick={() =>
                              setVisibleLimits((prev) => ({
                                ...prev,
                                [heading.id]: allTopicsForHeading.length,
                              }))
                            }
                            className="px-3 py-1.5 rounded-lg text-xs font-medium border border-border hover:bg-accent text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                          >
                            Show All ({allTopicsForHeading.length})
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          };

          return sortedSyllabus.map((heading, i) =>
            subjectId === "full_mock" ? renderHeadingCard(heading, i) : renderHeadingCard(heading)
          );
        })()}
      </div>

      <button onClick={() => setEditing("new")} className="w-full flex items-center justify-center gap-2 rounded-2xl border border-dashed border-border py-3 text-sm text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors active:opacity-70">
        <Plus className="w-4 h-4" /> Add section
      </button>

      <DeletedItemsModal isOpen={trashOpen} onClose={() => setTrashOpen(false)} onRestored={() => refreshSyllabus()} />

      <SyllabusEditor subjectId={subjectId} heading={editing === "new" ? null : editing} open={!!editing} onClose={() => setEditing(null)} onSaved={refreshSyllabus} />

      <CelebrationOverlay show={!!celebrate} message={celebrate ? `${celebrate} mastered!` : ""} onDone={() => setCelebrate(null)} />

      <SubjectCardDetail title={detailTitle} items={detailItems} onClose={() => setDetailType(null)} />
    </div>
  );
}

function SummaryCard({ icon: Icon, color, value, label, onClick }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-2 border border-border bg-card hover:border-foreground/20 transition-colors text-center">
      <Icon className={`w-3.5 h-3.5 ${color} mb-0.5`} />
      <span className="text-xs font-bold tabular-nums text-foreground leading-tight">{value}</span>
      <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">{label}</span>
    </button>
  );
}