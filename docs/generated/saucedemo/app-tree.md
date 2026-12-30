# Application tree: saucedemo

> **Generated** from `knowledge/saucedemo/app-tree.yaml` by `npm run diagrams`. Do not edit by hand.

## Pages, states and transitions

```mermaid
flowchart LR
  subgraph login_g["login  /"]
    login["login"]
    login_error_empty(["login-error-empty"])
    login_error_password_missing(["login-error-password-missing"])
    login_error_wrong_credentials(["login-error-wrong-credentials"])
    login_error_direct_access(["login-error-direct-access"])
    signed_out(["signed-out"])
    inventory_after_sign_out(["inventory-after-sign-out"])
  end
  subgraph inventory_g["inventory  /inventory.html"]
    inventory["inventory"]
    inventory_sorted_name_desc(["inventory-sorted-name-desc"])
    inventory_sorted_price_asc(["inventory-sorted-price-asc"])
    inventory_sorted_price_desc(["inventory-sorted-price-desc"])
    inventory_item_added(["inventory-item-added"])
    menu_open(["menu-open"])
    menu_dynamic_catalog(["menu-dynamic-catalog"])
    inventory_two_items_added(["inventory-two-items-added"])
  end
  subgraph item_detail_g["item-detail  /inventory-item.html"]
    item_detail["item-detail"]
    item_detail_added(["item-detail-added"])
  end
  subgraph cart_g["cart  /cart.html"]
    cart["cart"]
    cart_with_item(["cart-with-item"])
  end
  subgraph checkout_information_g["checkout-information  /checkout-step-one.html"]
    checkout_information["checkout-information"]
    checkout_information_empty_cart(["checkout-information-empty-cart"])
    checkout_information_error_empty(["checkout-information-error-empty"])
    checkout_information_error_last_name(["checkout-information-error-last-name"])
    checkout_information_error_postal_code(["checkout-information-error-postal-code"])
  end
  subgraph checkout_overview_g["checkout-overview  /checkout-step-two.html"]
    checkout_overview["checkout-overview"]
    checkout_overview_empty_cart(["checkout-overview-empty-cart"])
  end
  subgraph checkout_complete_g["checkout-complete  /checkout-complete.html"]
    checkout_complete["checkout-complete"]
  end
  subgraph dynamic_catalog_lazy_load_g["dynamic-catalog-lazy-load  /dynamic-catalog-lazy-load.html"]
    dynamic_catalog_lazy_load["dynamic-catalog-lazy-load"]
  end
  subgraph dynamic_catalog_spinner_g["dynamic-catalog-spinner  /dynamic-catalog-spinner.html"]
    dynamic_catalog_spinner["dynamic-catalog-spinner"]
  end
  subgraph dynamic_catalog_slider_g["dynamic-catalog-slider  /dynamic-catalog-slider.html"]
    dynamic_catalog_slider["dynamic-catalog-slider"]
    dynamic_catalog_slider_second(["dynamic-catalog-slider-second"])
  end
  login -->|"Submit the form with no username"| login_error_empty
  login -->|"Submit a username with no password"| login_error_password_missing
  login -->|"Submit a username and password that match no account"| login_error_wrong_credentials
  login -->|"Open a shop page without signing in"| login_error_direct_access
  login -.->|"Sign in with a valid account"| inventory
  login -->|"Open the catalogue directly after signing out"| inventory_after_sign_out
  inventory -->|"Sort by name Z to A"| inventory_sorted_name_desc
  inventory -->|"Sort by price low to high"| inventory_sorted_price_asc
  inventory -->|"Sort by price high to low"| inventory_sorted_price_desc
  inventory -->|"Add a product to the cart"| inventory_item_added
  inventory -->|"Open a product by its name"| item_detail
  inventory -->|"Open the side menu from the header"| menu_open
  inventory -->|"Add a second product to the cart"| inventory_two_items_added
  inventory -->|"Choose Dynamic Catalog in the side menu"| menu_dynamic_catalog
  inventory -->|"Choose Lazy Load under Dynamic Catalog"| dynamic_catalog_lazy_load
  inventory -->|"Choose Spinner under Dynamic Catalog"| dynamic_catalog_spinner
  inventory -->|"Choose Slider under Dynamic Catalog"| dynamic_catalog_slider
  inventory -->|"Choose Logout in the side menu"| signed_out
  inventory -->|"Open the cart from the header after adding a product"| cart_with_item
  inventory -->|"Open the cart address with nothing added"| cart
  item_detail -->|"Add the product to the cart from its page"| item_detail_added
  cart -->|"Start checkout with a product in the cart"| checkout_information
  cart -->|"Start checkout with nothing in the cart"| checkout_information_empty_cart
  checkout_information -->|"Continue with no details"| checkout_information_error_empty
  checkout_information -->|"Continue with only a first name"| checkout_information_error_last_name
  checkout_information -->|"Continue without a postal code"| checkout_information_error_postal_code
  checkout_information -->|"Continue with all three details"| checkout_overview
  checkout_information -->|"Continue with all three details and nothing in the cart"| checkout_overview_empty_cart
  checkout_overview -->|"Finish the order"| checkout_complete
  dynamic_catalog_slider -->|"Choose the button of another product"| dynamic_catalog_slider_second
```

Boxes are pages, rounded boxes are states of a page. Dotted arrows are assumed, not yet observed.

## Page: login

Sign in to the shop. The only page a signed-out visitor can see.

- Path: `/`  Sign-in: none  Evidence: `login`

| Element | Kind | Role and name | Test id | Purpose |
|---|---|---|---|---|
| username | input | textbox "Username" | `username` | Username field |
| password | input | textbox "Password" | `password` | Password field |
| login-button | button | button "Login" | `login-button` | Submit the sign-in form |
| accepted-usernames | text | - | `login-credentials` | Demo-only list of user names that exist |
| shared-password | text | - | `login-password` | Demo-only display of the shared password. Redacted in evidence. |

| State | Description | Evidence |
|---|---|---|
| login-error-empty | Form submitted empty. An error says the username is required. | `login-error-empty` |
| login-error-password-missing | Username given without a password. An error says the password is required. | `login-error-password-missing` |
| login-error-wrong-credentials | Username and password match no account. An error says they do not match. | `login-error-wrong-credentials` |
| login-error-direct-access | A signed-out visitor opened a shop page directly and was sent back here with an error. | `login-error-direct-access` |
| signed-out | The sign-in page right after Logout was chosen in the menu. Same accessibility snapshot as the first visit. | `signed-out` |
| inventory-after-sign-out | The catalogue was opened directly after signing out. The visitor is back here with an error naming the page. | `inventory-after-sign-out` |

## Page: inventory

The catalogue. Lists the products, sorts them and adds them to the cart.

- Path: `/inventory.html`  Sign-in: required  Evidence: `inventory`
- Components: `header`, `footer`, `side-menu`

| Element | Kind | Role and name | Test id | Purpose |
|---|---|---|---|---|
| title | text | - | `title` | Page heading Products |
| sort | select | combobox "Sort products" | `product-sort-container` | Choose the order of the products |
| active-sort | text | - | `active-option` | Shows the chosen order |
| product-card | container | - | `inventory-item` | One product, the scope for its name, price and button |
| product-name | text | - | `inventory-item-name` | Product name |
| product-description | text | - | `inventory-item-desc` | Product description |
| product-price | text | - | `inventory-item-price` | Product price in dollars |
| product-image | image | - | pattern `inventory-item-.+-img` | Product picture, one test id per product |
| product-image-link | link | - | pattern `item-\d+-img-link` | Picture as a link to the product |
| product-title-link | link | - | pattern `item-\d+-title-link` | Name as a link to the product |
| add-to-cart | button | button "Add to cart" | pattern `add-to-cart-.+` | Put the product in the cart, one test id per product |

| State | Description | Evidence |
|---|---|---|
| inventory-sorted-name-desc | Ordered by name, Z to A. | `inventory-sorted-name-desc` |
| inventory-sorted-price-asc | Ordered by price, low to high. | `inventory-sorted-price-asc` |
| inventory-sorted-price-desc | Ordered by price, high to low. | `inventory-sorted-price-desc` |
| inventory-item-added | One product was added. Its button now reads Remove and the cart shows 1. | `inventory-item-added` |
| menu-open | The side menu is open over the catalogue. | `menu-open` |
| menu-dynamic-catalog | The Dynamic Catalog entry of the open menu was chosen. Three more entries appear under it. Found by free discovery. | `menu-dynamic-catalog` |
| inventory-two-items-added | Two products were added. The cart shows 2. Found by free discovery. | `inventory-two-items-added` |

## Page: item-detail

One product on its own page. The product is chosen by the id in the query string.

- Path: `/inventory-item.html`  Sign-in: required  Evidence: `item-detail`
- Components: `header`, `footer`

| Element | Kind | Role and name | Test id | Purpose |
|---|---|---|---|---|
| back-to-products | button | button "Back to products" | `back-to-products` | Return to the catalogue |
| product-card | container | - | `inventory-item` | The product shown |
| product-name | text | - | `inventory-item-name` | Product name |
| product-description | text | - | `inventory-item-desc` | Product description |
| product-price | text | - | `inventory-item-price` | Product price in dollars |
| product-image | image | - | pattern `item-.+-img` | Product picture, test id varies by product |
| add-to-cart | button | button "Add to cart" | `add-to-cart` | Put this product in the cart |

| State | Description | Evidence |
|---|---|---|
| item-detail-added | The product was added from its own page. The button reads Remove and the cart shows 1. Found by free discovery. | `item-detail-added` |

## Page: cart

The products chosen so far, and the way into checkout.

- Path: `/cart.html`  Sign-in: required  Evidence: `cart-empty`
- Components: `header`, `footer`, `side-menu`

| Element | Kind | Role and name | Test id | Purpose |
|---|---|---|---|---|
| title | text | - | `title` | Page heading Your Cart |
| continue-shopping | button | button "Continue Shopping" | `continue-shopping` | Leave the cart and keep shopping |
| checkout | button | button "Checkout" | `checkout` | Start checkout |

| State | Description | Evidence |
|---|---|---|
| cart-with-item | The cart holds one product with quantity 1. | `cart-with-item` |

## Page: checkout-information

Checkout step one. Collects the buyer's first name, last name and postal code.

- Path: `/checkout-step-one.html`  Sign-in: required  Evidence: `checkout-information`
- Components: `header`, `footer`

| Element | Kind | Role and name | Test id | Purpose |
|---|---|---|---|---|
| title | text | - | `title` | Page heading Checkout: Your Information |
| cart-badge | text | - | `shopping-cart-badge` | Number on the cart link |
| first-name | input | textbox "First Name" | `firstName` | Buyer's first name |
| last-name | input | textbox "Last Name" | `lastName` | Buyer's last name |
| postal-code | input | textbox "Zip/Postal Code" | `postalCode` | Buyer's postal code |
| cancel | button | button "Cancel" | `cancel` | Leave checkout |
| continue | button | button "Continue" | `continue` | Submit the details |

| State | Description | Evidence |
|---|---|---|
| checkout-information-empty-cart | Checkout was started with nothing in the cart. The form is the same. Found by free discovery. | `checkout-information-empty-cart` |
| checkout-information-error-empty | Submitted empty. The error asks for the first name. | `checkout-information-error-empty` |
| checkout-information-error-last-name | First name given, the rest empty. The error asks for the last name. | `checkout-information-error-last-name` |
| checkout-information-error-postal-code | Postal code missing. The error asks for it. | `checkout-information-error-postal-code` |

## Page: checkout-overview

Checkout step two. Shows the order, payment and shipping information and the totals before finishing.

- Path: `/checkout-step-two.html`  Sign-in: required  Evidence: `checkout-overview`
- Components: `header`, `footer`

| Element | Kind | Role and name | Test id | Purpose |
|---|---|---|---|---|
| title | text | - | `title` | Page heading Checkout: Overview |
| cart-badge | text | - | `shopping-cart-badge` | Number on the cart link |
| order-line | container | - | `inventory-item` | One product in the order |
| order-quantity | text | - | `item-quantity` | Quantity of the line |
| product-name | text | - | `inventory-item-name` | Product name of the line |
| product-description | text | - | `inventory-item-desc` | Product description of the line |
| product-price | text | - | `inventory-item-price` | Product price of the line |
| product-title-link | link | - | pattern `item-\d+-title-link` | Product name as a link, one per product |
| payment-information | text | - | `payment-info-value` | Payment information shown for the order |
| shipping-information | text | - | `shipping-info-value` | Shipping information shown for the order |
| item-total | text | - | `subtotal-label` | Total of the products before tax |
| tax | text | - | `tax-label` | Tax amount |
| total | text | - | `total-label` | Amount including tax |
| cancel | button | button "Cancel" | `cancel` | Leave checkout without ordering |
| finish | button | button "Finish" | `finish` | Place the order |

| State | Description | Evidence |
|---|---|---|
| checkout-overview-empty-cart | Reached with nothing in the cart. No order lines, and every amount is zero. Finish is still offered. Found by free discovery. | `checkout-overview-empty-cart` |

## Page: checkout-complete

Confirms that the order was placed.

- Path: `/checkout-complete.html`  Sign-in: required  Evidence: `checkout-complete`
- Components: `header`, `footer`

| Element | Kind | Role and name | Test id | Purpose |
|---|---|---|---|---|
| title | text | - | `title` | Page heading Checkout: Complete! |
| confirmation-image | image | img "Pony Express" | `pony-express` | Delivery picture |
| confirmation-heading | text | heading "Thank you for your order!" | `complete-header` | Thanks the buyer |
| confirmation-text | text | - | `complete-text` | Says the order has been dispatched |
| back-home | button | button "Back Home" | `back-to-products` | Return to the shop |
| generate-pdf | button | button "Generate PDF order" | `generate-pdf-order` | Offer a PDF of the order. Its result is not recorded. |

## Page: dynamic-catalog-lazy-load

A catalogue that loads more products as the shopper scrolls. Products not yet loaded show a placeholder.

- Path: `/dynamic-catalog-lazy-load.html`  Sign-in: required  Evidence: `dynamic-catalog-lazy-load`
- Components: `header`, `footer`

| Element | Kind | Role and name | Test id | Purpose |
|---|---|---|---|---|
| title | text | - | `title` | Page heading |
| product-card | container | - | pattern `lazy-load-item-\d+` | One product or one placeholder |
| product-image | image | - | pattern `lazy-load-item-\d+-img` | Product picture |
| product-name | text | - | pattern `lazy-load-item-\d+-name` | Product name |
| product-price | text | - | pattern `lazy-load-item-\d+-price` | Product price in dollars |
| placeholder | text | - | pattern `lazy-load-item-\d+-placeholder` | Shown in place of a product that has not loaded yet |

## Page: dynamic-catalog-spinner

A catalogue that shows a loading indicator, then the products.

- Path: `/dynamic-catalog-spinner.html`  Sign-in: required  Evidence: `dynamic-catalog-spinner`
- Components: `header`, `footer`

| Element | Kind | Role and name | Test id | Purpose |
|---|---|---|---|---|
| title | text | - | `title` | Page heading |
| product-card | container | - | pattern `spinner-item-\d+` | One product |
| product-image | image | - | pattern `spinner-item-\d+-img` | Product picture |
| product-name | text | - | pattern `spinner-item-\d+-name` | Product name |
| product-price | text | - | pattern `spinner-item-\d+-price` | Product price in dollars |

## Page: dynamic-catalog-slider

A catalogue that shows one product at a time, with one button per product to show it.

- Path: `/dynamic-catalog-slider.html`  Sign-in: required  Evidence: `dynamic-catalog-slider`
- Components: `header`, `footer`

| Element | Kind | Role and name | Test id | Purpose |
|---|---|---|---|---|
| title | text | - | `title` | Page heading |
| product-card | container | - | `dynamic-catalog-slider-item` | The product shown |
| product-image | image | - | `dynamic-catalog-slider-item-img` | Product picture |
| product-name | text | - | `dynamic-catalog-slider-item-name` | Product name |
| product-price | text | - | `dynamic-catalog-slider-item-price` | Product price in dollars |
| show-product | button | - | pattern `dynamic-catalog-slider-dot-\d+` | Show one product. Its name is Show followed by the product name. |

| State | Description | Evidence |
|---|---|---|
| dynamic-catalog-slider-second | The second button was chosen and the second product is shown. | `dynamic-catalog-slider-second` |

## Component: header

Top bar of the signed-in pages, with the menu button and the cart link.


| Element | Kind | Role and name | Test id | Purpose |
|---|---|---|---|---|
| open-menu | button | button "Open Menu" | `open-menu` | Open the side menu. The test id is on the icon inside the button. |
| cart-link | link | - | `shopping-cart-link` | Open the cart. Its accessible name carries the count, for example Cart, empty or Cart, 1 items. |

## Component: footer

Footer of the signed-in pages.


| Element | Kind | Role and name | Test id | Purpose |
|---|---|---|---|---|
| social-x | link | link "X" | `social-x` | Link to the vendor on X |
| social-facebook | link | link "Facebook" | `social-facebook` | Link to the vendor on Facebook |
| social-linkedin | link | link "LinkedIn" | `social-linkedin` | Link to the vendor on LinkedIn |
| copyright | text | - | `footer-copy` | Copyright and terms line |

## Component: side-menu

Side menu entries. Listed only on pages whose base evidence contains them while the menu is closed. The open menu is recorded on the catalogue.


| Element | Kind | Role and name | Test id | Purpose |
|---|---|---|---|---|
| all-items | link | - | `inventory-sidebar-link` | Menu entry All Items |
| dynamic-catalog | link | - | `dynamic-catalog-sidebar-link` | Menu entry Dynamic Catalog |
| about | link | - | `about-sidebar-link` | Menu entry About |
| logout | link | - | `logout-sidebar-link` | Menu entry Logout |
| reset-app-state | link | - | `reset-sidebar-link` | Menu entry Reset App State |
| close-menu | button | - | `close-menu` | Close the side menu |
