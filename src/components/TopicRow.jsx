import { useState, useEffect, useMemo, useRef, memo } from "react";
import {
  Check,
  Minus,
  RefreshCw,
  Play,
  Clock,
  FileText,
  Plus,
  StickyNote,
  ImagePlus,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { formatDuration } from "@/lib/studyUtils";
import { useTimer } from "@/lib/TimerContext";
import { get2026ShiftSlotSummary, getDefaultQuizForTopic, getTopicQuestionCount } from "@/data/defaultTopicQuizzes";
import { parse2026ShiftMeta } from "@/data/cgl2026Shifts";
import { DefaultTopicQuizModal } from "./DefaultTopicQuizModal";
import { AttendedQuizActionModal } from "./AttendedQuizActionModal";
import { QuizSolutionReviewModal } from "./QuizSolutionReviewModal";
import { MockFlow } from "./MockFlow";
import { TimerPicker } from "./TimerPicker";
import { getMocksByTopic } from "@/lib/storage";
import { compressNoteImage } from "@/utils/imageCompressor";

function TopicRowComponent({
  subject,
  topicId,
  index: _index,
  title,
  heading,
  headingId,
  headingTitle,
  progress,
  timeSpent,
  onUpdate,
  onQuizComplete,
  pausedSession = null,
  drafts = [],
  quizCount = 0,
  topicAttempts = null,
  qCount: propQCount,
}) {
  const covered = progress?.covered;
  const revised = progress?.revised;
  const mocked = progress?.mocked;
  const notes = progress?.notes || "";
  const [localNotes, setLocalNotes] = useState(notes);
  const notesFocusedRef = useRef(false);
  const notesTimerRef = useRef(null);

  useEffect(() => {
    if (!notesFocusedRef.current) {
      setLocalNotes(notes);
    }
  }, [notes]);

  useEffect(() => {
    return () => {
      if (notesTimerRef.current) clearTimeout(notesTimerRef.current);
    };
  }, []);

  const noteImages = useMemo(
    () => (Array.isArray(progress?.noteImages) ? progress.noteImages.filter((img) => img && (img.dataUrl || img.url)) : []),
    [progress?.noteImages]
  );
  const hasAnyNotes = Boolean(notes.trim()) || noteImages.length > 0;

  const hId = headingId || heading?.id;
  const hTitle = headingTitle || heading?.title;
  const { activeTask, startTimer } = useTimer();
  const isActive = activeTask?.id === topicId;
  const [showTimer, setShowTimer] = useState(false);
  const [mockModal, setMockModal] = useState(null);
  const [replayAttempt, setReplayAttempt] = useState(null);
  const [showDefaultQuizModal, setShowDefaultQuizModal] = useState(false);
  const [showAttendedModal, setShowAttendedModal] = useState(false);
  const [reviewAttempt, setReviewAttempt] = useState(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const imageInputRef = useRef(null);
  const isFullMock = subject?.id === "full_mock";
  const shift2026Meta = useMemo(
    () => (isFullMock && hId === "2026_pyq" ? parse2026ShiftMeta(title) : null),
    [isFullMock, hId, title]
  );
  const is2026PyqShift = Boolean(shift2026Meta);
  const [selectedShiftSlot, setSelectedShiftSlot] = useState("all");

  const [bankVersion, setBankVersion] = useState(0);

  useEffect(() => {
    if (!showDefaultQuizModal && !is2026PyqShift) return;
    const onBankLoaded = () => setBankVersion((v) => v + 1);
    window.addEventListener("ssc-question-bank-loaded", onBankLoaded);
    return () => window.removeEventListener("ssc-question-bank-loaded", onBankLoaded);
  }, [showDefaultQuizModal, is2026PyqShift]);

  const shift2026Summary = useMemo(
    () => (is2026PyqShift ? get2026ShiftSlotSummary(shift2026Meta?.shiftCode || title) : null),
    [is2026PyqShift, shift2026Meta?.shiftCode, title, bankVersion]
  );

  const qCount = useMemo(
    () =>
      is2026PyqShift
        ? shift2026Summary?.counts?.total || 0
        : propQCount !== undefined
          ? propQCount
          : getTopicQuestionCount({ subjectId: subject?.id, topicTitle: title, headingId: hId, topicId }),
    [is2026PyqShift, shift2026Summary?.counts?.total, propQCount, subject?.id, title, hId, topicId]
  );

  const defaultQuiz = useMemo(
    () =>
      showDefaultQuizModal
        ? getDefaultQuizForTopic({
            subjectId: subject?.id,
            topicTitle: title,
            headingId: hId,
            topicId,
            shiftCode: shift2026Meta?.shiftCode,
            shiftSlot: is2026PyqShift ? selectedShiftSlot : undefined,
          })
        : null,
    [showDefaultQuizModal, subject?.id, title, hId, topicId, shift2026Meta?.shiftCode, is2026PyqShift, selectedShiftSlot, bankVersion]
  );

  function cycleCover() {
    const next = covered === true ? false : covered === "half" ? true : "half";
    onUpdate(topicId, { covered: next });
  }

  const isQuizAttended = Boolean(mocked || quizCount > 0 || (Array.isArray(topicAttempts) && topicAttempts.length > 0));

  const resolvedAttempts = useMemo(() => {
    if (!showAttendedModal) return Array.isArray(topicAttempts) ? topicAttempts : [];
    if (Array.isArray(topicAttempts) && topicAttempts.length > 0) return topicAttempts;
    return getMocksByTopic(subject?.id, title, hId, topicId) || [];
  }, [showAttendedModal, topicAttempts, subject?.id, title, hId, topicId]);

  function handleAttendQuiz() {
    if (is2026PyqShift) {
      setSelectedShiftSlot("all");
      if (isQuizAttended) {
        setShowAttendedModal(true);
      } else {
        setShowDefaultQuizModal(true);
      }
      return;
    }
    if (isQuizAttended) {
      setShowAttendedModal(true);
    } else {
      setShowDefaultQuizModal(true);
    }
  }

  function handleOpen2026ShiftSlot(slotKey) {
    setSelectedShiftSlot(slotKey);
    setShowDefaultQuizModal(true);
  }

  function handleStartDefaultQuiz(quizConfig) {
    setShowDefaultQuizModal(false);
    setReplayAttempt(null);
    setMockModal({
      type: "play_default",
      data: {
        ...quizConfig,
        paused: false,
      },
    });
  }

  function handleReattendQuiz(attempt) {
    setShowAttendedModal(false);
    setReviewAttempt(null);
    if (attempt) {
      setReplayAttempt(attempt);
      setMockModal("replay");
    } else {
      setShowDefaultQuizModal(true);
    }
  }

  function startWithTarget(secs) {
    setShowTimer(false);
    startTimer({ id: topicId, title, subject_id: subject.id, subject_name: subject.name, color: subject.color, topic: title, type: "focus", target: secs });
  }

  async function handleImageFilesChange(e) {
    const fileList = Array.from(e.target.files || []);
    if (fileList.length === 0) return;

    setIsUploadingImages(true);
    try {
      const uploadedItems = [];
      for (const file of fileList) {
        if (!file.type.startsWith("image/")) continue;
        try {
          const compressedDataUrl = await compressNoteImage(file, {
            maxDimension: 1024,
            quality: 0.78,
            mimeType: "image/jpeg",
          });
          if (compressedDataUrl) {
            uploadedItems.push({
              id: `note_img_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
              name: file.name || "Note Image",
              dataUrl: compressedDataUrl,
              createdAt: Date.now(),
            });
          }
        } catch (err) {
          console.warn("Failed to process topic note image:", err);
        }
      }

      if (uploadedItems.length > 0) {
        onUpdate(topicId, {
          noteImages: [...noteImages, ...uploadedItems],
        });
      }
    } finally {
      setIsUploadingImages(false);
      if (e.target) {
        e.target.value = "";
      }
    }
  }

  function handleDeleteNoteImage(imgId, idx) {
    const updated = noteImages.filter((item, i) => (imgId ? item.id !== imgId : i !== idx));
    onUpdate(topicId, { noteImages: updated });
    if (lightboxIndex !== null) {
      if (updated.length === 0) {
        setLightboxIndex(null);
        setLightboxZoomed(false);
      } else if (lightboxIndex >= updated.length) {
        setLightboxIndex(updated.length - 1);
      }
    }
  }

  const activeLightboxImage = lightboxIndex !== null ? noteImages[lightboxIndex] : null;

  const resolvedResumeData = useMemo(() => {
    if (!mockModal) return null;
    if (typeof mockModal === "object" && mockModal?.type === "play_default") {
      return { ...mockModal.data, paused: false, isDefault: true };
    }
    if (typeof mockModal === "object" && mockModal?.type === "draft") {
      return { ...mockModal.draft, paused: false };
    }
    if (mockModal === "resume" && pausedSession) {
      return { ...pausedSession, paused: false };
    }
    return null;
  }, [mockModal, pausedSession]);

  return (
    <div className="py-1.5 border-b border-border last:border-0">
      {/* Row 1: tick + title/time + notes + timer */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={cycleCover}
          className="relative flex-shrink-0 w-7 h-7 flex items-center justify-center active:scale-90 transition-transform cursor-pointer touch-manipulation"
          title="Tap: Not started → Half → Done"
          aria-label={`Toggle progress for ${title}`}
        >
          {covered === true ? (
            <span className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center shadow-xs">
              <Check className="w-4 h-4 text-white" strokeWidth={3} />
            </span>
          ) : covered === "half" ? (
            <span className="w-6 h-6 rounded-full border-2 border-amber-500 flex items-center justify-center bg-amber-500/10">
              <Minus className="w-3.5 h-3.5 text-amber-500" strokeWidth={3} />
            </span>
          ) : (
            <span className="block w-6 h-6 rounded-full border-2 border-border hover:border-amber-500 transition-colors" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <p className={`text-xs font-medium leading-snug break-words ${covered === true ? "text-muted-foreground/60" : "text-foreground"}`}>
              {title}
              {qCount > 0 && (
                <span className="text-muted-foreground/60 font-normal ml-1 whitespace-nowrap">({qCount})</span>
              )}
            </p>
            {pausedSession && !isFullMock && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMockModal("resume");
                }}
                className="inline-flex items-center gap-0.5 px-2 h-5 rounded-full text-[10px] font-bold bg-amber-500 hover:bg-amber-600 active:scale-95 text-white shadow-xs transition-all animate-pulse cursor-pointer flex-shrink-0 touch-manipulation"
                title={`Resume paused quiz on "${title}"`}
              >
                <Play className="w-2.5 h-2.5 fill-white" />
                <span>Resume</span>
              </button>
            )}
          </div>
          {timeSpent > 0 && (
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
              <Clock className="w-3 h-3" /> {formatDuration(timeSpent)}{activeTask?.target ? ` / ${formatDuration(activeTask.target)}` : ""}
            </span>
          )}
        </div>

        {/* For legacy 2025 Full Mock: Notes button nearby in same row */}
        {isFullMock && !is2026PyqShift && (
          <button
            type="button"
            onClick={() => setNoteOpen(!noteOpen)}
            className={`relative p-1.5 rounded-lg border transition-all cursor-pointer touch-manipulation ${
              hasAnyNotes || noteOpen
                ? "border-primary/40 text-primary bg-primary/10"
                : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
            }`}
            title="Topic Notes & Images"
          >
            <StickyNote className="w-3.5 h-3.5" />
            {noteImages.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[15px] h-[15px] flex items-center justify-center text-[8px] font-bold bg-primary text-primary-foreground rounded-full px-1 leading-none shadow-xs">
                {noteImages.length}
              </span>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowTimer(true)}
          className={`relative flex-shrink-0 p-1.5 rounded-lg border transition-all cursor-pointer touch-manipulation ${
            isActive ? "bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/40" : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-amber-500/40"
          }`}
          title="Set focus duration & start timer"
        >
          {isActive ? <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-500 animate-pulse" /> : null}
          <Clock className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 2026 Shift 4-Subject Slots Bar (Reasoning 25, G.K 25, Maths 25, English 25 = 100 Qs) */}
      {is2026PyqShift && shift2026Summary && (
        <div className="flex items-center gap-1.5 mt-1.5 pl-9 flex-wrap">
          {shift2026Summary.slots.map((slot) => {
            const loadedCount = shift2026Summary.counts?.[slot.key] || 0;
            const hasQs = loadedCount > 0;
            return (
              <button
                key={slot.key}
                type="button"
                onClick={() => handleOpen2026ShiftSlot(slot.key)}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold border transition-all cursor-pointer active:scale-95 ${
                  hasQs
                    ? "bg-emerald-500/12 border-emerald-500/35 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20"
                    : "bg-muted/40 border-border/70 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
                title={`${shift2026Summary.displayTitle} — ${slot.label} (${loadedCount}/${slot.targetCount} Qs loaded)`}
              >
                <span>{slot.label}</span>
                <span className="tabular-nums opacity-80">
                  ({loadedCount}/{slot.targetCount})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Row 2: Revise, Mock, Add, Note — for normal subjects & 2026 PYQ Shifts */}
      {(!isFullMock || is2026PyqShift) && (
        <div className="flex items-center gap-1.5 mt-1.5 pl-9 flex-wrap">
          <button
            type="button"
            onClick={() => onUpdate(topicId, { revised: !revised })}
            className={`relative flex items-center gap-1 rounded-full px-2.5 h-6 text-[11px] font-medium border transition-all cursor-pointer touch-manipulation active:scale-95 ${
              revised ? "bg-amber-500 border-transparent text-white" : "border-border text-muted-foreground hover:border-amber-500 hover:text-foreground"
            }`}
          >
            {revised ? <Check className="w-3 h-3" /> : <RefreshCw className="w-3 h-3" />} Rev
          </button>

          <div className="relative inline-flex items-center">
            <button
              type="button"
              onClick={handleAttendQuiz}
              className={`relative flex items-center gap-1 rounded-full px-2.5 h-6 text-[11px] font-medium border transition-all cursor-pointer touch-manipulation active:scale-95 ${
                isQuizAttended
                  ? "bg-emerald-500 border-transparent text-white pr-2.5 shadow-2xs"
                  : "border-border text-muted-foreground hover:border-emerald-500 hover:text-foreground"
              }`}
              title={
                isQuizAttended
                  ? `Attended — click to View Solutions & Analysis or Re-attend ${title}`
                  : `Attend Quiz for ${title}`
              }
            >
              {isQuizAttended ? (
                <Check className="w-3 h-3" strokeWidth={3} />
              ) : (
                <FileText className="w-3 h-3" />
              )}{" "}
              Quiz
              {quizCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[15px] h-[15px] flex items-center justify-center text-[8px] font-bold bg-[#E9D5FF] text-black rounded-full px-1 leading-none shadow-xs">{quizCount}</span>
              )}
            </button>
          </div>

          {pausedSession && (
            <button
              type="button"
              onClick={() => setMockModal("resume")}
              className="relative flex items-center gap-1 rounded-full px-2.5 h-6 text-[10px] font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-xs transition-all animate-pulse cursor-pointer touch-manipulation flex-shrink-0 active:scale-95"
              title="Resume paused quiz on this topic"
            >
              <Play className="w-2.5 h-2.5 fill-white" /> Resume
            </button>
          )}

          <button
            type="button"
            onClick={() => setMockModal("create")}
            className="relative flex items-center gap-1 rounded-full px-2.5 h-6 text-[11px] font-medium border border-primary/40 text-primary hover:bg-primary/10 transition-all cursor-pointer touch-manipulation active:scale-95"
            title={drafts.length > 0 ? `${drafts.length} draft(s) available. Click Add to view/resume.` : "Generate a new mock"}
          >
            <Plus className="w-3 h-3" /> Add
            {drafts.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[15px] h-[15px] flex items-center justify-center text-[8px] font-bold bg-[#E9D5FF] text-black rounded-full px-1 leading-none shadow-xs">
                {drafts.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setNoteOpen(!noteOpen)}
            className={`relative flex items-center justify-center gap-1 rounded-full px-2.5 h-6 text-[11px] font-medium border transition-all cursor-pointer touch-manipulation active:scale-95 ${
              hasAnyNotes || noteOpen
                ? "border-primary/40 text-primary bg-primary/10"
                : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
            }`}
            title="Topic Notes & Images"
          >
            <StickyNote className="w-3 h-3" />
            {noteImages.length > 0 && (
              <span className="text-[10px] font-bold">{noteImages.length}</span>
            )}
          </button>
        </div>
      )}

      {/* Rich Topic Notes Panel: Text Notes + Multiple Image Uploads + Gallery + Delete */}
      {noteOpen && (
        <div className="mt-2 ml-9 w-[calc(100%-2.25rem)] rounded-xl border border-border bg-card/95 p-2.5 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-foreground flex items-center gap-1.5 truncate">
              <StickyNote className="w-3.5 h-3.5 text-primary flex-shrink-0" />
              <span className="truncate">Notes — {title}</span>
            </span>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageFilesChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={isUploadingImages}
                onClick={() => imageInputRef.current?.click()}
                className="inline-flex items-center gap-1 px-2.5 h-6 rounded-lg text-[11px] font-semibold bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                title="Upload one or more images to this topic's notes"
              >
                {isUploadingImages ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <ImagePlus className="w-3 h-3" />
                )}
                <span>{isUploadingImages ? "Adding..." : "Add Images"}</span>
              </button>

              <button
                type="button"
                onClick={() => setNoteOpen(false)}
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                title="Close notes"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <textarea
            data-no-ptr="true"
            value={localNotes}
            onFocus={() => {
              notesFocusedRef.current = true;
            }}
            onChange={(e) => {
              const val = e.target.value;
              setLocalNotes(val);
              if (notesTimerRef.current) clearTimeout(notesTimerRef.current);
              notesTimerRef.current = setTimeout(() => {
                onUpdate(topicId, { notes: val });
              }, 220);
            }}
            onBlur={(e) => {
              notesFocusedRef.current = false;
              if (notesTimerRef.current) {
                clearTimeout(notesTimerRef.current);
                notesTimerRef.current = null;
              }
              onUpdate(topicId, { notes: e.target.value });
            }}
            placeholder="Write your revision notes, formulas, or key points for this topic…"
            className="w-full text-xs rounded-lg border border-border bg-background p-2 outline-none focus:ring-1 focus:ring-primary min-h-[68px] resize-y"
          />

          {noteImages.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Attached Image Notes ({noteImages.length})
                </span>
                <span className="text-[10px] text-muted-foreground">Tap image to view full screen</span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {noteImages.map((img, idx) => {
                  const src = img.dataUrl || img.url;
                  return (
                    <div
                      key={img.id || idx}
                      className="group relative aspect-square rounded-lg border border-border overflow-hidden bg-muted/40"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setLightboxIndex(idx);
                          setLightboxZoomed(false);
                        }}
                        className="w-full h-full block cursor-pointer focus:outline-none"
                        title={img.name || `Note image ${idx + 1}`}
                      >
                        <img
                          src={src}
                          alt={img.name || `Topic note ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          loading="lazy"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteNoteImage(img.id, idx);
                        }}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                        title="Delete image note"
                        aria-label="Delete image note"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Fullscreen Lightbox Modal for Viewing & Deleting Topic Note Images */}
      {activeLightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-3 sm:p-6"
          onClick={() => {
            setLightboxIndex(null);
            setLightboxZoomed(false);
          }}
        >
          {/* Top toolbar */}
          <div
            className="w-full max-w-3xl flex items-center justify-between gap-2 pb-3 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold truncate">{title}</p>
              <p className="text-[11px] text-white/70">
                Image {lightboxIndex + 1} of {noteImages.length}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLightboxZoomed((z) => !z)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-medium transition-colors cursor-pointer"
                title={lightboxZoomed ? "Zoom out" : "Zoom in"}
              >
                {lightboxZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                <span className="hidden sm:inline">{lightboxZoomed ? "Fit" : "Zoom"}</span>
              </button>

              <button
                type="button"
                onClick={() => handleDeleteNoteImage(activeLightboxImage.id, lightboxIndex)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600/80 hover:bg-red-600 text-white text-xs font-medium transition-colors cursor-pointer"
                title="Delete this image"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setLightboxIndex(null);
                  setLightboxZoomed(false);
                }}
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
                title="Close viewer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main Image Viewport */}
          <div
            className="relative flex-1 w-full max-w-4xl flex items-center justify-center overflow-auto rounded-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {noteImages.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setLightboxZoomed(false);
                  setLightboxIndex((prev) => (prev - 1 + noteImages.length) % noteImages.length);
                }}
                className="absolute left-2 z-10 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Previous image"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <img
              src={activeLightboxImage.dataUrl || activeLightboxImage.url}
              alt={activeLightboxImage.name || "Topic note"}
              onClick={() => setLightboxZoomed((z) => !z)}
              className={`rounded-lg transition-transform duration-200 cursor-zoom-in ${
                lightboxZoomed
                  ? "max-w-none w-[160%] sm:w-[140%] cursor-zoom-out"
                  : "max-h-[78vh] max-w-full object-contain"
              }`}
            />

            {noteImages.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setLightboxZoomed(false);
                  setLightboxIndex((prev) => (prev + 1) % noteImages.length);
                }}
                className="absolute right-2 z-10 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Next image"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {showAttendedModal && (
        <AttendedQuizActionModal
          isOpen={showAttendedModal}
          title={title}
          subjectName={subject?.name}
          examLabel=""
          attempts={resolvedAttempts}
          onClose={() => setShowAttendedModal(false)}
          onViewSolutions={(att) => {
            setShowAttendedModal(false);
            setReviewAttempt(att);
          }}
          onReattend={handleReattendQuiz}
          onOpenBankPreview={() => {
            setShowAttendedModal(false);
            setShowDefaultQuizModal(true);
          }}
        />
      )}

      {reviewAttempt && (
        <QuizSolutionReviewModal
          attempt={reviewAttempt}
          allGroupAttempts={resolvedAttempts}
          onClose={() => setReviewAttempt(null)}
          onReattend={handleReattendQuiz}
        />
      )}

      {showDefaultQuizModal && (
        <DefaultTopicQuizModal
          subject={subject}
          heading={hTitle}
          headingId={hId}
          topic={title}
          topicId={topicId}
          shiftCode={shift2026Meta?.shiftCode}
          shiftSlot={is2026PyqShift ? selectedShiftSlot : undefined}
          defaultQuiz={defaultQuiz}
          pausedSession={pausedSession}
          isMocked={isQuizAttended}
          onClose={() => setShowDefaultQuizModal(false)}
          onAttendQuiz={handleStartDefaultQuiz}
          onResumeQuiz={() => {
            setShowDefaultQuizModal(false);
            setMockModal("resume");
          }}
          onCreateCustom={(prefMode) => {
            setShowDefaultQuizModal(false);
            setMockModal(prefMode || "create");
          }}
        />
      )}

      {mockModal && (
        <MockFlow
          subject={subject}
          topic={title}
          heading={hTitle}
          headingId={hId}
          topicId={topicId}
          replay={mockModal === "replay" ? replayAttempt : null}
          resumeData={resolvedResumeData}
          onClose={() => {
            setMockModal(null);
            setReplayAttempt(null);
          }}
          onDone={() => { onUpdate(topicId, { mocked: true }); onQuizComplete?.(topicId, "quiz"); }}
        />
      )}
      {showTimer && <TimerPicker onPick={startWithTarget} onClose={() => setShowTimer(false)} />}
    </div>
  );
}

function areTopicRowPropsEqual(prev, next) {
  return (
    prev.topicId === next.topicId &&
    prev.title === next.title &&
    prev.index === next.index &&
    prev.qCount === next.qCount &&
    prev.timeSpent === next.timeSpent &&
    prev.quizCount === next.quizCount &&
    prev.topicAttempts?.length === next.topicAttempts?.length &&
    prev.topicAttempts?.[0]?.id === next.topicAttempts?.[0]?.id &&
    prev.pausedSession === next.pausedSession &&
    prev.drafts === next.drafts &&
    prev.subject?.id === next.subject?.id &&
    prev.headingId === next.headingId &&
    prev.headingTitle === next.headingTitle &&
    prev.onUpdate === next.onUpdate &&
    prev.onQuizComplete === next.onQuizComplete &&
    prev.progress?.covered === next.progress?.covered &&
    prev.progress?.revised === next.progress?.revised &&
    prev.progress?.mocked === next.progress?.mocked &&
    prev.progress?.notes === next.progress?.notes &&
    prev.progress?.noteImages === next.progress?.noteImages
  );
}

export const TopicRow = memo(TopicRowComponent, areTopicRowPropsEqual);