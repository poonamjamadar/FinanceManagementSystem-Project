import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Expense from './Expense';

describe('Expense component', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.clearAllMocks();
  });

  test('renders form and expenses table from API', async () => {
    const mockExpenses = [
      {
        id: 1,
        title: 'Team Lunch',
        date: '2025-10-01T00:00:00',
        amount: 500,
        currency: '₹',
        category: 'Food & Dining',
        status: 'Pending',
        managerComment: null,
      },
      {
        id: 2,
        title: 'Taxi',
        date: '2025-10-02T00:00:00',
        amount: 300,
        currency: '₹',
        category: 'Travel',
        status: 'Approved',
        managerComment: 'Approved, reimbursed',
      },
    ];

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockExpenses,
    });

    render(<Expense />);

    expect(await screen.findByText('Team Lunch')).toBeInTheDocument();
    expect(screen.getByText('Taxi')).toBeInTheDocument();

    expect(screen.getByPlaceholderText(/e\.g\., Team Lunch/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('0.00')).toBeInTheDocument();
    expect(screen.getByText(/Submit Expense/i)).toBeInTheDocument();
  });

  test('file upload and submit flow posts form data and refreshes list', async () => {
    const initial = [];
    const afterSubmit = [
      {
        id: 101,
        title: 'New Expense',
        date: '2025-10-21T00:00:00',
        amount: 100,
        currency: '₹',
        category: 'Travel',
        status: 'Pending',
        managerComment: null,
      },
    ];

    let call = 0;
    global.fetch = jest.fn().mockImplementation((url, opts) => {
      call++;
      
      if (opts && opts.method === 'POST') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ success: true }),
        });
      }
      
      return Promise.resolve({
        ok: true,
        json: async () => (call === 1 ? initial : afterSubmit),
      });
    });

    render(<Expense />);

    
    await waitFor(() => expect(global.fetch).toHaveBeenCalled());

    
    const titleInput = screen.getByPlaceholderText(/e\.g\., Team Lunch/i);
    await userEvent.type(titleInput, 'New Expense');

    const dateInput = screen.getByLabelText(/Expense Date/i) || document.querySelector('input[name="Date"]');
    if (dateInput) {
      dateInput.value = '2025-10-21';
      dateInput.dispatchEvent(new Event('input', { bubbles: true }));
    }

    
    const amountInput = screen.getByPlaceholderText('0.00');
    await userEvent.clear(amountInput);
    await userEvent.type(amountInput, '100');

    
    const fileInputCandidate =
      screen.queryByLabelText(/Upload Receipts/i) ||
      document.getElementById('receipt-file') ||
      document.querySelector('input[type="file"]');

    const fileEl = fileInputCandidate;
    expect(fileEl).toBeTruthy(); 

    const file = new File(['dummy content'], 'receipt.png', { type: 'image/png' });
    await userEvent.upload(fileEl, file);

    
    expect(await screen.findByText(/File attached: receipt.png/i)).toBeInTheDocument();

    
    const submitBtn = screen.getByRole('button', { name: /Submit Expense/i });
    await userEvent.click(submitBtn);

    
    await waitFor(() => {
      
      expect(global.fetch.mock.calls.length).toBeGreaterThanOrEqual(3);
    });

    
    expect(await screen.findByText('New Expense')).toBeInTheDocument();

    
    expect(await screen.findByText(/100/)).toBeInTheDocument();
  });
});
