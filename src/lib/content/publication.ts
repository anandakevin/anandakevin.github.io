import type { PublicContent } from '../public-contract';

export type PublicPublicationStatus = NonNullable<PublicContent['publication_status']>;

/** Local staging reads the private editorial source, including records under review. */
export const PREVIEW_VISIBLE_STATUSES = new Set<PublicPublicationStatus>([
  'draft',
  'review',
  'ready',
  'published',
]);

/** Production site and `dev:production`: display only published records. */
export const PRODUCTION_VISIBLE_STATUSES = new Set<PublicPublicationStatus>(['published']);

/** Manual publishing uses the same reviewed record set as production. */
export const PUBLISH_VISIBLE_STATUSES = PRODUCTION_VISIBLE_STATUSES;

export type ContentVisibilityMode = 'fixtures' | 'preview' | 'publish' | 'production';

export const isFixtureMode = import.meta.env.PUBLIC_CONTENT_MODE === 'fixtures';

export function contentVisibilityMode(): ContentVisibilityMode {
  const envMode = import.meta.env.PUBLIC_CONTENT_MODE;
  if (envMode === 'fixtures') return 'fixtures';
  if (envMode === 'publish') return 'publish';
  if (envMode === 'production') return 'production';
  if (envMode === 'preview') return 'preview';
  return import.meta.env.DEV ? 'preview' : 'production';
}

export function visibleStatuses(): Set<PublicPublicationStatus> {
  if (contentVisibilityMode() === 'preview') {
    return PREVIEW_VISIBLE_STATUSES;
  }
  return PRODUCTION_VISIBLE_STATUSES;
}

export function isRecordVisible<T extends { publication_status?: PublicPublicationStatus; fixture_only?: boolean }>(
  record: T,
): boolean {
  if (isFixtureMode) return true;
  if (contentVisibilityMode() !== 'preview' && record.fixture_only === true) return false;
  return (
    record.publication_status !== undefined && visibleStatuses().has(record.publication_status)
  );
}

export function filterVisibleRecords<T extends { publication_status?: PublicPublicationStatus; fixture_only?: boolean }>(
  records: T[],
): T[] {
  if (isFixtureMode) return records;
  return records.filter(isRecordVisible);
}
