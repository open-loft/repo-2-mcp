/**
 * Progress event types for streaming analysis updates
 */
export type ProgressEventStatus =
  | "started"
  | "in-progress"
  | "completed"
  | "error";

export interface ProgressEvent {
  step: string;
  status: ProgressEventStatus;
  message?: string;
  progress?: number; // 0-100
  error?: string;
}

/**
 * EventEmitter-like progress tracking system
 * Allows frontend to get real-time updates on analysis progress
 */
export class ProgressEmitter {
  private listeners: ((event: ProgressEvent) => void)[] = [];
  private eventHistory: ProgressEvent[] = [];

  /**
   * Emit a progress event
   */
  emit(event: ProgressEvent): void {
    // Add timestamp for tracking
    const timestampedEvent = {
      ...event,
      timestamp: new Date().toISOString(),
    } as ProgressEvent & { timestamp: string };

    // Store in history
    this.eventHistory.push(timestampedEvent);

    // Notify all listeners
    for (const listener of this.listeners) {
      try {
        listener(timestampedEvent);
      } catch (error) {
        // Silently catch listener errors to prevent cascade failures
        console.error("Error in progress listener:", error);
      }
    }
  }

  /**
   * Subscribe to progress events
   */
  subscribe(fn: (event: ProgressEvent) => void): () => void {
    this.listeners.push(fn);

    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  /**
   * Get all events that have been emitted
   */
  getHistory(): ProgressEvent[] {
    return [...this.eventHistory];
  }

  /**
   * Clear event history
   */
  clearHistory(): void {
    this.eventHistory = [];
  }

  /**
   * Get current progress percentage
   */
  getCurrentProgress(): number {
    const latestWithProgress = this.eventHistory
      .reverse()
      .find((e) => e.progress !== undefined);

    return latestWithProgress?.progress ?? 0;
  }
}

/**
 * Standard progress events for the analysis pipeline
 */
export const PROGRESS_EVENTS = {
  START_DISCOVERY: "Discovering repository",
  DISCOVERY_COMPLETE: "Documentation discovery complete",
  START_CRAWL: "Crawling documentation",
  CRAWL_COMPLETE: "Documentation crawl complete",
  START_NORMALIZATION: "Normalizing content",
  NORMALIZATION_COMPLETE: "Content normalization complete",
  START_CHUNK_SCORING: "Scoring content chunks",
  SCORING_COMPLETE: "Chunk scoring complete",
  START_PARALLEL_ANALYSIS: "Starting parallel analysis stages",
  ENTITIES_COMPLETE: "Entity extraction complete",
  TOOLS_COMPLETE: "Tool extraction complete",
  WORKFLOWS_COMPLETE: "Workflow extraction complete",
  ARCHITECTURE_COMPLETE: "Architecture analysis complete",
  OVERVIEW_COMPLETE: "Repository overview complete",
  START_MCP_GENERATION: "Generating MCP schema",
  MCP_COMPLETE: "MCP schema generation complete",
  COMPLETE: "Analysis complete",
};
