/** An error the court can show to the buyer as is. `code` says what kind. */
export class CourtError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "CourtError";
  }
}

/** True when a different or topped-up Sarvam key would fix it. */
export const isKeyProblem = (e: unknown): boolean =>
  e instanceof CourtError && ["no_key", "bad_key", "no_credits"].includes(e.code);

export const errorMessage = (e: unknown): string =>
  e instanceof CourtError ? e.message : "The court is having trouble. Please try again.";
