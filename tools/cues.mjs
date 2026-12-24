// Writes the voice-over script and timing files from src/data/opening.js: node tools/cues.mjs
// Edit the lines or times there, run this again, and the game's subtitles and these files stay the same.
import { writeFileSync, mkdirSync } from 'node:fs';
import { CUES, LENGTH, KNOCKS, CHAPTER } from '../src/data/opening.js';
const out = new URL('../docs/recording/', import.meta.url); mkdirSync(out, { recursive: true });
const pad = (n, k = 2) => String(n).padStart(k, '0'), clock = (t, sep) => { const ms = Math.round(t * 1000); return `${pad(Math.floor(ms / 3600000))}:${pad(Math.floor(ms / 60000) % 60)}:${pad(Math.floor(ms / 1000) % 60)}${sep}${pad(ms % 1000, 3)}`; };
const voices = [...new Set(CUES.map(c => c.voice.replace(' (narration)', '')))], words = t => t.split(/\s+/).length;
writeFileSync(new URL('opening-cues.json', out), JSON.stringify({ length: LENGTH, cues: CUES.map(c => ({ id: c.id, voice: c.voice, kind: c.kind || 'voice', start: c.start, end: c.end, seconds: +(c.end - c.start).toFixed(2), text: c.text, note: c.note, file: `${c.id}.wav` })), sounds: { pipeKnocks: KNOCKS } }, null, 2) + '\n');
writeFileSync(new URL('opening.srt', out), CUES.map((c, k) => `${k + 1}\n${clock(c.start, ',')} --> ${clock(c.end, ',')}\n${c.text}\n`).join('\n'));
writeFileSync(new URL('OPENING-SCRIPT.md', out), `# Opening: English recording script

Made from \`src/data/opening.js\` by \`node tools/cues.mjs\`. Change the lines there, not here.

- Film length: ${LENGTH} seconds, then the card "${CHAPTER.over} / ${CHAPTER.title}" over the bus arriving.
- Voices: ${voices.join(', ')}.
- One mono WAV for each line, 48 kHz and 24 bit, with half a second of silence at both ends, named by its id (\`${CUES[0].id}.wav\`). Two or three takes are useful: \`${CUES[0].id}-b.wav\`.
- "Room" is how long the subtitle stays up. A take should be a little shorter than that. If the best take is longer, keep it and the timing can move.
- No music or room effects on the voice files.
- The game speaks these lines now with computer voices, made by tools/voices.py. A recorded take replaces one by taking its place as assets/audio/voice/<id>.mp3.

${CUES.map(c => `## ${c.id}: ${c.voice}${c.kind === 'message' ? ' (written message, optional recording)' : ''}

> ${c.text}

In at ${c.start.toFixed(1)} s, out at ${c.end.toFixed(1)} s. Room: ${(c.end - c.start).toFixed(1)} s for ${words(c.text)} words.
${c.note}
`).join('\n')}
## Sounds to find or record later

- Pipe knocks: three from young Vinay at ${KNOCKS.slice(0, 3).join(', ')} s, three back from Raghava at ${KNOCKS.slice(3).join(', ')} s. The same rhythm both times.
- No voice between ${CUES[16].end} and ${CUES[17].start} s. That is the pause after "looking for a river", with only the lantern in the trees.
`);
console.log('docs/recording: OPENING-SCRIPT.md, opening-cues.json, opening.srt');

// the same for Amma's story by the lamp, from src/data/story.js
const S = await import('../src/data/story.js');
writeFileSync(new URL('story-cues.json', out), JSON.stringify({ length: S.LENGTH, cues: S.CUES.map(c => ({ id: c.id, voice: c.voice, kind: 'voice', start: c.start, end: c.end, seconds: +(c.end - c.start).toFixed(2), text: c.text, note: c.note, file: `${c.id}.wav` })) }, null, 2) + '\n');
writeFileSync(new URL('story.srt', out), S.CUES.map((c, k) => `${k + 1}\n${clock(c.start, ',')} --> ${clock(c.end, ',')}\n${c.text}\n`).join('\n'));
writeFileSync(new URL('STORY-SCRIPT.md', out), `# Amma's story: English recording script

Made from \`src/data/story.js\` by \`node tools/cues.mjs\`. Change the lines there, not here.

- Length: ${S.LENGTH} seconds. One voice: Lakshmi Amma, telling it to one listener beside a lamp. She also says what the others say, in her own voice.
- One mono WAV for each line, 48 kHz and 24 bit, with half a second of silence at both ends, named by its id (\`${S.CUES[0].id}.wav\`).
- The game speaks these lines now with computer voices, made by tools/voices.py. A recorded take replaces one by taking its place as assets/audio/voice/<id>.mp3.

${S.CUES.map(c => `## ${c.id}\n\n> ${c.text}\n\nIn at ${c.start.toFixed(1)} s, out at ${c.end.toFixed(1)} s. Room: ${(c.end - c.start).toFixed(1)} s for ${words(c.text)} words.\n${c.note}\n`).join('\n')}`);
console.log('docs/recording: STORY-SCRIPT.md, story-cues.json, story.srt');
