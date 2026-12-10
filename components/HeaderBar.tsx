"use client";

import React from "react";
import { PersonGroup } from "@/data/types";
import { ScaleMode } from "@/lib/timelineScale";
import {
  Atom,
  GitBranch,
  Grid2X2,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from "lucide-react";

export type AtlasViewMode = "storyline" | "matrix";

interface HeaderBarProps {
  viewMode: AtlasViewMode;
  onChangeView: (mode: AtlasViewMode) => void;
  visibleGroups: Set<PersonGroup>;
  onToggleGroup: (group: PersonGroup) => void;
  showAllTrajectories: boolean;
  onToggleShowAll: () => void;
  scaleMode: ScaleMode;
  onToggleScaleMode: () => void;
  searchQuery: string;
  onChangeSearch: (q: string) => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  groupCounts: Record<PersonGroup, number>;
}

const GROUP_META: Record<
  PersonGroup,
  { label: string; badge: string; colorVar: string }
> = {
  book_scientist: {
    label: "책 등장 과학자",
    badge: "●",
    colorVar: "var(--accent-book-sci)",
  },
  book_nonscientist: {
    label: "책 등장 비과학자·친구",
    badge: "◆",
    colorVar: "var(--accent-book-nonsci)",
  },
  external_scientist: {
    label: "책 외 핵심 과학자",
    badge: "◌",
    colorVar: "var(--accent-external-sci)",
  },
};

export const HeaderBar: React.FC<HeaderBarProps> = ({
  viewMode,
  onChangeView,
  visibleGroups,
  onToggleGroup,
  showAllTrajectories,
  onToggleShowAll,
  scaleMode,
  onToggleScaleMode,
  searchQuery,
  onChangeSearch,
  theme,
  onToggleTheme,
  groupCounts,
}) => {
  return (
    <header
      className="px-4 py-3 rounded-xl border flex flex-col gap-3"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-hairline)",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      {/* Top Row: Title + View Toggle + Search + Theme */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: "var(--accent-primary-soft)",
              color: "var(--accent-primary)",
            }}
          >
            <Atom className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black font-serif-book leading-tight" style={{ color: "var(--text-primary)" }}>
              《부분과 전체》 &amp; 양자역학 인물 시공간 아틀라스
            </h1>
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              세로축 연도(1900–1975) × 가로축 소속 기관(4대 권역 · 14개 거점) · 58인 이동 궤적과 교류망
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Dual View Switcher */}
          <div
            className="inline-flex p-0.5 rounded-lg border"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <button
              type="button"
              onClick={() => onChangeView("storyline")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer"
              style={{
                backgroundColor: viewMode === "storyline" ? "var(--accent-primary)" : "transparent",
                color: viewMode === "storyline" ? "var(--text-inverse)" : "var(--text-secondary)",
              }}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>이동 궤적 뷰</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeView("matrix")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer"
              style={{
                backgroundColor: viewMode === "matrix" ? "var(--accent-primary)" : "transparent",
                color: viewMode === "matrix" ? "var(--text-inverse)" : "var(--text-secondary)",
              }}
            >
              <Grid2X2 className="w-3.5 h-3.5" />
              <span>매트릭스 · 관계선 뷰</span>
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="인물 · 대학 · 도시 검색..."
              className="pl-8 pr-7 py-1.5 rounded-lg border text-xs w-44 sm:w-52 outline-none"
              style={{
                backgroundColor: "var(--bg-page)",
                borderColor: "var(--border-hairline)",
                color: "var(--text-primary)",
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                style={{ color: "var(--text-muted)" }}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-all"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-hairline)",
              color: "var(--text-primary)",
            }}
            title="웜 라이트 / 양자 다크 테마 전환"
          >
            {theme === "light" ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{theme === "light" ? "다크" : "라이트"}</span>
          </button>
        </div>
      </div>

      {/* Bottom Row: Group Filters + Storyline Density/Scale Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: "var(--border-hairline)" }}>
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(GROUP_META) as PersonGroup[]).map((group) => {
            const meta = GROUP_META[group];
            const active = visibleGroups.has(group);
            return (
              <button
                key={group}
                type="button"
                onClick={() => onToggleGroup(group)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-all cursor-pointer"
                style={{
                  backgroundColor: active ? "var(--bg-elevated)" : "transparent",
                  borderColor: active ? meta.colorVar : "var(--border-hairline)",
                  color: active ? "var(--text-primary)" : "var(--text-muted)",
                  opacity: active ? 1 : 0.5,
                }}
              >
                <span style={{ color: meta.colorVar }}>{meta.badge}</span>
                <span>{meta.label}</span>
                <span className="font-mono-year text-[10px] opacity-75">({groupCounts[group]})</span>
              </button>
            );
          })}
        </div>

        {viewMode === "storyline" && (
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <button
              type="button"
              onClick={onToggleShowAll}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-semibold cursor-pointer transition-all"
              style={{
                backgroundColor: showAllTrajectories ? "var(--accent-primary-soft)" : "var(--bg-elevated)",
                borderColor: showAllTrajectories ? "var(--accent-primary)" : "var(--border-hairline)",
                color: showAllTrajectories ? "var(--accent-primary)" : "var(--text-secondary)",
              }}
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span>{showAllTrajectories ? "전원 궤적 선명히 표시 중" : "핵심 14인 강조 (배경 44인)"}</span>
            </button>

            <button
              type="button"
              onClick={onToggleScaleMode}
              className="px-2.5 py-1 rounded-lg border font-semibold cursor-pointer transition-all"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-hairline)",
                color: "var(--text-secondary)",
              }}
              title="사건 밀도에 따른 가변 연도 간격 vs 1년 균등 간격 전환"
            >
              연도 축: {scaleMode === "adaptive" ? "밀도 가변" : "균등 간격"}
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
