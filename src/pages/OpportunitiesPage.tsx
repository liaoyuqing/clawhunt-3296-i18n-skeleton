import type { ReactNode } from 'react';
import { Table, Tag } from 'tdesign-react';
import type { PrimaryTableCol } from 'tdesign-react';
import { useLanguage } from '../i18n/LanguageProvider';
import { T } from '../i18n/T';
import { useLazyNamespace } from '../i18n/lazy';
import { formatMoney } from '../utils/format';

type DealStatus = 'negotiating' | 'won' | 'closed';

interface Opportunity {
  id: string;
  deal: string;
  owner: string;
  amountCents: number;
  status: DealStatus;
}

const OPPORTUNITIES: Opportunity[] = [
  { id: 'O-2101', deal: '园区联合招商', owner: '林岚', amountCents: 18_600_00, status: 'negotiating' },
  { id: 'O-2102', deal: '品牌联名快闪', owner: '周叙', amountCents: 9_800_00, status: 'won' },
  { id: 'O-2103', deal: '供应链对接会', owner: '陈洱', amountCents: 6_400_00, status: 'negotiating' },
  { id: 'O-2104', deal: '会员权益互推', owner: '苏禾', amountCents: 3_200_00, status: 'closed' },
];

function StatusTag({ status }: { status: DealStatus }) {
  if (status === 'won') {
    return (
      <Tag theme="success" variant="light">
        <T k="opportunities:status.won" />
      </Tag>
    );
  }
  if (status === 'negotiating') {
    return (
      <Tag theme="primary" variant="light">
        <T k="opportunities:status.negotiating" />
      </Tag>
    );
  }
  return (
    <Tag variant="light">
      <T k="opportunities:status.closed" />
    </Tag>
  );
}

export function OpportunitiesPage() {
  const { language } = useLanguage();
  const opportunities = useLazyNamespace('opportunities');

  if (opportunities.error) {
    return <p className="page__error">{opportunities.error.message}</p>;
  }
  if (!opportunities.ready) {
    return (
      <p className="page__loading">
        <T k="common:state.loading" />
      </p>
    );
  }

  interface Row {
    id: string;
    deal: string;
    owner: string;
    amount: string;
    status: ReactNode;
  }

  const rows: Row[] = OPPORTUNITIES.map((item) => ({
    id: item.id,
    deal: item.deal,
    owner: item.owner,
    amount: formatMoney(item.amountCents, { language }),
    status: <StatusTag status={item.status} />,
  }));

  const columns: PrimaryTableCol[] = [
    { colKey: 'deal', title: <T k="opportunities:column.deal" /> },
    { colKey: 'owner', title: <T k="opportunities:column.owner" /> },
    { colKey: 'amount', title: <T k="opportunities:column.amount" />, align: 'right' },
    { colKey: 'status', title: <T k="opportunities:column.status" /> },
  ];

  return (
    <div className="page" data-testid="opportunities-page">
      <header className="page__head">
        <h1>
          <T k="opportunities:title" />
        </h1>
        <p>
          <T k="opportunities:subtitle" values={{ count: OPPORTUNITIES.length }} />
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
