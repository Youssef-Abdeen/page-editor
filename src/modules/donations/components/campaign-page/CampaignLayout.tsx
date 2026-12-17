import type { ReactNode } from 'react';
import { Box } from '@mui/material';

interface CampaignLayoutProps {
  banner: string | null;
  bannerAlt: string;
  /** Left column: title, description, stats and content (`CampaignInfo`). */
  info: ReactNode;
  /** Right column: the donation card (public page) or its mock-up (preview). */
  aside: ReactNode;
}

/** Banner, then the info column and the donation column, side by side from md and stacked below. */
export default function CampaignLayout({ banner, bannerAlt, info, aside }: CampaignLayoutProps) {
  return (
    <>
      {/* Banner: full width above the two columns, so the donation widget
          lines up with the title and not with the top of the image */}
      {banner && (
        <Box
          component="img"
          src={banner}
          alt={bannerAlt}
          sx={{
            width: '100%',
            height: { xs: 200, sm: 260, md: 320 },
            objectFit: 'cover',
            borderRadius: (t) => t.radius.lg,
            display: 'block',
          }}
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
        />
      )}

      <Box sx={{ display: 'flex', gap: 4, flexDirection: { xs: 'column', md: 'row' }, alignItems: 'flex-start' }}>
        {info}

        <Box sx={{ width: { xs: '100%', md: 360 }, flexShrink: 0, position: 'sticky', top: { md: 24 }, alignSelf: 'flex-start' }}>
          {aside}
        </Box>
      </Box>
    </>
  );
}
