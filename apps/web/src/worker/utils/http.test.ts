/** @jest-environment node */
import { getCorsHeaders } from "./http";

const SITE = "https://divalsehgal.vercel.app";
const request = (origin: string, base = "https://w.dev") => new Request(`${base}/api/chat`, { headers: { Origin: origin } });
const allowed = (origin: string, base?: string) => getCorsHeaders(request(origin, base))["Access-Control-Allow-Origin"];

describe("getCorsHeaders", () => {
  it("only trusts the site (not a visitor's localhost) on the deployed Worker", () => {
    expect(allowed(SITE)).toBe(SITE);
    expect(allowed("http://localhost:3000")).toBe(SITE);
    expect(allowed("https://evil.example")).toBe(SITE);
  });

  it("accepts any localhost page when the Worker itself runs locally", () => {
    expect(allowed("http://localhost:3400", "http://localhost:8787")).toBe("http://localhost:3400");
    expect(allowed("http://127.0.0.1:3000", "http://127.0.0.1:8787")).toBe("http://127.0.0.1:3000");
    expect(allowed("https://evil.example", "http://localhost:8787")).toBe(SITE);
  });
});
