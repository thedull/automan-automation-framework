---
id: US-004
title: Check out an order
status: provisional
priority: high
xray: ""
rules: [BR-009, BR-010, BR-011, BR-012, BR-014]
---

# US-004 Check out an order

**As a** signed-in shopper with a product in my cart,
**I want** to give my details, review the order and place it,
**so that** I receive what I chose and know what I pay.

## Acceptance criteria

- **AC1**: Choosing Checkout in the cart asks for a first name, a last name and a postal code.
- **AC2**: Continuing without a first name is refused with the message "First Name is required".
- **AC3**: Continuing without a last name is refused with the message "Last Name is required".
- **AC4**: Continuing without a postal code is refused with the message "Postal Code is required".
- **AC5**: With all three details given, the overview lists the product with its price, and shows an item total equal to that price, a tax and a total.
- **AC6**: The total equals the item total plus the tax.
- **AC7**: Choosing Finish confirms the order with "Thank you for your order!" and empties the cart.
- **AC8**: Choosing Cancel on the details step returns to the cart and keeps the product.

## Notes

- Evidence: `checkout-information`, `checkout-information-error-empty`, `checkout-information-error-last-name`, `checkout-information-error-postal-code`, `checkout-overview`, `checkout-complete`.
- AC8 is not in the evidence. The test is its first observation.
- How the tax is calculated is not specified. The tests check only that the amounts add up.
- The buyer's details in the tests are invented. They belong to no real person.
