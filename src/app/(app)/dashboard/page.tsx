import { PageHeader } from "@/components/PageHeader";
import { accounts, recurringBills, summaryCards, transactions } from "@/lib/financeMockData";

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        eyebrow="Phase 1"
        title="Dashboard"
        description="Mock financial snapshots for the secure personal app shell."
      />

      <section className="metric-grid" aria-label="Financial summary">
        {summaryCards.map((card) => (
          <article className={`metric-card ${card.tone}`} key={card.label}>
            <p>{card.label}</p>
            <strong>{card.value}</strong>
            <span>{card.detail}</span>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <article className="panel">
          <div className="panel-heading">
            <h2>Upcoming recurring bills</h2>
            <span>{recurringBills.length} tracked</span>
          </div>
          <ul className="stack-list">
            {recurringBills.slice(0, 3).map((bill) => (
              <li key={bill.merchant}>
                <div>
                  <strong>{bill.merchant}</strong>
                  <span>{bill.nextDate}</span>
                </div>
                <span>{bill.averageAmount}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="panel">
          <div className="panel-heading">
            <h2>Recent transactions</h2>
            <span>Mock data</span>
          </div>
          <ul className="stack-list">
            {transactions.slice(0, 4).map((transaction) => (
              <li key={`${transaction.date}-${transaction.merchant}`}>
                <div>
                  <strong>{transaction.merchant}</strong>
                  <span>{transaction.category}</span>
                </div>
                <span className={transaction.amount.startsWith("-") ? "negative" : "positive"}>
                  {transaction.amount}
                </span>
              </li>
            ))}
          </ul>
        </article>

        <article className="panel wide-panel">
          <div className="panel-heading">
            <h2>Connected accounts</h2>
            <span>Placeholder</span>
          </div>
          <div className="account-strip">
            {accounts.slice(0, 4).map((account) => (
              <div className="mini-account" key={account.name}>
                <span>{account.type}</span>
                <strong>{account.balance}</strong>
                <p>{account.name}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </>
  );
}
