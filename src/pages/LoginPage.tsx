import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Input } from 'tdesign-react';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { T } from '../i18n/T';

interface LoginLocationState {
  loggedOut?: boolean;
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const loggedOut = Boolean((location.state as LoginLocationState | null)?.loggedOut);

  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const accountMissing = submitted && account.trim() === '';
  const passwordMissing = submitted && password === '';

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (account.trim() !== '' && password !== '') {
      navigate('/workbench');
    }
  }

  return (
    <div className="login" data-testid="login-page">
      <div className="login__panel">
        <div className="login__topbar">
          <span className="login__product">
            <T k="layout:header.product" />
          </span>
          <LanguageSwitcher />
        </div>

        <h1>
          <T k="auth:title" />
        </h1>
        <p className="login__subtitle">
          <T k="auth:subtitle" />
        </p>

        {loggedOut ? (
          <p className="login__notice" data-testid="login-notice">
            <T k="auth:message.loggedOut" />
          </p>
        ) : null}

        <form onSubmit={handleSubmit} noValidate>
          <label className="login__field">
            <span className="login__label">
              <T k="auth:field.account" />
            </span>
            <Input
              value={account}
              status={accountMissing ? 'error' : undefined}
              onChange={(value) => setAccount(String(value))}
            />
            <span className="login__hint">
              <T k="auth:hint.account" />
            </span>
            {accountMissing ? (
              <span className="login__error">
                <T k="auth:validate.accountRequired" />
              </span>
            ) : null}
          </label>

          <label className="login__field">
            <span className="login__label">
              <T k="auth:field.password" />
            </span>
            <Input
              type="password"
              value={password}
              status={passwordMissing ? 'error' : undefined}
              onChange={(value) => setPassword(String(value))}
            />
            <span className="login__hint">
              <T k="auth:hint.password" />
            </span>
            {passwordMissing ? (
              <span className="login__error">
                <T k="auth:validate.passwordRequired" />
              </span>
            ) : null}
          </label>

          <div className="login__actions">
            <Button theme="primary" type="submit">
              <T k="auth:actions.login" />
            </Button>
            <Button
              type="reset"
              onClick={() => {
                setAccount('');
                setPassword('');
                setSubmitted(false);
              }}
            >
              <T k="common:actions.cancel" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
