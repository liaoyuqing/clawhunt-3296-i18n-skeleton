import { useState } from 'react';
import { Button } from 'tdesign-react';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { T } from '../i18n/T';
import { DEFAULT_TIME_ZONE } from '../utils/format';

type Density = 'compact' | 'standard';

export function SettingsPage() {
  const [density, setDensity] = useState<Density>('standard');
  const [saved, setSaved] = useState(false);

  return (
    <div className="page" data-testid="settings-page">
      <header className="page__head">
        <h1>
          <T k="settings:title" />
        </h1>
        <p>
          <T k="settings:subtitle" />
        </p>
      </header>

      <section className="card">
        <h2>
          <T k="settings:section.language" />
        </h2>
        <div className="settings-row">
          <span className="settings-row__label">
            <T k="settings:label.language" />
          </span>
          <LanguageSwitcher />
        </div>
        <p className="card__hint">
          <T k="settings:hint.languageSync" />
        </p>
      </section>

      <section className="card">
        <h2>
          <T k="settings:section.display" />
        </h2>
        <div className="settings-row">
          <span className="settings-row__label">
            <T k="settings:label.timezone" />
          </span>
          <span className="settings-row__value" data-testid="timezone-value">
            {DEFAULT_TIME_ZONE}
          </span>
        </div>
        <p className="card__hint">
          <T k="settings:hint.timezone" />
        </p>

        <div className="settings-row">
          <span className="settings-row__label">
            <T k="settings:label.density" />
          </span>
          <div className="density-options">
            <label className="density-option">
              <input
                type="radio"
                name="density"
                value="compact"
                checked={density === 'compact'}
                onChange={() => setDensity('compact')}
              />
              <T k="settings:density.compact" />
            </label>
            <label className="density-option">
              <input
                type="radio"
                name="density"
                value="standard"
                checked={density === 'standard'}
                onChange={() => setDensity('standard')}
              />
              <T k="settings:density.standard" />
            </label>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>
          <T k="settings:section.errors" />
        </h2>
        <p className="card__hint">
          <T k="settings:errors.caption" />
        </p>
        <ul className="error-list">
          <li>
            <T k="errors:network.timeout" />
          </li>
          <li>
            <T k="errors:network.offline" />
          </li>
          <li>
            <T k="errors:auth.expired" />
          </li>
          <li>
            <T k="errors:server.unknown" values={{ code: 'E_SAMPLE_503' }} />
          </li>
          <li>
            <T k="errors:validation.invalid" />
          </li>
        </ul>
      </section>

      <div className="settings-actions">
        <Button
          theme="primary"
          onClick={() => {
            setSaved(true);
          }}
        >
          <T k="common:actions.submit" />
        </Button>
        {saved ? (
          <span className="settings-saved" data-testid="settings-saved">
            <T k="settings:saved" />
          </span>
        ) : null}
      </div>
    </div>
  );
}
