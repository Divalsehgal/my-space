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
    // The rest of the bullets are there, folded in a closed details element.
    expect(screen.getByText("Second").closest("details")).not.toHaveAttribute("open");
    expect(screen.getByText("2022-Present")).toBeInTheDocument();
  });

  it("folds the remaining bullets under a count of how many there are", () => {
    const { container } = render(
      <ExperienceSection
        items={[
          { role: "A", company: "X", period: "2024", description: [{ text: "Lead" }, { text: "Two" }, { text: "Three" }] },
          { role: "B", company: "Y", period: "2023", description: [{ text: "Only one" }, { text: "Extra" }] },
          { role: "C", company: "Z", period: "2022", description: [{ text: "Alone" }] },
        ]}
      />,
    );
    expect(screen.getByText("Show 2 more points")).toBeInTheDocument();
    expect(screen.getByText("Show 1 more point")).toBeInTheDocument();
    expect(container.querySelectorAll("details")).toHaveLength(2);
    expect(screen.getByText("Three")).toBeInTheDocument();
  });
});
