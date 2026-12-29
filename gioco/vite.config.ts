import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
/* Un solo file html, caratteri compresi: funziona anche senza internet. */
/* le prove giocano partite intere: su un computer occupato possono volerci più di cinque secondi */
// @ts-ignore
export default defineConfig({ test: { testTimeout: 30000 }, plugins: [svelte({ onwarn: (w, f) => { if (w.code != "const_tag_deprecated") f?.(w); } }), viteSingleFile()], build: { target: "safari16", assetsInlineLimit: 1e8, chunkSizeWarningLimit: 3000 } });
