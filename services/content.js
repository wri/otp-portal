import { fetchApi, CONTENT_MAX_AGE } from 'services/fetch-api';

// A CMS page by slug (terms, privacy-policy), or undefined when there is none
export function fetchPage(slug, locale) {
  return fetchApi('pages', { locale, params: { 'filter[slug]': slug } }).then((data) => data[0]);
}

export function parseNewsletter(newsletter) {
  return {
    id: newsletter.id,
    title: newsletter.title,
    date: newsletter.date,
    shortDescription: newsletter['short-description'],
    attachment: newsletter.attachment,
    image: newsletter.image
  };
}

export function fetchNewsletters(locale) {
  return fetchApi('newsletters', { locale }).then((data) => data.map(parseNewsletter));
}

// The about page, with its sections, or null when there is none
export function fetchAboutPage(locale) {
  return fetchApi('pages', {
    locale,
    cache: CONTENT_MAX_AGE,
    params: { 'filter[slug]': 'about', include: 'sections' }
  }).then((data) => data[0] || null);
}

// Partner names and logos aren't translated
export function fetchPartners() {
  return fetchApi('partners', { cache: CONTENT_MAX_AGE, params: { 'page[size]': 2000 } });
}

export function fetchDonors(locale) {
  return fetchApi('donors', { locale, cache: CONTENT_MAX_AGE, params: { 'page[size]': 2000 } });
}

// The help page sections
export const fetchHowtos = (locale) => fetchApi('how-tos', { locale, cache: CONTENT_MAX_AGE });
export const fetchTools = (locale) => fetchApi('tools', { locale, cache: CONTENT_MAX_AGE });
export const fetchFaqs = (locale) => fetchApi('faqs', { locale, cache: CONTENT_MAX_AGE });
export const fetchTutorials = (locale) => fetchApi('tutorials', { locale, cache: CONTENT_MAX_AGE });
