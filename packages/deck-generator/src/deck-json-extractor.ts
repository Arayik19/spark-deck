export type ExtractedPiece = {type: 'title'; title: unknown} | {type: 'card'; card: unknown};

/**
 * Pulls the title and each finished card out of a deck JSON object while it
 * is still streaming (`{"title": "...", "cards": [{...}, {...}`), so cards
 * can be dealt before the model finishes the whole deck. It only tracks
 * nesting and strings; each piece is parsed with JSON.parse once complete.
 */
export const createDeckJsonExtractor = () => {
  let buffer = '';
  let index = 0;
  let depth = 0;
  let inString = false;
  let escaped = false;
  let stringStart = -1;
  let lastString: string | null = null;
  let currentKey: string | null = null;
  let expectValue = false;
  let cardStart = -1;

  const parse = (text: string): unknown => {
    try {
      return JSON.parse(text);
    } catch {
      return undefined;
    }
  };

  return {
    push(chunk: string): ExtractedPiece[] {
      const pieces: ExtractedPiece[] = [];
      buffer += chunk;

      for (; index < buffer.length; index++) {
        const char = buffer[index];

        if (inString) {
          if (escaped) escaped = false;
          else if (char === '\\') escaped = true;
          else if (char === '"') {
            inString = false;
            const value = buffer.slice(stringStart, index + 1);

            if (depth === 1 && expectValue) {
              if (currentKey === 'title') pieces.push({type: 'title', title: parse(value)});
              expectValue = false;
            } else if (depth === 1) {
              lastString = parse(value) as string;
            }
          }

          continue;
        }

        switch (char) {
          case '"':
            inString = true;
            stringStart = index;
            break;
          case ':':
            if (depth === 1) {
              currentKey = lastString;
              expectValue = true;
            }
            break;
          case ',':
            if (depth === 1) expectValue = false;
            break;
          case '{':
          case '[':
            if (depth === 2 && char === '{' && currentKey === 'cards') cardStart = index;
            depth++;
            break;
          case '}':
          case ']':
            depth--;
            if (depth === 2 && char === '}' && cardStart !== -1) {
              pieces.push({type: 'card', card: parse(buffer.slice(cardStart, index + 1))});
              cardStart = -1;
            }
            if (depth === 1) expectValue = false;
            break;
        }
      }

      return pieces;
    },
  };
};
