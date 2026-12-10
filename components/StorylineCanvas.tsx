"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BookChapter,
  ConvergenceEvent,
  InstitutionId,
  Interaction,
  Person,
  PersonGroup,
} from "@/data/types";
import { INSTITUTIONS, REGIONS, TIME_ERAS } from "@/data/institutions";
import {
  getAxisTickYears,
  getTotalCanvasHeight,
  getYearY,
  MAX_YEAR,
  MIN_YEAR,
  ScaleMode,
} from "@/lib/timelineScale";
import { BookOpen, Sparkles } from "lucide-react";

interface StorylineCanvasProps {
  people: Person[];
  chapters: BookChapter[];
  events: ConvergenceEvent[];
  interactions: Interaction[];
  visibleGroups: Set<PersonGroup>;
  showAllTrajectories: boolean;
  scaleMode: ScaleMode;
  selectedChapter: number | null;
  selectedPersonId: string | null;
  selectedEventId: string | null;
  searchQuery: string;
  onSelectPerson: (personId: string) => void;
  onSelectEvent: (eventId: string) => void;
  onSelectChapter: (chapterNum: number | null) => void;
}

const COL_WIDTH = 152;
const LEFT_RAIL_WIDTH = 148;

interface PersonPoint {
  year: number;
  x: number;
  y: number;
  institutionId: InstitutionId;
  placeDetail: string;
  role: string;
  isStart: boolean;
  isEnd: boolean;
  isTransition: boolean;
}

export const StorylineCanvas: React.FC<StorylineCanvasProps> = ({
  people,
  chapters,
  events,
  interactions,
  visibleGroups,
  showAllTrajectories,
  scaleMode,
  selectedChapter,
  selectedPersonId,
  selectedEventId,
  searchQuery,
  onSelectPerson,
  onSelectEvent,
  onSelectChapter,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [hoveredPersonId, setHoveredPersonId] = useState<string | null>(null);
  const [hoveredEventId, setHoveredEventId] = useState<string | null>(null);

  const canvasHeight = useMemo(() => getTotalCanvasHeight(scaleMode), [scaleMode]);
  const totalColsWidth = INSTITUTIONS.length * COL_WIDTH;
  const tickYears = useMemo(() => getAxisTickYears(scaleMode), [scaleMode]);

  // Column index lookup
  const colIndexMap = useMemo(() => {
    const map = new Map<InstitutionId, number>();
    INSTITUTIONS.forEach((inst, idx) => map.set(inst.id, idx));
    return map;
  }, []);

  // Region spans for 2-tier sticky header
  const regionSpans = useMemo(() => {
    return REGIONS.map((reg) => {
      const cols = INSTITUTIONS.filter((i) => i.regionId === reg.id);
      return { region: reg, count: cols.length };
    });
  }, []);

  // Active chapter object
  const activeChapterObj = useMemo(
    () => (selectedChapter ? chapters.find((c) => c.number === selectedChapter) ?? null : null),
    [selectedChapter, chapters]
  );

  // Active event object (hovered or selected)
  const focusEventId = hoveredEventId ?? selectedEventId;
  const activeEventObj = useMemo(
    () => (focusEventId ? events.find((e) => e.id === focusEventId) ?? null : null),
    [focusEventId, events]
  );

  // Active person focus (hovered or selected)
  const focusPersonId = hoveredPersonId ?? selectedPersonId;

  // Directly connected people to focusPersonId
  const connectedToFocus = useMemo(() => {
    const set = new Set<string>();
    if (!focusPersonId) return set;
    set.add(focusPersonId);
    interactions.forEach((rel) => {
      if (rel.fromId === focusPersonId) set.add(rel.toId);
      if (rel.toId === focusPersonId) set.add(rel.fromId);
    });
    return set;
  }, [focusPersonId, interactions]);

  // Search matching set
  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    const set = new Set<string>();
    people.forEach((p) => {
      const hay = `${p.nameKo} ${p.nameEn} ${p.field} ${p.shortRole} ${p.stints
        .map((s) => s.placeDetail)
        .join(" ")}`.toLowerCase();
      if (hay.includes(q)) set.add(p.id);
    });
    return set;
  }, [people, searchQuery]);

  // Filtered people by visibleGroups
  const filteredPeople = useMemo(
    () => people.filter((p) => visibleGroups.has(p.group)),
    [people, visibleGroups]
  );

  // Deterministic sub-lane offset per (personId, institutionId) so parallel lines stay separated
  const laneOffsetMap = useMemo(() => {
    const byInst = new Map<InstitutionId, string[]>();
    INSTITUTIONS.forEach((i) => byInst.set(i.id, []));

    // Sort core people first so they occupy clean central lanes
    const sorted = [...people].sort((a, b) => {
      if (a.isCore !== b.isCore) return a.isCore ? -1 : 1;
      return a.birthYear - b.birthYear;
    });

    sorted.forEach((p) => {
      const visited = new Set<InstitutionId>();
      p.stints.forEach((s) => visited.add(s.institutionId));
      visited.forEach((instId) => {
        byInst.get(instId)?.push(p.id);
      });
    });

    const offsets = new Map<string, number>();
    byInst.forEach((ids, instId) => {
      const n = ids.length;
      const spread = COL_WIDTH * 0.72;
      ids.forEach((pid, idx) => {
        const ratio = n <= 1 ? 0 : idx / (n - 1) - 0.5;
        offsets.set(`${pid}::${instId}`, ratio * spread);
      });
    });
    return offsets;
  }, [people]);

  const getInstX = (personId: string, instId: InstitutionId): number => {
    const colIdx = colIndexMap.get(instId) ?? 0;
    const center = colIdx * COL_WIDTH + COL_WIDTH / 2;
    const offset = laneOffsetMap.get(`${personId}::${instId}`) ?? 0;
    return center + offset;
  };

  // Build SVG path & anchor points for every filtered person
  const personGeometries = useMemo(() => {
    return filteredPeople.map((person) => {
      const sortedStints = [...person.stints].sort((a, b) => a.startYear - b.startYear);
      const points: PersonPoint[] = [];
      let pathD = "";

      sortedStints.forEach((stint, idx) => {
        const sYear = Math.max(MIN_YEAR, Math.min(MAX_YEAR, stint.startYear));
        const eYear = Math.max(sYear, Math.min(MAX_YEAR, stint.endYear));
        const x = getInstX(person.id, stint.institutionId);
        const yStart = getYearY(sYear, scaleMode);
        const yEnd = Math.max(yStart + 10, getYearY(eYear, scaleMode));

        if (idx === 0) {
          pathD += `M ${x} ${yStart} L ${x} ${yEnd}`;
          points.push({
            year: sYear,
            x,
            y: yStart,
            institutionId: stint.institutionId,
            placeDetail: stint.placeDetail,
            role: stint.role,
            isStart: true,
            isEnd: sortedStints.length === 1 && yEnd === yStart,
            isTransition: false,
          });
        } else {
          const prevStint = sortedStints[idx - 1];
          const prevX = getInstX(person.id, prevStint.institutionId);
          const prevYEnd = Math.max(
            getYearY(Math.max(MIN_YEAR, prevStint.startYear), scaleMode) + 10,
            getYearY(Math.min(MAX_YEAR, prevStint.endYear), scaleMode)
          );

          // Smooth cubic bezier transition between previous institution and new institution
          const gap = Math.max(12, yStart - prevYEnd);
          const c1y = prevYEnd + gap * 0.55;
          const c2y = yStart - gap * 0.45;
          pathD += ` C ${prevX} ${c1y}, ${x} ${c2y}, ${x} ${yStart} L ${x} ${yEnd}`;

          points.push({
            year: sYear,
            x,
            y: yStart,
            institutionId: stint.institutionId,
            placeDetail: stint.placeDetail,
            role: stint.role,
            isStart: false,
            isEnd: false,
            isTransition: prevStint.institutionId !== stint.institutionId,
          });
        }

        if (idx === sortedStints.length - 1) {
          points.push({
            year: eYear,
            x,
            y: yEnd,
            institutionId: stint.institutionId,
            placeDetail: stint.placeDetail,
            role: stint.role,
            isStart: false,
            isEnd: true,
            isTransition: false,
          });
        }
      });

      return { person, pathD, points };
    });
  }, [filteredPeople, scaleMode, colIndexMap, laneOffsetMap]);

  // Helper to get a person's X coordinate at a given year (for event dashed pointers)
  const getPersonPosAtYear = (person: Person, year: number): { x: number; y: number } | null => {
    const y = getYearY(year, scaleMode);
    const matching =
      person.stints.find((s) => year >= s.startYear && year <= s.endYear) ??
      person.stints.reduce((best, cur) => {
        const bestDist = Math.min(Math.abs(year - best.startYear), Math.abs(year - best.endYear));
        const curDist = Math.min(Math.abs(year - cur.startYear), Math.abs(year - cur.endYear));
        return curDist < bestDist ? cur : best;
      }, person.stints[0]);
    if (!matching) return null;
    return { x: getInstX(person.id, matching.institutionId), y };
  };

  // Auto-scroll smoothly when a chapter is selected
  useEffect(() => {
    if (!activeChapterObj || !scrollRef.current) return;
    const targetY = Math.max(0, getYearY(activeChapterObj.yearStart, scaleMode) - 110);
    scrollRef.current.scrollTo({ top: targetY, behavior: "smooth" });
  }, [activeChapterObj, scaleMode]);

  // Determine visual state of each person line
  const getVisualTier = (person: Person): "primary" | "secondary" | "background" | "dim" => {
    if (focusPersonId) {
      if (person.id === focusPersonId) return "primary";
      if (connectedToFocus.has(person.id)) return "secondary";
      return "dim";
    }
    if (activeEventObj) {
      if (activeEventObj.participantIds.includes(person.id)) return "primary";
      return "dim";
    }
    if (searchMatches) {
      return searchMatches.has(person.id) ? "primary" : "dim";
    }
    if (activeChapterObj) {
      return activeChapterObj.characterIds.includes(person.id) ? "primary" : "dim";
    }
    if (showAllTrajectories) return "secondary";
    return person.isCore ? "primary" : "background";
  };

  // Sort geometries so highlighted lines draw on top (SVG paint order)
  const orderedGeometries = useMemo(() => {
    const rank = { dim: 0, background: 1, secondary: 2, primary: 3 };
    return [...personGeometries].sort((a, b) => {
      const ra = rank[getVisualTier(a.person)];
      const rb = rank[getVisualTier(b.person)];
      if (ra !== rb) return ra - rb;
      return a.person.id === focusPersonId ? 1 : b.person.id === focusPersonId ? -1 : 0;
    });
  }, [personGeometries, focusPersonId, activeEventObj, searchMatches, activeChapterObj, showAllTrajectories]);

  // Chapter rail non-overlapping vertical placement
  const chapterRailItems = useMemo(() => {
    return chapters.map((ch) => {
      const y1 = getYearY(ch.yearStart, scaleMode);
      const y2 = Math.max(y1 + 18, getYearY(ch.yearEnd + 0.5, scaleMode));
      return { chapter: ch, y1, height: y2 - y1 };
    });
  }, [chapters, scaleMode]);

  return (
    <div
      ref={scrollRef}
      className="relative w-full h-[calc(100vh-188px)] min-h-[580px] overflow-auto rounded-xl border"
      style={{
        backgroundColor: "var(--bg-canvas)",
        borderColor: "var(--border-hairline)",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      <div style={{ width: LEFT_RAIL_WIDTH + totalColsWidth, position: "relative" }}>
        {/* 2-Tier Sticky Top Header */}
        <div
          className="sticky top-0 z-30 flex border-b"
          style={{
            backgroundColor: "var(--bg-header)",
            borderColor: "var(--border-strong)",
            backdropFilter: "blur(8px)",
          }}
        >
          {/* Sticky Top-Left Corner */}
          <div
            className="sticky left-0 z-40 shrink-0 border-r flex flex-col justify-center px-3 py-2"
            style={{
              width: LEFT_RAIL_WIDTH,
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            <span className="text-[11px] font-bold tracking-wide" style={{ color: "var(--accent-primary)" }}>
              연도 × 책 장(Ch)
            </span>
            <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
              1900 – 1975 ({scaleMode === "adaptive" ? "밀도 가변" : "균등"})
            </span>
          </div>

          {/* 2-Tier Region + Institution Headers */}
          <div className="flex flex-col">
            {/* Tier 1: Macro-regions */}
            <div className="flex border-b" style={{ borderColor: "var(--border-hairline)" }}>
              {regionSpans.map(({ region, count }) => (
                <div
                  key={region.id}
                  className="px-3 py-1.5 text-[11px] font-bold tracking-wide border-r flex items-center gap-1.5"
                  style={{
                    width: count * COL_WIDTH,
                    borderColor: "var(--border-hairline)",
                    color: region.colorVar,
                  }}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: region.colorVar }}
                  />
                  <span className="truncate">{region.nameKo}</span>
                  <span className="text-[10px] font-normal opacity-70 truncate hidden sm:inline">
                    ({count})
                  </span>
                </div>
              ))}
            </div>

            {/* Tier 2: 14 Institution Columns */}
            <div className="flex">
              {INSTITUTIONS.map((inst, idx) => (
                <div
                  key={inst.id}
                  className="px-2.5 py-2 border-r flex flex-col justify-center"
                  style={{
                    width: COL_WIDTH,
                    borderColor: "var(--border-hairline)",
                    backgroundColor: idx % 2 === 1 ? "var(--bg-column-alt)" : "transparent",
                  }}
                  title={`${inst.nameKo}: ${inst.description}`}
                >
                  <div className="text-[12px] font-bold leading-tight truncate" style={{ color: "var(--text-primary)" }}>
                    {inst.shortName}
                  </div>
                  <div className="text-[10px] leading-tight truncate mt-0.5" style={{ color: "var(--text-muted)" }}>
                    {inst.subLabel}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Body: Sticky Left Year/Chapter Rail + SVG Trajectory Canvas */}
        <div className="relative flex" style={{ height: canvasHeight }}>
          {/* Sticky Left Rail: Book Chapters (1-20) + Year Ticks */}
          <div
            className="sticky left-0 z-20 shrink-0 border-r select-none"
            style={{
              width: LEFT_RAIL_WIDTH,
              height: canvasHeight,
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            {/* Era background markers on left rail */}
            {TIME_ERAS.map((era) => {
              const yTop = getYearY(era.startYear, scaleMode);
              return (
                <div
                  key={era.id}
                  className="absolute left-0 right-0 border-t px-1.5 pt-0.5 pointer-events-none"
                  style={{ top: yTop, borderColor: "var(--border-hairline)" }}
                >
                  <span className="text-[9px] font-semibold uppercase tracking-tighter block truncate" style={{ color: "var(--text-muted)" }}>
                    {era.label.split(".")[0]}
                  </span>
                </div>
              );
            })}

            {/* Chapter Rail (Left half of left rail) */}
            {chapterRailItems.map(({ chapter, y1, height }) => {
              const isSelected = selectedChapter === chapter.number;
              // Stagger even/odd chapter chips slightly so adjacent single-year chapters stay clickable
              const isOffset = chapter.number % 2 === 0;
              return (
                <button
                  key={chapter.number}
                  type="button"
                  onClick={() => onSelectChapter(isSelected ? null : chapter.number)}
                  title={`제${chapter.number}장 ${chapter.titleKo} (${chapter.yearStart}–${chapter.yearEnd})`}
                  className="absolute flex items-center justify-center rounded text-[10px] font-bold transition-all cursor-pointer border"
                  style={{
                    left: isOffset ? 42 : 6,
                    top: y1,
                    width: 34,
                    height: Math.max(19, Math.min(height, 26)),
                    backgroundColor: isSelected ? "var(--accent-primary)" : "var(--bg-elevated)",
                    color: isSelected ? "var(--text-inverse)" : "var(--text-secondary)",
                    borderColor: isSelected ? "var(--accent-primary)" : "var(--border-hairline)",
                    zIndex: isSelected ? 10 : 2,
                  }}
                >
                  {chapter.number}장
                </button>
              );
            })}

            {/* Year Ticks (Right half of left rail) */}
            {tickYears.map((yr) => {
              const y = getYearY(yr, scaleMode);
              const isMajor = yr === 1900 || yr === 1925 || yr === 1927 || yr === 1933 || yr === 1945 || yr === 1957 || yr === 1965 || yr === 1975;
              return (
                <div
                  key={yr}
                  className="absolute right-2 -translate-y-1/2 font-mono-year text-right"
                  style={{
                    top: y,
                    fontSize: isMajor ? "11px" : "10px",
                    fontWeight: isMajor ? 700 : 500,
                    color: isMajor ? "var(--text-primary)" : "var(--text-muted)",
                  }}
                >
                  {yr}
                </div>
              );
            })}
          </div>

          {/* Right Area: 2D SVG Grid + Trajectories + Event Banners */}
          <div className="relative" style={{ width: totalColsWidth, height: canvasHeight }}>
            <svg
              width={totalColsWidth}
              height={canvasHeight}
              className="block"
              style={{ overflow: "visible" }}
            >
              {/* Alternating institution column fills */}
              {INSTITUTIONS.map((inst, idx) => (
                <g key={inst.id}>
                  <rect
                    x={idx * COL_WIDTH}
                    y={0}
                    width={COL_WIDTH}
                    height={canvasHeight}
                    fill={idx % 2 === 1 ? "var(--bg-column-alt)" : "transparent"}
                  />
                  <line
                    x1={(idx + 1) * COL_WIDTH}
                    y1={0}
                    x2={(idx + 1) * COL_WIDTH}
                    y2={canvasHeight}
                    stroke="var(--border-hairline)"
                    strokeWidth={1}
                  />
                </g>
              ))}

              {/* WWII subtle historical tint band (1939-1945) */}
              <rect
                x={0}
                y={getYearY(1939, scaleMode)}
                width={totalColsWidth}
                height={getYearY(1945.6, scaleMode) - getYearY(1939, scaleMode)}
                fill="var(--bg-war-band)"
              />

              {/* Selected Chapter horizontal highlight band */}
              {activeChapterObj && (
                <rect
                  x={0}
                  y={getYearY(activeChapterObj.yearStart, scaleMode) - 10}
                  width={totalColsWidth}
                  height={
                    Math.max(
                      32,
                      getYearY(activeChapterObj.yearEnd + 0.6, scaleMode) -
                        getYearY(activeChapterObj.yearStart, scaleMode) +
                        16
                    )
                  }
                  fill="var(--bg-highlight-band)"
                  stroke="var(--accent-primary)"
                  strokeOpacity={0.35}
                  strokeDasharray="6 4"
                />
              )}

              {/* Horizontal Year Gridlines */}
              {tickYears.map((yr) => {
                const y = getYearY(yr, scaleMode);
                const isMajor = yr === 1919 || yr === 1925 || yr === 1933 || yr === 1945 || yr === 1965;
                return (
                  <line
                    key={`grid-${yr}`}
                    x1={0}
                    y1={y}
                    x2={totalColsWidth}
                    y2={y}
                    stroke={isMajor ? "var(--border-strong)" : "var(--border-hairline)"}
                    strokeWidth={isMajor ? 1.2 : 0.7}
                    strokeDasharray={isMajor ? "4 4" : undefined}
                    opacity={isMajor ? 0.85 : 0.55}
                  />
                );
              })}

              {/* Dashed Pointers for Active Convergence Event */}
              {activeEventObj &&
                (() => {
                  const evColIdx = colIndexMap.get(activeEventObj.institutionId) ?? 0;
                  const evX = evColIdx * COL_WIDTH + COL_WIDTH / 2;
                  const evY = getYearY(activeEventObj.year, scaleMode);
                  return activeEventObj.participantIds.map((pid) => {
                    const p = people.find((x) => x.id === pid);
                    if (!p) return null;
                    const pos = getPersonPosAtYear(p, activeEventObj.year);
                    if (!pos) return null;
                    return (
                      <line
                        key={`ev-link-${pid}`}
                        x1={evX}
                        y1={evY}
                        x2={pos.x}
                        y2={pos.y}
                        stroke={p.color}
                        strokeWidth={1.8}
                        strokeDasharray="4 3"
                        opacity={0.85}
                      />
                    );
                  });
                })()}

              {/* Person Trajectory Paths & Nodes */}
              {orderedGeometries.map(({ person, pathD, points }) => {
                const tier = getVisualTier(person);
                const isFocused = person.id === focusPersonId;
                const strokeWidth =
                  isFocused
                    ? 4.2
                    : tier === "primary"
                    ? 2.8
                    : tier === "secondary"
                    ? 2.2
                    : tier === "background"
                    ? 1.15
                    : 0.9;
                const opacity =
                  isFocused
                    ? 1
                    : tier === "primary"
                    ? 0.9
                    : tier === "secondary"
                    ? 0.75
                    : tier === "background"
                    ? 0.22
                    : 0.09;

                const isNonScientist = person.group === "book_nonscientist";
                const isExternal = person.group === "external_scientist";

                return (
                  <g
                    key={person.id}
                    className="cursor-pointer transition-opacity duration-150"
                    style={{ opacity }}
                    onMouseEnter={() => setHoveredPersonId(person.id)}
                    onMouseLeave={() => setHoveredPersonId(null)}
                    onClick={() => onSelectPerson(person.id)}
                  >
                    {/* Invisible wider hit area for effortless hovering */}
                    <path d={pathD} fill="none" stroke="transparent" strokeWidth={12} />

                    {/* Visible trajectory line */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke={person.color}
                      strokeWidth={strokeWidth}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={isExternal && !isFocused ? "7 3" : undefined}
                    />

                    {/* Nodes at start, institution transitions, and end */}
                    {points.map((pt, idx) => {
                      const showLabel =
                        (tier === "primary" || isFocused) && (pt.isStart || (isFocused && pt.isTransition));
                      const radius = isFocused ? 5.5 : tier === "primary" ? 4.3 : 3;

                      return (
                        <g key={`${person.id}-pt-${idx}`}>
                          {isNonScientist ? (
                            // Diamond marker for non-scientist book characters
                            <rect
                              x={pt.x - radius}
                              y={pt.y - radius}
                              width={radius * 2}
                              height={radius * 2}
                              rx={1.5}
                              transform={`rotate(45 ${pt.x} ${pt.y})`}
                              fill={person.color}
                              stroke="var(--bg-canvas)"
                              strokeWidth={1.6}
                            />
                          ) : (
                            <>
                              {isExternal && (tier === "primary" || isFocused) && (
                                <circle
                                  cx={pt.x}
                                  cy={pt.y}
                                  r={radius + 3}
                                  fill="none"
                                  stroke={person.color}
                                  strokeWidth={1.2}
                                  strokeDasharray="2 2"
                                />
                              )}
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r={radius}
                                fill={pt.isTransition || pt.isStart ? person.color : "var(--bg-canvas)"}
                                stroke={person.color}
                                strokeWidth={1.8}
                              />
                            </>
                          )}

                          {/* Floating Name Pill at Trajectory Start (or transitions when focused) */}
                          {showLabel && (
                            <g transform={`translate(${pt.x + 8}, ${pt.y - 9})`}>
                              <rect
                                x={-3}
                                y={-2}
                                width={Math.max(54, person.nameKo.length * 10.5 + 10)}
                                height={17}
                                rx={4}
                                fill="var(--bg-surface)"
                                fillOpacity={0.94}
                                stroke={person.color}
                                strokeWidth={isFocused ? 1.5 : 0.9}
                              />
                              <text
                                x={3}
                                y={10}
                                fontSize={10.5}
                                fontWeight={isFocused ? 700 : 600}
                                fill="var(--text-primary)"
                              >
                                {isNonScientist ? "◆ " : ""}
                                {person.nameKo.split(" (")[0]}
                              </text>
                            </g>
                          )}
                        </g>
                      );
                    })}
                  </g>
                );
              })}
            </svg>

            {/* HTML Overlay: Convergence Event Markers (Crisp Interactive Pills) */}
            {events.map((ev) => {
              const colIdx = colIndexMap.get(ev.institutionId) ?? 0;
              const x = colIdx * COL_WIDTH + 6;
              const y = getYearY(ev.year, scaleMode);
              const isSelected = selectedEventId === ev.id;
              const isChapterMatch =
                activeChapterObj && ev.chapters.includes(activeChapterObj.number);

              return (
                <button
                  key={ev.id}
                  type="button"
                  onMouseEnter={() => setHoveredEventId(ev.id)}
                  onMouseLeave={() => setHoveredEventId(null)}
                  onClick={() => onSelectEvent(ev.id)}
                  className="absolute -translate-y-1/2 z-10 flex items-center gap-1 px-2 py-1 rounded-full border text-[10px] font-bold transition-all cursor-pointer max-w-[144px] shadow-xs"
                  style={{
                    left: x,
                    top: y,
                    backgroundColor:
                      isSelected || isChapterMatch
                        ? "var(--accent-primary)"
                        : "var(--bg-surface)",
                    color:
                      isSelected || isChapterMatch
                        ? "var(--text-inverse)"
                        : "var(--text-primary)",
                    borderColor:
                      isSelected || isChapterMatch
                        ? "var(--accent-primary)"
                        : "var(--border-strong)",
                    opacity: focusPersonId && !ev.participantIds.includes(focusPersonId) ? 0.25 : 0.96,
                  }}
                  title={`${ev.year} ${ev.title} (${ev.locationLabel})`}
                >
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span className="truncate">{ev.title.split(" — ")[0].split(" (")[0]}</span>
                </button>
              );
            })}

            {/* Era Floating Watermark Banners */}
            {TIME_ERAS.map((era) => {
              const y = getYearY(era.startYear, scaleMode);
              return (
                <div
                  key={`banner-${era.id}`}
                  className="absolute left-3 pointer-events-none select-none flex items-center gap-2 px-2 py-0.5 rounded text-[10px] font-semibold"
                  style={{
                    top: y + 4,
                    backgroundColor: "var(--bg-elevated)",
                    color: "var(--text-secondary)",
                    opacity: 0.85,
                  }}
                >
                  <BookOpen className="w-3 h-3" />
                  <span>{era.label}</span>
                  <span className="opacity-70">— {era.subtitle}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
