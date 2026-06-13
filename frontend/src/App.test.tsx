import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { Settings } from "./pages/Settings";

describe("App", () => {
  it("renders the command center shell", () => {
    const router = createMemoryRouter([
      {
        path: "/",
        element: <App />,
        children: [{ index: true, element: <Settings /> }]
      }
    ]);

    render(<RouterProvider router={router} />);
    expect(screen.getByText("Global Market Command Center")).toBeInTheDocument();
  });
});

