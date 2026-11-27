@frontend @regression
Feature: Frontend and Backend integration - Pokémon search

  Background:
    Given I intercept the request to PokéAPI
    And I open the Pokémon search app

  @TC06 @smoke
  Scenario: TC06 - Search for a Pokémon by ID from the interface
    When I enter the ID 7 and click the search button
    Then the backend responds with status code 200
    And the backend returns the data of the Pokémon "squirtle"
    And the frontend shows the correct name, ID and types of the Pokémon "squirtle"
  
  @TC07
  Scenario: TC07 - The interface reports when the Pokémon does not exist
    When I enter a nonexistent ID and click the search button
    Then the backend responds with status code 404
    And the frontend shows the expected error message
    And the frontend does not show the Pokémon card

  @TC08
  Scenario: TC08 - The interface validates the empty field without calling the API
    When I click the search button without entering an ID
    Then the frontend shows the expected validation message
    And the frontend does not show the Pokémon card
