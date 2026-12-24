/** Ce qui doit rester identique d'un navigateur à l'autre, et d'une version à l'autre. */
export const bilan = ({ v: { fin }, n }) => fin ? [fin.titre, fin.total, fin.km, fin.valide, n] : [null, 0, 0, false, n];
