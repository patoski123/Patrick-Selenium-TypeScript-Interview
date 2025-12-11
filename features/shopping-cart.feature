Feature: Sauce Demo Shopping Cart
  As a QA Engineer candidate
  I want to test the shopping cart functionality
  So that I can verify the highest price item can be added to cart

  Scenario Outline: Add the highest priced item into the cart
    Given I login as a "<userType>" user
    And I select the "highest" priced item on the page
    When I add the selected highest priced item to the cart
    Then The item should be displayed in the cart

    Examples:
      | userType      |
      | standard_user |

  Scenario: Add highest price item to cart
    Given I navigate to the Sauce Demo website
    When I login with username "standard_user" and password "secret_sauce"
    Then I should be on the products page
    When I select the highest price item without using sort
    And I add the selected item to the cart
    Then the item should be added to the cart successfully
