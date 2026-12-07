import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import HeroPager from "./index";

function setup() {
  const scrollTo = jest.fn();
  Element.prototype.scrollTo = scrollTo as never;
  window.matchMedia = jest.fn().mockReturnValue({ matches: false }) as never;
  render(
    <HeroPager labels={["Home", "About me"]}>
      <p>First panel</p>
      <p>Second panel</p>
    </HeroPager>,
  );
  const track = screen.getByRole("tabpanel", { hidden: true, name: "Home" }).parentElement as HTMLElement;
  Object.defineProperty(track, "clientWidth", { configurable: true, value: 300 });
  return { scrollTo, track };
}

describe("HeroPager", () => {
  it("renders every panel but only the first one is reachable", () => {
    setup();
    expect(screen.getByText("First panel")).toBeInTheDocument();
    expect(screen.getByText("Second panel")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Home" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "About me" })).toHaveAttribute("aria-selected", "false");
    expect(screen.getByRole("tabpanel", { name: "Home" })).not.toHaveAttribute("inert");
    expect(screen.getByRole("tabpanel", { name: "About me", hidden: true })).toHaveAttribute("inert");
  });

  it("scrolls to a panel when its tab is clicked", () => {
    const { scrollTo } = setup();
    fireEvent.click(screen.getByRole("tab", { name: "About me" }));
    expect(scrollTo).toHaveBeenCalledWith({ left: 300, behavior: "smooth" });
  });

  it("follows the swipe", () => {
    const { track } = setup();
    track.scrollLeft = 300;
    fireEvent.scroll(track);
    expect(screen.getByRole("tab", { name: "About me" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: "About me" })).not.toHaveAttribute("inert");
  });
});
