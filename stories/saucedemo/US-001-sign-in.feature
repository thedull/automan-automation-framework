@US-001
Feature: Sign in to the shop
  As a shopper I want to sign in with my username and password,
  so that only I can use my account and I am told clearly when sign-in is refused.

  Background:
    Given I am on the sign-in page

  @US-001-AC1
  Scenario: The sign-in form is offered
    Then I can enter a username and a password
    And I can submit the form with the Login button

  @US-001-AC2
  Scenario: A username is required
    When I submit the form without a username
    Then I see the error "Username is required"
    And I stay on the sign-in page

  @US-001-AC3
  Scenario: A password is required
    When I submit a username without a password
    Then I see the error "Password is required"
    And I stay on the sign-in page

  @US-001-AC4
  Scenario: Unknown credentials are refused
    When I submit a username and password that match no account
    Then I see an error saying the username and password do not match
    And I stay on the sign-in page

  @US-001-AC5
  Scenario: Shop pages need sign-in
    Given I am not signed in
    When I open the product catalogue directly
    Then I am returned to the sign-in page
    And I see an error saying the catalogue can only be opened when signed in

  @US-001-AC6
  Scenario: A valid account opens the catalogue
    When I sign in with a valid username and password
    Then I see the product catalogue

  @US-001-AC7
  Scenario: A locked-out account is refused
    When I sign in as a locked-out user
    Then I see an error saying the user is locked out
    And I stay on the sign-in page
