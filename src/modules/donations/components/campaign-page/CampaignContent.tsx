import React from 'react';
import { Box } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { demoteHeadings, readCampaignContent } from '@/modules/donations/model/campaignContent';
import { sanitizeHtml } from '@/modules/donations/model/sanitizeHtml';
import CampaignBlocks from './CampaignBlocks';

// Headings are one level down (demoteHeadings), in the sizes an h1, h2 and h3 had.
const HTML_FALLBACK_SX = {
  '& h2': { typography: 'h4', mt: 2, mb: 1 },
  '& h3': { typography: 'h5', color: 'text.primary', mt: 2, mb: 0.75 },
  '& h4': { typography: 'h6', color: 'text.primary', mt: 1.5, mb: 0.5 },
  '& p': { typography: 'body1', mb: 1.5, mt: 0 },
  '& ul, & ol': { paddingInlineStart: 3, mb: 1.5 },
  '& li': { typography: 'body1', mb: 0.5 },
  '& blockquote': { borderInlineStart: (t: Theme) => `4px solid ${t.palette.primary.main}`, paddingInlineStart: 2.5, marginInline: 0, my: 2, color: 'text.secondary', fontStyle: 'italic' },
  '& img': { maxWidth: '100%', borderRadius: (t: Theme) => t.radius.md, display: 'block', my: 2 },
  '& a': { color: 'primary.dark', textDecoration: 'underline' },
} as const;

/** Shows the fallback if rendering the blocks throws (saved JSON this version does not expect). */
class ContentBoundary extends React.Component<{ children: React.ReactNode; fallback: React.ReactNode }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() { return { err: true }; }
  render() { return this.state.err ? this.props.fallback : this.props.children; }
}

/**
 * The campaign's long description: BlockNote JSON rendered as plain HTML (no editor code), with an HTML
 * fallback. The one renderer for the public page and the editor's preview.
 */
export default function CampaignContent({ content }: { content: string }) {
  const read = readCampaignContent(content);
  const htmlFallback = <Box sx={HTML_FALLBACK_SX} dangerouslySetInnerHTML={{ __html: demoteHeadings(sanitizeHtml(content)) }} />;
  if (read.kind === 'blocks') {
    return (
      <ContentBoundary fallback={htmlFallback}>
        <CampaignBlocks blocks={read.blocks} />
      </ContentBoundary>
    );
  }
  return htmlFallback;
}
