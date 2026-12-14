import { useRouter } from 'next/router';
import dayjs from 'dayjs';

import { getTodayDate } from 'utils/documentation';
import { setUrlParam } from 'utils/url';

const setDate = (date) => setUrlParam('date', dayjs(date).format('YYYY-MM-DD'));
const setFmuId = (fmuId) => setUrlParam('fmuId', fmuId);

// The documentation tab's filters live only in the URL, so the server and the client agree on them
export default function useDocumentationFilters() {
  const { query } = useRouter();
  return {
    date: query.date || getTodayDate(),
    fmuId: query.fmuId,
    setDate,
    setFmuId,
  };
}
