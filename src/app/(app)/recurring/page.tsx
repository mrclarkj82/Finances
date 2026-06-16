import { PageHeader } from "@/components/PageHeader";
import { recurringBills } from "@/lib/financeMockData";

export default function RecurringPage() {
  return (
    <>
      <PageHeader title="Recurring" description="Mock recurring bills and subscriptions." />

      <section className="table-panel" aria-label="Mock recurring bills">
        <table>
          <thead>
            <tr>
              <th>Merchant</th>
              <th>Frequency</th>
              <th>Estimated next date</th>
              <th>Average amount</th>
            </tr>
          </thead>
          <tbody>
            {recurringBills.map((bill) => (
              <tr key={bill.merchant}>
                <td>{bill.merchant}</td>
                <td>{bill.frequency}</td>
                <td>{bill.nextDate}</td>
                <td>{bill.averageAmount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
