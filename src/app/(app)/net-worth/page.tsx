import { PageHeader } from "@/components/PageHeader";

const netWorthRows = [
  { label: "Assets placeholder", value: "$58,980" },
  { label: "Liabilities placeholder", value: "-$16,860" },
  { label: "Net worth placeholder", value: "$42,120" },
];

export default function NetWorthPage() {
  return (
    <>
      <PageHeader
        title="Net Worth"
        description="Real balances will come from Plaid in a future phase after secure data sync is complete."
      />

      <section className="net-worth-panel">
        {netWorthRows.map((row) => (
          <div className="net-worth-row" key={row.label}>
            <span>{row.label}</span>
            <strong>{row.value}</strong>
          </div>
        ))}
      </section>
    </>
  );
}
