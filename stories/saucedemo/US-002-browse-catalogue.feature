@US-002
Feature: Browse and sort the catalogue
  As a signed-in shopper I want to see the products and put them in the order that suits me,
  so that I can find what I want to buy.

  Background:
    Given I am signed in
    And I am on the catalogue

  @US-002-AC1
  Scenario: Every product can be bought
    Then every product shows a name, a price and an Add to cart button

  @US-002-AC2
  Scenario: Products start in name order
    Then the selected order is "Name (A to Z)"
    And the products are ordered by name from A to Z

  @US-002-AC3
  Scenario: Order by name, Z to A
    When I choose the order "Name (Z to A)"
    Then the products are ordered by name from Z to A

  @US-002-AC4
  Scenario: Order by price, low to high
    When I choose the order "Price (low to high)"
    Then the products are ordered from the cheapest to the most expensive

  @US-002-AC5
  Scenario: Order by price, high to low
    When I choose the order "Price (high to low)"
    Then the products are ordered from the most expensive to the cheapest

  @US-002-AC6
  Scenario: Open a product and come back
    When I choose the name of the first product
    Then I see its detail page with the same name and price
    When I choose "Back to products"
    Then I see the catalogue
