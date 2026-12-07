"use client";

import { useEffect, useRef } from "react";
import { useT } from "@/i18n/client";
import { AnimatePresence, motion } from "framer-motion";
import { useChat } from "../hooks/useChat";
import ChatComposer from "./ChatComposer";
import ChatEmptyState from "./ChatEmptyState";
import ChatHeader from "./ChatHeader";
import ChatMessage from "./ChatMessage";
import TypingIndicator from "./TypingIndicator";
import styles from "./styles.module.scss";

/** Pop-in for the chat window: a slight rise and scale from the corner. */
const WINDOW_MOTION = {
  initial: { opacity: 0, scale: 0.95, y: 20 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.95, y: 20 },
} as const;

/**
 * The chat window and all chat state. Loaded on the first open (see index.tsx)
 * so history fetching and markdown rendering cost nothing for visitors who
 * never open the chat; stays mounted afterwards so the conversation survives
 * closing and reopening.
 */
interface ChatPanelProps {
  open: boolean;
  onClose: () => void;
  /** A question handed over by a page link, sent once. */
  pendingMessage?: string | null;
  onPendingSent?: () => void;
}

export default function ChatPanel({ open, onClose, pendingMessage, onPendingSent }: Readonly<ChatPanelProps>) {
  const { messages, isTyping, sendMessage, retryLastMessage, clearHistory, showOptions } = useChat();
  const t = useT();
  const scrollRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pendingMessage && open) {
      void sendMessage(pendingMessage);
      onPendingSent?.();
    }
  }, [pendingMessage, open, sendMessage, onPendingSent]);

  // Opening the chat puts the cursor in the message box, so it works from the keyboard.
  useEffect(() => {
    if (open) {
      windowRef.current?.querySelector<HTMLInputElement>('input[name="message"]')?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, open]);

  // Typing dots only until the first streamed token creates the reply bubble.
  const waitingForFirstToken = isTyping && messages.at(-1)?.role === "user";

  return (
    <AnimatePresence>
      {open && (
        // data-lenis-prevent: site smooth-scroll would otherwise scroll the page from wheel/touch here.
        <motion.div key="chatbot-window" ref={windowRef} role="dialog" aria-label={t("chat.assistantName")} {...WINDOW_MOTION} className={styles["chat-panel"]} data-lenis-prevent>
          <ChatHeader
            canClear={messages.length > 0}
            onClear={clearHistory}
            onShowOptions={showOptions}
            onClose={onClose}
          />

          <div ref={scrollRef} className={styles["chat-panel__messages"]} role="log" aria-live="polite" aria-relevant="additions text" aria-busy={isTyping}>
            {messages.length === 0 && !isTyping && <ChatEmptyState onSuggest={sendMessage} />}
            {messages.map((message, index) =>
              message.role === "system" || message.content.length === 0 ? null : (
                <ChatMessage
                  key={`${message.role}-${index}`}
                  message={message}
                  onRetry={retryLastMessage}
                  onSuggest={sendMessage}
                />
              ),
            )}
            {waitingForFirstToken && <TypingIndicator />}
          </div>

          <ChatComposer disabled={isTyping} onSend={sendMessage} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
