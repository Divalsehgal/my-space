import { act, renderHook, waitFor } from '@testing-library/react';
import { TextDecoder, TextEncoder } from 'util';
import { ReadableStream } from 'stream/web';
import { useChat } from './useChat';

// jsdom does not provide these Web APIs used by the streaming SSE reader.
const globalWithPolyfills = globalThis as unknown as Record<string, unknown>;
globalWithPolyfills.TextEncoder ??= TextEncoder;
globalWithPolyfills.TextDecoder ??= TextDecoder;
globalWithPolyfills.ReadableStream ??= ReadableStream;

function sseStream(chunks: string[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
      }
      controller.close();
    },
  });
}

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    json: async () => body,
  } as unknown as Response;
}

describe('useChat', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('loads and filters chat history', async () => {
    globalThis.fetch = jest.fn(async () =>
      jsonResponse({
        messages: [
          { role: 'user', content: 'Hi' },
          { role: 'assistant', content: 'Hello' },
          { role: 'assistant', content: '' }, // dropped
          { role: 'system', content: 'internal' }, // dropped
          { role: 'user' }, // dropped (no content)
        ],
      }),
    ) as unknown as typeof fetch;

    const { result } = renderHook(() => useChat());

    await waitFor(() => expect(result.current.messages).toHaveLength(2));
    expect(result.current.messages).toEqual([
      { role: 'user', content: 'Hi' },
      { role: 'assistant', content: 'Hello', form: 'options' },
    ]);
  });

  it('streams assistant tokens into a single bubble', async () => {
    const fetchMock = jest
      .fn()
      // history call on mount
      .mockResolvedValueOnce(jsonResponse({ messages: [] }))
      // chat call
      .mockResolvedValueOnce({
        ok: true,
        body: sseStream([
          'data: {"response":"Hel"}\n',
          'data: {"response":"lo"}\n\ndata: [DONE]\n\n',
        ]),
      } as unknown as Response);
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const { result } = renderHook(() => useChat());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    await act(async () => {
      await result.current.sendMessage('Tell me about Dival');
    });

    expect(result.current.messages).toEqual([
      { role: 'user', content: 'Tell me about Dival' },
      { role: 'assistant', content: 'Hello', form: 'options' },
    ]);
    expect(result.current.isTyping).toBe(false);
  });

  it('shows a fallback message when the request fails', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(jsonResponse({ messages: [] }))
      .mockResolvedValueOnce({ ok: false, status: 500 } as Response);
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const { result } = renderHook(() => useChat());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    await act(async () => {
      await result.current.sendMessage('Hi');
    });

    expect(result.current.messages.at(-1)).toEqual({
      role: 'assistant',
      content: 'Sorry, I ran into a problem. Please try again.',
      isError: true,
    });
    consoleError.mockRestore();
  });

  it('retries the last user message without duplicating it', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(jsonResponse({ messages: [] })) // history on mount
      .mockResolvedValueOnce({ ok: false, status: 500 } as Response) // failed send
      .mockResolvedValueOnce({
        ok: true,
        body: sseStream(['data: {"response":"Hi there"}\n\ndata: [DONE]\n\n']),
      } as unknown as Response); // successful retry
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const { result } = renderHook(() => useChat());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    await act(async () => {
      await result.current.sendMessage('Hi');
    });
    expect(result.current.messages).toEqual([
      { role: 'user', content: 'Hi' },
      { role: 'assistant', content: 'Sorry, I ran into a problem. Please try again.', isError: true },
    ]);

    await act(async () => {
      await result.current.retryLastMessage();
    });

    expect(result.current.messages).toEqual([
      { role: 'user', content: 'Hi' },
      { role: 'assistant', content: 'Hi there', form: 'options' },
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    consoleError.mockRestore();
  });

  it('clears the conversation', async () => {
    globalThis.fetch = jest.fn(async () =>
      jsonResponse({ messages: [{ role: 'user', content: 'Hi' }] }),
    ) as unknown as typeof fetch;

    const { result } = renderHook(() => useChat());
    await waitFor(() => expect(result.current.messages).toHaveLength(1));

    act(() => {
      result.current.clearHistory();
    });

    expect(result.current.messages).toHaveLength(0);
  });

  it('shows the options menu once, moving it to the end of the conversation', async () => {
    globalThis.fetch = jest.fn(async () =>
      jsonResponse({ messages: [{ role: 'user', content: 'Hi' }, { role: 'assistant', content: 'Hello' }] }),
    ) as unknown as typeof fetch;

    const { result } = renderHook(() => useChat());
    await waitFor(() => expect(result.current.messages).toHaveLength(2));

    // Already showing options: no duplicate menu.
    act(() => result.current.showOptions());
    expect(result.current.messages).toHaveLength(2);

    // Mid contact flow: the menu comes back at the end, old one cleared, no user bubble.
    await act(async () => {
      await result.current.sendMessage('Send a message to Dival');
    });
    act(() => result.current.showOptions());
    const { messages } = result.current;
    expect(messages.filter(m => m.form === 'options')).toHaveLength(1);
    expect(messages.at(-1)).toEqual({ role: 'assistant', content: 'How can I help?', form: 'options' });
    expect(messages.at(-2)?.form).toBe('contact');
  });

  it('stops a pending reply when going back to options', async () => {
    let signal: AbortSignal | undefined;
    globalThis.fetch = jest.fn(async (url: string, init?: RequestInit) => {
      if (url.endsWith('/api/history')) {
        return jsonResponse({ messages: [] });
      }
      signal = init?.signal ?? undefined;
      return new Promise<Response>(() => undefined);
    }) as unknown as typeof fetch;

    const { result } = renderHook(() => useChat());
    act(() => {
      void result.current.sendMessage('What stack?');
    });
    await waitFor(() => expect(result.current.isTyping).toBe(true));

    act(() => result.current.showOptions());
    expect(signal?.aborted).toBe(true);
    expect(result.current.isTyping).toBe(false);
    expect(result.current.messages.at(-1)?.form).toBe('options');
  });

  it('ignores failed, malformed or empty history responses', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const empty = [null, 'text', { role: 'assistant', content: '   ' }];
    const responses = [
      { ok: false } as Response,
      jsonResponse({ messages: 'nope' }),
      jsonResponse({ messages: empty }),
    ];
    for (const response of responses) {
      globalThis.fetch = jest.fn(async () => response) as unknown as typeof fetch;
      const { result } = renderHook(() => useChat());
      await act(() => Promise.resolve());
      expect(result.current.messages).toEqual([]);
    }

    globalThis.fetch = jest.fn().mockRejectedValue(new Error('offline')) as unknown as typeof fetch;
    renderHook(() => useChat());
    await waitFor(() =>
      expect(consoleError).toHaveBeenCalledWith('Failed to fetch chat history:', expect.any(Error)),
    );
  });

  it('ignores a second send while a reply is still being requested', async () => {
    const fetchMock = jest.fn(async (_url: string, init?: RequestInit) =>
      init?.method === 'POST' ? new Promise<Response>(() => undefined) : jsonResponse({ messages: [] }),
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const { result } = renderHook(() => useChat());
    await act(async () => {
      void result.current.sendMessage('first question');
      void result.current.sendMessage('second question');
    });

    const posts = fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST');
    expect(posts).toHaveLength(1);
    expect(result.current.messages.filter((m) => m.role === 'user')).toHaveLength(1);
  });

  it('keeps sendMessage and retryLastMessage stable while the conversation changes', async () => {
    globalThis.fetch = jest.fn(async () => jsonResponse({ messages: [] })) as unknown as typeof fetch;
    const { result } = renderHook(() => useChat());
    const { sendMessage, retryLastMessage } = result.current;

    await act(async () => {
      await result.current.sendMessage('help');
    });

    expect(result.current.messages.length).toBeGreaterThan(0);
    expect(result.current.sendMessage).toBe(sendMessage);
    expect(result.current.retryLastMessage).toBe(retryLastMessage);
  });
});
