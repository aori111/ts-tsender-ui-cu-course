export function calculateTotal(amounts: string): number {
  const totalAmount = amounts
    .split(/[\n,]+/)
    .map((amount) => amount.trim())
    .filter((amount) => amount !== "")
    .map((amount) => parseFloat(amount));

  return totalAmount
    .filter((num) => !isNaN(num))
    .reduce((sum, num) => sum + num, 0);
}
