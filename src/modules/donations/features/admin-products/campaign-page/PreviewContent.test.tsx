import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import type { Block } from '@blocknote/core';
import { renderWithTheme } from '@/platform/ui/testing';
import PreviewContent from './PreviewContent';

const blocks = [{ id: 'h', type: 'heading', props: { level: 1 }, content: [{ type: 'text', text: 'Our story', styles: {} }], children: [] }] as unknown as Block[];

describe('PreviewContent', () => {
  it("shows the public page's donation card as a signed-out visitor first sees it, inert", () => {
    renderWithTheme(<PreviewContent blocks={blocks} previewData={{ name: 'Winter Food Baskets', shortDescription: '', bannerPreview: null }} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Winter Food Baskets' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Our story' })).toBeInTheDocument();
    const card = screen.getByText('Make a Donation').closest('[inert]');
    expect(card).not.toBeNull();
    const signIn = screen.getByText('Sign in to donate');
    fireEvent.click(signIn);
    // The setters do nothing: no sign-in form opens.
    expect(screen.queryByLabelText(/password/i)).toBeNull();
    expect(screen.getByText('Sign in to donate')).toBeInTheDocument();
  });
});
