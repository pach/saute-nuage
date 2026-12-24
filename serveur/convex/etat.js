// Lu par publier.sh avant de mettre le site en ligne.
import { v } from 'convex/values'; import { query } from './_generated/server.js'; import { VERSIONS } from './regles/index.js';
/** Les règles de vol que ce serveur sait rejouer. */
export const regles = query({ args: {}, returns: v.array(v.number()), handler: async () => Object.keys(VERSIONS).map(Number) });
