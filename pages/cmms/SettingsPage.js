class SettingsPage {
    constructor(page) {
        this.page = page;
        this.dashboardHeading = page.getByRole('heading', {
            name: 'Dashboard',
            exact: true
        });
        this.settingsButton = page.getByRole('button', {
            name: 'Settings',
            exact: true
        }).first();
        this.settingsHeading = page.getByRole('heading', {
            name: 'Settings',
            exact: true
        });
        this.facilitiesOption = page.getByRole('heading', {
            name: 'Facilities',
            exact: true
        });
        this.escalationRulesOption = page.getByRole('heading', {
            name: 'Escalation Rules',
            exact: true
        });
        this.failureReasonsOption = page.getByRole('heading', {
            name: 'Failure Reasons',
            exact: true
        });
    }

    async navigateToSettings() {
        await this.settingsButton.click();
        await this.settingsHeading.waitFor({ state: 'visible' });
    }

    async navigateToFacilities() {
        await this.navigateToSettings();
        await this.facilitiesOption.click();
        await this.page.getByRole('heading', {
            name: 'Facilities',
            exact: true
        }).waitFor({ state: 'visible' });
    }

    async navigateToDashboard() {
        await this.page.getByRole('button', {
            name: 'Dashboard',
            exact: true
        }).first().click();
        await this.dashboardHeading.waitFor({ state: 'visible' });
    }

    async navigateBetweenSubmodules(submoduleName) {
        await this.navigateToSettings();
        await this.page.getByRole('heading', {
            name: submoduleName,
            exact: true
        }).click();
    }
}

module.exports = { SettingsPage };
