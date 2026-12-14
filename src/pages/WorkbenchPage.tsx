import { useMemo, useState } from 'react';
import { Pagination, Tag } from 'tdesign-react';
import { IndustryLabel, type IndustryId } from '../components/IndustryLabel';
import { T } from '../i18n/T';
import { useLanguage } from '../i18n/LanguageProvider';
import { useLazyNamespace } from '../i18n/lazy';
import { formatDate, formatDateTime, formatMoney, formatNumber } from '../utils/format';

const MEMBER_COUNT = 137;
const OPPORTUNITY_COUNT = 42;
const DEAL_COUNT = 18;
const GMV_CENTS = 128_640_000;
const PAGE_SIZE = 10;

const SAMPLE_DATE = '2026-03-05T02:15:00Z';
const SAMPLE_DATE_TIME = '2026-03-05T16:40:00Z';
const SAMPLE_NUMBER = 1234567.891;
const SAMPLE_MONEY_CENTS = 123456;

const NAME_PREFIXES = [
  '青禾', '北屿', '木石', '云栖', '澜山', '拾光',
  '知野', '东隅', '合川', '南山', '若水', '长风',
];
const INDUSTRIES: Array<{ id: IndustryId; label: string }> = [
  { id: 'culture', label: '文创' },
  { id: 'coffee', label: '咖啡' },
  { id: 'design', label: '设计' },
  { id: 'technology', label: '科技' },
  { id: 'consulting', label: '咨询' },
  { id: 'supplychain', label: '供应链' },
  { id: 'space', label: '空间' },
  { id: 'tourism', label: '文旅' },
  { id: 'digital', label: '数字' },
  { id: 'education', label: '教育' },
  { id: 'health', label: '健康' },
  { id: 'energy', label: '能源' },
];

interface SampleMember {
  id: string;
  company: string;
  industry: IndustryId;
  level: 'gold' | 'silver';
  joinedAt: string;
  depositCents: number;
}

const SAMPLE_MEMBERS: SampleMember[] = NAME_PREFIXES.flatMap((prefix, prefixIndex) =>
  INDUSTRIES.map((industry, industryIndex) => {
    const index = prefixIndex * INDUSTRIES.length + industryIndex;
    return {
      id: `M-${String(index + 1).padStart(4, '0')}`,
      company: `${prefix}${industry.label}`,
      industry: industry.id,
      level: index % 3 === 0 ? 'gold' : 'silver',
      joinedAt: `2026-0${(index % 9) + 1}-${String((index % 27) + 1).padStart(2, '0')}`,
      depositCents: 2_000_00 + index * 1_500_00,
    } satisfies SampleMember;
  }),
).slice(0, MEMBER_COUNT);

export function WorkbenchPage() {
  const { language } = useLanguage();
  const members = useLazyNamespace('members');
  const [page, setPage] = useState(1);

  const pageRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return SAMPLE_MEMBERS.slice(start, start + PAGE_SIZE);
  }, [page]);

  const from = (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, MEMBER_COUNT);

  return (
    <div className="page" data-testid="workbench-page">
      <header className="page__head">
        <h1>
          <T k="common:workbench.title" />
        </h1>
        <p>
          <T k="common:workbench.subtitle" />
        </p>
      </header>

      <section className="metrics">
        <article className="metric">
          <span className="metric__label">
            <T k="common:workbench.metric.members" />
          </span>
          <strong className="metric__value">{formatNumber(MEMBER_COUNT, { language })}</strong>
        </article>
        <article className="metric">
          <span className="metric__label">
            <T k="common:workbench.metric.opportunities" />
          </span>
          <strong className="metric__value">{formatNumber(OPPORTUNITY_COUNT, { language })}</strong>
        </article>
        <article className="metric">
          <span className="metric__label">
            <T k="common:workbench.metric.deals" />
          </span>
          <strong className="metric__value">{formatNumber(DEAL_COUNT, { language })}</strong>
        </article>
        <article className="metric">
          <span className="metric__label">
            <T k="common:workbench.metric.gmv" />
          </span>
          <strong className="metric__value">{formatMoney(GMV_CENTS, { language })}</strong>
        </article>
      </section>

      <section className="card" data-testid="pagination-card">
        <header className="card__head">
          <h2>
            <T k="common:workbench.pagination.title" />
          </h2>
          <p className="card__hint">
            <T k="common:workbench.pagination.hint" />
          </p>
        </header>

        {members.error ? (
          <p className="card__error">{members.error.message}</p>
        ) : !members.ready ? (
          <p className="card__hint">
            <T k="common:state.loading" />
          </p>
        ) : (
        <ul className="member-list">
          {pageRows.map((member) => (
            <li key={member.id} className="member-list__row">
              <span className="member-list__name">{member.company}</span>
              <span className="member-list__industry">
                <IndustryLabel id={member.industry} />
              </span>
              <Tag theme={member.level === 'gold' ? 'warning' : 'default'} variant="light">
                {member.level === 'gold' ? <T k="members:level.gold" /> : <T k="members:level.silver" />}
              </Tag>
              <span className="member-list__date">{formatDate(member.joinedAt, { language })}</span>
              <span className="member-list__money">{formatMoney(member.depositCents, { language })}</span>
            </li>
          ))}
        </ul>
        )}

        <div className="card__summary" data-testid="pagination-summary">
          <T
            k="common:workbench.pagination.summary"
            values={{ from, to, total: MEMBER_COUNT }}
          />
        </div>

        <Pagination
          data-testid="pagination"
          total={MEMBER_COUNT}
          pageSize={PAGE_SIZE}
          current={page}
          showJumper
          onChange={(info) => setPage(info.current)}
        />
      </section>

      <section className="card">
        <header className="card__head">
          <h2>
            <T k="common:workbench.format.title" />
          </h2>
          <p className="card__hint">
            <T k="common:workbench.format.caption" />
          </p>
        </header>

        <dl className="format-grid">
          <div className="format-grid__row">
            <dt>
              <T k="common:workbench.format.date" />
            </dt>
            <dd data-testid="format-date">{formatDate(SAMPLE_DATE, { language })}</dd>
          </div>
          <div className="format-grid__row">
            <dt>
              <T k="common:workbench.format.dateTime" />
            </dt>
            <dd data-testid="format-date-time">{formatDateTime(SAMPLE_DATE_TIME, { language })}</dd>
          </div>
          <div className="format-grid__row">
            <dt>
              <T k="common:workbench.format.number" />
            </dt>
            <dd data-testid="format-number">{formatNumber(SAMPLE_NUMBER, { language })}</dd>
          </div>
          <div className="format-grid__row">
            <dt>
              <T k="common:workbench.format.money" />
            </dt>
            <dd data-testid="format-money">{formatMoney(SAMPLE_MONEY_CENTS, { language })}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}