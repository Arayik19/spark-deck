import type {CallModel, ModelChunk} from './generate';

/** A fake model that streams `text` in small chunks, then stops with `reason`. */
export const fakeModel = (outputs: {text: string; reason?: string}[]) => {
  const prompts: string[] = [];
  let call = 0;

  const callModel: CallModel = async function* ({prompt}): AsyncGenerator<ModelChunk> {
    prompts.push(prompt);
    const output = outputs[Math.min(call++, outputs.length - 1)] ?? {text: ''};

    for (let at = 0; at < output.text.length; at += 7) {
      yield {type: 'text', text: output.text.slice(at, at + 7)};
    }

    yield {type: 'stop', reason: output.reason ?? 'end_turn'};
  };

  return {callModel, prompts, calls: () => call};
};

export const card = (n: number, extra: object = {}) => ({
  category: 'remix',
  prompt: `Combine your idea with thing number ${n}`,
  hint: 'Odd pairs work best',
  ...extra,
});

export const deckJson = (title: unknown, cards: object[]) =>
  JSON.stringify({title, cards}, null, 1);

export const collect = async <T>(iterable: AsyncIterable<T>): Promise<T[]> => {
  const items: T[] = [];

  for await (const item of iterable) items.push(item);

  return items;
};
