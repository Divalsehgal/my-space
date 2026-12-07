import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Outside from "./index";

describe("Outside", () => {
  it("renders the personal note under its own heading", () => {
    render(<Outside />);
    expect(screen.getByRole("heading", { name: "Outside work" })).toBeInTheDocument();
    expect(screen.getByText(/hike/i)).toBeInTheDocument();
  });
});
