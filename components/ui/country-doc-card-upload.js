import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import toast from 'services/toast';
import { captureException } from 'utils/sentry';

// Intl
import { useIntl } from 'react-intl';

// Services
import { deleteDocument } from 'services/documents';
import modal from 'services/modal';

// Components
import { showConfirmModal } from 'components/ui/confirm-modal';
import CountryDocModal from 'components/ui/country-doc-modal';

const CountryDocCardUpload = ({ doc, onChange }) => {
  const { status, docType, id, title } = doc;
  const intl = useIntl();


  const triggerAddFile = (e) => {
    e && e.preventDefault();

    modal.toggleModal(true, {
      children: CountryDocModal,
      childrenProps: {
        doc,
        onChange: () => {
          toast.success(
            intl.formatMessage({ id: 'success', defaultMessage: 'Success!' }),
            intl.formatMessage({ id: 'document.add.success', defaultMessage: 'Your document was uploaded and will be reviewed by the OTP team shortly.' })
          );
          onChange && onChange();
        }
      },
      size: '-medium',
    });
  };

  const triggerDeleteFile = (e) => {
    e && e.preventDefault();

    showConfirmModal({
      text: intl.formatMessage(
        { id: 'document.delete.text', defaultMessage: 'Are you sure you want to delete document {document}?' }, { document: title }
      ),
      confirmText: intl.formatMessage({ id: 'delete', defaultMessage: 'Delete' }),
      onConfirm: ({ onSuccess, onError } = {}) => {
        deleteDocument(id, 'gov-documents')
          .then(() => {
            modal.toggleModal(false);
            onSuccess && onSuccess();
            toast.success(
              intl.formatMessage({ id: 'success', defaultMessage: 'Success!' }),
              intl.formatMessage({ id: 'document.delete.success', defaultMessage: 'Your document was removed successfully.' })
            );
            onChange && onChange();
          })
          .catch((err) => {
            onError && onError(
              intl.formatMessage({ id: 'document.delete.error', defaultMessage: 'An error occurred while deleting the document.' })
            );
            captureException(err);
            console.error(err);
          });
      }
    })
  };

  const classNames = classnames({
    [`-${status}`]: !!status
  });

  return (
    <div className={`c-doc-card-upload ${classNames}`}>
      {(status === 'doc_valid' || status === 'doc_invalid' || status === 'doc_pending' || status === 'doc_expired') &&
        <ul>
          <li>
            <button onClick={triggerAddFile} className="c-button -small -primary">
              {intl.formatMessage({ id: `update-${docType}` })}
            </button>
          </li>

          <li>
            <button onClick={triggerDeleteFile} className="c-button -small -primary">
              {intl.formatMessage({ id: 'delete' })}
            </button>
          </li>
        </ul>
      }
      {status === 'doc_not_provided' &&
        <ul>
          <li>
            <button onClick={triggerAddFile} className="c-button -small -secondary">
              {intl.formatMessage({ id: `add-${docType}` })}
            </button>
          </li>
        </ul>
      }
    </div>
  );
};

CountryDocCardUpload.propTypes = {
  // a parsed gov document, see parseGovDocument
  doc: PropTypes.shape({
    id: PropTypes.string,
    status: PropTypes.string,
    title: PropTypes.string,
    docType: PropTypes.string
  }).isRequired,
  onChange: PropTypes.func
};

export default CountryDocCardUpload;
