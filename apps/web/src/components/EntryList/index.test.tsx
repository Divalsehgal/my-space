import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import EntryList from "./index";

const more = { points: ["Second point", "Third point"], showLabel: "Show 2 more points", hideLabel: "Show less" };

describe("EntryList", () => {
  it("renders each entry's meta, title, body and note", () => {
    render(<EntryList entries={[{ key: "a", meta: "2026", title: "First", body: "Body text", note: "React · Next.js" }]} />);
    expect(screen.getByRole("heading", { name: "First" })).toBeInTheDocument();
    expect(screen.getByText("2026")).toBeInTheDocument();
    expect(screen.getByText("Body text")).toBeInTheDocument();
    expect(screen.getByText("React · Next.js")).toBeInTheDocument();
  });

  it("folds extra points into a closed native details with both labels available", () => {
    const { container } = render(<EntryList entries={[{ key: "a", title: "First", more }]} />);
    const details = container.querySelector("details");
    expect(details).not.toBeNull();
    expect(details).not.toHaveAttribute("open");
    expect(screen.getByText("Show 2 more points")).toBeInTheDocument();
    expect(screen.getByText("Show less")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(expect.arrayContaining(["Second point", "Third point"]));
  });

  it("makes the folded rows an accordion when given a group", () => {
    const { container } = render(
      <EntryList group="jobs" entries={[{ key: "a", title: "A", more }, { key: "b", title: "B", more }]} />,
    );
    expect([...container.querySelectorAll("details")].map((d) => d.getAttribute("name"))).toEqual(["jobs", "jobs"]);
  });

  it("renders no details when there is nothing more to show", () => {
    const { container } = render(<EntryList entries={[{ key: "a", title: "A", more: { ...more, points: [] } }, { key: "b", title: "B" }]} />);
    expect(container.querySelector("details")).toBeNull();
  });
});
