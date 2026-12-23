/// <reference types="vite/client" />

/** One loader per language that lives in its own chunk (lang-packs.ts); empty in development and tests. */
declare module "virtual:aq-langs" {
  const packs: Partial<Record<string, () => Promise<unknown>>>;
  export default packs;
}
