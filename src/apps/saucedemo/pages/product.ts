/** What a shopper reads about a product. */
export interface Product {
  name: string;
  /** As shown, for example "$9.99". */
  price: string;
}

/** The number in a shown amount such as "Item total: $29.99". */
export function amountIn(text: string): number {
  const match = /\$(\d+(?:\.\d+)?)/.exec(text);
  if (!match?.[1]) throw new Error(`No amount in "${text}"`);
  return Number(match[1]);
}
