class LoginPage {
    constructor(page) {
        this.page = page;
        this.usernameInput = page.locator('form[action*="login"] input[name="username"]');
        this.passwordInput = page.locator('form[action*="login"] input[name="password"]');
        this.loginButton = page.locator('form[action*="login"] input[type="submit"]');
        this.errorMessage = page.locator('#rightPanel .error');
        this.logoutLink = page.getByRole('link', { name: 'Log Out', exact: true });
        this.accountsOverviewHeading = page.getByRole('heading', {
            name: 'Accounts Overview',
            exact: true
        });
    }

    async navigateToLogin(baseUrl) {
        await this.page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
        await this.usernameInput.waitFor({ state: 'visible' });
    }

    async login(username, password) {
        await this.usernameInput.waitFor({ state: 'visible' });
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }

    async waitForSuccessfulLogin() {
        await this.page.waitForFunction(() => {
            const error = [...document.querySelectorAll('#rightPanel .error')]
                .some((element) => element.getClientRects().length > 0);
            const overview = [...document.querySelectorAll('#rightPanel h1, #rightPanel h2')]
                .some((heading) => heading.textContent.trim() === 'Accounts Overview');
            return error || overview;
        }, undefined, { timeout: 20000 });

        if (await this.errorMessage.isVisible()) {
            const message = (await this.errorMessage.innerText()).trim();
            throw new Error(`ParaBank login failed: ${message}`);
        }

        await this.accountsOverviewHeading.waitFor({ state: 'visible' });
    }

    async logout() {
        await this.logoutLink.click();
    }
}

module.exports = { LoginPage };
