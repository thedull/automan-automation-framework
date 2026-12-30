---
id: US-002
title: Browse and sort the catalogue
status: provisional
priority: high
xray: ""
rules: [BR-005]
---

# US-002 Browse and sort the catalogue

**As a** signed-in shopper,
**I want** to see the products and put them in the order that suits me,
**so that** I can find what I want to buy.

## Acceptance criteria

- **AC1**: The catalogue lists every product with its name, its price and an Add to cart button.
- **AC2**: Products are ordered by name from A to Z when the catalogue opens.
- **AC3**: Choosing "Name (Z to A)" orders the products by name from Z to A.
- **AC4**: Choosing "Price (low to high)" orders the products from the cheapest to the most expensive.
- **AC5**: Choosing "Price (high to low)" orders the products from the most expensive to the cheapest.
- **AC6**: Choosing a product's name opens its detail page, which shows the same name and price, and "Back to products" returns to the catalogue.

## Notes

- Evidence: `inventory`, `inventory-sorted-name-desc`, `inventory-sorted-price-asc`, `inventory-sorted-price-desc`, `item-detail`.
- The return from the detail page (AC6) is not in the evidence. The test is its first observation.
- The tests check the order itself, not a fixed list of products, so they keep working when the catalogue changes.
