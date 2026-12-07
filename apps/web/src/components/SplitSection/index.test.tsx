import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import SplitSection from "./index";

describe("SplitSection", () => {
  it("renders the title as an h2 by default, with the aside and content", () => {
    render(
      <SplitSection id="x" title="Experience" aside={<p>Note</p>}>
        <p>Rows</p>
      </SplitSection>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Experience" })).toBeInTheDocument();
    expect(screen.getByText("Note")).toBeInTheDocument();
    expect(screen.getByText("Rows")).toBeInTheDocument();
  });

  it("can be the page's h1", () => {
    render(
      <SplitSection title="Blog" headingLevel="h1">
        <p>Rows</p>
      </SplitSection>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Blog" })).toBeInTheDocument();
  });
});
