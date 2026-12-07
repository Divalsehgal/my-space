import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { SITE_EVENTS } from "@/lib/site-events";
import AskLink from "./index";

describe("AskLink", () => {
  it("asks the chat to open when clicked", () => {
    const onOpen = jest.fn();
    window.addEventListener(SITE_EVENTS.openChat, onOpen);
    render(<AskLink>Ask the assistant</AskLink>);
    fireEvent.click(screen.getByRole("button", { name: "Ask the assistant" }));
    expect(onOpen).toHaveBeenCalledTimes(1);
    window.removeEventListener(SITE_EVENTS.openChat, onOpen);
  });
});
