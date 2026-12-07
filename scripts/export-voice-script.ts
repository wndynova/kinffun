import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { AUDIO_MANIFEST } from '../src/audio/manifest.ts';

const sorted = Object.values(AUDIO_MANIFEST).sort((a, b) => a.key.localeCompare(b.key));

const enOutPath = resolve(process.cwd(), 'audio/voice-script.json');
mkdirSync(dirname(enOutPath), { recursive: true });
const enLines = sorted.map((entry) => ({
  key: entry.key,
  outputFile: entry.outputFile,
  text: entry.voiceStudioText,
  tone: entry.tone,
}));
writeFileSync(enOutPath, JSON.stringify(enLines, null, 2) + '\n', 'utf8');

const idOutPath = resolve(process.cwd(), 'audio/voice-script-id.json');
const idLines = sorted.map((entry) => ({
  key: entry.key,
  outputFile: entry.id.outputFile,
  text: entry.id.voiceStudioText,
  tone: entry.id.tone,
}));
writeFileSync(idOutPath, JSON.stringify(idLines, null, 2) + '\n', 'utf8');

console.log(`Exported ${enLines.length} EN lines to ${enOutPath}`);
console.log(`Exported ${idLines.length} ID lines to ${idOutPath}`);
