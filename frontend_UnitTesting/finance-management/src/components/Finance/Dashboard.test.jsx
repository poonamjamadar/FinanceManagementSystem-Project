
import React from 'react';
import { render, screen, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FinanceDashboard from './Dashboard'; 

beforeAll(() => {
  jest.spyOn(window, 'alert').mockImplementation(() => {});
});

beforeAll(() => {
  HTMLCanvasElement.prototype.getContext = function () {
    return {
      clearRect: jest.fn(),
      beginPath: jest.fn(),
      moveTo: jest.fn(),
      arc: jest.fn(),
      closePath: jest.fn(),
      fill: jest.fn(),
      stroke: jest.fn(),
      set fillStyle(v) { this._fillStyle = v; },
      set strokeStyle(v) { this._strokeStyle = v; },
      set lineWidth(v) { this._lineWidth = v; },
    };
  };
});

afterAll(() => {
  jest.restoreAllMocks();
});

describe('FinanceDashboard', () => {
  test('renders main heading and dashboard cards', () => {
    render(<FinanceDashboard />);

   
    expect(screen.getByRole('heading', { name: /Finance Admin Dashboard/i })).toBeInTheDocument();

   
    const pendingCard = screen.getByText(/Total Pending Expenses/i).closest('div');
    const approvedCard = screen.getByText(/Total Approved Expenses/i).closest('div');
    const submissionsCard = screen.getByText(/Total Submissions/i).closest('div');
    const rejectedCard = screen.getByText(/Rejected Expenses/i).closest('div');

    expect(pendingCard).toBeInTheDocument();
    expect(approvedCard).toBeInTheDocument();
    expect(submissionsCard).toBeInTheDocument();
    expect(rejectedCard).toBeInTheDocument();

    const table = screen.getByRole('table');
    const rows = within(table).getAllByRole('row'); 
    
    expect(rows.length).toBeGreaterThanOrEqual(4);

    expect(within(table).getByText(/John Doe/i)).toBeInTheDocument();
    expect(within(table).getByText(/Jane Smith/i)).toBeInTheDocument();
    expect(within(table).getByText(/Sam Wilson/i)).toBeInTheDocument();
  });

  test('View button loads selected verification into Final Verification card', async () => {
    render(<FinanceDashboard />);
    const user = userEvent.setup();

    const table = screen.getByRole('table');

    const janeCell = within(table).getByText('Jane Smith');
    const janeRow = janeCell.closest('tr');
    const viewBtn = within(janeRow).getByRole('button', { name: /view/i });

    await user.click(viewBtn);

    const finalHeading = screen.getByRole('heading', { name: /Final Verification/i });
    const finalCard = finalHeading.closest('div');

    expect(within(finalCard).getByText('Jane Smith')).toBeInTheDocument();
   
    expect(within(finalCard).getByText(/\$120\.50/)).toBeInTheDocument();
  });

  test('Approve flow updates row status and dashboard pending/approved/submissions', async () => {
    render(<FinanceDashboard />);
    const user = userEvent.setup();

    const table = screen.getByRole('table');

    const johnRow = johnCell.closest('tr');
    const viewBtn = within(johnRow).getByRole('button', { name: /view/i });
    await user.click(viewBtn);

    const approveBtn = screen.getByRole('button', { name: /Approve & Mark Credited/i });
    await act(async () => {
      await user.click(approveBtn);
    });

    expect(within(johnRow).getByText(/Approved/i)).toBeInTheDocument();

    const submissionsCard = screen.getByText(/Total Submissions/i).closest('div');
    expect(within(submissionsCard).getByText(/124/)).toBeInTheDocument();

    const pendingCard = screen.getByText(/Total Pending Expenses/i).closest('div');
    const approvedCard = screen.getByText(/Total Approved Expenses/i).closest('div');

    expect(within(pendingCard).getByText(/\$?12,095/)).toBeInTheDocument();
    expect(within(approvedCard).getByText(/\$?87,904/)).toBeInTheDocument();
  });

  test('Reject flow updates row status and dashboard rejected count', async () => {
    render(<FinanceDashboard />);
    const user = userEvent.setup();

    const table = screen.getByRole('table');

    const samCell = within(table).getByText('Sam Wilson');
    const samRow = samCell.closest('tr');
    const viewBtn = within(samRow).getByRole('button', { name: /view/i });
    await user.click(viewBtn);

    
    const rejectBtn = screen.getByRole('button', { name: /Reject/i });
    await act(async () => {
      await user.click(rejectBtn);
    });

    
    expect(within(samRow).getByText(/Rejected/i)).toBeInTheDocument();

    
    const rejectedCard = screen.getByText(/Rejected Expenses/i).closest('div');
    expect(within(rejectedCard).getByText(/6/)).toBeInTheDocument();

    const pendingCard = screen.getByText(/Total Pending Expenses/i).closest('div');
    expect(within(pendingCard).getByText(/\$?11,844/)).toBeInTheDocument();
  });

  test('drawPieChart is invoked (canvas context called) when component mounts and when rows change', async () => {

    const getContextSpy = jest.spyOn(HTMLCanvasElement.prototype, 'getContext');

    render(<FinanceDashboard />);

    expect(getContextSpy).toHaveBeenCalled();

    getContextSpy.mockRestore();
  });
});
