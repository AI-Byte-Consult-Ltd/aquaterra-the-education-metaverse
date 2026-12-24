import path from "path";
import fs from "fs";
import type { Plugin } from "vite";

/**
 * Language packs: in a production build the per-language files (strings.es.ts, codex.it.ts, ...) leave the main
 * bundle and become one chunk per language, loaded before the game starts (src/i18n/packs.ts). A player downloads
 * their own language only. In development and in tests the same files are plain imports.
 *
 * How: `import { es } from "./strings.es"` becomes an empty object kept under a key; the pack fills that object.
 */
const LANG_FILE = /^(.+)\.(es|pt|ja|ko|tr|th|it|de|ar|bg|fr|id|vi|zh)$/;
const LIST = "virtual:aq-langs";
const PACK = "virtual:aq-lang/";
const slot = (key: string) => `((globalThis.__aqLang ??= {})[${JSON.stringify(key)}] ??= {})`;

export const languagePacks = (root: string): Plugin => {
  let build = false;
  /** language -> { key, file, export name } of every text file in src */
  const packs = new Map<string, { key: string; file: string }[]>();
  const scan = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, e.name);
      if (e.isDirectory()) scan(file);
      else if (e.name.endsWith(".ts")) {
        const m = e.name.slice(0, -3).match(LANG_FILE);
        if (!m) continue;
        const key = path.relative(root, file).replace(/\\/g, "/").slice(0, -3);
        packs.set(m[2], [...(packs.get(m[2]) ?? []), { key, file: file.replace(/\\/g, "/") }]);
      }
    }
  };
  return {
    name: "aquaterra-language-packs",
    enforce: "pre",
    configResolved(c) {
      build = c.command === "build";
      if (build) scan(path.join(root, "src"));
    },
    resolveId: (id) => (id === LIST || id.startsWith(PACK) ? "\0" + id : null),
    load(id) {
      if (id === "\0" + LIST)
        return `export default {${[...packs.keys()].map((l) => `${l}: () => import("${PACK}${l}")`).join(", ")}};`;
      if (!id.startsWith("\0" + PACK)) return null;
      const list = packs.get(id.slice(PACK.length + 1)) ?? [];
      const lang = id.slice(PACK.length + 1);
      return list.map((p, i) => `import { ${lang} as t${i} } from ${JSON.stringify(p.file)};`).join("\n") +
        "\n" + list.map((p, i) => `Object.assign(${slot(p.key)}, t${i});`).join("\n");
    },
    transform(code, id) {
      if (!build || !/\/src\/.+\.tsx?$/.test(id.replace(/\\/g, "/"))) return null;
      let hit = false;
      const out = code.replace(/^import \{ (\w+)(?: as (\w+))? \} from "(\.\/[\w./]+)";$/gm, (line, name: string, as: string | undefined, from: string) => {
        const m = from.match(LANG_FILE);
        if (!m || m[2] !== name) return line;
        hit = true;
        const key = path.relative(root, path.resolve(path.dirname(id), from)).replace(/\\/g, "/");
        return `const ${as ?? name} = ${slot(key)};`;
      });
      return hit ? { code: out, map: null } : null;
    },
  };
};
