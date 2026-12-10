"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  BookChapter,
  InstitutionId,
  Interaction,
  InteractionType,
  Person,
  PersonGroup,
} from "@/data/types";
import { INSTITUTIONS, REGIONS } from "@/data/institutions";
import { INTERACTION_META } from "@/data/interactions";

interface MatrixNetworkViewProps {
  people: Person[];
  chapters: BookChapter[];
  interactions: Interaction[];
  visibleGroups: Set<PersonGroup>;
  activeInteractionTypes: Set<InteractionType>;
  selectedChapter: number | null;
  selectedPersonId: string | null;
  searchQuery: string;
  onSelectPerson: (personId: string) => void;
  onToggleInteractionType: (type: InteractionType) => void;
}

interface MatrixBand {
  id: string;
  label: string;
  range: string;
  startYear: number;
  endYear: number;
  chaptersHint: string;
}

const MATRIX_BANDS: MatrixBand[] = [
  { id: "b1", label: "고전 양자론 전사", range: "1900–1918", startYear: 1900, endYear: 1918, chaptersHint: "배경 전사" },
  { id: "b2", label: "청년기 · 뮌헨–괴팅엔", range: "1919–1924", startYear: 1919, endYear: 1924, chaptersHint: "1장 ~ 4장" },
  { id: "b3", label: "양자역학 혁명과 솔베이", range: "1925–1929", startYear: 1925, endYear: 1929, chaptersHint: "5장 ~ 8장" },
  { id: "b4", label: "철학 논쟁과 나치 집권", range: "1930–1936", startYear: 1930, endYear: 1936, chaptersHint: "9장 ~ 13장" },
  { id: "b5", label: "핵분열 · 2차 대전 · 맨해튼", range: "1937–1945", startYear: 1937, endYear: 1945, chaptersHint: "14장 ~ 16장" },
  { id: "b6", label: "전후 재건 · QED · 18인 선언", range: "1946–1958", startYear: 1946, endYear: 1958, chaptersHint: "16장 ~ 19장" },
  { id: "b7", label: "플라톤 철학 · 벨 부등식", range: "1959–1975", startYear: 1959, endYear: 1975, chaptersHint: "20장 +" },
];

interface SvgEdge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  dash?: string;
  kind: "mobility" | InteractionType;
}

export const MatrixNetworkView: React.FC<MatrixNetworkViewProps> = ({
  people,
  chapters,
  interactions,
  visibleGroups,
  activeInteractionTypes,
  selectedChapter,
  selectedPersonId,
  searchQuery,
  onSelectPerson,
  onToggleInteractionType,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredPersonId, setHoveredPersonId] = useState<string | null>(null);
  const [edges, setEdges] = useState<SvgEdge[]>([]);

  const focusPersonId = hoveredPersonId ?? selectedPersonId;

  const activeChapterObj = useMemo(
    () => (selectedChapter ? chapters.find((c) => c.number === selectedChapter) ?? null : null),
    [selectedChapter, chapters]
  );

  const filteredPeople = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return people.filter((p) => {
      if (!visibleGroups.has(p.group)) return false;
      if (!q) return true;
      const hay = `${p.nameKo} ${p.nameEn} ${p.field} ${p.shortRole} ${p.stints
        .map((s) => s.placeDetail)
        .join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [people, visibleGroups, searchQuery]);

  // Connected people for focusPersonId
  const connectedIds = useMemo(() => {
    const set = new Set<string>();
    if (!focusPersonId) return set;
    set.add(focusPersonId);
    interactions.forEach((rel) => {
      if (!activeInteractionTypes.has(rel.type)) return;
      if (rel.fromId === focusPersonId) set.add(rel.toId);
      if (rel.toId === focusPersonId) set.add(rel.fromId);
    });
    return set;
  }, [focusPersonId, interactions, activeInteractionTypes]);

  // Map cell[bandId][institutionId] => array of { person, placeDetail }
  const cellMap = useMemo(() => {
    const map: Record<string, Record<InstitutionId, { person: Person; placeDetail: string }[]>> = {};
    MATRIX_BANDS.forEach((band) => {
      map[band.id] = {} as Record<InstitutionId, { person: Person; placeDetail: string }[]>;
      INSTITUTIONS.forEach((inst) => {
        map[band.id][inst.id] = [];
      });
    });

    filteredPeople.forEach((person) => {
      MATRIX_BANDS.forEach((band) => {
        const seenInst = new Set<InstitutionId>();
        person.stints.forEach((stint) => {
          const overlaps = stint.startYear <= band.endYear && stint.endYear >= band.startYear;
          if (overlaps && !seenInst.has(stint.institutionId)) {
            seenInst.add(stint.institutionId);
            map[band.id][stint.institutionId].push({
              person,
              placeDetail: stint.placeDetail,
            });
          }
        });
      });
    });

    return map;
  }, [filteredPeople]);

  const regionSpans = useMemo(
    () =>
      REGIONS.map((reg) => ({
        region: reg,
        count: INSTITUTIONS.filter((i) => i.regionId === reg.id).length,
      })),
    []
  );

  // Recalculate SVG mobility & interaction lines for the focused person
  const recomputeEdges = useCallback(() => {
    if (!containerRef.current || !focusPersonId) {
      setEdges([]);
      return;
    }
    const container = containerRef.current;
    const cRect = container.getBoundingClientRect();
    const sLeft = container.scrollLeft;
    const sTop = container.scrollTop;

    const getCenter = (el: Element) => {
      const r = el.getBoundingClientRect();
      return {
        x: r.left - cRect.left + sLeft + r.width / 2,
        y: r.top - cRect.top + sTop + r.height / 2,
      };
    };

    const newEdges: SvgEdge[] = [];
    const focusPerson = people.find((p) => p.id === focusPersonId);
    if (!focusPerson) {
      setEdges([]);
      return;
    }

    // 1. Chronological mobility line across bands for the focused person
    const focusNodes = Array.from(
      container.querySelectorAll(`[data-chip-person="${focusPersonId}"]`)
    );
    for (let i = 0; i < focusNodes.length - 1; i++) {
      const a = getCenter(focusNodes[i]);
      const b = getCenter(focusNodes[i + 1]);
      newEdges.push({
        id: `mob-${i}`,
        x1: a.x,
        y1: a.y,
        x2: b.x,
        y2: b.y,
        color: focusPerson.color,
        kind: "mobility",
      });
    }

    // 2. Interaction edges from focused person to connected people (pick closest band node)
    interactions.forEach((rel) => {
      if (!activeInteractionTypes.has(rel.type)) return;
      if (rel.fromId !== focusPersonId && rel.toId !== focusPersonId) return;
      const otherId = rel.fromId === focusPersonId ? rel.toId : rel.fromId;

      const targetBand =
        MATRIX_BANDS.find((b) => rel.yearStart >= b.startYear && rel.yearStart <= b.endYear) ??
        MATRIX_BANDS[2];

      const srcEl =
        container.querySelector(`[data-chip-key="${targetBand.id}::${focusPersonId}"]`) ??
        focusNodes[0];
      const dstEl =
        container.querySelector(`[data-chip-key="${targetBand.id}::${otherId}"]`) ??
        container.querySelector(`[data-chip-person="${otherId}"]`);

      if (srcEl && dstEl) {
        const a = getCenter(srcEl);
        const b = getCenter(dstEl);
        const meta = INTERACTION_META[rel.type];
        newEdges.push({
          id: rel.id,
          x1: a.x,
          y1: a.y,
          x2: b.x,
          y2: b.y,
          color: meta.colorVar,
          dash: meta.dash,
          kind: rel.type,
        });
      }
    });

    setEdges(newEdges);
  }, [focusPersonId, people, interactions, activeInteractionTypes]);

  useLayoutEffect(() => {
    recomputeEdges();
  }, [recomputeEdges]);

  useEffect(() => {
    window.addEventListener("resize", recomputeEdges);
    return () => window.removeEventListener("resize", recomputeEdges);
  }, [recomputeEdges]);

  return (
    <div className="space-y-2.5">
      {/* Interaction Relation Legend & Filter Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>
            교류 관계선 필터 (인물 호버·클릭 시 표시):
          </span>
          {(Object.keys(INTERACTION_META) as InteractionType[]).map((type) => {
            const meta = INTERACTION_META[type];
            const active = activeInteractionTypes.has(type);
            return (
              <button
                key={type}
                type="button"
                onClick={() => onToggleInteractionType(type)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-all cursor-pointer"
                style={{
                  backgroundColor: active ? "var(--bg-elevated)" : "transparent",
                  borderColor: active ? meta.colorVar : "var(--border-hairline)",
                  color: active ? "var(--text-primary)" : "var(--text-muted)",
                  opacity: active ? 1 : 0.55,
                }}
              >
                <span
                  className="inline-block w-4 h-0.5"
                  style={{
                    borderTop: `2px ${meta.dash ? "dashed" : "solid"} ${meta.colorVar}`,
                  }}
                />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>
        <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
          실선 = 선택한 인물의 소속 이동 경로 · 색상선 = 타 인물과의 교류
        </span>
      </div>

      {/* Scrollable Matrix Table + SVG Overlay */}
      <div
        ref={containerRef}
        className="relative w-full h-[calc(100vh-240px)] min-h-[540px] overflow-auto rounded-xl border"
        style={{
          backgroundColor: "var(--bg-canvas)",
          borderColor: "var(--border-hairline)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <div className="relative min-w-[2280px]">
          {/* SVG Overlay for Mobility & Interaction Lines */}
          {edges.length > 0 && (
            <svg
              className="pointer-events-none absolute inset-0 z-20"
              width="100%"
              height="100%"
              style={{ overflow: "visible" }}
            >
              {edges.map((edge) => {
                const dx = edge.x2 - edge.x1;
                const dy = edge.y2 - edge.y1;
                const cx1 = edge.x1 + dx * 0.25;
                const cy1 = edge.y1 + dy * 0.65;
                const cx2 = edge.x2 - dx * 0.25;
                const cy2 = edge.y2 - dy * 0.15;
                const d = `M ${edge.x1} ${edge.y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${edge.x2} ${edge.y2}`;
                const isMob = edge.kind === "mobility";
                return (
                  <g key={edge.id}>
                    <path
                      d={d}
                      fill="none"
                      stroke={edge.color}
                      strokeWidth={isMob ? 3.2 : 2.1}
                      strokeDasharray={edge.dash}
                      strokeLinecap="round"
                      opacity={isMob ? 0.92 : 0.82}
                    />
                    <circle cx={edge.x2} cy={edge.y2} r={isMob ? 4 : 3} fill={edge.color} />
                  </g>
                );
              })}
            </svg>
          )}

          {/* Table */}
          <table className="w-full border-collapse table-fixed">
            <thead className="sticky top-0 z-30" style={{ backgroundColor: "var(--bg-header)", backdropFilter: "blur(8px)" }}>
              {/* Tier 1: Regions */}
              <tr>
                <th
                  rowSpan={2}
                  className="sticky left-0 z-40 w-[160px] p-2.5 text-left border-b border-r"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-strong)",
                  }}
                >
                  <div className="text-xs font-bold" style={{ color: "var(--accent-primary)" }}>
                    시대 구간
                  </div>
                  <div className="text-[10px] font-normal mt-0.5" style={{ color: "var(--text-muted)" }}>
                    1900 – 1975 (7구간)
                  </div>
                </th>
                {regionSpans.map(({ region, count }) => (
                  <th
                    key={region.id}
                    colSpan={count}
                    className="px-3 py-1.5 text-left text-[11px] font-bold border-b border-r"
                    style={{
                      borderColor: "var(--border-hairline)",
                      color: region.colorVar,
                    }}
                  >
                    {region.nameKo}
                  </th>
                ))}
              </tr>
              {/* Tier 2: 14 Institutions */}
              <tr>
                {INSTITUTIONS.map((inst, idx) => (
                  <th
                    key={inst.id}
                    className="w-[152px] px-2 py-2 text-left border-b border-r align-top"
                    style={{
                      borderColor: "var(--border-strong)",
                      backgroundColor: idx % 2 === 1 ? "var(--bg-column-alt)" : "transparent",
                    }}
                  >
                    <div className="text-[12px] font-bold truncate" style={{ color: "var(--text-primary)" }}>
                      {inst.shortName}
                    </div>
                    <div className="text-[10px] font-normal truncate mt-0.5" style={{ color: "var(--text-muted)" }}>
                      {inst.subLabel}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {MATRIX_BANDS.map((band) => {
                const isChapterBand =
                  activeChapterObj &&
                  activeChapterObj.yearStart <= band.endYear &&
                  activeChapterObj.yearEnd >= band.startYear;

                return (
                  <tr
                    key={band.id}
                    style={{
                      backgroundColor: isChapterBand ? "var(--bg-highlight-band)" : undefined,
                    }}
                  >
                    {/* Sticky Row Header */}
                    <td
                      className="sticky left-0 z-10 p-3 align-top border-b border-r"
                      style={{
                        backgroundColor: "var(--bg-surface)",
                        borderColor: "var(--border-strong)",
                      }}
                    >
                      <div className="font-mono-year text-xs font-bold" style={{ color: "var(--accent-primary)" }}>
                        {band.range}
                      </div>
                      <div className="text-xs font-bold mt-1 leading-snug" style={{ color: "var(--text-primary)" }}>
                        {band.label}
                      </div>
                      <div
                        className="inline-block mt-1.5 px-1.5 py-0.5 rounded text-[10px] font-semibold"
                        style={{
                          backgroundColor: "var(--bg-elevated)",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {band.chaptersHint}
                      </div>
                    </td>

                    {/* 14 Institution Cells */}
                    {INSTITUTIONS.map((inst, idx) => {
                      const items = cellMap[band.id][inst.id];
                      return (
                        <td
                          key={`${band.id}-${inst.id}`}
                          className="p-2 align-top border-b border-r"
                          style={{
                            borderColor: "var(--border-hairline)",
                            backgroundColor: idx % 2 === 1 ? "var(--bg-column-alt)" : "transparent",
                          }}
                        >
                          <div className="flex flex-col gap-1.5">
                            {items.map(({ person, placeDetail }) => {
                              const isFocused = person.id === focusPersonId;
                              const isConnected = connectedIds.has(person.id);
                              const isChapterChar =
                                activeChapterObj && activeChapterObj.characterIds.includes(person.id);
                              const dimmed =
                                (focusPersonId && !isConnected) ||
                                (!focusPersonId && activeChapterObj && !isChapterChar);

                              const isNonSci = person.group === "book_nonscientist";
                              const isExt = person.group === "external_scientist";

                              return (
                                <button
                                  key={`${band.id}-${inst.id}-${person.id}`}
                                  type="button"
                                  data-chip-person={person.id}
                                  data-chip-key={`${band.id}::${person.id}`}
                                  onMouseEnter={() => setHoveredPersonId(person.id)}
                                  onMouseLeave={() => setHoveredPersonId(null)}
                                  onClick={() => onSelectPerson(person.id)}
                                  className="relative z-10 text-left px-2 py-1.5 rounded-lg border transition-all cursor-pointer"
                                  style={{
                                    backgroundColor: isFocused
                                      ? "var(--bg-elevated)"
                                      : "var(--bg-surface)",
                                    borderTopColor: isFocused
                                      ? person.color
                                      : isNonSci
                                      ? "var(--accent-book-nonsci)"
                                      : isExt
                                      ? "var(--accent-external-sci)"
                                      : "var(--border-hairline)",
                                    borderRightColor: isFocused
                                      ? person.color
                                      : isNonSci
                                      ? "var(--accent-book-nonsci)"
                                      : isExt
                                      ? "var(--accent-external-sci)"
                                      : "var(--border-hairline)",
                                    borderBottomColor: isFocused
                                      ? person.color
                                      : isNonSci
                                      ? "var(--accent-book-nonsci)"
                                      : isExt
                                      ? "var(--accent-external-sci)"
                                      : "var(--border-hairline)",
                                    borderLeftWidth: 3.5,
                                    borderLeftColor: person.color,
                                    borderStyle: isExt ? "dashed" : "solid",
                                    opacity: dimmed ? 0.24 : 1,
                                    transform: isFocused ? "scale(1.02)" : undefined,
                                  }}
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <span
                                      className="text-[11px] font-bold leading-tight truncate"
                                      style={{ color: "var(--text-primary)" }}
                                    >
                                      {isNonSci ? "◆ " : ""}
                                      {person.nameKo.split(" (")[0]}
                                    </span>
                                    {person.bookChapters.length > 0 && (
                                      <span
                                        className="text-[9px] px-1 rounded font-semibold shrink-0"
                                        style={{
                                          backgroundColor: isNonSci
                                            ? "rgba(180, 83, 9, 0.14)"
                                            : "var(--accent-primary-soft)",
                                          color: isNonSci
                                            ? "var(--accent-book-nonsci)"
                                            : "var(--accent-primary)",
                                        }}
                                      >
                                        책
                                      </span>
                                    )}
                                  </div>
                                  <div
                                    className="text-[9.5px] leading-tight truncate mt-0.5"
                                    style={{ color: "var(--text-muted)" }}
                                    title={placeDetail}
                                  >
                                    {placeDetail}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
