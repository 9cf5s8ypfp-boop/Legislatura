import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
/* Un solo file html, caratteri compresi: funziona anche senza internet. */
export default defineConfig({ plugins: [svelte({ onwarn: (w, f) => { if (w.code != "const_tag_deprecated") f?.(w); } }), viteSingleFile()], build: { target: "safari16", assetsInlineLimit: 1e8, chunkSizeWarningLimit: 3000 } });
