import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Tick du monde toutes les 2 secondes
// Note: Convex crons ne supportent pas les intervalles < 1 minute
// Le tick sera gere cote client via setInterval ou Convex scheduled functions
// Ce cron fait un tick toutes les minutes comme fallback
crons.interval(
  "world-tick",
  { seconds: 60 },
  internal.simulation.tick
);

export default crons;
