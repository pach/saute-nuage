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
import type * as regles_r7_ailes from "../regles/r7/ailes.js";
import type * as regles_r7_calcul from "../regles/r7/calcul.js";
import type * as regles_r7_gabarit from "../regles/r7/gabarit.js";
import type * as regles_r7_monde from "../regles/r7/monde.js";
import type * as regles_r7_outils from "../regles/r7/outils.js";
import type * as regles_r7_rejeu from "../regles/r7/rejeu.js";
import type * as regles_r7_relief from "../regles/r7/relief.js";
import type * as regles_r7_vol from "../regles/r7/vol.js";
import type * as regles_r8_ailes from "../regles/r8/ailes.js";
import type * as regles_r8_calcul from "../regles/r8/calcul.js";
import type * as regles_r8_gabarit from "../regles/r8/gabarit.js";
import type * as regles_r8_monde from "../regles/r8/monde.js";
import type * as regles_r8_outils from "../regles/r8/outils.js";
import type * as regles_r8_rejeu from "../regles/r8/rejeu.js";
import type * as regles_r8_relief from "../regles/r8/relief.js";
import type * as regles_r8_vol from "../regles/r8/vol.js";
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
  "regles/r7/ailes": typeof regles_r7_ailes;
  "regles/r7/calcul": typeof regles_r7_calcul;
  "regles/r7/gabarit": typeof regles_r7_gabarit;
  "regles/r7/monde": typeof regles_r7_monde;
  "regles/r7/outils": typeof regles_r7_outils;
  "regles/r7/rejeu": typeof regles_r7_rejeu;
  "regles/r7/relief": typeof regles_r7_relief;
  "regles/r7/vol": typeof regles_r7_vol;
  "regles/r8/ailes": typeof regles_r8_ailes;
  "regles/r8/calcul": typeof regles_r8_calcul;
  "regles/r8/gabarit": typeof regles_r8_gabarit;
  "regles/r8/monde": typeof regles_r8_monde;
  "regles/r8/outils": typeof regles_r8_outils;
  "regles/r8/rejeu": typeof regles_r8_rejeu;
  "regles/r8/relief": typeof regles_r8_relief;
  "regles/r8/vol": typeof regles_r8_vol;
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
