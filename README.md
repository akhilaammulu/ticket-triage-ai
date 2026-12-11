# Ticket Triage

A browser-based machine learning demo that routes support tickets to Billing, Account, Technical, or Feature Request. It shows the words that contributed to the recommendation and sends uncertain tickets to manual review.

## Run locally

Open `index.html` in a browser. Try one of the examples or enter your own English support ticket. No packages, credentials, or server are required.

## How it works

The JavaScript classifier fits a multinomial Naive Bayes model with Laplace smoothing on 32 synthetic examples. It uses distinct in-vocabulary words from each submitted ticket and ranks four routes with equal class priors. The explanation compares word likelihoods for the highest-scoring and second-highest-scoring routes. Scores are relative model scores and have not been calibrated against real tickets.

The demo runs in the browser and does not send ticket text to a server. Its small training set makes it suitable for a portfolio demonstration. Production use would require representative labeled data, held-out evaluation, and review threshold calibration.

## Publish

Add `index.html` and this README to a repository. GitHub Pages can serve the app directly from the branch root.
