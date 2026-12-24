export type Body = { height: number | null; weight: number | null };

// Lives as long as the page: the next product answers at once, and nothing is written down.
let lastBody: Body = { height: null, weight: null };

export const recallBody = (): Body => lastBody;

export function keepBody(body: Body): void {
  lastBody = body;
}
