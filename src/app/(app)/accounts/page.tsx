import { PageHeader } from "@/components/PageHeader";
import { accounts } from "@/lib/financeMockData";

export default function AccountsPage() {
  return (
    <>
      <PageHeader
        title="Accounts"
        description="Plaid integration will be added in a future phase after the backend foundation is stable."
      />

      <section className="card-grid" aria-label="Mock accounts">
        {accounts.map((account) => (
          <article className="account-card" key={account.name}>
            <span>{account.type}</span>
            <h2>{account.name}</h2>
            <strong>{account.balance}</strong>
            <p>{account.note}</p>
          </article>
        ))}
      </section>
    </>
  );
}
