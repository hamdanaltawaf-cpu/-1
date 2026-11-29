/**
 * @file src/core/i18n/messages/ar-SA.ts
 * Arabic UI resources loaded from the standalone JSON catalogs.
 * Keep store metadata separate: product-descriptions.json intentionally lists only the seven published locales.
 */
import legacyPatterns from './ar-SA/legacy-patterns.json';
import legacyText from './ar-SA/legacyText.json';
import messages from './ar-SA/messages.json';
import brandTaglines from './brand-taglines.json';
import type {LegacyPatternSet, MessageCatalog} from '../types';

export const arSAMessages = {...messages, "brand.tagline": brandTaglines['ar-SA']} as MessageCatalog;
export const arSALegacyText = legacyText as MessageCatalog;
export const arSALegacyPatterns = legacyPatterns as unknown as LegacyPatternSet;
