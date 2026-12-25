/* Quanto è probabile che una cosa riesca, detto come lo direbbe un consigliere: a parole, non in percentuale. */
export const dire = (p: number, fine: "o" | "a" = "o") => (p >= 0.85 ? "quasi cert" + fine : p >= 0.65 ? "probabile" : p >= 0.45 ? "incert" + fine : p >= 0.25 ? "difficile" : "quasi impossibile");
