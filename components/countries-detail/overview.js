/* eslint-disable max-len */
import React from 'react';

import Html from 'components/html';

// Intl
import { useIntl } from 'react-intl';

import { useCountryOverview } from 'hooks/countries-detail/use-country';

function CountriesDetailOverview() {
  const intl = useIntl();
  const { overview, vpas, links } = useCountryOverview();

  return (
    <div
      className="c-section"
    >
      <div className="l-container">
        {overview && <Html html={overview} className="georgia" /> }

        {(vpas || []).length > 0 && (
          <article className="c-article">
            <header>
              <h2 className="c-title -extrabig">
                {intl.formatMessage({ id: 'country-detail.vpas.title' })}
              </h2>
            </header>

            <div className="content">
              <ul>
                {vpas.map(link => (
                  <li
                    key={link.id}
                  >
                    <a target="_blank" href={link.url} rel="noopener noreferrer">
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        )}

        {(links || []).length > 0 && (
          <article className="c-article">
            <header>
              <h2 className="c-title -extrabig">
                {intl.formatMessage({ id: 'country-detail.links.title' })}
              </h2>
            </header>

            <div className="content">
              <ul>
                {links.map(link => (
                  <li
                    key={link.id}
                  >
                    <a target="_blank" href={link.url} rel="noopener noreferrer">
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}

export default CountriesDetailOverview;
