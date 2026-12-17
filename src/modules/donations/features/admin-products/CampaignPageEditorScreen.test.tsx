import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { SEED_PRODUCTS } from '@/local-backend/seed';
import { makeQueryClient } from '@/platform/query';
import { renderWithTheme } from '@/platform/ui/testing';
// The screen loads these with next/dynamic; importing them first means they are ready at once.
import './campaign-page/PageEditor';
import './campaign-page/LivePreview';
import CampaignPageEditorScreen from './CampaignPageEditorScreen';

const nav = vi.hoisted(() => ({ id: '', push: vi.fn() }));
vi.mock('next/navigation', () => ({ useParams: () => ({ id: nav.id }), useRouter: () => ({ push: nav.push }) }));

/** The PATCH bodies sent, and the status the next ones answer with. */
let patches: Record<string, unknown>[];
let patchStatus: number;

beforeEach(() => {
  patches = [];
  patchStatus = 200;
  nav.push.mockClear();
  vi.stubGlobal('fetch', vi.fn(async (_url: string, init?: RequestInit) => {
    if (init?.method !== 'PATCH') return Response.json({ items: SEED_PRODUCTS });
    patches.push(JSON.parse(init.body as string));
    return Response.json({}, { status: patchStatus });
  }));
});
afterEach(() => vi.unstubAllGlobals());

async function open(id: string) {
  nav.id = id;
  renderWithTheme(
    <QueryClientProvider client={makeQueryClient()}>
      <CampaignPageEditorScreen />
    </QueryClientProvider>,
  );
  await waitFor(() => expect(screen.queryByLabelText(/^Loading/)).toBeNull());
}
const save = () => screen.getByRole('button', { name: 'Save' });
const pickTemplate = async () => {
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: /^Building Fund/ })); });
};

describe('the campaign page editor screen', () => {
  it('loads the saved page, with nothing to save', async () => {
    await open('winter-food-baskets');
    const editor = screen.getByRole('group', { name: 'Page content editor' });
    expect(within(editor).getByText('Warm meals for every family')).toBeInTheDocument();
    expect(screen.getByText('Saved')).toBeInTheDocument();
    expect(save()).toBeDisabled();
  });

  it('a template marks the page unsaved, and Save sends long_description only', async () => {
    await open('spring-appeal');
    await pickTemplate();
    expect(screen.getByText('Unsaved changes')).toBeInTheDocument();
    await act(async () => { fireEvent.click(save()); });
    await screen.findByText('Saved');
    expect(patches).toHaveLength(1);
    expect(Object.keys(patches[0])).toEqual(['long_description']);
    expect(Array.isArray(JSON.parse(patches[0].long_description as string))).toBe(true);
  });

  it('a refused save keeps the changes and says so', async () => {
    patchStatus = 400;
    await open('spring-appeal');
    await pickTemplate();
    await act(async () => { fireEvent.click(save()); });
    expect(await screen.findByText(/could not be saved/)).toBeInTheDocument();
    expect(save()).toBeEnabled();
  });

  it('Back asks first while something is unsaved', async () => {
    await open('spring-appeal');
    await pickTemplate();
    fireEvent.click(screen.getByRole('link', { name: 'Back to products' }));
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Leave' }));
    expect(nav.push).toHaveBeenCalledWith('/admin-panel/products');
  });

  it('damaged content is kept: the editor is read-only until new content is started', async () => {
    await open('library-shelves');
    expect(screen.getByText(/saved page content could not be read/)).toBeInTheDocument();
    expect(document.querySelector('[contenteditable="true"]')).toBeNull();
    expect(save()).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Start new content' }));
    expect(screen.getByText('Start with a template')).toBeInTheDocument();
  });

  it('an unknown campaign says so', async () => {
    await open('missing');
    expect(screen.getByText('Campaign not found')).toBeInTheDocument();
  });
});
