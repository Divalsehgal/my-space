import { PortfolioService, portfolioService } from "./portfolio.service";

describe("PortfolioService", () => {
  it("returns the synced data parsed against the schema", async () => {
    const { config } = await portfolioService.getConfig();

    expect(config.socials.length).toBeGreaterThan(0);
    expect(config.experience.length).toBeGreaterThan(0);
    expect(config.projects.length).toBeGreaterThan(0);
    // Copy fields are not part of the data any more; they come from translations.
    expect(config.hero).not.toHaveProperty("title");
  });

  it("returns a singleton instance from getInstance", () => {
    expect(PortfolioService.getInstance()).toBe(PortfolioService.getInstance());
  });
});
