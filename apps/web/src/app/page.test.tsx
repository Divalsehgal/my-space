import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import HomePage from "./page";
import { portfolioService, PortfolioConfigSchema } from "@/features/portfolio";
import { getContentfulPosts } from "@/lib/services/contentful";
import { stubProps } from "@/test-utils/server";

jest.mock("@/features/portfolio", () => ({ ...jest.requireActual("@/features/portfolio"), portfolioService: { getConfig: jest.fn() } }));
jest.mock("@/lib/services/contentful", () => ({ getContentfulPosts: jest.fn(), getContentfulPostCovers: jest.fn().mockResolvedValue({}) }));
jest.mock("@/containers/Home/Hero", () => jest.requireActual("@/test-utils/server").stub("Hero"));
jest.mock("@/containers/Home/Experience", () => jest.requireActual("@/test-utils/server").stub("Experience"));
jest.mock("@/containers/Home/Project", () => jest.requireActual("@/test-utils/server").stub("Project"));
jest.mock("@/containers/Home/Contact", () => jest.requireActual("@/test-utils/server").stub("Contact"));
jest.mock("@/components/JsonLd", () => jest.requireActual("@/test-utils/server").stub("JsonLd"));
jest.mock("@/containers/Home/Outside", () => jest.requireActual("@/test-utils/server").stub("Outside"));
jest.mock("@/containers/Home/Writing", () => jest.requireActual("@/test-utils/server").stub("Writing"));

const mockConfig = (raw: object) =>
  (portfolioService.getConfig as jest.Mock).mockResolvedValue({ config: PortfolioConfigSchema.parse(raw) });

describe("HomePage", () => {
  it("renders every section with posts and a full Person graph", async () => {
    mockConfig({
      contact: { email: "a@b.co" },
      experience: [{ company: "EPAM — Clients: X", role: "Engineer", period: "now", description: [] }],
      socials: [{ label: "GitHub", href: "https://github.com/x" }],
    });
    (getContentfulPosts as jest.Mock).mockResolvedValue([{ slug: "p", title: "Post", date: "2026-01-01" }]);
    render(await HomePage());
    expect(screen.getByTestId("Writing")).toBeInTheDocument();
    const person = stubProps(screen.getByTestId("JsonLd")).data["@graph"][2];
    expect(person).toMatchObject({ email: "mailto:a@b.co", worksFor: { name: "EPAM" }, sameAs: ["https://github.com/x"] });
  });

  it("passes no posts and no job without data", async () => {
    mockConfig({});
    (getContentfulPosts as jest.Mock).mockResolvedValue([]);
    render(await HomePage());
    expect(stubProps(screen.getByTestId("Writing")).posts).toEqual([]);
    const person = stubProps(screen.getByTestId("JsonLd")).data["@graph"][2];
    expect(person.email).toBeUndefined();
    expect(person.worksFor).toBeUndefined();
  });
});
