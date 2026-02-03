import { logInfo } from "./logger";
import {
  runCPUIngestion,
  runGPUIngestion,
  runPricingIngestion,
} from "./orchestrator";

/**
 * Scheduling module for automated data ingestion.
 * Can be integrated with cron jobs or scheduler services.
 * Currently provides simple interval-based scheduling for development.
 */

export interface ScheduleConfig {
  frequency: "hourly" | "daily" | "weekly" | "manual";
  startOnInit?: boolean;
}

/**
 * Simple interval-based scheduler for development.
 * In production, use cron, node-schedule, or serverless functions.
 */
export class DataScheduler {
  private intervals: Map<string, NodeJS.Timeout> = new Map();

  /**
   * Schedule CPU data ingestion
   */
  scheduleCPUIngestion(config: ScheduleConfig): void {
    if (config.frequency === "manual") {
      logInfo("CPU ingestion scheduled as manual (on-demand only)");
      if (config.startOnInit) {
        runCPUIngestion().catch((e) =>
          logInfo("Initial CPU ingestion failed", { error: String(e) }),
        );
      }
      return;
    }

    const interval = this.getInterval(config.frequency);
    logInfo("CPU ingestion scheduled", {
      frequency: config.frequency,
      intervalMs: interval,
    });

    if (config.startOnInit) {
      runCPUIngestion().catch((e) =>
        logInfo("Initial CPU ingestion failed", { error: String(e) }),
      );
    }

    const handle = setInterval(() => {
      logInfo("Running scheduled CPU ingestion");
      runCPUIngestion().catch((e) =>
        logInfo("Scheduled CPU ingestion failed", { error: String(e) }),
      );
    }, interval);

    this.intervals.set("cpu", handle);
  }

  /**
   * Schedule GPU data ingestion
   */
  scheduleGPUIngestion(config: ScheduleConfig): void {
    if (config.frequency === "manual") {
      logInfo("GPU ingestion scheduled as manual (on-demand only)");
      if (config.startOnInit) {
        runGPUIngestion().catch((e) =>
          logInfo("Initial GPU ingestion failed", { error: String(e) }),
        );
      }
      return;
    }

    const interval = this.getInterval(config.frequency);
    logInfo("GPU ingestion scheduled", {
      frequency: config.frequency,
      intervalMs: interval,
    });

    if (config.startOnInit) {
      runGPUIngestion().catch((e) =>
        logInfo("Initial GPU ingestion failed", { error: String(e) }),
      );
    }

    const handle = setInterval(() => {
      logInfo("Running scheduled GPU ingestion");
      runGPUIngestion().catch((e) =>
        logInfo("Scheduled GPU ingestion failed", { error: String(e) }),
      );
    }, interval);

    this.intervals.set("gpu", handle);
  }

  /**
   * Schedule pricing data ingestion
   */
  schedulePricingIngestion(config: ScheduleConfig): void {
    if (config.frequency === "manual") {
      logInfo("Pricing ingestion scheduled as manual (on-demand only)");
      if (config.startOnInit) {
        runPricingIngestion().catch((e) =>
          logInfo("Initial pricing ingestion failed", { error: String(e) }),
        );
      }
      return;
    }

    const interval = this.getInterval(config.frequency);
    logInfo("Pricing ingestion scheduled", {
      frequency: config.frequency,
      intervalMs: interval,
    });

    if (config.startOnInit) {
      runPricingIngestion().catch((e) =>
        logInfo("Initial pricing ingestion failed", { error: String(e) }),
      );
    }

    const handle = setInterval(() => {
      logInfo("Running scheduled pricing ingestion");
      runPricingIngestion().catch((e) =>
        logInfo("Scheduled pricing ingestion failed", { error: String(e) }),
      );
    }, interval);

    this.intervals.set("pricing", handle);
  }

  /**
   * Schedule all ingestion tasks
   */
  scheduleAll(config: ScheduleConfig): void {
    this.scheduleCPUIngestion(config);
    this.scheduleGPUIngestion(config);
    this.schedulePricingIngestion(config);
  }

  /**
   * Stop a scheduled task
   */
  stop(task: "cpu" | "gpu" | "pricing" | "all"): void {
    if (task === "all") {
      for (const [name, handle] of this.intervals) {
        clearInterval(handle);
        logInfo(`Stopped scheduling for ${name}`);
      }
      this.intervals.clear();
    } else {
      const handle = this.intervals.get(task);
      if (handle) {
        clearInterval(handle);
        this.intervals.delete(task);
        logInfo(`Stopped scheduling for ${task}`);
      }
    }
  }

  /**
   * Convert frequency string to milliseconds
   */
  private getInterval(frequency: "hourly" | "daily" | "weekly"): number {
    switch (frequency) {
      case "hourly":
        return 60 * 60 * 1000; // 1 hour
      case "daily":
        return 24 * 60 * 60 * 1000; // 1 day
      case "weekly":
        return 7 * 24 * 60 * 60 * 1000; // 1 week
    }
  }
}

/**
 * Recommended scheduling configuration for production:
 *
 * CPUs:    Once per day (data rarely changes)
 * GPUs:    Once per day (data rarely changes)
 * Prices:  Twice per day (1-2x daily for price intelligence)
 *
 * Example cron setup (with node-schedule or crond):
 *
 *   # Fetch component data daily at 2 AM
 *   0 2 * * * npm run ingest
 *
 *   # Fetch pricing twice daily at 8 AM and 8 PM
 *   0 8,20 * * * npm run ingest:prices
 */
