/**
 * Writes public/world/farm-neighbours.json before each build: plots that share a border, for the farm bonus
 * (server/farm/growth.sql). Rows [plot, neighbour, ...], every pair once, the smaller id first.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { DEFAULT_WORLD, generateWorld } from "../src/game/world/generator";
import { neighbourRows } from "../src/game/farm/neighbours";

const near = neighbourRows(generateWorld(DEFAULT_WORLD));
const out = resolve(process.argv[2] ?? "public", "world");
mkdirSync(out, { recursive: true });
writeFileSync(resolve(out, "farm-neighbours.json"), JSON.stringify({ version: 1, near }));
console.log(`farm-neighbours.json: ${near.reduce((s, r) => s + r.length - 1, 0)} borders`);
