import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';


jest.mock('./EditProfile', () => {
  return function MockEditProfile() {
    return <div data-testid="edit-modal">Edit Profile Modal</div>;
  };
});

import Profile from './Profile';

describe('Profile component', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.clearAllMocks();
  });

  test('fetches and displays profile fields', async () => {
    const mockProfile = {
      name: 'John Doe',
      role: 'Engineer',
      email: 'john@example.com',
      phone: '+91 98765 43210',
      address: '123 Main St',
      employeeId: 'EMP-001',
      department: 'Engineering',
      manager: 'Jane Smith',
      region: 'IN',
      currency: 'INR'
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockProfile,
    });

    render(<Profile />);

   
    expect(await screen.findByText('John Doe')).toBeInTheDocument();

  
    const profileTop = document.querySelector('.profile-top');
    expect(profileTop).not.toBeNull();
    const topUtils = within(profileTop);
    expect(topUtils.getByText('Engineer')).toBeInTheDocument();

    
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
    expect(screen.getByText('EMP-001')).toBeInTheDocument();
    expect(screen.getByText('Engineering')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('INR')).toBeInTheDocument();
  });

  test('clicking Edit Profile opens the edit modal', async () => {
    const mockProfile = {
      name: 'John Doe',
      role: 'Engineer',
      email: 'john@example.com',
      phone: '+91 98765 43210',
      address: '123 Main St',
      employeeId: 'EMP-001',
      department: 'Engineering',
      manager: 'Jane Smith',
      region: 'IN',
      currency: 'INR'
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockProfile,
    });

    render(<Profile />);

    await screen.findByText('John Doe');

    
    const editBtn = screen.getByRole('button', { name: /Edit Profile/i });
    expect(editBtn).toBeInTheDocument();
    await userEvent.click(editBtn);

    
    expect(screen.getByTestId('edit-modal')).toBeInTheDocument();
  });
});
