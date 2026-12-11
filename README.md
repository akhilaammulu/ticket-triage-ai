# Ticket Triage AI

An explainable support ticket router built with Next.js App Router, React, and TypeScript. The browser classifies English tickets as Billing, Account, Technical, or Feature Request. Uncertain inputs go to manual review.

## Run locally

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Use an example button or enter a ticket and select **Analyze ticket**.

## Build and deploy

```sh
npm run build
```

Deploy the generated `out/` directory to a static host. For a GitHub Pages project site under `/ticket-triage-ai`, set `NEXT_PUBLIC_BASE_PATH=/ticket-triage-ai` at build time.

## Model

The browser trains a Laplace-smoothed Naive Bayes model on 32 synthetic tickets. The UI shows relative model scores and the terms that favor the first route over the runner-up. These scores are uncalibrated. A production deployment would need representative training data and held-out evaluation. The demo sends no ticket text to a server.

The original browser-only demo is retained in `index.html`.
