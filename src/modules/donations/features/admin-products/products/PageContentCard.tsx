import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Box, Button, Paper, Typography } from '@mui/material';
import { Article } from '@mui/icons-material';
import { ConfirmDialog } from '@/platform/ui/ConfirmDialog/ConfirmDialog';
import { pageContentSummary, type PageContentSummary } from '@/modules/donations/model/campaignContent';
import { campaignPageHref } from '../routes';

const SUMMARY_TEXT: Record<Exclude<PageContentSummary['kind'], 'text'>, string> = {
  blank: 'No page content yet',
  unreadable: 'The saved page content could not be read',
  'no-text': 'Images or media, no text',
};

interface Props {
  productId: string;
  /** The saved long description. */
  value: string | null | undefined;
  /** The dialog has changes that leaving would lose: the link asks first. */
  unsaved: boolean;
}

/** The product's page content as one line, with a link to the campaign page editor screen. */
export default function PageContentCard({ productId, value, unsaved }: Props) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const href = campaignPageHref(productId);
  const summary = pageContentSummary(value);
  return (
    <>
      <Paper variant="outlined" sx={{ p: 2, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { sm: 'center' }, gap: 1.5, borderColor: 'primary.tint.16' }}>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography id={`page-content-${productId}`} variant="subtitle2" component="h3" sx={{ color: 'primary.dark' }}>
            Page content
          </Typography>
          <Typography variant="body2" noWrap dir="auto" sx={{ color: summary.kind === 'text' ? 'text.primary' : 'text.secondary' }}>
            {summary.kind === 'text' ? summary.text : SUMMARY_TEXT[summary.kind]}
          </Typography>
        </Box>
        <Button
          component={Link}
          href={href}
          prefetch={false}
          variant="outlined"
          startIcon={<Article />}
          aria-describedby={`page-content-${productId}`}
          onClick={(e: React.MouseEvent) => {
            if (!unsaved) return;
            e.preventDefault();
            setAsking(true);
          }}
          sx={{ alignSelf: { xs: 'flex-start', sm: 'center' }, flexShrink: 0 }}
        >
          Edit page
        </Button>
      </Paper>
      <ConfirmDialog
        open={asking}
        title="Leave without saving?"
        description="Your changes to this product have not been saved."
        confirmLabel="Leave"
        cancelLabel="Stay"
        tone="danger"
        onConfirm={() => {
          setAsking(false);
          router.push(href);
        }}
        onCancel={() => setAsking(false)}
      />
    </>
  );
}
