import { useSelector } from 'react-redux';

export default function useOperator() {
  return useSelector((state) => state.operatorsDetail.data);
}
