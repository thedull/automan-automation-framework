@US-005
Feature: Sign out of the shop
  As a signed-in shopper I want to sign out,
  so that nobody else can use my account on this device.

  Background:
    Given I am signed in
    And I am on the catalogue

  @US-005-AC1
  Scenario: The menu offers Logout
    When I open the menu
    Then I see Logout

  @US-005-AC2
  Scenario: Sign out
    When I open the menu
    And I choose Logout
    Then I see the sign-in page
    And the username and password fields are empty

  @US-005-AC3
  Scenario: Shop pages are closed after signing out
    Given I signed out
    When I open the catalogue directly
    Then I am returned to the sign-in page
    And I see an error saying the catalogue can only be opened when signed in
