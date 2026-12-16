import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { IntlProvider } from 'react-intl';

import DocCard from 'components/ui/doc-card';

const mockUser = vi.hoisted(() => ({ managesOperator: true }));

vi.mock('hooks/use-user', () => ({
  default: () => ({
    canManageOperator: () => mockUser.managesOperator,
    canManageCountry: () => false,
  }),
}));

const MESSAGES = {
  private: 'Private',
  public: 'Public',
  'document.public.hint': 'Visible to everyone, even without an approved publication authorization',
};

const renderCard = (doc) => renderToStaticMarkup(
  <IntlProvider locale="en" messages={MESSAGES} onError={() => {}}>
    <DocCard
      doc={{ docId: '1', url: 'https://example.org/doc.pdf', status: 'doc_valid', title: 'Harvest permit', annexes: [], ...doc }}
      properties={{ type: 'operator', id: '10' }}
    />
  </IntlProvider>
);

describe('DocCard visibility badges', () => {
  it('marks a document the public cannot see as private', () => {
    const html = renderCard({ publiclyVisible: false, markedPublic: false });

    expect(html).toContain('doc-card-private');
    expect(html).not.toContain('doc-card-public');
  });

  it('marks a document public on its own flag, explaining it in a tooltip', () => {
    const html = renderCard({ publiclyVisible: true, markedPublic: true });

    expect(html).toContain('class="doc-card-public" title="Visible to everyone, even without an approved publication authorization"');
    expect(html).not.toContain('doc-card-private');
  });

  it('shows no badge when the document is public through the publication authorization', () => {
    const html = renderCard({ publiclyVisible: true, markedPublic: false });

    expect(html).not.toContain('doc-card-private');
    expect(html).not.toContain('doc-card-public');
  });

  it('shows no public badge on an empty slot, which carries the public flag by default', () => {
    const html = renderCard({ publiclyVisible: true, markedPublic: true, status: 'doc_not_provided', url: null });

    expect(html).not.toContain('doc-card-public');
  });

  it('shows no badges to someone who does not manage the producer', () => {
    mockUser.managesOperator = false;
    const html = renderCard({ publiclyVisible: true, markedPublic: true });
    mockUser.managesOperator = true;

    expect(html).not.toContain('doc-card-public');
    expect(html).not.toContain('doc-card-private');
  });
});
