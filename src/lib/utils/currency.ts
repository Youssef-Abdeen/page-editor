export function centsToDollars(cents: number): number {
  return cents / 100;
}

export function formatCentsAsDollars(cents: number): string {
  return centsToDollars(cents).toLocaleString();
}
