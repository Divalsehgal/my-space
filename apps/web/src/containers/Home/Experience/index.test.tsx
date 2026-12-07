import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import ExperienceSection from "./index";

describe("ExperienceSection Container", () => {
  it("renders just the heading when there is no experience data", () => {
    render(<ExperienceSection />);
    expect(screen.getByText("Experience")).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("shows role, company without its client note, and the lead bullet", () => {
    render(
      <ExperienceSection
        items={[{ role: "Engineer", company: "EPAM — Clients: X", period: "2022-Present", description: [{ text: "Shipped it" }, { text: "Second" }], techStack: ["React"] }]}
      />,
    );
    expect(screen.getByRole("heading", { name: "Engineer, EPAM" })).toBeInTheDocument();
    expect(screen.getByText("Shipped it")).toBeInTheDocument();
    expect(screen.queryByText("Second")).not.toBeInTheDocument();
    expect(screen.getByText("2022-Present")).toBeInTheDocument();
  });
});
