import type { Product } from "./types";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatPrice(amount: number) {
  return currency.format(amount);
}

/** "FREE" at zero, else the price plus `suffix`. */
export function formatPriceLabel(amount: number, suffix = "") {
  return amount === 0 ? "FREE" : `${formatPrice(amount)}${suffix}`;
}

/** "/mo" for subscriptions, nothing for one-off purchases. */
export function billingSuffix(product: Pick<Product, "billing">) {
  return product.billing === "monthly" ? "/mo" : "";
}
