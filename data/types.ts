export type RegionId = "german" | "europe" | "north_america" | "asia";

export type InstitutionId =
  | "munich"
  | "gottingen"
  | "berlin"
  | "leipzig_germany"
  | "zurich_vienna"
  | "copenhagen"
  | "uk"
  | "western_europe"
  | "ussr"
  | "princeton"
  | "us_east_midwest"
  | "us_west"
  | "los_alamos"
  | "asia_global";

export type PersonGroup =
  | "book_scientist"
  | "book_nonscientist"
  | "external_scientist";

export type InteractionType = "mentor" | "collab" | "debate" | "friendship";

export interface RegionGroup {
  id: RegionId;
  nameKo: string;
  nameEn: string;
  colorVar: string;
  description: string;
}

export interface InstitutionColumn {
  id: InstitutionId;
  regionId: RegionId;
  shortName: string;
  nameKo: string;
  subLabel: string;
  description: string;
}

export interface Stint {
  startYear: number;
  endYear: number;
  institutionId: InstitutionId;
  placeDetail: string;
  role: string;
  note?: string;
}

export interface Person {
  id: string;
  nameKo: string;
  nameEn: string;
  birthYear: number;
  deathYear?: number | null;
  group: PersonGroup;
  isCore: boolean;
  color: string;
  field: string;
  shortRole: string;
  bookChapters: number[];
  bookRole?: string;
  bio: string;
  stints: Stint[];
  conceptIds: string[];
}

export interface Interaction {
  id: string;
  fromId: string;
  toId: string;
  type: InteractionType;
  yearStart: number;
  yearEnd?: number;
  title: string;
  description: string;
  chapter?: number;
  locationId?: InstitutionId;
}

export interface ConvergenceEvent {
  id: string;
  year: number;
  endYear?: number;
  title: string;
  locationLabel: string;
  institutionId: InstitutionId;
  participantIds: string[];
  chapters: number[];
  summary: string;
  quote?: string;
  quoteSpeaker?: string;
  conceptIds?: string[];
}

export interface BookChapter {
  number: number;
  titleKo: string;
  titleDe: string;
  yearStart: number;
  yearEnd: number;
  locations: InstitutionId[];
  locationLabel: string;
  characterIds: string[];
  summary: string;
  keyTheme: string;
  keyQuote?: string;
}

export interface PhysicsConcept {
  id: string;
  year: string;
  titleKo: string;
  titleEn: string;
  formula?: string;
  personIds: string[];
  significance: string;
  detail: string;
}

export interface TimeEra {
  id: string;
  label: string;
  subtitle: string;
  startYear: number;
  endYear: number;
}
