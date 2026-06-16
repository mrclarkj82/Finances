import { PageHeader } from "@/components/PageHeader";
import { transactions } from "@/lib/financeMockData";

export default function TransactionsPage() {
  return (
    <>
      <PageHeader title="Transactions" description="A mock transaction ledger for Phase 1." />

      <section className="table-panel" aria-label="Mock transactions">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Merchant</th>
              <th>Category</th>
              <th>Account</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr key={`${transaction.date}-${transaction.merchant}`}>
                <td>{transaction.date}</td>
                <td>{transaction.merchant}</td>
                <td>{transaction.category}</td>
                <td>{transaction.account}</td>
                <td className={transaction.amount.startsWith("-") ? "negative" : "positive"}>
                  {transaction.amount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
