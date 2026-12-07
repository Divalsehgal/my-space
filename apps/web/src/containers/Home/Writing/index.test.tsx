import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Writing from "./index";

const post = (n: number) => ({ slug: `p${n}`, title: `Post ${n}`, date: "2026-01-01", description: `About ${n}` }) as never;

describe("Writing", () => {
  it("renders nothing without posts", () => {
    const { container } = render(<Writing posts={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("lists the five newest posts, each linking to its page, plus the full archive", () => {
    render(<Writing posts={[1, 2, 3, 4, 5, 6].map(post)} />);
    expect(screen.getByRole("link", { name: "Post 1" })).toHaveAttribute("href", "/blogs/p1");
    expect(screen.queryByRole("link", { name: "Post 6" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "All Posts" })).toHaveAttribute("href", "/blogs");
  });
});
