export function ask(question: string): string {
  const value = prompt(question);
  return value === null ? "" : value.trim();
}

export function pause(): void {
  prompt("\n  Presioná Enter para volver al menú...");
}