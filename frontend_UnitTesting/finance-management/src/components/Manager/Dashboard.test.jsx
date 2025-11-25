import React from "react";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ManagerDashboard from "./Dashboard";

jest.mock("xlsx", () => ({
  utils: {
    json_to_sheet: jest.fn(() => ({})),
    book_new: jest.fn(() => ({})),
    book_append_sheet: jest.fn(() => {}),
  },
  writeFile: jest.fn(() => {}),
}));

const sampleExpenses = [
  {
    id: "e1",
    employeeName: "Alice",
    title: "Client Dinner",
    dateSubmitted: "2025-11-01",
    amount: 120,
    status: "pending",
    receiptUrl: "/files/receipt1.jpg",
  },
  {
    id: "e2",
    employeeName: "Bob",
    title: "Taxi",
    dateSubmitted: "2025-11-02",
    amount: 40,
    status: "approved",
    receiptUrl: null,
  },
];

beforeEach(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve(sampleExpenses),
    })
  );
});

afterEach(() => {
  jest.restoreAllMocks();
});

function findCardByTitle(container, titleRegex) {
  const cards = Array.from(container.querySelectorAll(".card"));
  return cards.find((card) => {
    const h3 = card.querySelector("h3");
    return h3 && titleRegex.test(h3.textContent);
  });
}

test("renders dashboard, summary cards and Team Requests table", async () => {
  const { container } = render(
    <MemoryRouter>
      <ManagerDashboard />
    </MemoryRouter>
  );

  expect(await screen.findByText(/^Team Requests$/i)).toBeInTheDocument();

  const expectedPending = sampleExpenses.filter(
    (e) => (e.status || "").toLowerCase() === "pending"
  ).length;
  const expectedApproved = sampleExpenses.filter(
    (e) => (e.status || "").toLowerCase() === "approved"
  ).length;
  const expectedRejected = sampleExpenses.filter(
    (e) => (e.status || "").toLowerCase() === "rejected"
  ).length;
  const expectedInfo = sampleExpenses.filter(
    (e) => (e.status || "").toLowerCase() === "info requested"
  ).length;

  const pendingCard = findCardByTitle(container, /Pending Request/i);
  const approvedCard = findCardByTitle(container, /Approved Request/i);
  const rejectedCard = findCardByTitle(container, /Rejected Request/i);
  const infoCard = findCardByTitle(container, /Info Requested/i);

  expect(pendingCard).toBeDefined();
  expect(approvedCard).toBeDefined();
  expect(rejectedCard).toBeDefined();
  expect(infoCard).toBeDefined();

  await within(pendingCard).findByText(String(expectedPending));
  await within(approvedCard).findByText(String(expectedApproved));
  await within(rejectedCard).findByText(String(expectedRejected));
  await within(infoCard).findByText(String(expectedInfo));

  expect(await screen.findByText("Alice")).toBeInTheDocument();
  expect(screen.getByText("Client Dinner")).toBeInTheDocument();
  expect(screen.getByText("Bob")).toBeInTheDocument();
  expect(screen.getByText("Taxi")).toBeInTheDocument();
});
