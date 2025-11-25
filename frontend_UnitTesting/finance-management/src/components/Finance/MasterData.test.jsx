import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MasterData from './MasterData'; 

beforeAll(() => {
  
  jest.spyOn(window, 'alert').mockImplementation(() => {});
});

afterAll(() => {
  jest.restoreAllMocks();
});

describe('MasterData component', () => {
  test('renders heading, description and Add New button', () => {
    render(<MasterData />);

    expect(screen.getByRole('heading', { name: /Master Data Management/i })).toBeInTheDocument();
    expect(screen.getByText(/Manage expense categories, regions, and currencies/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /\+ Add New/i })).toBeInTheDocument();
  });

  test('default tab is Expense Categories and table shows its rows', () => {
    render(<MasterData />);

    
    const table = screen.getByRole('table');
    const headerRow = within(table).getByRole('row', { name: /CATEGORY NAME DESCRIPTION STATUS ACTIONS/i });
    expect(headerRow).toBeInTheDocument();

    
    const dataRows = within(table).getAllByRole('row');
    
    expect(dataRows.length).toBeGreaterThanOrEqual(5);

    
    expect(within(table).getByText('Travel')).toBeInTheDocument();
    expect(within(table).getByText('Laptop Repair')).toBeInTheDocument();
    expect(within(table).getByText('Office Supplies')).toBeInTheDocument();
  });

  test('switching to Regions tab updates headers and data', async () => {
    render(<MasterData />);
    const regionsTab = screen.getByRole('button', { name: /^Regions$/i });
    await userEvent.click(regionsTab);

    const table = screen.getByRole('table');

    
    expect(within(table).getByRole('row', { name: /REGION NAME DESCRIPTION STATUS ACTIONS/i })).toBeInTheDocument();

    
    expect(within(table).getByText('India')).toBeInTheDocument();
    expect(within(table).getByText('UK')).toBeInTheDocument();
  });

  test('switching to Currencies shows symbol column and currency rows', async () => {
    render(<MasterData />);
    const currenciesTab = screen.getByRole('button', { name: /^Currencies$/i });
    await userEvent.click(currenciesTab);

    const table = screen.getByRole('table');

    
    expect(within(table).getByRole('row', { name: /CURRENCY CODE DESCRIPTION SYMBOL STATUS ACTIONS/i })).toBeInTheDocument();

    
    expect(within(table).getByText('INR')).toBeInTheDocument();
    
    expect(within(table).getByText('₹')).toBeInTheDocument();
    expect(within(table).getByText('USD')).toBeInTheDocument();
    expect(within(table).getByText('$')).toBeInTheDocument();
  });

  test('search input filters the table rows (case-insensitive)', async () => {
    render(<MasterData />);
    const search = screen.getByPlaceholderText(/Search for expense categories/i);
    const table = screen.getByRole('table');


    await userEvent.type(search, 'laptop');

    
    expect(within(table).getByText(/Laptop Repair/i)).toBeInTheDocument();
    
    const travel = within(table).queryByText('Travel');
    expect(travel).toBeNull();
  });

  test('status filter works (Active / Inactive)', async () => {
    render(<MasterData />);
    const statusSelect = screen.getByRole('combobox');
    const table = screen.getByRole('table');

    
    await userEvent.selectOptions(statusSelect, 'Inactive');

    
    expect(within(table).getByText('Office Supplies')).toBeInTheDocument();
    
    expect(within(table).queryByText('Travel')).toBeNull();

    
    await userEvent.selectOptions(statusSelect, 'Active');
    expect(within(table).getByText('Travel')).toBeInTheDocument();
    expect(within(table).getByText('Certification')).toBeInTheDocument();
  });

  test('clicking Add New triggers an alert with correct message', async () => {
    render(<MasterData />);
    const addNewBtn = screen.getByRole('button', { name: /\+ Add New/i });

    
    await userEvent.click(addNewBtn);

    expect(window.alert).toHaveBeenCalledWith('Add new Expense Category functionality will be implemented here!');
  });

  test('clicking Edit triggers an alert with the item id', async () => {
    render(<MasterData />);
    const table = screen.getByRole('table');

    
    const travelCell = within(table).getByText('Travel');
    const travelRow = travelCell.closest('tr');
    const editBtn = within(travelRow).getByRole('button', { name: /Edit/i });

    await userEvent.click(editBtn);

   
    expect(window.alert).toHaveBeenCalledWith('Edit Expense Category with ID 1 functionality will be implemented here!');
  });
});
