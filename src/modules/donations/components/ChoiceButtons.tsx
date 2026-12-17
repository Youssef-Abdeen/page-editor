import { Box, Button } from '@mui/material';

interface Option<T extends string | number> {
  value: T;
  label: string;
}

interface ChoiceButtonsProps<T extends string | number> {
  /** The group's accessible name. Use `labelledBy` instead when a visible label names it. */
  label?: string;
  labelledBy?: string;
  options: readonly Option<T>[];
  /** The chosen option, or null when none is. */
  value: T | null;
  onChange: (value: T) => void;
  /** Columns on a phone and from `sm` up. */
  columns?: { xs: number; sm: number };
}

/** A row or grid of toggle buttons, one chosen at a time: the selected one is filled, each says so with `aria-pressed`. */
export default function ChoiceButtons<T extends string | number>({
  label,
  labelledBy,
  options,
  value,
  onChange,
  columns = { xs: options.length, sm: options.length },
}: ChoiceButtonsProps<T>) {
  return (
    <Box
      role="group"
      aria-label={label}
      aria-labelledby={labelledBy}
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: `repeat(${columns.xs}, 1fr)`, sm: `repeat(${columns.sm}, 1fr)` },
        gap: { xs: 1, sm: 1.5 },
      }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Button
            key={option.value}
            variant={selected ? 'contained' : 'outlined'}
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            sx={{ minHeight: 44, minWidth: 0 }}
          >
            {option.label}
          </Button>
        );
      })}
    </Box>
  );
}
