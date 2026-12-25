/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as classements from "../classements.js";
import type * as commun from "../commun.js";
import type * as crons from "../crons.js";
import type * as dates from "../dates.js";
import type * as etat from "../etat.js";
import type * as fanions from "../fanions.js";
import type * as joueurs from "../joueurs.js";
import type * as menage from "../menage.js";
import type * as moderation from "../moderation.js";
import type * as noms from "../noms.js";
import type * as regles_index from "../regles/index.js";
import type * as regles_r3_ailes from "../regles/r3/ailes.js";
import type * as regles_r3_calcul from "../regles/r3/calcul.js";
import type * as regles_r3_gabarit from "../regles/r3/gabarit.js";
import type * as regles_r3_monde from "../regles/r3/monde.js";
import type * as regles_r3_outils from "../regles/r3/outils.js";
import type * as regles_r3_rejeu from "../regles/r3/rejeu.js";
import type * as regles_r3_relief from "../regles/r3/relief.js";
import type * as regles_r3_vol from "../regles/r3/vol.js";
import type * as regles_r4_ailes from "../regles/r4/ailes.js";
import type * as regles_r4_calcul from "../regles/r4/calcul.js";
import type * as regles_r4_gabarit from "../regles/r4/gabarit.js";
import type * as regles_r4_monde from "../regles/r4/monde.js";
import type * as regles_r4_outils from "../regles/r4/outils.js";
import type * as regles_r4_rejeu from "../regles/r4/rejeu.js";
import type * as regles_r4_relief from "../regles/r4/relief.js";
import type * as regles_r4_vol from "../regles/r4/vol.js";
import type * as verification from "../verification.js";
import type * as vols from "../vols.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  classements: typeof classements;
  commun: typeof commun;
  crons: typeof crons;
  dates: typeof dates;
  etat: typeof etat;
  fanions: typeof fanions;
  joueurs: typeof joueurs;
  menage: typeof menage;
  moderation: typeof moderation;
  noms: typeof noms;
  "regles/index": typeof regles_index;
  "regles/r3/ailes": typeof regles_r3_ailes;
  "regles/r3/calcul": typeof regles_r3_calcul;
  "regles/r3/gabarit": typeof regles_r3_gabarit;
  "regles/r3/monde": typeof regles_r3_monde;
  "regles/r3/outils": typeof regles_r3_outils;
  "regles/r3/rejeu": typeof regles_r3_rejeu;
  "regles/r3/relief": typeof regles_r3_relief;
  "regles/r3/vol": typeof regles_r3_vol;
  "regles/r4/ailes": typeof regles_r4_ailes;
  "regles/r4/calcul": typeof regles_r4_calcul;
  "regles/r4/gabarit": typeof regles_r4_gabarit;
  "regles/r4/monde": typeof regles_r4_monde;
  "regles/r4/outils": typeof regles_r4_outils;
  "regles/r4/rejeu": typeof regles_r4_rejeu;
  "regles/r4/relief": typeof regles_r4_relief;
  "regles/r4/vol": typeof regles_r4_vol;
  verification: typeof verification;
  vols: typeof vols;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
