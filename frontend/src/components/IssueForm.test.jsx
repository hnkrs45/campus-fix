import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import IssueForm from './IssueForm.jsx';

describe('IssueForm', () => {
  it('shows inline validation errors when submitting empty form', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn();

    render(<IssueForm onCreate={onCreate} />);

    await user.click(screen.getByRole('button', { name: /submit issue/i }));

    expect(screen.getByText('Title is required')).toBeInTheDocument();
    expect(screen.getByText('Category is required')).toBeInTheDocument();
    expect(onCreate).not.toHaveBeenCalled();
  });

  it('displays server validation error and disables submit button while in flight', async () => {
    const user = userEvent.setup();
    let rejectRequest;
    const onCreate = vi.fn(
      () =>
        new Promise((_, reject) => {
          rejectRequest = reject;
        })
    );

    render(<IssueForm onCreate={onCreate} />);

    await user.type(screen.getByLabelText(/title/i), 'Broken window latch');
    await user.selectOptions(screen.getByLabelText(/category/i), 'Furniture');

    const submitBtn = screen.getByRole('button', { name: /submit issue/i });
    await user.click(submitBtn);

    expect(screen.getByRole('button', { name: /submitting/i })).toBeDisabled();

    rejectRequest({
      message: 'Title must be at most 120 characters',
      fieldErrors: { title: 'Title must be at most 120 characters' },
    });

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Title must be at most 120 characters'
      );
    });
    expect(screen.getByRole('button', { name: /submit issue/i })).toBeEnabled();
  });

  it('allows entering a custom category when Other is selected', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn().mockResolvedValue({});

    render(<IssueForm onCreate={onCreate} />);

    await user.type(screen.getByLabelText(/title/i), 'Tree branch blocking walkway');
    await user.selectOptions(screen.getByLabelText(/category/i), 'Other');
    await user.type(screen.getByLabelText(/custom category/i), 'Landscaping');
    await user.click(screen.getByRole('button', { name: /submit issue/i }));

    await waitFor(() => {
      expect(onCreate).toHaveBeenCalledWith({
        title: 'Tree branch blocking walkway',
        category: 'Landscaping',
        priority: 'MEDIUM',
        description: '',
      });
    });
  });
});
