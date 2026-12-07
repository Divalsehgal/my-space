import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import ProjectSection from "./index";

describe("ProjectSection Container", () => {
  it("renders just the heading when there is no project data", () => {
    render(<ProjectSection />);
    expect(screen.getByText("Projects")).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("links a project to its live site, falling back to the repo", () => {
    render(
      <ProjectSection
        items={[
          { name: "AI Agent", description: "AI stuff", link: "https://agent.dev", repo: "https://github.com/x/agent" },
          { name: "Web App", description: "Web stuff", repo: "https://github.com/x/web" },
          { name: "Private", description: "No links" },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "AI Agent" })).toHaveAttribute("href", "https://agent.dev");
    expect(screen.getByRole("link", { name: "Web App" })).toHaveAttribute("href", "https://github.com/x/web");
    expect(screen.queryByRole("link", { name: "Private" })).not.toBeInTheDocument();
    expect(screen.getByText("Private")).toBeInTheDocument();
  });
});
