@api @regression
Feature: PokéAPI REST API - /pokemon/{id|name} endpoint

  @TC01 @smoke
  Scenario: TC01 - Successful query by ID
    When I request the Pokémon with ID 25
    Then the HTTP status code of the response is 200
    And the Pokémon name is "pikachu"
    And the Pokémon ID is 25
    And the response contains types and abilities

  @TC02
  Scenario: TC02 - Query by name
    When I request the Pokémon with name "charizard"
    Then the HTTP status code of the response is 200
    And the response matches the Pokémon "charizard" defined in the fixture

  @TC03
  Scenario: TC03 - Nonexistent Pokémon
    When I request a Pokémon with a nonexistent ID
    Then the HTTP status code of the response is 404
    And the response is the expected "resource not found" error

  @TC04
  Scenario: TC04 - Structure validation
    When I request the Pokémon with ID 25
    Then the HTTP status code of the response is 200
    And the response meets the expected structure and data types
  
  @TC05
  Scenario Outline: TC05 - Data-driven query of several Pokémon
    When I request the Pokémon with name "<pokemon>"
    Then the HTTP status code of the response is 200
    And the response matches the Pokémon "<pokemon>" defined in the fixture
    And the response meets the expected structure and data types

    Examples:
      | pokemon   |
      | nidorina  |
      | bulbasaur |
      | squirtle  |
    