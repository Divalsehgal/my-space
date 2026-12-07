import { TextDecoder, TextEncoder } from 'util';
import { processStream, type StreamMessage } from './sseStream';

Object.assign(globalThis, { TextDecoder, TextEncoder });
const encoder = new TextEncoder();

function readerOf(chunks: string[], failAfter?: Error): ReadableStreamDefaultReader<Uint8Array> {
  let i = 0;
  return {
    read: async () => {
      if (i < chunks.length) {return { done: false, value: encoder.encode(chunks[i++]) };}
      if (failAfter) {throw failAfter;}
      return { done: true, value: undefined };
    },
  } as unknown as ReadableStreamDefaultReader<Uint8Array>;
}

const token = (text: string) => `data: ${JSON.stringify({ response: text })}\n\n`;

describe('processStream', () => {
  let frames: Array<() => void>;
  let state: StreamMessage[];
  const setMessages = jest.fn((fn: (prev: StreamMessage[]) => StreamMessage[]) => {
    state = fn(state);
  });

  beforeEach(() => {
    frames = [];
    state = [{ role: 'user', content: 'Hi' }];
    setMessages.mockClear();
    jest.spyOn(globalThis, 'requestAnimationFrame').mockImplementation((cb) => frames.push(() => cb(0)));
    jest.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation(() => undefined);
  });
  afterEach(() => jest.restoreAllMocks());

  it('shows the bubble on the first token and coalesces the rest into one update', async () => {
    const received = await processStream(readerOf([token('A'), token('B'), token('C'), 'data: [DONE]\n\n']), setMessages);

    expect(received).toBe(true);
    // First token (bubble appears) + a single flush for B and C together.
    expect(setMessages).toHaveBeenCalledTimes(2);
    expect(state).toEqual([{ role: 'user', content: 'Hi' }, { role: 'assistant', content: 'ABC' }]);
  });

  it('appends after an earlier assistant message instead of replacing it', async () => {
    state = [{ role: 'assistant', content: 'Menu', form: 'options' }, { role: 'user', content: 'Hi' }];
    await processStream(readerOf([token('Hello')]), setMessages);
    expect(state.map((m) => m.content)).toEqual(['Menu', 'Hi', 'Hello']);
  });

  it('drops a pending update when the stream is aborted', async () => {
    const abort = new DOMException('aborted', 'AbortError');
    await expect(processStream(readerOf([token('A'), token('B')], abort), setMessages)).rejects.toBe(abort);
    expect(globalThis.cancelAnimationFrame).toHaveBeenCalled();
    expect(state.at(-1)?.content).toBe('A');
  });

  it('reports no content for an empty stream', async () => {
    await expect(processStream(readerOf(['data: [DONE]\n\n']), setMessages)).resolves.toBe(false);
    expect(setMessages).not.toHaveBeenCalled();
  });
});
