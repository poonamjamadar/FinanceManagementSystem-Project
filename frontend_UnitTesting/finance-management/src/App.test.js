import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders login view', () => {
  render(<App />);
  const heading = screen.getByText(/Welcome To FinanceFlow/i);
  expect(heading).toBeInTheDocument();
});
