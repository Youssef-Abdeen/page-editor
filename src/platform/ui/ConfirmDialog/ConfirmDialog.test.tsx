import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithTheme } from '../testing';
import { ConfirmDialog } from './ConfirmDialog';
import { ConfirmProvider, useConfirm } from './ConfirmProvider';

describe('ConfirmDialog', () => {
  it('renders title, description and labelled buttons', () => {
    renderWithTheme(
      <ConfirmDialog open title="Delete class?" description="This cannot be undone." confirmLabel="Delete" cancelLabel="Keep" onConfirm={() => {}} onCancel={() => {}} />,
    );
    const dialog = screen.getByRole('dialog', { name: 'Delete class?' });
    expect(dialog).toHaveAccessibleDescription('This cannot be undone.');
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Keep' })).toBeInTheDocument();
  });

  it('calls onConfirm and onCancel', async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    renderWithTheme(<ConfirmDialog open title="Sure?" onConfirm={onConfirm} onCancel={onCancel} />);
    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('cancels on Escape unless loading', async () => {
    const onCancel = vi.fn();
    const { rerender } = renderWithTheme(<ConfirmDialog open title="Sure?" onConfirm={() => {}} onCancel={onCancel} />);
    await userEvent.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalledTimes(1);
    rerender(<ConfirmDialog open loading title="Sure?" onConfirm={() => {}} onCancel={onCancel} />);
    await userEvent.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
  });
});

function Ask({ onAnswer }: { onAnswer: (answer: boolean) => void }) {
  const confirm = useConfirm();
  return (
    <button
      onClick={async () => {
        onAnswer(await confirm({ title: 'Remove student?', description: 'They lose access.', confirmLabel: 'Remove', tone: 'danger' }));
      }}
    >
      ask
    </button>
  );
}

describe('useConfirm', () => {
  it('resolves true when confirmed', async () => {
    const onAnswer = vi.fn();
    renderWithTheme(
      <ConfirmProvider>
        <Ask onAnswer={onAnswer} />
      </ConfirmProvider>,
    );
    await userEvent.click(screen.getByText('ask'));
    expect(screen.getByRole('dialog', { name: 'Remove student?' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));
    await waitFor(() => expect(onAnswer).toHaveBeenCalledWith(true));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('resolves false on cancel and on Escape', async () => {
    const onAnswer = vi.fn();
    renderWithTheme(
      <ConfirmProvider cancelLabel="Back">
        <Ask onAnswer={onAnswer} />
      </ConfirmProvider>,
    );
    await userEvent.click(screen.getByText('ask'));
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    await waitFor(() => expect(onAnswer).toHaveBeenLastCalledWith(false));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    await userEvent.click(screen.getByText('ask'));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(onAnswer).toHaveBeenCalledTimes(2));
    expect(onAnswer).toHaveBeenLastCalledWith(false);
  });

  it('resolves an earlier question false when asked again', async () => {
    let first: Promise<boolean> | undefined;
    function Twice() {
      const confirm = useConfirm();
      return (
        <>
          <button onClick={() => (first = confirm({ title: 'First?' }))}>one</button>
          <button onClick={() => void confirm({ title: 'Second?' })}>two</button>
        </>
      );
    }
    renderWithTheme(
      <ConfirmProvider>
        <Twice />
      </ConfirmProvider>,
    );
    await act(async () => {
      screen.getByText('one').click();
    });
    await act(async () => {
      screen.getByText('two').click();
    });
    await expect(first).resolves.toBe(false);
    expect(screen.getByRole('dialog', { name: 'Second?' })).toBeInTheDocument();
  });

  it('throws a clear error without a provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderWithTheme(<Ask onAnswer={() => {}} />)).toThrow('useConfirm must be used inside <ConfirmProvider>');
    spy.mockRestore();
  });
});
