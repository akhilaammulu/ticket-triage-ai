"use client";

import { useRef, useState, type FormEvent } from "react";
import { TicketClassifier, type Prediction } from "../lib/classifier";

const examples = {
  Billing: "I was charged twice. Can you refund the duplicate payment?",
  Account: "My password reset link has expired and I cannot log in.",
  Technical: "The dashboard crashes and shows an error when I open it.",
  "Feature request": "Please add scheduled report exports to the dashboard.",
};
const maxLength = 2000;

export default function Home() {
  const [ticket, setTicket] = useState("");
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  function updateTicket(value: string) {
    setTicket(value);
    setPrediction(null);
  }

  function analyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (ticket.trim()) setPrediction(TicketClassifier.classify(ticket));
  }

  return (
    <main>
      <header>
        <div className="brand"><span className="brand-icon" aria-hidden="true">↳</span>Ticket Triage</div>
        <span className="local">Runs locally</span>
      </header>
      <section className="hero">
        <h1>Route support tickets</h1>
        <p>Find the right team for a support request and see the words that informed the recommendation.</p>
      </section>
      <div className="grid">
        <section className="panel">
          <form onSubmit={analyze}>
            <label htmlFor="ticket">Support ticket</label>
            <textarea
              id="ticket"
              ref={input}
              value={ticket}
              onChange={(event) => updateTicket(event.target.value)}
              required
              maxLength={maxLength}
              placeholder="Example: I was charged twice for my subscription."
            />
            <div className="ticket-meta"><span>English text</span><span>{ticket.length}/{maxLength}</span></div>
            <div className="actions">
              <button className="primary" type="submit" disabled={!ticket.trim()}>Analyze ticket</button>
              <button type="button" onClick={() => { updateTicket(""); input.current?.focus(); }}>Clear</button>
            </div>
          </form>
          <p className="example-label">Try an example</p>
          <div className="examples">
            {Object.entries(examples).map(([label, sample]) => (
              <button key={label} type="button" onClick={() => {
                setTicket(sample);
                setPrediction(TicketClassifier.classify(sample));
              }}>{label}</button>
            ))}
          </div>
        </section>
        <section className="panel" aria-labelledby="result-heading">
          <h2 id="result-heading">Routing recommendation</h2>
          <div aria-live="polite">
            {prediction ? <Result prediction={prediction} /> :
              <p className="empty">Enter a ticket or load an example to see a recommendation.</p>}
          </div>
        </section>
      </div>
      <footer>Trained on 32 synthetic support tickets. Ticket text stays in your browser.</footer>
    </main>
  );
}

function Result({ prediction }: { prediction: Prediction }) {
  return (
    <>
      <div className="verdict">
        <p className="route">{prediction.review ? "Manual review" : prediction.category}</p>
        <p>{prediction.review ? "There is too little evidence to recommend a route." :
          `Words favoring ${prediction.category}: ${prediction.terms.join(", ")}`}</p>
      </div>
      {prediction.scores.length > 0 && (
        <>
          <h3 className="scores-title">Relative model scores</h3>
          <ul className="scores">
            {prediction.scores.map(({ category, score }) => (
              <li key={category}>
                <span>{category}</span>
                <meter max={1} value={score} aria-label={`${category} relative model score`} />
                <span>{Math.round(score * 100)}%</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
