"use client";

import React, { useEffect, useMemo, useState } from "react";
import { PEOPLE } from "@/data/people";
import { CHAPTERS } from "@/data/chapters";
import { CONVERGENCE_EVENTS, INTERACTIONS } from "@/data/interactions";
import { CONCEPTS } from "@/data/concepts";
import { InteractionType, PersonGroup } from "@/data/types";
import { ScaleMode } from "@/lib/timelineScale";
import { AtlasViewMode, HeaderBar } from "./HeaderBar";
import { ChapterNavigator } from "./ChapterNavigator";
import { StorylineCanvas } from "./StorylineCanvas";
import { MatrixNetworkView } from "./MatrixNetworkView";
import { DetailDrawer } from "./DetailDrawer";

export const AtlasExplorer: React.FC = () => {
  const [viewMode, setViewMode] = useState<AtlasViewMode>("storyline");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [scaleMode, setScaleMode] = useState<ScaleMode>("adaptive");
  const [showAllTrajectories, setShowAllTrajectories] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [visibleGroups, setVisibleGroups] = useState<Set<PersonGroup>>(
    () => new Set<PersonGroup>(["book_scientist", "book_nonscientist", "external_scientist"])
  );

  const [activeInteractionTypes, setActiveInteractionTypes] = useState<Set<InteractionType>>(
    () => new Set<InteractionType>(["mentor", "collab", "debate", "friendship"])
  );

  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  // Sync theme attribute on <html>
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const groupCounts = useMemo(() => {
    const counts: Record<PersonGroup, number> = {
      book_scientist: 0,
      book_nonscientist: 0,
      external_scientist: 0,
    };
    PEOPLE.forEach((p) => {
      counts[p.group] += 1;
    });
    return counts;
  }, []);

  const handleToggleGroup = (group: PersonGroup) => {
    setVisibleGroups((prev) => {
      const next = new Set(prev);
      if (next.has(group)) {
        if (next.size > 1) next.delete(group);
      } else {
        next.add(group);
      }
      return next;
    });
  };

  const handleToggleInteractionType = (type: InteractionType) => {
    setActiveInteractionTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  };

  const handleSelectPerson = (personId: string) => {
    setSelectedEventId(null);
    setSelectedPersonId(personId);
  };

  const handleSelectEvent = (eventId: string) => {
    setSelectedPersonId(null);
    setSelectedEventId(eventId);
  };

  const handleSelectChapter = (chapterNum: number | null) => {
    setSelectedChapter(chapterNum);
    setSelectedPersonId(null);
    setSelectedEventId(null);
  };

  const selectedPerson = useMemo(
    () => (selectedPersonId ? PEOPLE.find((p) => p.id === selectedPersonId) ?? null : null),
    [selectedPersonId]
  );

  const selectedEvent = useMemo(
    () => (selectedEventId ? CONVERGENCE_EVENTS.find((e) => e.id === selectedEventId) ?? null : null),
    [selectedEventId]
  );

  return (
    <div className="min-h-screen px-3 sm:px-5 py-3 flex flex-col gap-2.5 max-w-[1920px] mx-auto">
      <HeaderBar
        viewMode={viewMode}
        onChangeView={setViewMode}
        visibleGroups={visibleGroups}
        onToggleGroup={handleToggleGroup}
        showAllTrajectories={showAllTrajectories}
        onToggleShowAll={() => setShowAllTrajectories((v) => !v)}
        scaleMode={scaleMode}
        onToggleScaleMode={() => setScaleMode((m) => (m === "adaptive" ? "uniform" : "adaptive"))}
        searchQuery={searchQuery}
        onChangeSearch={setSearchQuery}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
        groupCounts={groupCounts}
      />

      <ChapterNavigator
        chapters={CHAPTERS}
        people={PEOPLE}
        selectedChapter={selectedChapter}
        onSelectChapter={handleSelectChapter}
        onSelectPerson={handleSelectPerson}
      />

      <main className="flex-1">
        {viewMode === "storyline" ? (
          <StorylineCanvas
            people={PEOPLE}
            chapters={CHAPTERS}
            events={CONVERGENCE_EVENTS}
            interactions={INTERACTIONS}
            visibleGroups={visibleGroups}
            showAllTrajectories={showAllTrajectories}
            scaleMode={scaleMode}
            selectedChapter={selectedChapter}
            selectedPersonId={selectedPersonId}
            selectedEventId={selectedEventId}
            searchQuery={searchQuery}
            onSelectPerson={handleSelectPerson}
            onSelectEvent={handleSelectEvent}
            onSelectChapter={handleSelectChapter}
          />
        ) : (
          <MatrixNetworkView
            people={PEOPLE}
            chapters={CHAPTERS}
            interactions={INTERACTIONS}
            visibleGroups={visibleGroups}
            activeInteractionTypes={activeInteractionTypes}
            selectedChapter={selectedChapter}
            selectedPersonId={selectedPersonId}
            searchQuery={searchQuery}
            onSelectPerson={handleSelectPerson}
            onToggleInteractionType={handleToggleInteractionType}
          />
        )}
      </main>

      <DetailDrawer
        person={selectedPerson}
        event={selectedEvent}
        allPeople={PEOPLE}
        chapters={CHAPTERS}
        interactions={INTERACTIONS}
        concepts={CONCEPTS}
        onClose={() => {
          setSelectedPersonId(null);
          setSelectedEventId(null);
        }}
        onSelectPerson={handleSelectPerson}
        onSelectChapter={(ch) => {
          setSelectedChapter(ch);
          setSelectedPersonId(null);
          setSelectedEventId(null);
        }}
      />
    </div>
  );
};
