# Business domain: saucedemo

> **Generated** from `knowledge/saucedemo/ontology.yaml` by `npm run diagrams`. Do not edit by hand.

## Concepts and relations

```mermaid
flowchart LR
  visitor["Visitor"]
  user_account["User account"]
  sign_in_error["Sign-in error"]
  shopper["Shopper"]
  product["Product"]
  catalogue["Catalogue"]
  cart["Cart"]
  cart_item["Cart item"]
  buyer_details["Buyer details"]
  buyer_details_error["Buyer details error"]
  order["Order"]
  payment_information["Payment information"]
  shipping_information["Shipping information"]
  order_total["Order total"]
  visitor -->|"signs in as (1 to 1)"| user_account
  visitor -->|"receives (0 or 1 at a time)"| sign_in_error
  catalogue -->|"lists (1 to 6 seen)"| product
  shopper -->|"browses (1 to 1)"| catalogue
  shopper -->|"fills (1 to 1)"| cart
  cart -->|"holds (0 or 1 seen)"| cart_item
  cart_item -->|"refers to (1 to 1)"| product
  shopper -->|"gives (1 per checkout)"| buyer_details
  buyer_details -->|"may be refused with (0 or 1 at a time)"| buyer_details_error
  order -->|"contains (1 seen)"| cart_item
  order -->|"names (1 to 1)"| payment_information
  order -->|"names (1 to 1)"| shipping_information
  order -->|"is priced by (1 to 1)"| order_total
```

## Concepts

| Concept | Definition | Attributes | Grounding |
|---|---|---|---|
| **Visitor** (`visitor`) | A person using the shop who has not signed in. | - | observed: `login` |
| **User account** (`user-account`) | A named account that can sign in with a username and password. The demo publishes six account names. | username: text<br>password: secret | observed: `login` |
| **Sign-in error** (`sign-in-error`) | A message shown on the sign-in page when access is refused. It can be dismissed. | message: text | observed: `login-error-empty`, `login-error-password-missing`, `login-error-wrong-credentials`, `login-error-direct-access` |
| **Shopper** (`shopper`) | A person signed in to the shop. Only the standard account has been explored. | - | observed: `inventory`, `menu-open` |
| **Product** (`product`) | Something the shop offers for sale. | name: text<br>description: text<br>price: money<br>picture: image | observed: `inventory`, `item-detail` |
| **Catalogue** (`catalogue`) | The list of products. Six are listed, in an order the shopper chooses. | sort order: choice | observed: `inventory`, `inventory-sorted-price-asc` |
| **Cart** (`cart`) | The products the shopper has chosen and not yet ordered. | count: number | observed: `cart-empty`, `cart-with-item` |
| **Cart item** (`cart-item`) | One product in the cart, with a quantity. | quantity: number | observed: `cart-with-item` |
| **Buyer details** (`buyer-details`) | What the shopper gives about themselves at checkout. | first name: text<br>last name: text<br>postal code: text | observed: `checkout-information` |
| **Buyer details error** (`buyer-details-error`) | A message shown when checkout details are refused. It has a dismiss button. | message: text | observed: `checkout-information-error-empty`, `checkout-information-error-last-name`, `checkout-information-error-postal-code` |
| **Order** (`order`) | The purchase reviewed on the overview and placed with Finish. | - | observed: `checkout-overview`, `checkout-complete` |
| **Payment information** (`payment-information`) | The payment method named on the order overview. | description: text | observed: `checkout-overview` |
| **Shipping information** (`shipping-information`) | The delivery method named on the order overview. | description: text | observed: `checkout-overview` |
| **Order total** (`order-total`) | The amounts on the order overview. | item total: money<br>tax: money<br>total: money | observed: `checkout-overview` |

## Business rules

| Rule | Statement | Applies to | Grounding |
|---|---|---|---|
| BR-001 | A username is required to sign in. | `user-account`, `sign-in-error` | observed: `login-error-empty` |
| BR-002 | A password is required to sign in. | `user-account`, `sign-in-error` | observed: `login-error-password-missing` |
| BR-003 | Shop pages can only be opened after signing in. A signed-out visitor is sent to the sign-in page and told which page needs sign-in. | `visitor`, `sign-in-error` | observed: `login-error-direct-access` |
| BR-004 | A username and password that match no account are refused, with a message that they do not match. | `user-account`, `sign-in-error` | observed: `login-error-wrong-credentials` |
| BR-005 | The catalogue offers four orders: name A to Z (selected on first view), name Z to A, price low to high and price high to low. Choosing one reorders the products accordingly. | `catalogue`, `product` | observed: `inventory`, `inventory-sorted-name-desc`, `inventory-sorted-price-asc`, `inventory-sorted-price-desc` |
| BR-006 | Adding a product to an empty cart puts it in the cart with quantity 1, the cart count shows 1 and its button on the catalogue changes to Remove. | `cart`, `cart-item`, `product` | observed: `inventory-item-added`, `cart-with-item` |
| BR-007 | Each further product added raises the cart count by one. | `cart`, `cart-item` | observed: `inventory-item-added`, `inventory-two-items-added` |
| BR-008 | Remove takes the product out of the cart and lowers the cart count. | `cart`, `cart-item` | **assumed**: The Remove button is recorded but was never pressed. |
| BR-009 | Checkout requires a first name. With all details empty the message is "Error: First Name is required". | `buyer-details`, `buyer-details-error` | observed: `checkout-information-error-empty` |
| BR-010 | Checkout requires a last name. The message is "Error: Last Name is required". | `buyer-details`, `buyer-details-error` | observed: `checkout-information-error-last-name` |
| BR-011 | Checkout requires a postal code. The message is "Error: Postal Code is required". | `buyer-details`, `buyer-details-error` | observed: `checkout-information-error-postal-code` |
| BR-012 | With one product ordered, the item total equals its price and the total equals item total plus tax (29.99 + 2.40 = 32.39). | `order`, `order-total` | observed: `checkout-overview` |
| BR-013 | With several products, the item total is the sum of price times quantity, and the total is still item total plus tax. | `order`, `order-total`, `cart-item` | **assumed**: Only an order of one product was recorded. |
| BR-014 | Finishing an order shows a confirmation and leaves the cart empty. | `order`, `cart` | observed: `checkout-complete` |
| BR-015 | Signing out returns to the sign-in page. | `shopper`, `visitor` | observed: `menu-open`, `signed-out` |
| BR-016 | After signing out, shop pages are refused again. Opening the catalogue shows the sign-in page with a message naming that page. | `visitor`, `sign-in-error` | observed: `inventory-after-sign-out` |
| BR-017 | Checkout can be started, continued and finished with nothing in the cart. The overview then shows no products and a total of $0.00. Whether this is intended is a question for the product owner. | `cart`, `order`, `order-total` | observed: `checkout-information-empty-cart`, `checkout-overview-empty-cart` |
| BR-018 | A product can be added to the cart from its own page. Its button then reads Remove and the cart count shows 1. | `cart`, `cart-item`, `product` | observed: `item-detail-added` |
| BR-019 | The menu entry Dynamic Catalog offers three more ways to see the products: loaded while scrolling, after a loading indicator, and one at a time. None of them offers Add to cart. | `catalogue`, `product` | observed: `menu-dynamic-catalog`, `dynamic-catalog-lazy-load`, `dynamic-catalog-spinner`, `dynamic-catalog-slider` |
