import { createVoice } from '../../sound.js';
import { partsOf } from './lines.js';

/**
 * Words Horizon's voices say better spelled for the ear. Only the voice sees these; the words
 * on screen never change. Each was checked by rendering every game sentence that uses it and
 * transcribing the clip (Whisper), in the ship's voice and each crewmate's who says it. As
 * written, "debris" came out "de-briss", "berthed" was heard as "burred" and "furthered", a
 * credit's lone "Mia." as "Maya" and "Mia's post" as "Mayor's post". The ship's bow was said
 * like a bow tie: its vowel measured like "bo" and "toe", not "cow"; "bao" measured like "cow"
 * in all four bow sentences ("bough" and "bau" came out "boof", "bull" and "bowl").
 */
export const RESPELL = {
  debris: 'duh-bree',
  berthed: 'burthed',
  // Only where she was misheard: "Meea" everywhere turned "Mia and Audrey" into "Me and Audrey".
  'Mia.': 'Meea.',
  'Mia\'s': 'Mee-ah\'s',
  bow: 'bao',
};

/** The breath between one speaker and the next, about the pause after a sentence. */
export const BETWEEN_SPEAKERS_MS = 300;

/**
 * Starship Merit's voice: the shared neural voice, with the ship's voice as narrator and each
 * crewmate speaking their own hello. A line is a string (the ship) or a list of { text, who }
 * parts (see lines.js). Call speak() inside the tap that asked for the line; a newer line or
 * cancel() cuts off the one before, and a cut-off line's next speaker never starts.
 */
export function createSpeech(audio = null) {
  const voice = createVoice({ audio, game: 'starship-merit' });
  let turn = 0;
  const say = ({ text, who }) => voice.speak(text, { who, respell: RESPELL });
  const pause = () => new Promise((resolve) => {
    setTimeout(resolve, BETWEEN_SPEAKERS_MS);
  });
  return {
    /** Resolves { how, done } when the whole line has been said or cut off; never rejects. */
    speak(line) {
      turn += 1;
      const mine = turn;
      const [first, ...others] = partsOf(line);
      if (!first) return voice.speak('');
      const current = () => mine === turn;
      let said = say(first);
      for (const part of others) {
        said = said.then((result) => {
          if (!result.done || !current()) return result;
          return pause().then(() => (current() ? say(part) : { ...result, done: false }));
        });
      }
      return said;
    },
    /** Make these lines ahead, quietly; each call replaces the list before it. */
    prepare(lines) {
      const items = [];
      for (const line of lines || []) {
        for (const part of partsOf(line)) items.push({ ...part, respell: RESPELL });
      }
      voice.prepare(items);
    },
    cancel() {
      turn += 1;
      voice.cancel();
    },
    destroy() {
      turn += 1;
      voice.destroy();
    },
    status: () => voice.status(),
  };
}
