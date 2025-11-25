import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EmployeeDashboard from "./Dashboard";

jest.mock("xlsx", () => ({
  utils: {
    json_to_sheet: jest.fn(() => ({})),
    book_new: jest.fn(() => ({})),
    book_append_sheet: jest.fn(),
  },
  writeFile: jest.fn(),
}));

describe("Employee Dashboard", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.clearAllMocks();
  });

  test("renders mock expenses correctly", async () => {
    const mockExpenses = [
      { title: "Alpha", dateSubmitted: "2025-10-19", amount: 10, status: "Pending" },
      { title: "Beta", dateSubmitted: "2025-10-20", amount: 20, status: "Approved" },
    ];

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockExpenses,
    });

    render(<EmployeeDashboard />);

    expect(await screen.findByText("Alpha")).toBeInTheDocument();
    expect(await screen.findByText("Beta")).toBeInTheDocument();
  });

  test("search filters rows", async () => {
    const mockExpenses = [
      { title: "Alpha", dateSubmitted: "2025-10-19", amount: 10, status: "Pending" },
      { title: "Beta", dateSubmitted: "2025-10-20", amount: 20, status: "Approved" },
    ];

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockExpenses,
    });

    render(<EmployeeDashboard />);

    await screen.findByText("Alpha"); 

    const search = screen.getByPlaceholderText("Search expenses...");
    await userEvent.type(search, "Alpha");

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.queryByText("Beta")).not.toBeInTheDocument();
  });

  test("submit new expense opens form", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    });

    render(<EmployeeDashboard />);

    const btn = screen.getByRole("button", { name: /Submit New Expense/i });
    await userEvent.click(btn);

    expect(screen.getByPlaceholderText("Title")).toBeInTheDocument();
  });
});
