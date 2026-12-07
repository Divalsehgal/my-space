"use client";

import { useCallback, useEffect, useState } from "react";
import { SITE_EVENTS } from "@/lib/site-events";
import dynamic from "next/dynamic";
import styles from "./styles.module.scss";

const ChatPanel = dynamic(() => import("./ChatPanel"), { ssr: false });

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  // Fetched on first open only; then kept mounted (see ChatPanel).
  const [hasOpened, setHasOpened] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const clearPending = useCallback(() => setPending(null), []);

  // Anything on the page can open the chat via an event, optionally with a question.
  useEffect(() => {
    const onOpen = (event: Event) => {
      const message = (event as CustomEvent<{ message?: string } | undefined>).detail?.message;
      setHasOpened(true);
      setIsOpen(true);
      if (message) {setPending(message);}
    };
    window.addEventListener(SITE_EVENTS.openChat, onOpen);
    return () => window.removeEventListener(SITE_EVENTS.openChat, onOpen);
  }, []);

  useEffect(() => {
    if (!isOpen) {return;}
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {setIsOpen(false);}
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  return (
    <div className={styles["chatbot"]}>
        {hasOpened && <ChatPanel open={isOpen} onClose={() => setIsOpen(false)} pendingMessage={pending} onPendingSent={clearPending} />}
    </div>
  );
}
