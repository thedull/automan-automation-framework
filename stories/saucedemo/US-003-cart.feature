@US-003
Feature: Collect products in the cart
  As a signed-in shopper I want to add products to my cart and take them out again,
  so that I buy exactly what I chose.

  Background:
    Given I am signed in
    And my cart is empty
    And I am on the catalogue

  @US-003-AC1
  Scenario: Add a product
    When I add a product to the cart
    Then the cart shows a count of 1
    And that product offers Remove instead of Add to cart

  @US-003-AC2
  Scenario: The cart lists what I added
    Given I added a product to the cart
    When I open the cart
    Then I see that product with its name, its price and a quantity of 1

  @US-003-AC3
  Scenario: Remove a product in the cart
    Given I added a product to the cart
    And I opened the cart
    When I remove the product
    Then the cart lists no products
    And the cart shows no count

  @US-003-AC4
  Scenario: Remove a product in the catalogue
    Given I added a product to the cart
    When I remove that product in the catalogue
    Then that product offers Add to cart again
    And the cart shows no count

  @US-003-AC5
  Scenario: Continue shopping keeps the cart
    Given I added a product to the cart
    And I opened the cart
    When I choose "Continue Shopping"
    Then I see the catalogue
    And the cart shows a count of 1

  @US-003-AC6
  Scenario: Add two products
    When I add two products to the cart
    Then the cart shows a count of 2
    When I open the cart
    Then I see both products
