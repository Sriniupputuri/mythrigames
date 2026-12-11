import mongoose, { Document, Schema } from "mongoose";

/*
 * A developer's game submission. It moves through a moderation workflow:
 *
 *   draft ──submit──▶ submitted ──review──▶ in_review ──▶ approved (published as a Game)
 *     ▲                   │                    ├──────▶ changes_requested ──edit──▶ draft
 *     └────withdraw───────┘                    └──────▶ rejected ──edit──▶ draft
 *
 * Editing an approved submission puts it back into draft; the live Game keeps
 * its current build until the update is approved.
 */

export const SUBMISSION_STATUSES = [
  "draft", "submitted", "in_review", "changes_requested", "approved", "rejected",
] as const;
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];

export const ENGINES = [
  "HTML5 / JavaScript", "Phaser", "PixiJS", "Three.js", "Babylon.js", "Unity", "Godot",
  "Construct 3", "GameMaker", "Defold", "Cocos Creator", "PlayCanvas", "GDevelop", "Other",
] as const;
export const DEVICES = ["Desktop", "Mobile", "Tablet"] as const;
export const ORIENTATIONS = ["Any", "Landscape", "Portrait"] as const;
export const GAME_FEATURES = [
  "Save progress", "Ads", "In-app purchases", "Leaderboards", "Achievements",
  "Multiplayer", "Keyboard", "Mouse", "Touch", "Gamepad", "Playgama Bridge",
] as const;

// The developer must confirm every item before submitting (mirrors Playgama's self-check).
export const SELF_CHECK_ITEMS = [
  { id: "loads_fast",     label: "The game loads in under 10 seconds on a normal connection" },
  { id: "no_errors",      label: "The game runs without crashes, freezes or console errors" },
  { id: "controls",       label: "Controls work on every device I selected (touch on mobile/tablet)" },
  { id: "pause_audio",    label: "Audio stops when the tab is hidden or the game is paused" },
  { id: "no_external",    label: "All assets are inside the ZIP (no external servers except an SDK)" },
  { id: "ads_placement",  label: "Ads (if any) only appear at natural pauses, never during gameplay" },
  { id: "no_debug",       label: "No debug UI, placeholder art, broken links or test text" },
  { id: "content",        label: "No adult, hateful, gambling or illegal content" },
  { id: "rights",         label: "I own this game or have the right to distribute it" },
] as const;

export type CheckStatus = "pass" | "warn" | "fail" | "info";

export interface ICheckItem {
  id: string;
  label: string;
  status: CheckStatus;
  message: string;
}

export interface IBuild {
  folder: string;
  entry: string;
  url: string;
  originalName: string;
  sizeBytes: number;
  fileCount: number;
  uploadedAt: Date;
  checks: ICheckItem[];
  checkStatus: "pass" | "warn" | "fail";
}

export interface IQaReport {
  buildFolder: string;
  status: "pass" | "warn" | "fail";
  testedAt: Date;
  device: string;
  loadTimeMs?: number;
  readyTimeMs?: number;
  avgFps?: number;
  peakMemoryMb?: number;
  jsErrors: number;
  resourceErrors: number;
  consoleErrors: number;
  bridgeDetected: boolean;
  gameReadySignal: boolean;
  adCalls: string[];
  canvasCount: number;
  log: { kind: string; message: string; t?: number }[];
  findings: ICheckItem[];
}

export interface IMessage {
  author: mongoose.Types.ObjectId;
  authorName: string;
  authorRole: "developer" | "admin" | "system";
  text: string;
  createdAt: Date;
}

export interface IHistory {
  status: SubmissionStatus;
  by?: mongoose.Types.ObjectId;
  note?: string;
  at: Date;
}

export interface ISubmission extends Document {
  developer: mongoose.Types.ObjectId;
  title: string;
  description: string;
  instructions: string;
  engine: string;
  category: string;
  tags: string[];
  thumbnail: string;
  previewVideo?: string;
  supportedDevices: string[];
  languages: string[];
  orientation: string;
  features: string[];
  embedWidth?: number;
  embedHeight?: number;
  genders: string[];
  ageGroups: string[];
  publisher: string;
  build?: IBuild;
  qa?: IQaReport;
  selfCheck: string[];
  status: SubmissionStatus;
  submittedAt?: Date;
  reviewer?: mongoose.Types.ObjectId;
  game?: mongoose.Types.ObjectId;
  messages: IMessage[];
  history: IHistory[];
  createdAt: Date;
  updatedAt: Date;
}

const CheckItemSchema = new Schema<ICheckItem>(
  {
    id: String,
    label: String,
    status: { type: String, enum: ["pass", "warn", "fail", "info"] },
    message: String,
  },
  { _id: false }
);

const SubmissionSchema = new Schema<ISubmission>(
  {
    developer:   { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title:       { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, default: "", maxlength: 4000 },
    instructions:{ type: String, default: "", maxlength: 2000 },
    engine:      { type: String, default: "" },
    category:    { type: String, default: "" },
    tags:        { type: [String], default: [] },
    thumbnail:   { type: String, default: "" },
    previewVideo:{ type: String },
    supportedDevices: { type: [String], default: ["Desktop", "Mobile"] },
    languages:   { type: [String], default: ["English"] },
    orientation: { type: String, enum: ORIENTATIONS, default: "Any" },
    features:    { type: [String], default: [] },
    embedWidth:  { type: Number },
    embedHeight: { type: Number },
    genders:     { type: [String], default: ["Male", "Female"] },
    ageGroups:   { type: [String], default: ["Kids", "Teens", "YoungAdults", "Adults", "Seniors"] },
    publisher:   { type: String, default: "", trim: true, maxlength: 60 },
    build: {
      type: new Schema<IBuild>(
        {
          folder: String,
          entry: String,
          url: String,
          originalName: String,
          sizeBytes: Number,
          fileCount: Number,
          uploadedAt: Date,
          checks: [CheckItemSchema],
          checkStatus: { type: String, enum: ["pass", "warn", "fail"] },
        },
        { _id: false }
      ),
    },
    qa: {
      type: new Schema<IQaReport>(
        {
          buildFolder: String,
          status: { type: String, enum: ["pass", "warn", "fail"] },
          testedAt: Date,
          device: String,
          loadTimeMs: Number,
          readyTimeMs: Number,
          avgFps: Number,
          peakMemoryMb: Number,
          jsErrors: Number,
          resourceErrors: Number,
          consoleErrors: Number,
          bridgeDetected: Boolean,
          gameReadySignal: Boolean,
          adCalls: [String],
          canvasCount: Number,
          log: [{ _id: false, kind: String, message: String, t: Number }],
          findings: [CheckItemSchema],
        },
        { _id: false }
      ),
    },
    selfCheck:   { type: [String], default: [] },
    status:      { type: String, enum: SUBMISSION_STATUSES, default: "draft", index: true },
    submittedAt: { type: Date },
    reviewer:    { type: Schema.Types.ObjectId, ref: "User" },
    game:        { type: Schema.Types.ObjectId, ref: "Game" },
    messages: [
      {
        author:     { type: Schema.Types.ObjectId, ref: "User" },
        authorName: String,
        authorRole: { type: String, enum: ["developer", "admin", "system"] },
        text:       { type: String, maxlength: 4000 },
        createdAt:  { type: Date, default: Date.now },
      },
    ],
    history: [
      {
        _id: false,
        status: { type: String, enum: SUBMISSION_STATUSES },
        by:     { type: Schema.Types.ObjectId, ref: "User" },
        note:   String,
        at:     { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform: (_, ret: Record<string, unknown>) => {
        ret.id = ret._id;
        return ret;
      },
    },
  }
);

export default mongoose.model<ISubmission>("Submission", SubmissionSchema);
