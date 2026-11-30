export type AgeGroup = '2' | '3' | '4';

export type WorldId =
  | 'lab'
  | 'colors'
  | 'inclusive'
  | 'robotics'
  | 'nature'
  | 'smart';

export type ActivityEngineType =
  | 'tap-target'
  | 'sound-match'
  | 'drag-sort'
  | 'shape-fit'
  | 'science-experiment'
  | 'color-mix'
  | 'pattern-complete'
  | 'robot-coding'
  | 'build-construct'
  | 'compare-measure'
  | 'count-match'
  | 'size-order'
  | 'memory-hidden'
  | 'calm-follow'
  | 'creative-compose'
  | 'difference-find'
  | 'spot-change'
  | 'pair-match'
  | 'path-follow'
  | 'lab-riddle'
  | 'missing-color'
  | 'rainbow-builder'
  | 'star-watch'
  | 'butterfly-garden'
  | 'robot-builder'
  | 'robot-mission'
  | 'magic-garden'
  | 'number-compare'
  | 'shape-city';

export interface VisualItem {
  id: string;
  label: string; // Kazakh label
  icon: string; // Key in KazakhIllustration
  color?: string; // Exact hex color when relevant
  size?: 'sm' | 'md' | 'lg';
  count?: number; // For quantity items
  trait?: string; // For sorting / categories
  secondaryTrait?: string;
  soundType?: string; // For sound-match activities
}

export interface ScienceExperimentConfig {
  question: string;
  predictPrompt: string;
  predictionOptions: {
    id: string;
    label: string;
    icon: string;
    color?: string;
    isCorrect: boolean;
  }[];
  experimentActionLabel: string;
  experimentType:
    | 'float-sink'
    | 'magnet'
    | 'ice-melt'
    | 'color-mix'
    | 'shadow-light'
    | 'plant-grow'
    | 'wind-move'
    | 'water-pour'
    | 'material-absorb'
    | 'bubbles-touch';
  testObject: VisualItem;
  resultText: string;
  explanation: string;
}

export interface CodingGridConfig {
  gridSize: number; // e.g., 3 or 4
  start: { x: number; y: number };
  goal: { x: number; y: number };
  obstacles: { x: number; y: number }[];
  goalItem: VisualItem;
  maxSteps: number;
}

export interface DragSortConfig {
  buckets: {
    id: string;
    label: string;
    color?: string;
    icon: string;
    acceptTrait: string;
  }[];
  items: VisualItem[];
}

export interface PatternConfig {
  sequence: VisualItem[]; // includes one { id: 'missing', ... } slot
  missingIndex: number;
  choices: VisualItem[];
  correctChoiceId: string;
}

export interface BuildConstructConfig {
  mode: 'tower' | 'bridge' | 'robot' | 'composition' | 'gears' | 'rainbow' | 'garden';
  slots: {
    id: string;
    label: string;
    expectedId: string;
    x: number; // percentage
    y: number; // percentage
  }[];
  pieces: VisualItem[];
}

export interface SpotChangeConfig {
  items: VisualItem[];
  changedIndex: number;
  afterItem: VisualItem;
  mode: 'object' | 'color';
}

export interface PairMatchConfig {
  pairs: {
    id: string;
    item: VisualItem;
  }[];
  mode: 'connect' | 'flip';
}

export interface PathFollowConfig {
  follower: VisualItem;
  goal: VisualItem;
  steps: {
    id: string;
    label: string;
    icon: string;
    color?: string;
    x: number;
    y: number;
  }[];
}

export interface LabRiddleStage {
  id: string;
  question: string;
  hintPrompt?: string;
  options: {
    id: string;
    label: string;
    icon: string;
    color?: string;
    isCorrect: boolean;
  }[];
}

export interface MissingColorStage {
  id: string;
  sceneType: 'balloons' | 'flowers' | 'cars' | 'fruits' | 'butterflies';
  prompt: string;
  clueText?: string;
  targetColorId: string;
  targetColorName: string;
  targetColorHex: string;
  choices: {
    id: string;
    name: string;
    hex: string;
  }[];
}

export interface SoundRoundConfig {
  id: string;
  prompt: string;
  soundType: string;
  items: VisualItem[];
  correctId: string;
  roundSuccessFeedback: string;
  roundRetryFeedback: string;
}

export interface TeacherMetadata {
  learningObjective: string;
  developmentalSkills: string[];
  educationalPurpose: string;
  teacherInstructions: string;
  expectedOutcome: string;
  supportLevel: 'Төмен' | 'Орташа' | 'Жеке қолдау';
}

export interface ActivityDefinition {
  id: string;
  worldId: WorldId;
  ageGroup: AgeGroup;
  order: number; // 1..4 per section per age
  title: string;
  introText: string;
  instruction: string;
  audioScript: string;
  engine: ActivityEngineType;
  items?: VisualItem[];
  correctIds?: string[];
  targetPromptItem?: VisualItem;
  soundRounds?: SoundRoundConfig[];
  science?: ScienceExperimentConfig;
  dragSort?: DragSortConfig;
  pattern?: PatternConfig;
  coding?: CodingGridConfig;
  build?: BuildConstructConfig;
  spotChange?: SpotChangeConfig;
  pairMatch?: PairMatchConfig;
  pathFollow?: PathFollowConfig;
  labRiddles?: LabRiddleStage[];
  missingColorStages?: MissingColorStage[];
  mixColors?: {
    colorA: { name: string; hex: string };
    colorB: { name: string; hex: string };
    result: { name: string; hex: string };
    choices: { id: string; name: string; hex: string }[];
    selectTwo?: {
      requiredIds: string[];
      choices: { id: string; name: string; hex: string }[];
    };
  };
  comparePrompt?: {
    mode: 'heavy-light' | 'big-small' | 'one-many' | 'more-less' | 'tall-short';
    leftItem: VisualItem;
    rightItem: VisualItem;
    correctSide: 'left' | 'right';
    reason: string;
  };
  successFeedback: string;
  retryFeedback: string;
  teacherMeta: TeacherMetadata;
}

export interface WorldConfig {
  id: WorldId;
  order: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  characterName: string;
  accentHex: string;
  gradientClass: string;
  surfaceClass: string;
  borderClass: string;
  textClass: string;
  islandColor: number;
  islandAccent: number;
  islandPos: [number, number, number];
  isInclusive?: boolean;
}

export interface TeacherSettings {
  inclusiveObjectCount: 2 | 3 | 4;
  inclusiveComplexity: 'жеңіл' | 'орташа' | 'кеңейтілген';
  visualSupport: boolean;
  audioSupport: boolean;
  calmMode: boolean;
  volume: number;
  muted: boolean;
}

export interface ProgressState {
  completedIds: string[];
  starsCount: number;
  medals: string[];
  unlockedPlanets: string[];
  gardenPlants: number;
  lastWorldId?: WorldId;
  lastAgeGroup?: AgeGroup;
  teacherNotes: Record<string, string>;
}
