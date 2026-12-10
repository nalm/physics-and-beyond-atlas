"use client";

import React, { useState } from "react";
import {
  BookChapter,
  ConvergenceEvent,
  Interaction,
  Person,
  PhysicsConcept,
} from "@/data/types";
import { INSTITUTIONS } from "@/data/institutions";
import { INTERACTION_META } from "@/data/interactions";
import {
  ArrowRight,
  Atom,
  BookOpen,
  ChevronDown,
  ChevronUp,
  MapPin,
  Quote,
  Sparkles,
  Users,
  X,
} from "lucide-react";

interface DetailDrawerProps {
  person: Person | null;
  event: ConvergenceEvent | null;
  allPeople: Person[];
  chapters: BookChapter[];
  interactions: Interaction[];
  concepts: PhysicsConcept[];
  onClose: () => void;
  onSelectPerson: (personId: string) => void;
  onSelectChapter: (chapterNum: number) => void;
}

const GROUP_LABEL = {
  book_scientist: "《부분과 전체》 등장 과학자",
  book_nonscientist: "《부분과 전체》 등장 비과학자 · 친구",
  external_scientist: "양자역학사 핵심 과학자 (책 외)",
};

export const DetailDrawer: React.FC<DetailDrawerProps> = ({
  person,
  event,
  allPeople,
  chapters,
  interactions,
  concepts,
  onClose,
  onSelectPerson,
  onSelectChapter,
}) => {
  const [expandedConceptId, setExpandedConceptId] = useState<string | null>(null);

  if (!person && !event) return null;

  const peopleMap = new Map(allPeople.map((p) => [p.id, p]));
  const instMap = new Map(INSTITUTIONS.map((i) => [i.id, i]));
  const conceptMap = new Map(concepts.map((c) => [c.id, c]));
  const chapterMap = new Map(chapters.map((c) => [c.number, c]));

  const personInteractions = person
    ? interactions.filter((r) => r.fromId === person.id || r.toId === person.id)
    : [];

  const linkedConcepts: PhysicsConcept[] = person
    ? person.conceptIds.map((id) => conceptMap.get(id)).filter((c): c is PhysicsConcept => Boolean(c))
    : event?.conceptIds
    ? event.conceptIds.map((id) => conceptMap.get(id)).filter((c): c is PhysicsConcept => Boolean(c))
    : [];

  return (
    <aside
      className="fixed top-0 right-0 z-50 h-full w-full max-w-[440px] border-l flex flex-col overflow-hidden"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-strong)",
        boxShadow: "var(--shadow-drawer)",
      }}
    >
      {/* Top Bar */}
      <div
        className="px-5 py-4 border-b flex items-start justify-between gap-3 shrink-0"
        style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-elevated)" }}
      >
        {person ? (
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: person.color }}
              />
              <span className="text-[11px] font-bold" style={{ color: "var(--text-secondary)" }}>
                {GROUP_LABEL[person.group]}
              </span>
            </div>
            <h2 className="text-lg font-black font-serif-book leading-snug" style={{ color: "var(--text-primary)" }}>
              {person.nameKo}
            </h2>
            <div className="text-xs flex flex-wrap items-center gap-2 mt-0.5" style={{ color: "var(--text-muted)" }}>
              <span>{person.nameEn}</span>
              <span>·</span>
              <span className="font-mono-year">
                {person.birthYear}–{person.deathYear ?? "?"}
              </span>
              <span>·</span>
              <span>{person.field}</span>
            </div>
          </div>
        ) : event ? (
          <div>
            <div className="flex items-center gap-1.5 mb-1" style={{ color: "var(--accent-primary)" }}>
              <Sparkles className="w-3.5 h-3.5" />
              <span className="text-[11px] font-bold">역사적 집결 · 대화 사건 ({event.year})</span>
            </div>
            <h2 className="text-base font-black font-serif-book leading-snug" style={{ color: "var(--text-primary)" }}>
              {event.title}
            </h2>
            <div className="text-xs flex items-center gap-1 mt-1" style={{ color: "var(--text-muted)" }}>
              <MapPin className="w-3.5 h-3.5" />
              <span>{event.locationLabel}</span>
            </div>
          </div>
        ) : null}

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg border cursor-pointer shrink-0 hover:opacity-80"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-hairline)",
            color: "var(--text-secondary)",
          }}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        {/* PERSON VIEW */}
        {person && (
          <>
            {/* Summary & Book Role */}
            <section className="space-y-2.5">
              <p className="text-xs font-semibold" style={{ color: "var(--accent-primary)" }}>
                {person.shortRole}
              </p>
              <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {person.bio}
              </p>

              {person.bookRole && (
                <div
                  className="p-3 rounded-xl border space-y-1.5"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-bold" style={{ color: "var(--accent-book-nonsci)" }}>
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>《부분과 전체》 속 위상</span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--text-primary)" }}>
                    {person.bookRole}
                  </p>
                  {person.bookChapters.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {person.bookChapters.map((chNum) => {
                        const ch = chapterMap.get(chNum);
                        return (
                          <button
                            key={chNum}
                            type="button"
                            onClick={() => onSelectChapter(chNum)}
                            className="px-2 py-0.5 rounded text-[10.5px] font-bold cursor-pointer border transition-all hover:opacity-85"
                            style={{
                              backgroundColor: "var(--bg-surface)",
                              borderColor: "var(--accent-primary)",
                              color: "var(--accent-primary)",
                            }}
                            title={ch ? `제${ch.number}장 ${ch.titleKo}` : undefined}
                          >
                            제{chNum}장
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Institutional Mobility Timeline */}
            <section className="space-y-2">
              <h3 className="text-xs font-bold flex items-center gap-1.5" style={{ color: "var(--text-primary)" }}>
                <MapPin className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
                <span>연도별 소속 기관 이동 이력</span>
              </h3>
              <div className="relative pl-4 space-y-2.5 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-0.5 before:bg-[var(--border-strong)]">
                {person.stints.map((stint, idx) => {
                  const inst = instMap.get(stint.institutionId);
                  return (
                    <div
                      key={`${stint.startYear}-${idx}`}
                      className="relative p-2.5 rounded-lg border"
                      style={{
                        backgroundColor: "var(--bg-page)",
                        borderColor: "var(--border-hairline)",
                      }}
                    >
                      <span
                        className="absolute -left-[15px] top-3.5 w-2.5 h-2.5 rounded-full border-2"
                        style={{
                          backgroundColor: person.color,
                          borderColor: "var(--bg-surface)",
                        }}
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-year text-[11px] font-bold" style={{ color: "var(--accent-primary)" }}>
                          {stint.startYear}–{stint.endYear}
                        </span>
                        <span
                          className="text-[10px] px-1.5 py-0.5 rounded font-semibold"
                          style={{
                            backgroundColor: "var(--bg-elevated)",
                            color: "var(--text-secondary)",
                          }}
                        >
                          {inst?.shortName}
                        </span>
                      </div>
                      <div className="text-xs font-bold mt-1" style={{ color: "var(--text-primary)" }}>
                        {stint.placeDetail}
                      </div>
                      <div className="text-[11px] mt-0.5" style={{ color: "var(--text-secondary)" }}>
                        {stint.role}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Interaction Network */}
            {personInteractions.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-xs font-bold flex items-center gap-1.5" style={{ color: "var(--text-primary)" }}>
                  <Users className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
                  <span>주요 교류 인물 ({personInteractions.length})</span>
                </h3>
                <div className="space-y-2">
                  {personInteractions.map((rel) => {
                    const otherId = rel.fromId === person.id ? rel.toId : rel.fromId;
                    const other = peopleMap.get(otherId);
                    if (!other) return null;
                    const meta = INTERACTION_META[rel.type];
                    return (
                      <div
                        key={rel.id}
                        className="p-2.5 rounded-lg border space-y-1"
                        style={{
                          backgroundColor: "var(--bg-page)",
                          borderTopColor: "var(--border-hairline)",
                          borderRightColor: "var(--border-hairline)",
                          borderBottomColor: "var(--border-hairline)",
                          borderLeftWidth: 3,
                          borderLeftColor: meta.colorVar,
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectPerson(other.id)}
                            className="inline-flex items-center gap-1 text-xs font-bold cursor-pointer hover:underline"
                            style={{ color: "var(--text-primary)" }}
                          >
                            <span>{other.nameKo.split(" (")[0]}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                          <span
                            className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                            style={{
                              backgroundColor: "var(--bg-elevated)",
                              color: meta.colorVar,
                            }}
                          >
                            {meta.label} · {rel.yearStart}
                          </span>
                        </div>
                        <div className="text-[11px] font-semibold" style={{ color: "var(--text-secondary)" }}>
                          {rel.title}
                        </div>
                        <p className="text-[11px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
                          {rel.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}

        {/* EVENT VIEW */}
        {event && (
          <>
            <section className="space-y-3">
              <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {event.summary}
              </p>

              {event.quote && (
                <div
                  className="p-3 rounded-xl border space-y-1"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  <div className="flex items-start gap-1.5 text-xs italic font-serif-book" style={{ color: "var(--text-primary)" }}>
                    <Quote className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--accent-book-nonsci)" }} />
                    <span>“{event.quote}”</span>
                  </div>
                  {event.quoteSpeaker && (
                    <div className="text-[11px] text-right font-semibold" style={{ color: "var(--text-muted)" }}>
                      — {event.quoteSpeaker}
                    </div>
                  )}
                </div>
              )}

              {event.chapters.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold" style={{ color: "var(--text-muted)" }}>
                    관련 장:
                  </span>
                  {event.chapters.map((chNum) => (
                    <button
                      key={chNum}
                      type="button"
                      onClick={() => onSelectChapter(chNum)}
                      className="px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer border"
                      style={{
                        backgroundColor: "var(--accent-primary-soft)",
                        borderColor: "var(--accent-primary)",
                        color: "var(--accent-primary)",
                      }}
                    >
                      《부분과 전체》 제{chNum}장
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-2">
              <h3 className="text-xs font-bold flex items-center gap-1.5" style={{ color: "var(--text-primary)" }}>
                <Users className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
                <span>참여 · 관련 인물 ({event.participantIds.length}인)</span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {event.participantIds.map((pid) => {
                  const p = peopleMap.get(pid);
                  if (!p) return null;
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => onSelectPerson(pid)}
                      className="px-2.5 py-1 rounded-full border text-xs font-semibold cursor-pointer transition-all hover:opacity-85"
                      style={{
                        backgroundColor: "var(--bg-page)",
                        borderColor: p.color,
                        color: "var(--text-primary)",
                      }}
                    >
                      {p.group === "book_nonscientist" ? "◆ " : ""}
                      {p.nameKo.split(" (")[0]}
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* Linked Physics Concepts (from 125-Year QM Timeline) */}
        {linkedConcepts.length > 0 && (
          <section className="space-y-2 pt-2 border-t" style={{ borderColor: "var(--border-hairline)" }}>
            <h3 className="text-xs font-bold flex items-center gap-1.5" style={{ color: "var(--text-primary)" }}>
              <Atom className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
              <span>연동 물리 이론 · 마일스톤 카드</span>
            </h3>
            <div className="space-y-2">
              {linkedConcepts.map((c) => {
                const isOpen = expandedConceptId === c.id;
                return (
                  <div
                    key={c.id}
                    className="rounded-xl border overflow-hidden"
                    style={{
                      backgroundColor: "var(--bg-page)",
                      borderColor: "var(--border-hairline)",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedConceptId(isOpen ? null : c.id)}
                      className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-year text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ backgroundColor: "var(--accent-primary-soft)", color: "var(--accent-primary)" }}>
                            {c.year}
                          </span>
                          <span className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>
                            {c.titleKo}
                          </span>
                        </div>
                        {c.formula && (
                          <div className="font-mono-year text-[11px] mt-1" style={{ color: "var(--accent-book-nonsci)" }}>
                            {c.formula}
                          </div>
                        )}
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 shrink-0" style={{ color: "var(--text-muted)" }} />
                      ) : (
                        <ChevronDown className="w-4 h-4 shrink-0" style={{ color: "var(--text-muted)" }} />
                      )}
                    </button>
                    {isOpen && (
                      <div
                        className="px-3 pb-3 pt-1 border-t space-y-1.5"
                        style={{ borderColor: "var(--border-hairline)" }}
                      >
                        <div className="text-[11px] font-semibold" style={{ color: "var(--accent-primary)" }}>
                          의의: {c.significance}
                        </div>
                        <p className="text-[11px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                          {c.detail}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </aside>
  );
};
