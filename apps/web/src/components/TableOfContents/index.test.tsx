import { act, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import TableOfContents from "./index";

describe("TableOfContents", () => {
  const items = [
    { id: "intro", text: "Introduction", level: 1 },
    { id: "setup", text: "Setup Guide", level: 3 },
  ];

  beforeAll(() => {
    class MockIntersectionObserver {
      observe = jest.fn();
      disconnect = jest.fn();
      unobserve = jest.fn();
    }
    Object.defineProperty(window, "IntersectionObserver", {
      writable: true,
      configurable: true,
      value: MockIntersectionObserver,
    });
  });

  it("returns null if items is empty", () => {
    const { container } = render(<TableOfContents items={[]} title="TOC" />);
    expect(container.firstChild).toBeNull();
  });

  it("renders native anchor links for each heading", () => {
    const heading = document.createElement("h2");
    heading.id = "intro";
    document.body.appendChild(heading);

    render(<TableOfContents items={items} title="Contents" />);

    expect(screen.getByText("Contents")).toBeInTheDocument();
    const link = screen.getByRole("link", { name: "Introduction" });
    expect(link).toHaveAttribute("href", "#intro");

    document.body.removeChild(heading);
  });

  it("marks the heading the reader has scrolled to as current", () => {
    let notify: (entries: Array<{ isIntersecting: boolean; target: { id: string } }>) => void = () => undefined;
    class CapturingObserver {
      constructor(callback: typeof notify) {
        notify = callback;
      }
      observe = jest.fn();
      disconnect = jest.fn();
    }
    Object.defineProperty(window, "IntersectionObserver", { writable: true, configurable: true, value: CapturingObserver });
    const { rerender } = render(<TableOfContents items={items} title="TOC" />);

    act(() => notify([{ isIntersecting: true, target: { id: "setup" } }]));
    rerender(<TableOfContents items={items} title="TOC" />);

    expect(screen.getByRole("link", { name: "Setup Guide" })).toHaveAttribute("aria-current", "location");
    expect(screen.getByRole("link", { name: "Introduction" })).not.toHaveAttribute("aria-current");
  });

  it("can hide its visible title while keeping the nav labelled", () => {
    render(<TableOfContents items={items} title="TOC" hideTitle />);
    expect(screen.getByRole("navigation", { name: "TOC" })).toBeInTheDocument();
    expect(screen.queryByText("TOC")).not.toBeInTheDocument();
  });
});
