import { BlockNoteSchema } from '@blocknote/core';
import { withMultiColumn } from '@blocknote/xl-multi-column';

// withMultiColumn extends the FULL default schema (paragraph, heading, image…)
// The bare multiColumnSchema export only has column+columnList and crashes on default doc creation.
export const multiColumnSchema = withMultiColumn(BlockNoteSchema.create());
