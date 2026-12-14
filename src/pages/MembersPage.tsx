import type { ReactNode } from 'react';
import { Table, Tag } from 'tdesign-react';
import { IndustryLabel, type IndustryId } from '../components/IndustryLabel';
import type { PrimaryTableCol } from 'tdesign-react';
import { useLanguage } from '../i18n/LanguageProvider';
import { T } from '../i18n/T';
import { useLazyNamespace } from '../i18n/lazy';
import { formatDate, formatMoney } from '../utils/format';

interface Member {
  id: string;
  company: string;
  industry: IndustryId;
  level: 'gold' | 'silver';
  joinedAt: string;
  depositCents: number;
}

const MEMBERS: Member[] = [
  { id: 'M-0001', company: '青禾文创', industry: 'culture', level: 'gold', joinedAt: '2026-01-08', depositCents: 2_000_00 },
  { id: 'M-0002', company: '北屿咖啡', industry: 'catering', level: 'silver', joinedAt: '2026-01-19', depositCents: 3_500_00 },
  { id: 'M-0003', company: '木石设计', industry: 'design', level: 'gold', joinedAt: '2026-02-03', depositCents: 5_000_00 },
  { id: 'M-0004', company: '云栖数字', industry: 'digital', level: 'silver', joinedAt: '2026-02-14', depositCents: 2_800_00 },
  { id: 'M-0005', company: '澜山文旅', industry: 'tourism', level: 'silver', joinedAt: '2026-03-02', depositCents: 4_200_00 },
  { id: 'M-0006', company: '拾光教育', industry: 'education', level: 'gold', joinedAt: '2026-03-11', depositCents: 6_000_00 },
];

function LevelTag({ level }: { level: Member['level'] }) {
  if (level === 'gold') {
    return (
      <Tag theme="warning" variant="light">
        <T k="members:level.gold" />
      </Tag>
    );
  }
  return (
    <Tag variant="light">
      <T k="members:level.silver" />
    </Tag>
  );
}

export function MembersPage() {
  const { language } = useLanguage();
  const members = useLazyNamespace('members');

  if (members.error) {
    return <p className="page__error">{members.error.message}</p>;
  }
  if (!members.ready) {
    return (
      <p className="page__loading">
        <T k="common:state.loading" />
      </p>
    );
  }

  interface Row {
    id: string;
    company: string;
    industry: ReactNode;
    level: ReactNode;
    joinedAt: string;
    deposit: string;
  }

  const rows: Row[] = MEMBERS.map((member) => ({
    id: member.id,
    company: member.company,
    industry: <IndustryLabel id={member.industry} />,
    level: <LevelTag level={member.level} />,
    joinedAt: formatDate(member.joinedAt, { language }),
    deposit: formatMoney(member.depositCents, { language }),
  }));

  const columns: PrimaryTableCol[] = [
    { colKey: 'company', title: <T k="members:column.company" /> },
    { colKey: 'industry', title: <T k="members:column.industry" /> },
    { colKey: 'level', title: <T k="members:column.level" /> },
    { colKey: 'joinedAt', title: <T k="members:column.joinedAt" /> },
    { colKey: 'deposit', title: <T k="members:column.deposit" />, align: 'right' },
  ];

  return (
    <div className="page" data-testid="members-page">
      <header className="page__head">
        <h1>
          <T k="members:title" />
        </h1>
        <p>
          <T k="members:subtitle" values={{ count: MEMBERS.length }} />
        </p>
      </header>

      <section className="card">
        <Table
          rowKey="id"
          data={rows}
          columns={columns}
          empty={<T k="common:state.empty" />}
        />
      </section>
    </div>
  );
}
