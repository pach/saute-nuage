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
import type * as regles_r5_ailes from "../regles/r5/ailes.js";
import type * as regles_r5_calcul from "../regles/r5/calcul.js";
import type * as regles_r5_gabarit from "../regles/r5/gabarit.js";
import type * as regles_r5_monde from "../regles/r5/monde.js";
import type * as regles_r5_outils from "../regles/r5/outils.js";
import type * as regles_r5_rejeu from "../regles/r5/rejeu.js";
import type * as regles_r5_relief from "../regles/r5/relief.js";
import type * as regles_r5_vol from "../regles/r5/vol.js";
import type * as regles_r6_ailes from "../regles/r6/ailes.js";
import type * as regles_r6_calcul from "../regles/r6/calcul.js";
import type * as regles_r6_gabarit from "../regles/r6/gabarit.js";
import type * as regles_r6_monde from "../regles/r6/monde.js";
import type * as regles_r6_outils from "../regles/r6/outils.js";
import type * as regles_r6_rejeu from "../regles/r6/rejeu.js";
import type * as regles_r6_relief from "../regles/r6/relief.js";
import type * as regles_r6_vol from "../regles/r6/vol.js";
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
  "regles/r5/ailes": typeof regles_r5_ailes;
  "regles/r5/calcul": typeof regles_r5_calcul;
  "regles/r5/gabarit": typeof regles_r5_gabarit;
  "regles/r5/monde": typeof regles_r5_monde;
  "regles/r5/outils": typeof regles_r5_outils;
  "regles/r5/rejeu": typeof regles_r5_rejeu;
  "regles/r5/relief": typeof regles_r5_relief;
  "regles/r5/vol": typeof regles_r5_vol;
  "regles/r6/ailes": typeof regles_r6_ailes;
  "regles/r6/calcul": typeof regles_r6_calcul;
  "regles/r6/gabarit": typeof regles_r6_gabarit;
  "regles/r6/monde": typeof regles_r6_monde;
  "regles/r6/outils": typeof regles_r6_outils;
  "regles/r6/rejeu": typeof regles_r6_rejeu;
  "regles/r6/relief": typeof regles_r6_relief;
  "regles/r6/vol": typeof regles_r6_vol;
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
