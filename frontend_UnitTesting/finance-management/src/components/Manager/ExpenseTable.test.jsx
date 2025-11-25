import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ExpenseTable from "./ExpenseTable";

const sampleExpenses = [
  {
    employee: "Alice",
    title: "Client Dinner",
    date: "2025-11-01",
    amount: 120,
    status: "Pending",
  },
  {
    employee: "Bob",
    title: "Taxi",
    date: "2025-11-02",
    amount: 40,
    status: "Approved",
  },
];

describe("ExpenseTable component", () => {
  let originalAlert;

  beforeEach(() => {
   
    originalAlert = window.alert;
    window.alert = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    window.alert = originalAlert;
  });

  test("renders table rows, status badges and action buttons", () => {
    render(<ExpenseTable expenses={sampleExpenses} />);

    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("Client Dinner")).toBeInTheDocument();
    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(screen.getByText("Taxi")).toBeInTheDocument();

    expect(screen.getByText("Pending")).toBeInTheDocument();
    expect(screen.getByText("Approved")).toBeInTheDocument();

    const firstRow = screen.getAllByRole("row")[1]; 
    const { getByText: getByTextInRow } = within(firstRow);
    expect(getByTextInRow(/Approve/i)).toBeInTheDocument();
    expect(getByTextInRow(/Reject/i)).toBeInTheDocument();
    expect(getByTextInRow(/Request Info/i)).toBeInTheDocument();

    expect(screen.getByRole("button", { name: /Export to Excel/i })).toBeInTheDocument();
  });

  test("opens Request Info modal, accepts comments and submits (calls alert)", async () => {
    render(<ExpenseTable expenses={sampleExpenses} />);
    const user = userEvent.setup();

    const firstRow = screen.getAllByRole("row")[1];
    const { getByText: getByTextInRow } = within(firstRow);
    const requestBtn = getByTextInRow(/Request Info/i);
    await user.click(requestBtn);

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();
    const modal = within(dialog);

    expect(modal.getByText(/Request More Info/i)).toBeInTheDocument();

    expect(modal.getByText(/Expense:/i)).toBeInTheDocument();
    expect(modal.getByText(/Client Dinner/i)).toBeInTheDocument();

    const textarea = modal.getByPlaceholderText(/Please attach the original invoice/i);
    await user.type(textarea, "Please upload the original invoice and GST details.");

    const sendBtn = modal.getByRole("button", { name: /Send Request/i });
    await user.click(sendBtn);

    expect(window.alert).toHaveBeenCalledTimes(1);
    expect(window.alert).toHaveBeenCalledWith(
      expect.stringContaining('Request sent for "Client Dinner"')
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  test("Cancel closes the modal without calling alert", async () => {
    render(<ExpenseTable expenses={sampleExpenses} />);
    const user = userEvent.setup();

    const firstRow = screen.getAllByRole("row")[1];
    const { getByText: getByTextInRow } = within(firstRow);
    await user.click(getByTextInRow(/Request Info/i));

    const dialog = await screen.findByRole("dialog");
    const modal = within(dialog);
    expect(modal.getByText(/Request More Info/i)).toBeInTheDocument();

    const cancelBtn = modal.getByRole("button", { name: /Cancel/i });
    await user.click(cancelBtn);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(window.alert).not.toHaveBeenCalled();
  });
});
