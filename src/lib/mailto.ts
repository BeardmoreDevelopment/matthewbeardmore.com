import { site } from '../data/site';

/** The address as a mailto link, with the subject line filled in. */
export const mailto = () => `mailto:${site.email}?subject=${encodeURIComponent(site.emailSubject)}`;
