import { cronJobs } from 'convex/server'; import { internal } from './_generated/api.js';
const taches = cronJobs();
taches.daily('purger', { hourUTC: 3 }, internal.menage.purger, {});
taches.interval('relancer', { minutes: 10 }, internal.menage.relancer, {});
export default taches;
