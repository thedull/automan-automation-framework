@US-004
Feature: Check out an order
  As a signed-in shopper with a product in my cart I want to give my details, review the order and place it,
  so that I receive what I chose and know what I pay.

  Background:
    Given I am signed in
    And my cart holds one product
    And I chose Checkout in the cart

  @US-004-AC1
  Scenario: The buyer's details are asked for
    Then I can enter a first name, a last name and a postal code

  @US-004-AC2
  Scenario: A first name is required
    When I continue without a first name
    Then I see the error "First Name is required"
    And I stay on the details step

  @US-004-AC3
  Scenario: A last name is required
    When I continue with only a first name
    Then I see the error "Last Name is required"
    And I stay on the details step

  @US-004-AC4
  Scenario: A postal code is required
    When I continue with a first name and a last name only
    Then I see the error "Postal Code is required"
    And I stay on the details step

  @US-004-AC5
  Scenario: The overview shows the order
    When I continue with all my details
    Then I see the overview with my product and its price
    And the item total equals the price of my product
    And I see a tax and a total

  @US-004-AC6
  Scenario: The amounts add up
    When I continue with all my details
    Then the total equals the item total plus the tax

  @US-004-AC7
  Scenario: Place the order
    Given I continued with all my details
    When I choose Finish
    Then I see "Thank you for your order!"
    And the cart shows no count

  @US-004-AC8
  Scenario: Cancel keeps the cart
    When I choose Cancel
    Then I see the cart with my product
