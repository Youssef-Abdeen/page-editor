import { Box, LinearProgress, Paper, Typography } from '@mui/material';
import { EmojiEvents, People, TrendingUp } from '@mui/icons-material';
import { formatCentsAsDollars } from '@/lib/utils/currency';
import type { StripeProduct } from '@/types/api';
import { brandGradient } from '@/modules/donations/components/brandSurface';
import { campaignStats, goalProgress } from '@/modules/donations/model/catalog';
import CampaignContent from './CampaignContent';

/** What the left column shows: the public page passes the product, the editor's preview its form values. */
export type CampaignInfoData = Pick<StripeProduct, 'name' | 'description' | 'long_description' | 'goal' | 'total_raised' | 'donor_count' | 'highest_donation'>;

interface CampaignInfoProps {
  product: CampaignInfoData;
}

const STAT_ROW = { display: 'flex', alignItems: 'center', gap: 0.75 } as const;

/** Left column: title, description, stats and page content. */
export default function CampaignInfo({ product }: CampaignInfoProps) {
  const { showRaised, showDonors, showHighest, hasGoal, hasStats } = campaignStats(product);

  return (
    <Box sx={{ flex: 1, minWidth: 0, width: { xs: '100%', md: 'auto' }, overflow: 'hidden' }}>
      <Typography variant="h3" component="h1" sx={{ mb: 0.75 }}>
        {product.name}
      </Typography>
      {product.description && (
        <Typography variant="body1" sx={{ color: 'text.secondary', mb: 2.5 }}>
          {product.description}
        </Typography>
      )}

      {hasStats && (
        <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, mb: 3, borderColor: 'primary.tint.16' }}>
          {hasGoal && (
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                <Typography variant="body2" sx={{ fontWeight: 'fontWeightBold' }}>
                  ${formatCentsAsDollars(product.total_raised)} raised
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  of ${formatCentsAsDollars(product.goal!)} goal
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={goalProgress(product.total_raised, product.goal!)}
                aria-label="Progress towards the goal"
                sx={{
                  height: 8,
                  borderRadius: (t) => t.radius.pill,
                  bgcolor: 'primary.tint.16',
                  '& .MuiLinearProgress-bar': { borderRadius: (t) => t.radius.pill, background: brandGradient },
                }}
              />
            </Box>
          )}
          <Box sx={{ display: 'flex', gap: { xs: 2, sm: 3 }, flexWrap: 'wrap' }}>
            {showRaised && !hasGoal && (
              <Box sx={STAT_ROW}>
                <TrendingUp fontSize="small" color="primary" />
                <Typography variant="body2" sx={{ fontWeight: 'fontWeightBold' }}>
                  ${formatCentsAsDollars(product.total_raised)} raised
                </Typography>
              </Box>
            )}
            {showDonors && (
              <Box sx={STAT_ROW}>
                <People fontSize="small" color="primary" />
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  <Box component="span" sx={{ fontWeight: 'fontWeightBold', color: 'text.primary' }}>{product.donor_count.toLocaleString()}</Box> donors
                </Typography>
              </Box>
            )}
            {showHighest && (
              <Box sx={STAT_ROW}>
                <EmojiEvents fontSize="small" color="primary" />
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Largest <Box component="span" sx={{ fontWeight: 'fontWeightBold', color: 'text.primary' }}>${formatCentsAsDollars(product.highest_donation)}</Box>
                </Typography>
              </Box>
            )}
          </Box>
        </Paper>
      )}

      {/* Page content (BlockNote JSON) */}
      {product.long_description &&
        product.long_description.trim() !== '' &&
        product.long_description !== '[]' && (
        <CampaignContent content={product.long_description} />
      )}
    </Box>
  );
}
