import { describe, it, expect } from 'vitest';
import { resolve } from 'node:path';
import {
  parseVoiceArgs,
  resolveSafeOutputPath,
  buildSpeechPayload,
} from './generate-voicestudio-audio';

describe('VoiceStudio batch generator helpers', () => {
  it('parses CLI defaults and overrides cleanly', () => {
    const defaults = parseVoiceArgs([]);
    expect(defaults).toEqual({
      baseUrl: 'http://127.0.0.1:3900',
      model: 'omnivoice',
      voice: 'default',
      speed: 0.92,
      pitch: 1.0,
      ffmpegPath: undefined,
      lang: 'en',
      only: undefined,
      force: false,
      dryRun: false,
    });

    const custom = parseVoiceArgs([
      '--base-url',
      'http://localhost:3900',
      '--model',
      'voxcpm2',
      '--voice',
      'teacher_emma',
      '--speed',
      '0.88',
      '--lang',
      'id',
      '--only',
      'phonics.',
      '--force',
      '--dry-run',
    ]);
    expect(custom).toEqual({
      baseUrl: 'http://localhost:3900',
      model: 'voxcpm2',
      voice: 'teacher_emma',
      speed: 0.88,
      pitch: 1.0,
      ffmpegPath: undefined,
      lang: 'id',
      only: 'phonics.',
      force: true,
      dryRun: true,
    });
  });

  it('allows public/audio/en and public/audio/id while rejecting path traversal', () => {
    const root = resolve('/project');
    const safeEn = resolveSafeOutputPath(root, 'public/audio/en/hub.welcome.mp3');
    expect(safeEn).toBe(resolve(root, 'public/audio/en/hub.welcome.mp3'));
    const safeId = resolveSafeOutputPath(root, 'public/audio/id/hub.welcome.mp3');
    expect(safeId).toBe(resolve(root, 'public/audio/id/hub.welcome.mp3'));

    expect(() =>
      resolveSafeOutputPath(root, 'public/audio/en/../../evil.mp3')
    ).toThrow(/outside public\/audio/i);
  });

  it('builds OpenAI-compatible VoiceStudio speech payload', () => {
    const payload = buildSpeechPayload(
      {
        key: 'hub.welcome',
        outputFile: 'public/audio/en/hub.welcome.mp3',
        text: 'Hello, Little Explorer!',
        tone: 'Warm',
      },
      { model: 'omnivoice', voice: 'teacher_emma', speed: 0.9 }
    );

    expect(payload).toEqual({
      model: 'omnivoice',
      voice: 'teacher_emma',
      input: 'Hello, Little Explorer!',
      response_format: 'mp3',
      speed: 0.9,
      language: 'en',
    });

    const idPayload = buildSpeechPayload(
      {
        key: 'hub.welcome',
        outputFile: 'public/audio/id/hub.welcome.mp3',
        text: 'Halo, Petualang Cilik!',
        tone: 'Warm',
      },
      { model: 'supertonic3', voice: 'F3', speed: 0.92 }
    );
    expect(idPayload.language).toBe('id');
  });
});
