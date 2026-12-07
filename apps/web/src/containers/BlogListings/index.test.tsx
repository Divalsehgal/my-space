import { render, screen, fireEvent } from "@testing-library/react";
import BlogPageContent from "./index";
import type { ContentfulPost } from "@/types";

const posts: ContentfulPost[] = [
  {
    id: "1",
    title: "React Performance Patterns",
    slug: "react-performance-patterns",
    date: "2026-03-01T00:00:00.000Z",
    description: "A guide to optimize rendering paths.",
    tags: ["react", "performance"],
    content: {} as never,
    cover: "",
  },
  {
    id: "2",
    title: "GraphQL Caching Basics",
    slug: "graphql-caching-basics",
    date: "2026-03-03T00:00:00.000Z",
    description: "Understand caching layers in GraphQL stacks.",
    tags: ["graphql", "backend"],
    content: {} as never,
    cover: "",
  },
];

describe("BlogListings container", () => {
  beforeEach(() => {
    window.scrollTo = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("renders empty state for no posts", () => {
    render(<BlogPageContent posts={[]} />);

    expect(screen.getByRole("heading", { name: "Blog" })).toBeInTheDocument();
    expect(screen.getByText(/no posts found/i)).toBeInTheDocument();
  });

  it("does not request view counts for blog listings", () => {
    const fetchDescriptor = Object.getOwnPropertyDescriptor(global, "fetch");
    const fetchMock = jest.fn();
    Object.defineProperty(global, "fetch", {
      configurable: true,
      value: fetchMock,
    });

    try {
      render(<BlogPageContent posts={posts} />);
      expect(fetchMock).not.toHaveBeenCalled();
    } finally {
      if (fetchDescriptor) {
        Object.defineProperty(global, "fetch", fetchDescriptor);
      } else {
        delete (global as Partial<typeof global>).fetch;
      }
    }
  });

  it("renders server-provided view counts without a client request", () => {
    render(
      <BlogPageContent
        posts={posts}
        initialViewCounts={{ "react-performance-patterns": 42 }}
      />,
    );

    expect(screen.getAllByText("42").length).toBeGreaterThan(0);
  });

  it("filters posts by search query", () => {
    render(<BlogPageContent posts={posts} />);

    const input = screen.getByPlaceholderText(/search posts/i);
    fireEvent.change(input, { target: { value: "graphql" } });

    expect(screen.getByText(/graphql caching basics/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/react performance patterns/i),
    ).not.toBeInTheDocument();
  });

  it("shows each post's date as month and year, preferring the last update", () => {
    render(<BlogPageContent posts={[{ ...posts[0], publishedAt: "2026-07-04T00:00:00.000Z" }, { ...posts[1], publishedAt: undefined }]} />);

    expect(screen.getByText("Jul 2026")).toBeInTheDocument();
    expect(screen.getByText("Mar 2026")).toBeInTheDocument();
  });
});
