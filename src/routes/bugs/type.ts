export interface IBugReport {
  _id?: string;
  user: any;
  title: string;
  description: string;
  category: BugCategory;
  severity: BugSeverity;
  status: BugStatus;
  deviceInfo?: {
    platform: string;
    version: string;
    model?: string;
    os?: string;
  };
  appVersion?: string;
  stepsToReproduce?: string[];
  attachments?: string[];
  adminNotes?: string;
  resolvedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export enum BugCategory {
  UI_UX = "ui_ux",
  FUNCTIONALITY = "functionality",
  PERFORMANCE = "performance",
  CRASH = "crash",
  FEATURE_REQUEST = "feature_request",
  OTHER = "other",
}

export enum BugSeverity {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  CRITICAL = "critical",
}

export enum BugStatus {
  PENDING = "pending",
  IN_PROGRESS = "in_progress",
  RESOLVED = "resolved",
  CLOSED = "closed",
} 