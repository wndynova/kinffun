import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export interface VoiceScriptLine {
  key: string;
  outputFile: string;
  text: string;
  tone: string;
}

export type VoiceLangTarget = 'en' | 'id' | 'all';

export interface VoiceGenOptions {
  baseUrl: string;
  model: string;
  voice: string;
  speed: number;
  pitch: number;
  ffmpegPath?: string;
  lang: VoiceLangTarget;
  only?: string;
  force: boolean;
  dryRun: boolean;
}

export function parseVoiceArgs(argv: string[]): VoiceGenOptions {
  const opts: VoiceGenOptions = {
    baseUrl: process.env.VOICESTUDIO_URL || 'http://127.0.0.1:3900',
    model: process.env.VOICESTUDIO_MODEL || 'omnivoice',
    voice: process.env.VOICESTUDIO_VOICE || 'default',
    speed: 0.92,
    pitch: 1.0,
    ffmpegPath: process.env.VOICESTUDIO_FFMPEG || undefined,
    lang: 'en',
    only: undefined,
    force: false,
    dryRun: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--base-url' && argv[i + 1]) {
      opts.baseUrl = argv[++i];
    } else if (arg === '--model' && argv[i + 1]) {
      opts.model = argv[++i];
    } else if (arg === '--voice' && argv[i + 1]) {
      opts.voice = argv[++i];
    } else if (arg === '--lang' && argv[i + 1]) {
      const candidate = argv[++i];
      if (candidate === 'en' || candidate === 'id' || candidate === 'all') {
        opts.lang = candidate;
      }
    } else if (arg === '--speed' && argv[i + 1]) {
      const parsed = Number(argv[++i]);
      if (Number.isFinite(parsed) && parsed >= 0.25 && parsed <= 4.0) {
        opts.speed = parsed;
      }
    } else if (arg === '--pitch' && argv[i + 1]) {
      const parsed = Number(argv[++i]);
      if (Number.isFinite(parsed) && parsed >= 0.85 && parsed <= 1.2) {
        opts.pitch = parsed;
      }
    } else if (arg === '--ffmpeg' && argv[i + 1]) {
      opts.ffmpegPath = argv[++i];
    } else if (arg === '--only' && argv[i + 1]) {
      opts.only = argv[++i];
    } else if (arg === '--force') {
      opts.force = true;
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    }
  }

  return opts;
}

/**
 * Optional playful vocal polish using ffmpeg (safe execFileSync with argv array):
 * trims dead leading silence and applies a subtle pitch warmth lift + gentle brightness
 * so kids' voices feel upbeat and responsive without chipmunk distortion.
 */
function applyPlayfulPolish(outPath: string, pitch: number, ffmpegBin: string): void {
  const tmpPath = `${outPath}.raw.mp3`;
  const tempoComp = (1 / pitch).toFixed(4);
  const filter = [
    'aresample=44100',
    'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03',
    `asetrate=44100*${pitch.toFixed(3)}`,
    'aresample=44100',
    `atempo=${tempoComp}`,
    'treble=g=2:f=3500',
  ].join(',');

  writeFileSync(tmpPath, readFileSync(outPath));
  try {
    execFileSync(
      ffmpegBin,
      ['-y', '-loglevel', 'error', '-i', tmpPath, '-af', filter, '-b:a', '128k', outPath],
      { stdio: 'pipe' }
    );
  } finally {
    if (existsSync(tmpPath)) unlinkSync(tmpPath);
  }
}

export function resolveSafeOutputPath(projectRoot: string, outputFile: string): string {
  const allowedRoots = [
    resolve(projectRoot, 'public/audio/en'),
    resolve(projectRoot, 'public/audio/id'),
  ];
  const resolvedTarget = resolve(projectRoot, outputFile);

  const isInsideAllowed = allowedRoots.some((root) => {
    const rel = relative(root, resolvedTarget);
    return rel !== '' && !rel.startsWith('..') && !rel.includes('..');
  });

  if (!isInsideAllowed) {
    throw new Error(`Refusing to write outside public/audio/(en|id): ${outputFile}`);
  }
  return resolvedTarget;
}

export function buildSpeechPayload(
  line: VoiceScriptLine,
  cfg: Pick<VoiceGenOptions, 'model' | 'voice' | 'speed'>
) {
  const language = line.outputFile.replace(/\\/g, '/').includes('/id/') ? 'id' : 'en';
  return {
    model: cfg.model,
    voice: cfg.voice,
    input: line.text,
    response_format: 'mp3' as const,
    speed: cfg.speed,
    language,
  };
}

function getScriptFiles(projectRoot: string, lang: VoiceLangTarget): string[] {
  if (lang === 'all') {
    return [
      resolve(projectRoot, 'audio/voice-script.json'),
      resolve(projectRoot, 'audio/voice-script-id.json'),
    ];
  }
  return [
    resolve(
      projectRoot,
      lang === 'id' ? 'audio/voice-script-id.json' : 'audio/voice-script.json'
    ),
  ];
}

async function runCli(): Promise<void> {
  const opts = parseVoiceArgs(process.argv.slice(2));
  const projectRoot = process.cwd();
  const scriptPaths = getScriptFiles(projectRoot, opts.lang);

  const allLines: VoiceScriptLine[] = [];
  for (const sp of scriptPaths) {
    if (!existsSync(sp)) {
      console.error(`Missing ${sp}. Run \`npm run export:voice\` first.`);
      process.exit(1);
    }
    const parsed = JSON.parse(readFileSync(sp, 'utf8')) as VoiceScriptLine[];
    allLines.push(...parsed);
  }

  const parsedUrl = new URL(opts.baseUrl);
  const endpoint = `${parsedUrl.origin}/v1/audio/speech`;
  const apiKey = process.env.OMNIVOICE_API_KEY;

  const lines = opts.only
    ? allLines.filter((l) => l.key.startsWith(opts.only!))
    : allLines;

  console.log(
    `VoiceStudio batch target: ${endpoint} | lang=${opts.lang} | model=${opts.model} | voice=${opts.voice} | speed=${opts.speed} | lines=${lines.length}`
  );

  let generated = 0;
  let skipped = 0;
  let failed = 0;

  for (const line of lines) {
    const outPath = resolveSafeOutputPath(projectRoot, line.outputFile);

    if (!opts.force && existsSync(outPath)) {
      skipped++;
      continue;
    }

    if (opts.dryRun) {
      console.log(`[dry-run] ${line.key} -> ${line.outputFile}`);
      generated++;
      continue;
    }

    mkdirSync(dirname(outPath), { recursive: true });
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (apiKey) {
      headers.Authorization = `Bearer ${apiKey}`;
    }

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(buildSpeechPayload(line, opts)),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        console.error(`[FAIL] ${line.key}: HTTP ${res.status} ${errText.slice(0, 140)}`);
        failed++;
        continue;
      }

      const buf = Buffer.from(await res.arrayBuffer());
      writeFileSync(outPath, buf);
      if (opts.pitch !== 1.0 && opts.ffmpegPath) {
        applyPlayfulPolish(outPath, opts.pitch, opts.ffmpegPath);
      }
      generated++;
      const finalSize = readFileSync(outPath).length;
      console.log(`[OK] ${line.key} (${(finalSize / 1024).toFixed(1)} KB)`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const cause =
        err instanceof Error && 'cause' in err && err.cause
          ? ` (${String((err.cause as { code?: string }).code ?? err.cause)})`
          : '';
      console.error(`[ERROR] ${line.key}: ${msg}${cause}`);
      console.error(
        'Hint: Ensure debpalash/VoiceStudio is running locally on http://127.0.0.1:3900 (or pass --base-url).'
      );
      failed++;
      break;
    }
  }

  console.log(`Done -> generated: ${generated}, skipped: ${skipped}, failed: ${failed}`);
  if (failed > 0) process.exit(1);
}

const isDirectEntry =
  process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (isDirectEntry) {
  void runCli();
}
