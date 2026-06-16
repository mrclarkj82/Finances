import { PageHeader } from "@/components/PageHeader";

const futureQuestions = [
  "How much did I spend on restaurants last month?",
  "What subscriptions do I have?",
  "Why was my spending higher this month?",
  "What bills are coming up?",
];

export default function AiAssistantPage() {
  return (
    <>
      <PageHeader title="AI Assistant" />

      <section className="assistant-panel">
        <p>
          AI finance assistant will be added in a later phase after secure data sync is
          complete.
        </p>
        <label className="chat-input-label" htmlFor="disabled-chat">
          Future chat input
        </label>
        <input
          disabled
          id="disabled-chat"
          placeholder="AI assistant disabled for Phase 1"
          type="text"
        />
        <div>
          <h2>Example future questions</h2>
          <ul className="question-list">
            {futureQuestions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
