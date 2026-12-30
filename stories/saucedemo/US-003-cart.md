---
id: US-003
title: Collect products in the cart
status: provisional
priority: high
xray: ""
rules: [BR-006, BR-007, BR-008]
---

# US-003 Collect products in the cart

**As a** signed-in shopper,
**I want** to add products to my cart and take them out again,
**so that** I buy exactly what I chose.

## Acceptance criteria

- **AC1**: Adding a product in the catalogue shows a count of 1 on the cart and turns that product's button into Remove.
- **AC2**: The cart lists the added product with its name, its price and a quantity of 1.
- **AC3**: Removing the product in the cart leaves the cart with no products and no count.
- **AC4**: Removing the product in the catalogue turns its button back into Add to cart and clears the count.
- **AC5**: "Continue Shopping" returns to the catalogue and keeps the products in the cart.
- **AC6**: Adding two products shows a count of 2, and the cart lists both.

## Notes

- Evidence: `inventory-item-added`, `cart-empty`, `cart-with-item`.
- AC3 to AC6 are not in the evidence. The tests are their first observation.
- Every test starts with an empty cart, because the saved session holds none.
