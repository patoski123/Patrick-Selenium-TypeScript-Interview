import { IWorldOptions, World, setWorldConstructor } from '@cucumber/cucumber';
import type { WebDriver } from 'selenium-webdriver';
import { WebDriverManager } from '../utils/WebDriverManager';

export class CustomWorld extends World {
    driver!: WebDriver;

    // Generic key/value shared state (Cypress SharedState equivalent)
    private state = new Map<string, unknown>();

    constructor(options: IWorldOptions) {
        super(options);
    }

    async initDriver(): Promise<WebDriver> {
        if (!this.driver) {
            this.driver = await WebDriverManager.getDriver();
        }
        return this.driver;
    }

    setState<T>(key: string, value: T): void {
        this.state.set(key, value);
    }

    getState<T>(key: string): T | undefined {
        return this.state.get(key) as T | undefined;
    }

    clearState(): void {
        this.state.clear();
    }
}

setWorldConstructor(CustomWorld);
