import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Reimbursements from "./Reimbursement";

describe("Reimbursements", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.clearAllMocks();
  });

  test("renders rows correctly", async () => {
    const mockData = [
      { id: 1, date: "2025-10-01", desc: "Team Lunch", amount: 500, status: "Rejected", credited: "-" },
      { id: 2, date: "2025-10-02", desc: "Taxi", amount: 300, status: "Approved", credited: "-" },
      { id: 3, date: "2025-10-03", desc: "Stationery", amount: 150, status: "Pending", credited: "-" },
    ];

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockData,
    });

    render(<Reimbursements />);

    expect(await screen.findByText("Team Lunch")).toBeInTheDocument();
    expect(await screen.findByText("Taxi")).toBeInTheDocument();
    expect(await screen.findByText("Stationery")).toBeInTheDocument();
  });

  test("pagination appears and works", async () => {
    const mockData = Array.from({ length: 7 }, (_, i) => ({
      id: i + 1,
      date: "2025-10-01",
      desc: `Item ${i + 1}`,
      amount: 10,
      status: "Pending",
      credited: "-",
    }));

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockData,
    });

    render(<Reimbursements />);

    await screen.findByText("Item 1");

    const next = screen.getByRole("button", { name: "Next" });
    await userEvent.click(next);

    expect(await screen.findByText("Item 4")).toBeInTheDocument();
  });
});
