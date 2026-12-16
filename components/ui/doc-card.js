import React, { useState } from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import { captureException } from 'utils/sentry';
import toast from 'services/toast';

// Intl
import { useIntl } from 'react-intl';

// Services
import modal from 'services/modal';
import { deleteAnnex } from 'services/documents';

// Components
import { showConfirmModal } from 'components/ui/confirm-modal';
import DocAnnexesModal from 'components/ui/doc-annexes-modal';
import DocAnnex from 'components/ui/doc-annex';
import Icon from 'components/ui/icon';
import useUser from 'hooks/use-user';

const NO_ANNEXES = [];
const DEFAULT_LAYOUT = {
  info: true,
  annexes: true
};

const DocCard = ({ doc, properties, layout = DEFAULT_LAYOUT, onChange }) => {
  const intl = useIntl();
  const user = useUser();
  const [annexTooltipVisible, setAnnexTooltipVisible] = useState(undefined);
  const {
    docId, url, status, publiclyVisible, markedPublic, title, reason, source, sourceInfo, explanation, adminComment,
    startDate, expireDate, annexes = NO_ANNEXES
  } = doc;
  const withFile = !!url;


  const triggerWhy = (e) => {
    e && e.preventDefault();

    modal.toggleModal(true, {
      children: () => (
        <div className="c-doc-info-modal">
          <h2>{title}</h2>
          <p>
            {reason}
          </p>
        </div>
      )
    });
  };

  const triggerDocInvalidExplanation = (e) => {
    e && e.preventDefault();

    modal.toggleModal(true, {
      children: () => (
        <div className="c-doc-info-modal">
          <h2>{intl.formatMessage({ id: "operator-detail.documents.not_published", defaultMessage: "Your document was not published" })}</h2>
          <p>
            {intl.formatMessage({
              id: "operator-detail.documents.not_published_reason",
              defaultMessage: "The OTP quality control could not approve the publication of this document because:"
            })}
          </p>
          <p className="c-doc-info-modal__comment">
            {adminComment}
          </p>
        </div>
      )
    });
  };

  const triggerDocInfo = (e) => {
    e && e.preventDefault();

    modal.toggleModal(true, {
      children: () => (
        <div className="c-doc-info-modal">
          <h2>{title}</h2>
          <p>
            {explanation}
          </p>
        </div>
      )
    });
  };

  const triggerAddAnnexModal = () => {
    modal.toggleModal(true, {
      children: DocAnnexesModal,
      childrenProps: {
        docId,
        title,
        operatorId: properties.type === 'operator' ? properties.id : null,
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

  const triggerEditAnnex = (annex) => {
    // workaround to close tooltip before opening modal, but show it again when hovering
    setAnnexTooltipVisible(false);
    setTimeout(() => {
      setAnnexTooltipVisible(undefined);
    });

    modal.toggleModal(true, {
      children: DocAnnexesModal,
      childrenProps: {
        docId,
        operatorId: properties.type === 'operator' ? properties.id : null,
        id: annex.id,
        startDate: annex.startDate,
        expireDate: annex.expireDate,
        name: annex.name,
        url: annex.attachment.url,
        onChange: () => {
          toast.success(
            intl.formatMessage({ id: 'success', defaultMessage: 'Success!' }),
            intl.formatMessage({ id: 'document.update.success', defaultMessage: 'Your document was updated and will be reviewed by the OTP team shortly.' })
          );
          onChange && onChange();
        },
      },
      size: '-medium',
    });
  };

  const triggerRemoveAnnex = (id) => {
    const annex = annexes.find(a => a.id === id);

    // workaround to close tooltip before opening modal, but show it again when hovering
    setAnnexTooltipVisible(false);
    setTimeout(() => {
      setAnnexTooltipVisible(undefined);
    });

    showConfirmModal({
      text: intl.formatMessage(
        { id: 'document_annex.delete.text', defaultMessage: 'Are you sure you want to delete document annex {document}?' }, { document: annex.name }
      ),
      confirmText: intl.formatMessage({ id: 'delete', defaultMessage: 'Delete' }),
      onConfirm: (options) => { triggerConfirmedRemoveAnnex({ ...options, annexId: id }); }
    });
  };

  const triggerConfirmedRemoveAnnex = ({ annexId, onSuccess, onError } = {}) => {
    deleteAnnex(annexId)
      .then(() => {
        modal.toggleModal(false);
        toast.success(
          intl.formatMessage({ id: 'success', defaultMessage: 'Success!' }),
          intl.formatMessage({ id: 'document.delete.success', defaultMessage: 'Your document was removed successfully.' })
        );
        onSuccess && onSuccess();
        onChange && onChange();
      })
      .catch((err) => {
        onError && onError(
          intl.formatMessage({ id: 'document.delete.error', defaultMessage: 'An error occurred while deleting the document.' })
        );
        captureException(err);
        console.error(err);
      });
  };

  const { id } = properties;
  const isActiveUser = user.canManageOperator(id) || user.canManageCountry(id);
  const approvedAnnexes = annexes.filter(a => a.name);

  const classNames = classnames({
    [`-${status}`]: !!status
  });

  const docCardFooter = (
    <div className="doc-card-footer">
      {source && (
        <div className="doc-card-source -with-separator">
          <span>{intl.formatMessage({ id: 'source' })}:</span>
          {' '}
          <span className="-source">{source !== 'other_source' ? intl.formatMessage({ id: source }) : sourceInfo}</span>
        </div>
      )}

      {layout.annexes && (isActiveUser || (!isActiveUser && !!approvedAnnexes.length)) &&
        <div className="doc-card-annexes">
          <div className="doc-card-annexes-title">{intl.formatMessage({ id: 'annexes' })}:</div>

          <ul className="doc-card-list">
            {approvedAnnexes.map(annex => (
              <li className="doc-card-list-item" key={annex.id}>
                <DocAnnex annex={annex} editable={isActiveUser} onRemove={triggerRemoveAnnex} onEdit={triggerEditAnnex} visible={annexTooltipVisible} />
              </li>
            ))}
            {isActiveUser &&
              <li className="doc-card-list-button" key="add-annex">
                <button
                  className="c-button -small -secondary"
                  type="button"
                  data-test-id="add-annex-button"
                  onClick={triggerAddAnnexModal}
                >
                  <span className="doc-card-hidden-button-text">Add an annex</span>
                  <Icon className="" name="icon-plus" />
                </button>
              </li>
            }
          </ul>
        </div>
      }
    </div>
  );

  return (
    <div className={`c-doc-card ${classNames}`}>
      {!publiclyVisible && isActiveUser &&
        <div className="doc-card-private">
          {intl.formatMessage({ id: 'private' })}
        </div>
      }

      {/* system-created empty slots carry the public flag by default, hence the status check */}
      {publiclyVisible && markedPublic && status !== 'doc_not_provided' && isActiveUser &&
        <div className="doc-card-public" title={intl.formatMessage({ id: 'document.public.hint' })}>
          {intl.formatMessage({ id: 'public' })}
        </div>
      }

      {layout.info &&
        <div className="doc-card-info">
          <button className="c-button -clean -icon" aria-label="Show document information" onClick={triggerDocInfo}>
            <Icon
              name="icon-info"
              className="-smaller"
            />
          </button>
        </div>
      }

      {withFile && status !== 'doc_not_provided' && status !== 'doc_not_required' &&
        <div className="doc-card-content-container">
          <header className="doc-card-header">
            {startDate !== expireDate &&
              <div className="doc-card-date">
                <span>
                  {intl.formatMessage({ id: 'expiration' })}:
                </span>
                <span className="-date">
                  {intl.formatDate(expireDate, {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                  })}
                </span>
              </div>
            }
            {(status !== 'doc_invalid' || !adminComment) && (
              <div className="doc-card-status">
                {intl.formatMessage({ id: status })}
              </div>
            )}
            {status === 'doc_invalid' && adminComment && (
              <div className="doc-card-status -why" onClick={triggerDocInvalidExplanation}>
                {intl.formatMessage({ id: status })} <br />
                {intl.formatMessage({ id: 'See why' })}
              </div>
            )}
          </header>
          <div className="doc-card-content">
            <a target="_blank" href={url}>
              <h3 className="doc-card-title c-title -big">
                {title}
              </h3>
            </a>
          </div>
          {docCardFooter}
        </div>
      }

      {!withFile && status !== 'doc_not_provided' && status !== 'doc_not_required' &&
        <div>
          <header className="doc-card-header">
            {startDate !== expireDate &&
              <div className="doc-card-date">
                <span>
                  {intl.formatMessage({ id: 'expiration' })}:
                </span>
                <span className="-date">
                  {intl.formatDate(expireDate, {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                  })}
                </span>
              </div>
            }
            {(status !== 'doc_invalid' || !adminComment) && (
              <div className="doc-card-status">
                {intl.formatMessage({ id: status })}
              </div>
            )}
            {status === 'doc_invalid' && adminComment && (
              <div className="doc-card-status -why" onClick={triggerDocInvalidExplanation}>
                {intl.formatMessage({ id: status })} <br />
                {intl.formatMessage({ id: 'See why' })}
              </div>
            )}
          </header>
          <div className="doc-card-content">
            <h3 className="doc-card-title c-title -big">
              {title}
            </h3>
          </div>
          {docCardFooter}
        </div>
      }

      {status === 'doc_not_provided' &&
        <div>
          <header className="doc-card-header">
            <div className="doc-card-status">{intl.formatMessage({ id: status })}</div>
          </header>
          <div className="doc-card-content">
            <h3 className="doc-card-title c-title -big">
              {title}
            </h3>
          </div>
        </div>
      }

      {status === 'doc_not_required' &&
        <div className="doc-card-content-container">
          <header className="doc-card-header">
            <div className="doc-card-status">{intl.formatMessage({ id: status })}</div>
            <div className="doc-card-status -why">
              <div onClick={triggerWhy}>
                {intl.formatMessage({ id: 'why' })}
              </div>
            </div>
          </header>
          <div className="doc-card-content">
            <h3 className="doc-card-title c-title -big">
              {title}
            </h3>
          </div>
          {docCardFooter}
        </div>
      }
    </div>
  );
};

DocCard.propTypes = {
  // a parsed operator document, see parseDocument
  doc: PropTypes.shape({
    docId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    url: PropTypes.string,
    status: PropTypes.string,
    publiclyVisible: PropTypes.bool,
    markedPublic: PropTypes.bool,
    title: PropTypes.string,
    reason: PropTypes.string,
    source: PropTypes.string,
    sourceInfo: PropTypes.string,
    explanation: PropTypes.string,
    adminComment: PropTypes.string,
    startDate: PropTypes.string,
    expireDate: PropTypes.string,
    annexes: PropTypes.array
  }).isRequired,
  properties: PropTypes.object,
  layout: PropTypes.shape({}),
  onChange: PropTypes.func
};

export default DocCard;
