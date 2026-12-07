import { describe, it, expect } from 'vitest';
import {
  parseGeminiArgs,
  buildVoiceDesignPayload,
  buildGeminiInteractionPayload,
  extractAudioFromInteraction,
} from './generate-gemini-audio';

describe('Gemini 3.8 Flash TTS Interactions generator', () => {
  it('parses CLI defaults and overrides cleanly using current gemini-3.8-flash-tts', () => {
    const defaults = parseGeminiArgs([]);
    expect(defaults).toEqual({
      model: 'gemini-3.8-flash-tts',
      voice: 'Leda',
      lang: 'all',
      delayMs: 4200,
      only: undefined,
      force: false,
      dryRun: false,
      designVoice: false,
      designPrompt: undefined,
      ffmpegPath: undefined,
    });

    const custom = parseGeminiArgs([
      '--voice',
      'voice_abc123',
      '--lang',
      'id',
      '--delay-ms',
      '1000',
      '--only',
      'praise.',
      '--design-voice',
      '--force',
      '--dry-run',
    ]);
    expect(custom.voice).toBe('voice_abc123');
    expect(custom.lang).toBe('id');
    expect(custom.delayMs).toBe(1000);
    expect(custom.only).toBe('praise.');
    expect(custom.designVoice).toBe(true);
    expect(custom.force).toBe(true);
    expect(custom.dryRun).toBe(true);
  });

  it('builds Voice Design payload for a cute child-like cartoon mascot voice', () => {
    const design = buildVoiceDesignPayload('gemini-3.8-flash-tts');
    expect(design.store).toBe(true);
    expect(design.voice.type).toBe('prompted');
    expect(design.voice.model).toBe('gemini-3.8-flash-tts');
    expect(design.voice.prompted.input).toMatch(/cute|bubbly|cartoon/i);
  });

  it('builds Gemini 3.8 Interactions payload with speech_metadata style for ID and EN', () => {
    const idPayload = buildGeminiInteractionPayload(
      {
        key: 'hub.welcome',
        outputFile: 'public/audio/id/hub.welcome.mp3',
        text: 'Hai, Penjelajah Kecil!',
        tone: 'Ceria',
      },
      { model: 'gemini-3.8-flash-tts', voice: 'voice_cute_1' }
    );

    expect(idPayload.model).toBe('gemini-3.8-flash-tts');
    expect(idPayload.response_format).toEqual({ type: 'audio' });
    expect(idPayload.generation_config.speech_config[0]).toEqual({
      voice: 'voice_cute_1',
      language: 'id-ID',
    });
    expect(idPayload.input[0].content[0].text).toBe('Hai, Penjelajah Kecil!');
    expect(idPayload.input[0].content[0].annotations[0]).toMatchObject({
      type: 'speech_metadata',
    });

    const enPayload = buildGeminiInteractionPayload(
      {
        key: 'hub.welcome',
        outputFile: 'public/audio/en/hub.welcome.mp3',
        text: 'Hello, Little Explorer!',
        tone: 'Warm',
      },
      { model: 'gemini-3.8-flash-tts', voice: 'voice_cute_1' }
    );
    expect(enPayload.generation_config.speech_config[0].language).toBe('en-GB');
  });

  it('extracts base64 audio bytes and mime_type from Interactions steps[]', () => {
    const sample = Buffer.from([82, 73, 70, 70]);
    const extracted = extractAudioFromInteraction({
      steps: [
        { type: 'user_input', content: [{ type: 'text', text: 'hi' }] },
        {
          type: 'model_output',
          content: [
            {
              type: 'audio',
              mime_type: 'audio/wav',
              data: sample.toString('base64'),
            },
          ],
        },
      ],
    });
    expect(extracted.data.equals(sample)).toBe(true);
    expect(extracted.mimeType).toBe('audio/wav');
  });
});
