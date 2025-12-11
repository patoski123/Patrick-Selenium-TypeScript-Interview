// src/utils/PageFactory.ts

import { LoginPage } from "../pages/LoginPage";
import { ProductsPage } from "../pages/ProductsPage";

import type { WebDriver } from "selenium-webdriver";
// import { CheckoutPage } from '../pages/CheckoutPage'; // when you add it

export class PageFactory {
  private readonly driver: WebDriver;

  constructor(driver: WebDriver) {
    this.driver = driver;
  }

  login(): LoginPage {
    return new LoginPage(this.driver);
  }

  products(): ProductsPage {
    return new ProductsPage(this.driver);
  }

  // Adding a new page:
  //
  // checkout(): CheckoutPage {
  //   return new CheckoutPage(this.driver);
  // }
}
