# Legislatura

Simulatore politico nazionale. Tutto il gioco sta in un file html che funziona senza internet.

## Com'è organizzato

- `src/motore/` le regole. `rete.ts` è il cuore: ogni variabile è un nodo, ogni influenza è un legame con forza, ritardo e motivo.
- `src/contenuti/` ciò che si legge: leggi, vicende, idee dei partiti, legami della rete, giornale. Si può aggiungere una legge senza toccare le regole.
  La mappa delle Regioni (`regioni.ts`) è adattata da [Map of Italy](https://www.npmjs.com/package/@svg-maps/italy) di Victor Cazanave, licenza CC BY 4.0.
- `src/schermate/` ciò che si vede sul telefono (Svelte).
- `prove/` controlli automatici, un giocatore automatico e un robot che tocca lo schermo.

## Ordine di un mese (`src/motore/tempo.ts`)

rete, conti, attuazione delle leggi, giudizio degli elettori, Parlamento, alleati, partiti, mondo, opposizione, centri di potere, calendario, vicende, giornale.

## Comandi

`npm install`, poi `npm run gioca` per provarlo, `npm run costruisci` per creare `dist/index.html`, `npm run prove` per i controlli.

La partita si salva nel telefono con la chiave `legislatura-8`. Quella della versione 7.3 non viene toccata.
