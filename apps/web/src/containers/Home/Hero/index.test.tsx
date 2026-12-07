import { screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Hero from "./index";
import { renderWithTracking } from "@/test-utils/render";

describe("Hero Container", () => {
  it("renders the name as the page heading with the intro and default links", () => {
    renderWithTracking(<Hero />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Dival Sehgal");
    expect(screen.getByText("Projects")).toHaveAttribute("href", "#projects");
    expect(screen.getByText("Contact")).toHaveAttribute("href", "#contact");
    expect(screen.queryByText("View Resume")).not.toBeInTheDocument();
  });

  it("offers the assistant as a link in the row", () => {
    renderWithTracking(<Hero />);

    expect(screen.getByRole("button", { name: "Portfolio Assistant" })).toBeInTheDocument();
  });

  it("takes links (not copy) from the config", () => {
    renderWithTracking(<Hero data={{ primaryCtaHref: "/work", resumeUrl: "/cv.pdf" }} />);

    expect(screen.getByText("Projects")).toHaveAttribute("href", "/work");
    expect(screen.getByText("View Resume")).toHaveAttribute("href", "/cv.pdf");
  });

  it("renders the social links and the portrait", () => {
    renderWithTracking(<Hero socials={[{ label: "GitHub", href: "https://github.com/x", icon: "github" }]} />);

    expect(screen.getByLabelText("GitHub")).toHaveAttribute("href", "https://github.com/x");
    expect(screen.getByRole("img")).toHaveAttribute("alt", expect.stringContaining("Dival Sehgal"));
  });
});
