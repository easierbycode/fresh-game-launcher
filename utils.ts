
import { createDefine } from "fresh";


export interface State {
  title: string;
}

export const define = createDefine<State>();

// Utility constants for fresh-game-launcher
export const BUTTON_LABELS: string[] = [
  "A", "B", "X", "Y",
  "L1", "R1", "L2", "R2",
  "Select", "Start",
  "L3", "R3",
  "D-Pad Up", "D-Pad Down", "D-Pad Left", "D-Pad Right",
  "Home", "Snapshot"
];

export const MAPPING_STORAGE_KEY = "gamepad_mappings";

// Helper to get button name by index
export function getButtonName(index: number): string {
  return index < BUTTON_LABELS.length ? BUTTON_LABELS[index] : `Button ${index}`;
}

export type SourceInfo = {
  source: "github" | "url" | "zip";
  repo?: string;
  branch?: string;
  url?: string;
  subdir?: string;
};

export type RecommendedButton = {
  label: string;
  mapsTo: string;
  elementId: string;
};

export type GameEntry = {
  id: string;
  name: string;
  path: string;
  urlPath: string;
  hasThumbnail: boolean;
  sourceInfo?: SourceInfo;
  recommendedButtons?: RecommendedButton[];
};

export function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
