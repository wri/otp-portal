import { fetchApi } from 'services/fetch-api';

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
