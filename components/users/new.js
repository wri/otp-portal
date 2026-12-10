import React from 'react';
import PropTypes from 'prop-types';

// Intl
import { useIntl } from 'react-intl';

// Redux
import { useDispatch } from 'react-redux';
import useCountries from 'hooks/use-countries';
import useOperators from 'hooks/use-operators';
import { saveUser } from 'modules/user';

// Next components
import Link from 'next/link';

// Components
import Form, { FormProvider } from 'components/form/Form';
import Field from 'components/form/Field';
import Input from 'components/form/Input';
import Select from 'components/form/SelectInput';
import Checkbox from 'components/form/Checkbox';
import RadioGroup from 'components/form/RadioGroup';

// Utils
import { HELPERS_REGISTER } from 'utils/signup';
import { logEvent } from 'utils/analytics';
import SubmitButton from '../form/SubmitButton';

import { LOCALES } from 'constants/locales';

const UserNewForm = (props) => {
  const dispatch = useDispatch();
  const countries = useCountries();
  const operators = useOperators();
  const intl = useIntl();

  const handleSubmit = ({ form }) => {
    const isOrganization = form.accountType === 'organization';
    // the register endpoint takes snake_case params
    const body = {
      user: {
        email: form.email,
        password: form.password,
        password_confirmation: form.passwordConfirmation,
        permissions_request: form.permissionsRequest,
        country_id: form.countryId,
        agree: form.agree,
        locale: form.locale,
        organization_account: form.permissionsRequest === 'operator' && isOrganization,
        ...(form.permissionsRequest !== 'government' && { operator_id: form.operatorId }),
        ...(!isOrganization && { first_name: form.firstName, last_name: form.lastName }),
      }
    };

    // Save data
    return dispatch(saveUser({ body }))
      .then(() => {
        logEvent('sign_up', { method: 'credentials' });
        if (props.onSubmit) props.onSubmit({ email: form.email });
      })
  }

  const registerNewProducerHint = (
    <>
      {intl.formatMessage({ id: 'signin.not_a_producer' })}
      {' '}
      <Link href="/operator/new">
        {intl.formatMessage({ id: 'signin.register_producer' })}
      </Link>
    </>
  );

  const formInitialState = {
    firstName: '',
    lastName: '',
    email: '',
    operatorId: '',
    countryId: '',
    password: '',
    passwordConfirmation: '',
    permissionsRequest: 'operator',
    accountType: 'personal',
    agree: false,
    locale: intl.locale
  }

  return (
    <div className="c-section">
      <div className="l-container">
        <FormProvider onSubmit={handleSubmit} initialValues={formInitialState}>
          {({ form }) => (<>
            <Form>
              <fieldset className="c-field-container">
                {/* Permission request */}
                {/* <Field
                  validations={['required']}
                  className="-fluid"
                  options={[
                    { label: intl.formatMessage({ id: 'operator' }), value: 'operator' },
                    { label: intl.formatMessage({ id: 'government' }), value: 'government' }
                  ]}
                  hint={intl.formatMessage({ id: 'signup.user.form.field.permissions_request.hint' })}
                  properties={{
                    name: 'permissionsRequest',
                    label: intl.formatMessage({ id: 'signup.user.form.field.permissions_request' }),
                    required: true,
                  }}
                >
                  {RadioGroup}
                </Field> */}

                {/* Countries */}
                <Field
                  validations={['required']}
                  className="-fluid"
                  options={HELPERS_REGISTER.mapToSelectOptions(countries.data)}
                  properties={{
                    name: 'countryId',
                    label: intl.formatMessage({ id: 'signup.user.form.field.country' }),
                    required: true,
                    instanceId: 'select.countryId',
                    placeholder: intl.formatMessage({ id: 'select.placeholder' })
                  }}
                >
                  {Select}
                </Field>

                {/* Operators */}
                {form.permissionsRequest === 'operator' && form.countryId && (
                  <>
                    <Field
                      validations={['required']}
                      className="-fluid"
                      hint={registerNewProducerHint}
                      options={HELPERS_REGISTER.mapToSelectOptions(operators.data.filter(o => o.country && o.country.id === form.countryId))}
                      properties={{
                        name: 'operatorId',
                        label: intl.formatMessage({ id: 'signup.user.form.field.producer' }),
                        required: true,
                        instanceId: 'select.operatorId',
                        placeholder: intl.formatMessage({ id: 'select.placeholder' })
                      }}
                    >
                      {Select}
                    </Field>
                    <div className="c-info-box -secondary">
                      {intl.formatMessage({
                        id: 'signup.user.form.field.producer.newsletter',
                        defaultMessage: 'If you are not a producer, you do not need an account to access to the OTP. <link>Sign-up to our newsletter</link> instead.'
                      }, {
                        link: (chunks) => <Link href="/newsletter/sign-up">{chunks}</Link>
                      })}
                    </div>
                  </>
                )}

                <Field
                  validations={['required', 'email']}
                  className="-fluid"
                  properties={{
                    name: 'email',
                    autoComplete: 'email',
                    label: intl.formatMessage({ id: 'signup.user.form.field.email' }),
                    required: true,
                  }}
                >
                  {Input}
                </Field>

                {form.permissionsRequest === 'operator' && (
                  <Field
                    validations={['required']}
                    className="-fluid"
                    options={[
                      { label: intl.formatMessage({ id: 'signup.user.form.personal_email', defaultMessage: 'A personal e-mail address' }), value: 'personal' },
                      { label: intl.formatMessage({ id: 'signup.user.form.organization_email', defaultMessage: 'A generic organization e-mail address (for e.g., info@wri.org)' }), value: 'organization' }
                    ]}
                    properties={{
                      name: 'accountType',
                      label: intl.formatMessage({ id: 'signup.user.form.field.account_type', defaultMessage: 'Please specify if your email address is' }),
                      required: true,
                    }}
                  >
                    {RadioGroup}
                  </Field>
                )}

                {(form.accountType === 'personal' || form.permissionsRequest === 'government') && (
                  <>
                    <Field
                      validations={['required']}
                      className="-fluid"
                      properties={{
                        name: 'firstName',
                        label: intl.formatMessage({ id: 'signup.user.form.field.first_name' }),
                        required: true
                      }}
                    >
                      {Input}
                    </Field>

                    <Field
                      validations={['required']}
                      className="-fluid"
                      properties={{
                        name: 'lastName',
                        label: intl.formatMessage({ id: 'signup.user.form.field.last_name' }),
                        required: true
                      }}
                    >
                      {Input}
                    </Field>
                  </>
                )}

                <Field
                  validations={['required']}
                  className="-fluid"
                  options={LOCALES.map(l => ({ label: l.name, value: l.code }))}
                  properties={{
                    name: 'locale',
                    label: intl.formatMessage({ id: 'signup.user.form.field.preferred_language', defaultMessage: 'Preferred Language' }),
                    required: true,
                    instanceId: 'select.locale',
                    placeholder: intl.formatMessage({ id: 'select.placeholder' })
                  }}
                >
                  {Select}
                </Field>

                <Field
                  validations={[
                    'required',
                    'haveLowercaseLetter',
                    'haveUppercaseLetter',
                    'haveDigit',
                    {
                      type: 'minLength',
                      condition: 10
                    },
                    {
                      type: 'maxLength',
                      condition: 128
                    }
                  ]}
                  className="-fluid"
                  properties={{
                    name: 'password',
                    autoComplete: 'new-password',
                    label: intl.formatMessage({ id: 'signup.user.form.field.password' }),
                    type: 'password',
                    required: true
                  }}
                >
                  {Input}
                </Field>

                <Field
                  validations={[
                    'required',
                    {
                      type: 'isEqual',
                      condition: form.password,
                      message: intl.formatMessage({ id: 'The field should be equal to password' })
                    }
                  ]}
                  className="-fluid"
                  properties={{
                    name: 'passwordConfirmation',
                    autoComplete: 'new-password',
                    label: intl.formatMessage({ id: 'signup.user.form.field.password_confirmation' }),
                    type: 'password',
                    required: true
                  }}
                >
                  {Input}
                </Field>

                <Field
                  className="-fluid"
                  validations={['required']}
                  properties={{
                    required: true,
                    name: 'agree',
                    label:
                      <>
                        {intl.formatMessage({ id: 'signup.user.form.field.agree' })}
                        {' ('}
                        <Link href="/terms" target="_blank">
                          {intl.formatMessage({ id: 'Read here' })}
                        </Link>
                        {')'}
                      </>
                  }}
                >
                  {Checkbox}
                </Field>
              </fieldset>

              <ul className="c-field-buttons">
                <li>
                  <SubmitButton>
                    {intl.formatMessage({ id: 'signup' })}
                  </SubmitButton>
                </li>
              </ul>
            </Form>
          </>)}
        </FormProvider>
      </div>
    </div>
  );
}

UserNewForm.propTypes = {
  onSubmit: PropTypes.func
};

export default UserNewForm;
