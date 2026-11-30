const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/cmms/LoginPage');
const { SettingsPage } = require('../../pages/cmms/SettingsPage');
const testData = require('../../test-data/cmms/cmms-test-data');

test.describe('CMMS Settings navigation (read-only)', () => {
    test.describe.configure({ timeout: 90000 });

    let settingsPage;

    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);
        settingsPage = new SettingsPage(page);
        await loginPage.navigate(testData.baseUrl);
        await loginPage.login(
            testData.credentials.email,
            testData.credentials.password
        );
        await expect(settingsPage.dashboardHeading).toBeVisible({
            timeout: 30000
        });
    });

    test.afterEach(async ({ page }, testInfo) => {
        if (testInfo.status !== testInfo.expectedStatus) {
            await page.screenshot({
                path: testInfo.outputPath('settings-failure.png'),
                fullPage: true
            });
        }
    });

    test('SET001-SET005: verifies login and Settings landing navigation', async () => {
        await expect(settingsPage.dashboardHeading).toBeVisible();
        await settingsPage.navigateToSettings();
        await expect(settingsPage.settingsHeading).toBeVisible();
    });

    test('SET006-SET008: verifies observed Settings submodules', async () => {
        await settingsPage.navigateToSettings();
        await expect(settingsPage.facilitiesOption).toBeVisible();
        await expect(settingsPage.escalationRulesOption).toBeVisible();
        await expect(settingsPage.failureReasonsOption).toBeVisible();
    });

    test('SET009-SET011: navigates from Settings to each observed submodule', async () => {
        await settingsPage.navigateToFacilities();
        await expect(settingsPage.page.getByRole('heading', {
            name: 'Facilities',
            exact: true
        })).toBeVisible();

        await settingsPage.navigateToSettings();
        await settingsPage.escalationRulesOption.click();
        await expect(settingsPage.page.getByText('Escalation Rules', {
            exact: true
        }).first()).toBeVisible();

        await settingsPage.navigateToSettings();
        await settingsPage.failureReasonsOption.click();
        await expect(settingsPage.page.getByText('Failure Reasons', {
            exact: true
        }).first()).toBeVisible();
    });

    test('SET012-SET013: verifies browser navigation back to Settings', async () => {
        await settingsPage.navigateToFacilities();
        await settingsPage.page.goBack();
        await settingsPage.navigateToSettings();
        await expect(settingsPage.settingsHeading).toBeVisible();

        await settingsPage.facilitiesOption.click();
        await expect(settingsPage.page.getByRole('heading', {
            name: 'Facilities',
            exact: true
        })).toBeVisible();
    });

    test('SET002: returns to the Dashboard from Settings', async () => {
        await settingsPage.navigateToSettings();
        await settingsPage.navigateToDashboard();
        await expect(settingsPage.dashboardHeading).toBeVisible();
    });
});
