import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithTheme } from '../testing';
import { ToastProvider, useToast } from './ToastProvider';
import './ToastView';

function Buttons() {
  const toast = useToast();
  return (
    <>
      <button onClick={() => toast.success('Saved')}>success</button>
      <button onClick={() => toast.error('Failed')}>error</button>
      <button onClick={() => toast.info('Quick', { duration: 1000 })}>quick</button>
      <button onClick={() => toast.dismiss()}>dismiss</button>
    </>
  );
}

afterEach(() => {
  vi.useRealTimers();
});

describe('useToast', () => {
  it('shows a toast with its severity', async () => {
    renderWithTheme(
      <ToastProvider>
        <Buttons />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByText('success'));
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Saved');
    expect(alert).toHaveClass('MuiAlert-filledSuccess');
  });

  it('queues toasts and shows them one at a time, in order', async () => {
    renderWithTheme(
      <ToastProvider>
        <Buttons />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByText('success'));
    await userEvent.click(screen.getByText('error'));
    expect(screen.getByText('Saved')).toBeInTheDocument();
    expect(screen.queryByText('Failed')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(await screen.findByText('Failed')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('Saved')).not.toBeInTheDocument());
  });

  it('does not queue an identical toast twice in a row', async () => {
    renderWithTheme(
      <ToastProvider>
        <Buttons />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByText('success'));
    await userEvent.click(screen.getByText('success'));
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByText('Saved')).not.toBeInTheDocument());
  });

  it('hides itself after its duration', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    renderWithTheme(
      <ToastProvider>
        <Buttons />
      </ToastProvider>,
    );
    await act(async () => {
      screen.getByText('quick').click();
    });
    expect(screen.getByText('Quick')).toBeInTheDocument();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });
    await waitFor(() => expect(screen.queryByText('Quick')).not.toBeInTheDocument());
  });

  it('dismiss() with no id hides the toast on screen', async () => {
    renderWithTheme(
      <ToastProvider>
        <Buttons />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByText('success'));
    await userEvent.click(screen.getByText('dismiss'));
    await waitFor(() => expect(screen.queryByText('Saved')).not.toBeInTheDocument());
  });

  it('calls onClose once when the toast is closed', async () => {
    const onClose = vi.fn();
    function Case() {
      const toast = useToast();
      return <button onClick={() => toast.success('Saved', { onClose })}>open</button>;
    }
    renderWithTheme(
      <ToastProvider>
        <Case />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByText('open'));
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByText('Saved')).not.toBeInTheDocument());
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose after the duration and on dismiss(id), once each', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const timedOut = vi.fn();
    const dismissed = vi.fn();
    let api: ReturnType<typeof useToast> | undefined;
    function Case() {
      api = useToast();
      return null;
    }
    renderWithTheme(
      <ToastProvider>
        <Case />
      </ToastProvider>,
    );
    await act(async () => {
      api?.info('Timed', { duration: 1000, onClose: timedOut });
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });
    await waitFor(() => expect(screen.queryByText('Timed')).not.toBeInTheDocument());
    expect(timedOut).toHaveBeenCalledTimes(1);

    let id = '';
    await act(async () => {
      id = api?.info('Held', { duration: null, onClose: dismissed }) ?? '';
    });
    await act(async () => {
      api?.dismiss(id);
      api?.dismiss(id);
    });
    await waitFor(() => expect(screen.queryByText('Held')).not.toBeInTheDocument());
    expect(dismissed).toHaveBeenCalledTimes(1);
  });

  it('calls onClose for a toast removed while still queued', async () => {
    const onClose = vi.fn();
    let api: ReturnType<typeof useToast> | undefined;
    function Case() {
      api = useToast();
      return null;
    }
    renderWithTheme(
      <ToastProvider>
        <Case />
      </ToastProvider>,
    );
    let id = '';
    await act(async () => {
      api?.info('First', { duration: null });
      id = api?.info('Second', { duration: null, onClose }) ?? '';
    });
    await act(async () => {
      api?.dismiss(id);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.getByText('First')).toBeInTheDocument();
  });

  it('applies bottomOffset to the snackbar', async () => {
    function Case() {
      const toast = useToast();
      return <button onClick={() => toast.info('Raised', { bottomOffset: '100px' })}>open</button>;
    }
    renderWithTheme(
      <ToastProvider>
        <Case />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByText('open'));
    const root = screen.getByText('Raised').closest('.MuiSnackbar-root');
    expect(root).toHaveStyle({ bottom: '100px' });
  });

  it('throws a clear error without a provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderWithTheme(<Buttons />)).toThrow('useToast must be used inside <ToastProvider>');
    spy.mockRestore();
  });
});
