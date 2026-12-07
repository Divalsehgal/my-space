/** @jest-environment node */
import {
  contentfulRequest,
  createEntry,
  getManagementConfig,
  importQuestions,
  importResponse,
  type ImportResult,
  type ManagedEntry,
} from "./quiz-import";

const config = { spaceId: "space", accessToken: "token", environmentId: "master" };
const question = (text: string) => ({
  questionText: text,
  explanation: "Because.",
  options: [
    { text: "A", isCorrect: false },
    { text: "B", isCorrect: true },
    { text: "C", isCorrect: false },
    { text: "D", isCorrect: false },
  ],
});
const quiz: ManagedEntry = { sys: { id: "quiz", version: 1 }, fields: { title: { "en-US": "Quiz" } } };

const reply = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(body === null ? null : JSON.stringify(body), { status, headers });

let ids = 0;
/** A Management API stand-in: creates entries with fresh ids, accepts PUTs and publishes. */
function fakeApi(overrides: (url: string, init: RequestInit) => Response | undefined = () => undefined) {
  return jest.fn(async (url: string, init: RequestInit) => {
    const forced = overrides(url, init);
    if (forced) {return forced;}
    ids += 1;
    return reply(200, { sys: { id: `e${ids}`, version: 1 }, fields: {} });
  });
}

describe("quiz import", () => {
  const realFetch = globalThis.fetch;
  beforeEach(() => {
    ids = 0;
    // The pacing and backoff sleeps are not what is under test.
    jest.spyOn(globalThis, "setTimeout").mockImplementation(((fn: () => void) => {
      fn();
      return 0;
    }) as never);
  });
  afterEach(() => {
    globalThis.fetch = realFetch;
    jest.restoreAllMocks();
    delete process.env.CONTENTFUL_SPACE_ID;
    delete process.env.CONTENTFUL_MANAGEMENT_TOKEN;
    delete process.env.CONTENTFUL_ENVIRONMENT_ID;
  });

  describe("getManagementConfig", () => {
    it("reads the space, token and environment, defaulting to master", () => {
      process.env.CONTENTFUL_SPACE_ID = "s";
      process.env.CONTENTFUL_MANAGEMENT_TOKEN = "t";
      expect(getManagementConfig()).toEqual({ spaceId: "s", accessToken: "t", environmentId: "master" });
      process.env.CONTENTFUL_ENVIRONMENT_ID = "staging";
      expect(getManagementConfig().environmentId).toBe("staging");
    });

    it("throws when the space or token is missing", () => {
      expect(() => getManagementConfig()).toThrow("Missing CONTENTFUL_SPACE_ID");
    });
  });

  describe("contentfulRequest", () => {
    it("sends the token and content type to the environment URL and parses JSON", async () => {
      const fetchMock = fakeApi();
      globalThis.fetch = fetchMock as never;
      await createEntry(config, "quizOption", { key: { "en-US": "k" } });
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe("https://api.contentful.com/spaces/space/environments/master/entries");
      expect((init.headers as Record<string, string>).Authorization).toBe("Bearer token");
      expect((init.headers as Record<string, string>)["X-Contentful-Content-Type"]).toBe("quizOption");
    });

    it("retries 429s, honouring the rate-limit reset hint, then succeeds", async () => {
      let calls = 0;
      const fetchMock = fakeApi(() => (++calls === 1 ? reply(429, { message: "slow down" }, { "x-contentful-ratelimit-reset": "2" }) : undefined));
      globalThis.fetch = fetchMock as never;
      await expect(contentfulRequest(config, "/entries/x")).resolves.toMatchObject({ sys: { id: "e1" } });
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(setTimeout).toHaveBeenCalledWith(expect.any(Function), 2100);
    });

    it("backs off exponentially when there is no hint, and retries network errors", async () => {
      let calls = 0;
      globalThis.fetch = jest.fn(async () => {
        calls += 1;
        if (calls === 1) {throw new TypeError("network down");}
        if (calls === 2) {return reply(503, { message: "busy" });}
        return reply(200, { sys: { id: "ok", version: 1 } });
      }) as never;
      await expect(contentfulRequest(config, "/entries/x")).resolves.toMatchObject({ sys: { id: "ok" } });
      expect(setTimeout).toHaveBeenCalledWith(expect.any(Function), 500);
      expect(setTimeout).toHaveBeenCalledWith(expect.any(Function), 1000);
    });

    it("gives up on a network error after the retry budget", async () => {
      globalThis.fetch = jest.fn(async () => {
        throw new TypeError("network down");
      }) as never;
      await expect(contentfulRequest(config, "/entries/x")).rejects.toThrow("network down");
      expect(globalThis.fetch).toHaveBeenCalledTimes(6);
    });

    it("returns the last response once retries run out and reports the Contentful message", async () => {
      globalThis.fetch = jest.fn(async () => reply(500, { message: "boom" })) as never;
      await expect(contentfulRequest(config, "/entries/x")).rejects.toThrow("Contentful request failed (500): boom");
    });

    it("reports an empty error body by status text and treats an empty OK body as null", async () => {
      globalThis.fetch = jest.fn(async () => new Response("", { status: 404, statusText: "Not Found" })) as never;
      await expect(contentfulRequest(config, "/entries/x")).rejects.toThrow("(404): Not Found");
      globalThis.fetch = jest.fn(async () => new Response("", { status: 200 })) as never;
      await expect(contentfulRequest(config, "/entries/x")).resolves.toBeNull();
    });
  });

  describe("importQuestions", () => {
    it("creates options and question, attaches each to the quiz and publishes", async () => {
      const fetchMock = fakeApi();
      globalThis.fetch = fetchMock as never;
      const result = await importQuestions({ config, quiz, locale: "en-US", publish: true, questions: [question("Why?")] });

      expect(result).toEqual({ createdQuestionIds: [expect.any(String)], failure: null, quizPublishError: null });
      const calls = fetchMock.mock.calls.map(([url, init]) => `${init.method} ${String(url).replace(/^.*master/, "")}`);
      expect(calls.filter((c) => c === "POST /entries")).toHaveLength(5); // four options + the question
      expect(calls.filter((c) => c.endsWith("/published"))).toHaveLength(6); // options + question + quiz
      expect(calls).toContain("PUT /entries/quiz");
      const attach = fetchMock.mock.calls.find(([url, init]) => init.method === "PUT" && String(url).endsWith("/entries/quiz"));
      expect(JSON.parse(attach?.[1].body as string).fields.questionEntries["en-US"]).toHaveLength(1);
    });

    it("leaves everything as drafts when publish is off, numbering after existing questions", async () => {
      const fetchMock = fakeApi();
      globalThis.fetch = fetchMock as never;
      const withExisting: ManagedEntry = { ...quiz, fields: { questionEntries: { "en-US": [{ sys: { id: "old" } }] } } };
      await importQuestions({ config, quiz: withExisting, locale: "en-US", publish: false, questions: [question("New one")] });

      expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith("/published"))).toBe(false);
      const created = fetchMock.mock.calls.map(([, init]) => init.body as string).find((body) => body?.includes("Question 2:"));
      expect(created).toBeDefined();
    });

    it("stops at the first failure and reports which question failed", async () => {
      let posts = 0;
      globalThis.fetch = fakeApi((_url, init) => (init.method === "POST" && ++posts === 6 ? reply(400, { message: "invalid" }) : undefined)) as never;
      const result = await importQuestions({ config, quiz, locale: "en-US", publish: false, questions: [question("One"), question("Two"), question("Three")] });

      expect(result.createdQuestionIds).toHaveLength(1);
      expect(result.failure).toEqual({ questionIndex: 1, message: expect.stringContaining("invalid") });
    });

    it("reports a non-Error failure with a generic message", async () => {
      // A rejected string is not an Error, so the importer falls back to its own text.
      globalThis.fetch = jest.fn(() => Promise.reject("nope")) as never;
      const result = await importQuestions({ config, quiz, locale: "en-US", publish: false, questions: [question("One")] });
      expect(result.failure?.message).toBe("Unknown error creating this question.");
    });

    it("keeps the created questions when only the final quiz publish fails", async () => {
      globalThis.fetch = fakeApi((url, init) =>
        init.method === "PUT" && String(url).endsWith("/entries/e12/published") ? reply(409, { message: "conflict" }) : undefined) as never;
      const result = await importQuestions({ config, quiz, locale: "en-US", publish: true, questions: [question("One")] });
      expect(result.failure).toBeNull();
      expect(result.createdQuestionIds).toHaveLength(1);
      expect(result.quizPublishError).toEqual(expect.stringContaining("conflict"));
    });
  });

  describe("importResponse", () => {
    const base: ImportResult = { createdQuestionIds: ["a", "b"], failure: null, quizPublishError: null };

    it("reports success for a published or draft import", () => {
      expect(importResponse(base, { total: 2, publish: true })).toEqual({
        ok: true,
        body: { success: true, createdQuestionIds: ["a", "b"], published: true, message: "Created, attached, and published 2 question(s)." },
      });
      expect(importResponse(base, { total: 2, publish: false }).body).toMatchObject({ message: "Created, attached, and saved 2 question(s)." });
    });

    it("explains a partial import and how to resume", () => {
      const out = importResponse({ ...base, createdQuestionIds: ["a"], failure: { questionIndex: 1, message: "bad" } }, { total: 3, publish: true });
      expect(out.ok).toBe(false);
      expect(out.body).toMatchObject({ error: "Failed while creating question 2 of 3: bad", hint: expect.stringContaining("from question 2 onward") });
    });

    it("tells the editor to publish manually when only the quiz publish failed", () => {
      const out = importResponse({ ...base, quizPublishError: "conflict" }, { total: 2, publish: true });
      expect(out.body).toMatchObject({ error: expect.stringContaining("conflict"), hint: expect.stringContaining("publish it manually") });
    });

    it("says nothing was created when the first question failed", () => {
      const out = importResponse({ createdQuestionIds: [], failure: { questionIndex: 0, message: "bad" }, quizPublishError: null }, { total: 1, publish: true });
      expect(out.body).toMatchObject({ hint: "No questions were created. Re-run the import." });
    });
  });
});
