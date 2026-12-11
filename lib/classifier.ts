export type Prediction = {
  category?: string;
  review: boolean;
  terms: string[];
  scores: { category: string; score: number }[];
};

export const TicketClassifier = (() => {
  const training = {
    Billing: [
      "charged twice for the same invoice", "refund the duplicate payment",
      "credit card declined during checkout", "subscription renewal charged the wrong amount",
      "need a receipt for last month payment", "incorrect tax on the invoice",
      "cancel my paid subscription and refund me", "update the billing address on my invoice",
    ],
    Account: [
      "forgot password and cannot log in", "password reset link has expired",
      "cannot access my account after changing email", "login verification code never arrives",
      "account locked after failed login attempts", "change my profile email address",
      "invite a new user to my workspace", "remove access for a teammate",
    ],
    Technical: [
      "dashboard crashes when I open it", "page is stuck loading and never shows data",
      "API returns an error when saving changes", "export download fails with a server error",
      "blank screen after opening the latest report", "search results freeze on mobile",
      "charts stop updating after refreshing the dashboard", "import fails because the upload times out",
    ],
    "Feature request": [
      "please add scheduled report exports", "could you introduce a dark theme",
      "request an option to customize dashboard widgets", "please support filtering by date range",
      "would like a new integration for notifications", "add an option to save custom filters",
      "please allow scheduling weekly email summaries", "suggest adding a bulk editing feature",
    ],
  };

  const stop = new Set("a an and at because can could for has i in is it me my on same the to when you".split(" "));
  const tokenize = (value: string) => (value.toLowerCase().match(/[a-z]+/g) || []).filter((word) => !stop.has(word));
  const vocabulary = new Set<string>();
  const models = Object.entries(training).map(([category, documents]) => {
    const counts = new Map<string, number>();
    let total = 0;
    for (const document of documents) {
      for (const term of tokenize(document)) {
        vocabulary.add(term);
        counts.set(term, (counts.get(term) || 0) + 1);
        total++;
      }
    }
    return { category, counts, total };
  });
  const likelihood = (model: (typeof models)[number], term: string) => Math.log((1 + (model.counts.get(term) || 0)) / (model.total + vocabulary.size));

  function classify(message: string): Prediction {
    const terms = [...new Set(tokenize(message))].filter((term) => vocabulary.has(term));
    if (!terms.length) return { review: true, terms: [], scores: [] };

    const ranked = models.map((model) => ({
      model,
      logScore: terms.reduce((sum, term) => sum + likelihood(model, term), 0),
    })).sort((a, b) => b.logScore - a.logScore);
    const [best, next] = ranked;
    const weights = ranked.map(({ logScore }) => Math.exp(logScore - best.logScore));
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    const scores = ranked.map(({ model }, index) => ({
      category: model.category,
      score: weights[index] / totalWeight,
    }));
    const influence = terms.map((term) => ({
      term,
      margin: likelihood(best.model, term) - likelihood(next.model, term),
    })).filter(({ margin }) => margin > 0).sort((a, b) => b.margin - a.margin);

    return {
      category: best.model.category,
      review: terms.length < 2 || scores[0].score < 0.55 || influence.length === 0,
      terms: influence.slice(0, 4).map(({ term }) => term),
      scores,
    };
  }

  return { classify };
})();
