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
import type * as regles_r1_ailes from "../regles/r1/ailes.js";
import type * as regles_r1_calcul from "../regles/r1/calcul.js";
import type * as regles_r1_gabarit from "../regles/r1/gabarit.js";
import type * as regles_r1_monde from "../regles/r1/monde.js";
import type * as regles_r1_outils from "../regles/r1/outils.js";
import type * as regles_r1_rejeu from "../regles/r1/rejeu.js";
import type * as regles_r1_relief from "../regles/r1/relief.js";
import type * as regles_r1_vol from "../regles/r1/vol.js";
import type * as regles_r2_ailes from "../regles/r2/ailes.js";
import type * as regles_r2_calcul from "../regles/r2/calcul.js";
import type * as regles_r2_gabarit from "../regles/r2/gabarit.js";
import type * as regles_r2_monde from "../regles/r2/monde.js";
import type * as regles_r2_outils from "../regles/r2/outils.js";
import type * as regles_r2_rejeu from "../regles/r2/rejeu.js";
import type * as regles_r2_relief from "../regles/r2/relief.js";
import type * as regles_r2_vol from "../regles/r2/vol.js";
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
  "regles/r1/ailes": typeof regles_r1_ailes;
  "regles/r1/calcul": typeof regles_r1_calcul;
  "regles/r1/gabarit": typeof regles_r1_gabarit;
  "regles/r1/monde": typeof regles_r1_monde;
  "regles/r1/outils": typeof regles_r1_outils;
  "regles/r1/rejeu": typeof regles_r1_rejeu;
  "regles/r1/relief": typeof regles_r1_relief;
  "regles/r1/vol": typeof regles_r1_vol;
  "regles/r2/ailes": typeof regles_r2_ailes;
  "regles/r2/calcul": typeof regles_r2_calcul;
  "regles/r2/gabarit": typeof regles_r2_gabarit;
  "regles/r2/monde": typeof regles_r2_monde;
  "regles/r2/outils": typeof regles_r2_outils;
  "regles/r2/rejeu": typeof regles_r2_rejeu;
  "regles/r2/relief": typeof regles_r2_relief;
  "regles/r2/vol": typeof regles_r2_vol;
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
