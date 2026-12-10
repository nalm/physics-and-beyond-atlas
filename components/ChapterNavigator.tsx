"use client";

import React from "react";
import { BookChapter, Person } from "@/data/types";
import { BookOpen, MapPin, Quote, X } from "lucide-react";

interface ChapterNavigatorProps {
  chapters: BookChapter[];
  people: Person[];
  selectedChapter: number | null;
  onSelectChapter: (chapterNum: number | null) => void;
  onSelectPerson: (personId: string) => void;
}

export const ChapterNavigator: React.FC<ChapterNavigatorProps> = ({
  chapters,
  people,
  selectedChapter,
  onSelectChapter,
  onSelectPerson,
}) => {
  const activeChapter = selectedChapter
    ? chapters.find((c) => c.number === selectedChapter) ?? null
    : null;

  const peopleMap = React.useMemo(() => {
    const m = new Map<string, Person>();
    people.forEach((p) => m.set(p.id, p));
    return m;
  }, [people]);

  return (
    <div className="space-y-2">
      {/* Compact Horizontal 1~20 Chapter Strip */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto px-3 py-2 rounded-xl border"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="flex items-center gap-1.5 pr-2 border-r shrink-0" style={{ borderColor: "var(--border-hairline)" }}>
          <BookOpen className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
          <span className="text-xs font-bold font-serif-book" style={{ color: "var(--text-primary)" }}>
            《부분과 전체》 장별 독서 연동
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectChapter(null)}
          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0 transition-all cursor-pointer border"
          style={{
            backgroundColor: selectedChapter === null ? "var(--accent-primary)" : "transparent",
            color: selectedChapter === null ? "var(--text-inverse)" : "var(--text-secondary)",
            borderColor: selectedChapter === null ? "var(--accent-primary)" : "var(--border-hairline)",
          }}
        >
          전체 보기
        </button>

        {chapters.map((ch) => {
          const isSelected = selectedChapter === ch.number;
          return (
            <button
              key={ch.number}
              type="button"
              onClick={() => onSelectChapter(isSelected ? null : ch.number)}
              title={`제${ch.number}장 ${ch.titleKo} (${ch.yearStart}–${ch.yearEnd})`}
              className="px-2 py-1 rounded-lg text-[11px] font-semibold shrink-0 transition-all cursor-pointer border"
              style={{
                backgroundColor: isSelected ? "var(--accent-primary)" : "var(--bg-elevated)",
                color: isSelected ? "var(--text-inverse)" : "var(--text-secondary)",
                borderColor: isSelected ? "var(--accent-primary)" : "transparent",
              }}
            >
              {ch.number}장
            </button>
          );
        })}
      </div>

      {/* Expanded Reading Guide Banner when a chapter is selected */}
      {activeChapter && (
        <div
          className="px-4 py-3 rounded-xl border flex flex-col lg:flex-row lg:items-center justify-between gap-3"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--accent-primary)",
            borderLeftWidth: 4,
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div className="space-y-1 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="px-2 py-0.5 rounded text-[11px] font-bold"
                style={{
                  backgroundColor: "var(--accent-primary)",
                  color: "var(--text-inverse)",
                }}
              >
                제{activeChapter.number}장
              </span>
              <h3 className="text-sm font-bold font-serif-book" style={{ color: "var(--text-primary)" }}>
                {activeChapter.titleKo}
              </h3>
              <span className="font-mono-year text-xs font-semibold" style={{ color: "var(--accent-primary)" }}>
                ({activeChapter.yearStart}
                {activeChapter.yearEnd !== activeChapter.yearStart ? `–${activeChapter.yearEnd}` : ""})
              </span>
              <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: "var(--text-muted)" }}>
                <MapPin className="w-3 h-3" />
                {activeChapter.locationLabel}
              </span>
            </div>

            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {activeChapter.summary}
            </p>

            {activeChapter.keyQuote && (
              <div
                className="flex items-start gap-1.5 text-[11px] italic pt-0.5"
                style={{ color: "var(--accent-book-nonsci)" }}
              >
                <Quote className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>“{activeChapter.keyQuote}”</span>
              </div>
            )}
          </div>

          <div className="flex flex-col items-start lg:items-end gap-1.5 shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold" style={{ color: "var(--text-muted)" }}>
                이 장의 주요 인물 ({activeChapter.characterIds.length}인)
              </span>
              <button
                type="button"
                onClick={() => onSelectChapter(null)}
                className="p-1 rounded hover:opacity-80 cursor-pointer"
                style={{ color: "var(--text-muted)" }}
                title="장 필터 해제"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 lg:justify-end max-w-md">
              {activeChapter.characterIds.map((pid) => {
                const p = peopleMap.get(pid);
                if (!p) return null;
                const isNonSci = p.group === "book_nonscientist";
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => onSelectPerson(pid)}
                    className="px-2 py-0.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer hover:opacity-85"
                    style={{
                      backgroundColor: "var(--bg-elevated)",
                      borderColor: p.color,
                      color: "var(--text-primary)",
                    }}
                  >
                    {isNonSci ? "◆ " : ""}
                    {p.nameKo.split(" (")[0]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
