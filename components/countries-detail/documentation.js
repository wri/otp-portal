import React, { useMemo } from 'react';
import { useRouter } from 'next/router';

// Components
import DocumentsByCountry from 'components/countries-detail/documentation/documents-by-country';
import Html from 'components/html';

import useCountry from 'hooks/countries-detail/use-country';

const NO_DOCUMENTS = [];

function CountriesDetailDocumentation() {
  const router = useRouter();
  const { vpaOverview, documents = NO_DOCUMENTS } = useCountry().data;
  const govDocuments = useMemo(() => documents.filter((doc) => doc.type === 'gov-documents'), [documents]);

  return (
    <div>
      <div className="c-section">
        <div className="l-container">
          {vpaOverview && <Html html={vpaOverview} className="georgia" /> }
          <DocumentsByCountry data={govDocuments} id={router.query.id} />
        </div>
      </div>
    </div>
  );
}

export default CountriesDetailDocumentation;
