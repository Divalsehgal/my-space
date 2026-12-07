"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  // Whatever had focus when the chat opened (the hero link), so closing hands it back.
  const openerRef = useRef<HTMLElement | null>(null);

  // Anything on the page can open the chat via an event, optionally with a question.
  useEffect(() => {
    const onOpen = (event: Event) => {
      const message = (event as CustomEvent<{ message?: string } | undefined>).detail?.message;
      openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setHasOpened(true);
      setIsOpen(true);
      if (message) {setPending(message);}
    };
    window.addEventListener(SITE_EVENTS.openChat, onOpen);
    return () => window.removeEventListener(SITE_EVENTS.openChat, onOpen);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    openerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!isOpen) {return;}
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {close();}
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  return (
    <div className={styles["chatbot"]}>
        {hasOpened && <ChatPanel open={isOpen} onClose={close} pendingMessage={pending} onPendingSent={clearPending} />}
    </div>
  );
}
