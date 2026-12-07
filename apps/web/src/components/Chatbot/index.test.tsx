import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { emitSiteEvent, SITE_EVENTS } from '@/lib/site-events';
import Chatbot from './index';
import { useChat } from './hooks/useChat';

// The panel is lazy-loaded in production; render it synchronously here.
jest.mock("next/dynamic", () => (load: () => Promise<unknown>) => {
  void load();
  return jest.requireActual("./ChatPanel").default;
});

// Mock useChat hook
jest.mock('./hooks/useChat', () => ({
  useChat: jest.fn(),
}));

describe('Chatbot Component', () => {
  const mockSendMessage = jest.fn();
  const mockClearHistory = jest.fn();
  const mockRetryLastMessage = jest.fn();
  const mockShowOptions = jest.fn();

  const mockUseChat = (overrides = {}) => {
    (useChat as jest.Mock).mockReturnValue({
      messages: [],
      isTyping: false,
      sendMessage: mockSendMessage,
      retryLastMessage: mockRetryLastMessage,
      clearHistory: mockClearHistory,
      showOptions: mockShowOptions,
      ...overrides,
    });
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseChat();
  });

  it('renders no floating button until the chat is opened', () => {
    render(<Chatbot />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('opens the chat window on the open-chat event', () => {
    render(<Chatbot />);
    act(() => emitSiteEvent(SITE_EVENTS.openChat));
    expect(screen.getByRole('heading', { name: /portfolio assistant/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Message Portfolio Assistant' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/ask a question/i)).toBeInTheDocument();
  });

  it('closes with the close button and with Escape', async () => {
    render(<Chatbot />);
    act(() => emitSiteEvent(SITE_EVENTS.openChat));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('log')).not.toBeInTheDocument());
    act(() => emitSiteEvent(SITE_EVENTS.openChat));
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('log')).not.toBeInTheDocument());
  });

  it('shows suggestions when the chat is empty', () => {
    render(<Chatbot />);
    act(() => emitSiteEvent(SITE_EVENTS.openChat));
    expect(screen.getByText(/tell me about dival/i)).toBeInTheDocument();
    expect(screen.getByText(/send a message to dival/i)).toBeInTheDocument();
  });

  it('calls sendMessage when a suggestion is clicked', () => {
    render(<Chatbot />);
    act(() => emitSiteEvent(SITE_EVENTS.openChat));
    const suggestion = screen.getByText(/tell me about dival/i);
    fireEvent.click(suggestion);
    expect(mockSendMessage).toHaveBeenCalledWith('Tell me about Dival');
  });

  it('submits a message through the input field', () => {
    render(<Chatbot />);
    act(() => emitSiteEvent(SITE_EVENTS.openChat));
    const input = screen.getByPlaceholderText(/ask a question/i);
    fireEvent.change(input, { target: { value: 'How are you?' } });
    fireEvent.submit(screen.getByRole('form'));
    expect(mockSendMessage).toHaveBeenCalledWith('How are you?');
  });

  it('does not render a clear button while the conversation is empty', () => {
    render(<Chatbot />);
    act(() => emitSiteEvent(SITE_EVENTS.openChat));
    expect(screen.queryByLabelText(/start a new chat/i)).not.toBeInTheDocument();
  });

  it('renders assistant messages and hides empty/system entries', () => {
    mockUseChat({
      messages: [
        { role: 'user', content: 'Hi' },
        { role: 'assistant', content: 'Hello there!' },
        { role: 'assistant', content: '' },
        { role: 'system', content: 'internal' },
      ],
    });
    render(<Chatbot />);
    act(() => emitSiteEvent(SITE_EVENTS.openChat));
    expect(screen.getByText('Hello there!')).toBeInTheDocument();
    expect(screen.queryByText('internal')).not.toBeInTheDocument();
  });

  it('renders a retry button for error messages and calls retryLastMessage', () => {
    mockUseChat({
      messages: [
        { role: 'user', content: 'Hi' },
        { role: 'assistant', content: 'Sorry, I ran into a problem. Please try again.', isError: true },
      ],
    });
    render(<Chatbot />);
    act(() => emitSiteEvent(SITE_EVENTS.openChat));
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(mockRetryLastMessage).toHaveBeenCalledTimes(1);
  });

  it('clears the conversation when the new chat button is clicked', () => {
    mockUseChat({
      messages: [{ role: 'user', content: 'Hi' }],
    });
    render(<Chatbot />);
    act(() => emitSiteEvent(SITE_EVENTS.openChat));
    fireEvent.click(screen.getByLabelText(/start a new chat/i));
    expect(mockClearHistory).toHaveBeenCalledTimes(1);
  });

  it('goes back to the options menu from the header', () => {
    mockUseChat({
      messages: [{ role: 'user', content: 'Hi' }],
    });
    render(<Chatbot />);
    act(() => emitSiteEvent(SITE_EVENTS.openChat));
    fireEvent.click(screen.getByRole('button', { name: 'Back to options' }));
    expect(mockShowOptions).toHaveBeenCalledTimes(1);
  });

  it('hides the back to options button while the conversation is empty', () => {
    render(<Chatbot />);
    act(() => emitSiteEvent(SITE_EVENTS.openChat));
    expect(screen.queryByRole('button', { name: 'Back to options' })).not.toBeInTheDocument();
  });

  it('opts the panel out of page smooth-scroll so wheel/touch stay inside', () => {
    render(<Chatbot />);
    act(() => emitSiteEvent(SITE_EVENTS.openChat));
    expect(screen.getByRole('log').closest('[data-lenis-prevent]')).toBeInTheDocument();
  });

  it('shows the typing indicator only while waiting for the first token', () => {
    const { rerender } = render(<Chatbot />);
    act(() => emitSiteEvent(SITE_EVENTS.openChat));

    // Waiting: last message is the user's, and the assistant is typing.
    mockUseChat({
      messages: [{ role: 'user', content: 'Hi' }],
      isTyping: true,
    });
    rerender(<Chatbot />);
    expect(document.querySelector('[class*="typing-indicator"]')).toBeInTheDocument();

    // Streaming started: assistant bubble exists, so the indicator is hidden.
    mockUseChat({
      messages: [
        { role: 'user', content: 'Hi' },
        { role: 'assistant', content: 'Hel' },
      ],
      isTyping: true,
    });
    rerender(<Chatbot />);
    expect(document.querySelector('[class*="typing-indicator"]')).not.toBeInTheDocument();
  });

  it('opens from a site event and forwards a pending question', () => {
    render(<Chatbot />);
    act(() => emitSiteEvent(SITE_EVENTS.openChat, { message: 'What stack?' }));
    expect(screen.getByRole('heading', { name: /portfolio assistant/i })).toBeInTheDocument();
    expect(mockSendMessage).toHaveBeenCalledWith('What stack?');
  });

  it('opens from a site event without a question', () => {
    render(<Chatbot />);
    act(() => emitSiteEvent(SITE_EVENTS.openChat));
    expect(screen.getByRole('heading', { name: /portfolio assistant/i })).toBeInTheDocument();
    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  it('opens as a labelled dialog with the message box focused, and hands focus back on close', async () => {
    render(
      <>
        <button type="button">opener</button>
        <Chatbot />
      </>,
    );
    const opener = screen.getByRole('button', { name: 'opener' });
    opener.focus();
    act(() => emitSiteEvent(SITE_EVENTS.openChat));

    expect(screen.getByRole('dialog', { name: /portfolio assistant/i })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByPlaceholderText(/ask a question/i)).toHaveFocus());

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it('marks the log busy while a reply is streaming', () => {
    mockUseChat({ isTyping: true, messages: [{ role: 'user', content: 'Hi' }] });
    render(<Chatbot />);
    act(() => emitSiteEvent(SITE_EVENTS.openChat));
    expect(screen.getByRole('log')).toHaveAttribute('aria-busy', 'true');
  });
});
