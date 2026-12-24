/** Ce qui doit rester identique d'un navigateur à l'autre, et d'une version à l'autre. Sans fin de vol (60 minutes), la distance compte quand même. */
export const bilan = ({ v: { fin }, n, km }) => fin ? [fin.titre, fin.total, fin.km, fin.valide, n] : [null, 0, km(), false, n];
