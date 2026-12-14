import React from 'react';
import PropTypes from 'prop-types';

const NO_FMUS = [];

const CertificationsTd = ({ fmus = NO_FMUS }) => {
  const count = (value) => fmus.filter(f => f.certifications.includes(value)).length;
  const fsc = count('fsc');
  const olb = count('olb');
  const pefc = count('pefc');
  const pafc = count('pafc');
  const pbn = count('pbn');
  const fsccw = count('fsc-cw');
  const tlv = count('tlv');
  const ls = count('ls');

  if (!fsc && !olb && !pefc && !pafc && !fsccw && !tlv && !ls && !pbn) {
    return (
      <div className="certifications-td">
        <p>-</p>
      </div>
    );
  }

  return (
    <div className="certifications-td">
      {!!fsc && <p>FSC ({fsc})</p>}
      {!!olb && <p>OLB ({olb})</p>}
      {!!pefc && <p>PEFC ({pefc})</p>}
      {!!pafc && <p>PAFC ({pafc})</p>}
      {!!pbn && <p>PbN ({pbn})</p>}
      {!!fsccw && <p>FSC-CW ({fsccw})</p>}
      {!!tlv && <p>TLV ({tlv})</p>}
      {!!ls && <p>LS ({ls})</p>}
    </div>
  );
};


CertificationsTd.propTypes = {
  fmus: PropTypes.array
};


export default CertificationsTd;
