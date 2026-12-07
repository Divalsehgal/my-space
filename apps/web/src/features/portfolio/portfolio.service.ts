import { PortfolioConfigSchema, type PortfolioConfig } from "./schema";
// Generated from the Contentful `portfolioItem` entries by scripts/sync-portfolio.mjs
// before every dev/build run (gitignored), like the translations.
import portfolioData from "./data/portfolio.json";

export class PortfolioService {
    private static instance: PortfolioService;

    public static getInstance(): PortfolioService {
        if (!PortfolioService.instance) {
            PortfolioService.instance = new PortfolioService();
        }
        return PortfolioService.instance;
    }

    /** Async so callers don't change; the data is baked in at build time and validated once per call. */
    public async getConfig(): Promise<{ config: PortfolioConfig }> {
        return { config: PortfolioConfigSchema.parse(portfolioData) };
    }
}

export const portfolioService = PortfolioService.getInstance();
