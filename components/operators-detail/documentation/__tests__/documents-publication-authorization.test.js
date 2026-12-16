import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { IntlProvider } from 'react-intl';

import en from 'lang/en.json';
import DocumentsPublicationAuthorization from 'components/operators-detail/documentation/documents-publication-authorization';

const mockDoc = vi.hoisted(() => ({ current: {} }));

vi.mock('hooks/operators-detail/use-operator-documentation', () => ({
  usePublicationAuthorization: () => mockDoc.current,
  useReloadOperatorDocumentation: () => () => {},
}));
vi.mock('hooks/operators-detail/use-operator', () => ({ useReloadOperator: () => () => {} }));
vi.mock('hooks/operators-detail/use-documentation-filters', () => ({ default: () => ({ date: '2026-12-16' }) }));
vi.mock('hooks/use-user', () => ({
  default: () => ({ canManageOperator: () => true, canManageCountry: () => false }),
}));

const renderHeader = (status) => {
  mockDoc.current = { docId: '1', status, publiclyVisible: false, annexes: [] };
  const html = renderToStaticMarkup(
    <IntlProvider locale="en" messages={en}>
      <DocumentsPublicationAuthorization id="10" />
    </IntlProvider>
  );

  return html.match(/<header>.*<\/header>/s)[0];
};

describe('DocumentsPublicationAuthorization', () => {
  it.each(['doc_not_provided', 'doc_pending', 'doc_valid', 'doc_expired', 'doc_invalid'])('explains the %s status', (status) => {
    expect(renderHeader(status)).not.toContain('operator-detail.license.');
  });

  it.each(['doc_not_provided', 'doc_expired', 'doc_invalid'])('links the form to sign when the %s authorization blocks publication', (status) => {
    expect(renderHeader(status)).toContain('href="https://opentimberportal.org/static/pdf/AUTORISATION-ENTREPRISES-FINALE.pdf"');
  });
});
