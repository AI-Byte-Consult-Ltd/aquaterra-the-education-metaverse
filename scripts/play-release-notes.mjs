// Turns press/release-notes/<versionName>.txt (the format of the Play Console "release notes" box:
// <lang> ... </lang>) into release_notes.json in the repository root, which Codemagic sends to
// Google Play with the bundle. Stops the build when the notes are missing or too long for Play.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const LIMIT = 500; // Google Play: characters per language
const gradle = readFileSync("native/android/app/build.gradle", "utf8");
const version = gradle.match(/versionName\s+"([^"]+)"/)?.[1];
if (!version) throw new Error("versionName not found in native/android/app/build.gradle");

const file = `press/release-notes/${version}.txt`;
if (!existsSync(file)) throw new Error(`no release notes for ${version}: add ${file}`);

const notes = [...readFileSync(file, "utf8").matchAll(/<([A-Za-z0-9-]+)>([\s\S]*?)<\/\1>/g)]
  .map(([, language, text]) => ({ language, text: text.trim() }));
if (!notes.some((n) => n.language === "en-US")) throw new Error(`${file}: en-US is required`);
for (const { language, text } of notes) {
  const length = [...text].length;
  if (!length || length > LIMIT) throw new Error(`${file}: ${language} has ${length} characters, allowed 1 to ${LIMIT}`);
}

writeFileSync("release_notes.json", JSON.stringify(notes, null, 2));
console.log(`release notes ${version}: ${notes.length} languages`);
