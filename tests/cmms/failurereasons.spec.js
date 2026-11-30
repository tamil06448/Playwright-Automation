const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/cmms/LoginPage');
const { FailureReasonsPage } = require('../../pages/cmms/FailureReasonsPage');
const testData = require('../../test-data/cmms/cmms-test-data');

test.describe('CMMS Failure Reasons (read-only)', () => {
    test.describe.configure({ timeout: 90000 });

    let failureReasonsPage;

    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);
        failureReasonsPage = new FailureReasonsPage(page);

        await loginPage.navigate(testData.baseUrl);
        await loginPage.login(
            testData.credentials.email,
            testData.credentials.password
        );
        await expect(page.getByRole('heading', {
            name: 'Dashboard',
            exact: true
        })).toBeVisible({ timeout: 30000 });

        await failureReasonsPage.navigateToFailureReasons();
    });

    test.afterEach(async ({ page }, testInfo) => {
        if (testInfo.status !== testInfo.expectedStatus) {
            await page.screenshot({
                path: testInfo.outputPath('failure-reasons-failure.png'),
                fullPage: true
            });
        }
    });

    test('FR001-FR005: verifies listing, heading, description, and columns', async () => {
        await expect(failureReasonsPage.heading).toBeVisible();
        await expect(failureReasonsPage.description).toBeVisible();
        await expect(failureReasonsPage.importButton).toBeVisible();
        await expect(failureReasonsPage.table).toBeVisible();

        for (const header of ['S.No', 'Failure Code Reason']) {
            await expect(failureReasonsPage.table.getByRole('columnheader', {
                name: header,
                exact: true
            })).toBeVisible();
        }

        await expect.poll(
            () => failureReasonsPage.getDataRowCount(),
            { timeout: 30000 }
        ).toBeGreaterThan(0);
        await expect(failureReasonsPage.page.getByText(
            'Showing 1-24 of 24 items',
            { exact: true }
        )).toBeVisible();
    });

    test('FR006-FR026: inspects inline Add behavior with temporary invalid values', async () => {
        await expect(failureReasonsPage.failureCodeInput).toBeVisible();
        await expect(failureReasonsPage.failureCodeInput).toHaveAttribute(
            'placeholder',
            'Enter a new failure code reason'
        );
        await expect(failureReasonsPage.searchInput).toHaveAttribute(
            'placeholder',
            'Search failure codes'
        );

        await expect(failureReasonsPage.addButton).toBeDisabled();

        await failureReasonsPage.failureCodeInput.fill('   ');
        await expect(failureReasonsPage.failureCodeInput).toHaveValue('   ');
        await expect(failureReasonsPage.addButton).toBeDisabled();

        await failureReasonsPage.failureCodeInput.fill('@#$%^&');
        await expect(failureReasonsPage.addButton).toBeEnabled();

        const longValue = 'PW'.repeat(150);
        await failureReasonsPage.failureCodeInput.fill(longValue);
        await expect(failureReasonsPage.failureCodeInput).toHaveValue(longValue);
        await expect(failureReasonsPage.failureCodeInput).not.toHaveAttribute(
            'maxlength',
            /.+/
        );
        await expect(failureReasonsPage.addButton).toBeEnabled();

        await failureReasonsPage.clearUnsavedFailureCode();
        await expect(failureReasonsPage.failureCodeInput).toHaveValue('');
        await expect(failureReasonsPage.addButton).toBeDisabled();
    });

    test('FR027-FR033: searches existing, invalid, partial, special, and empty values', async () => {
        await expect.poll(
            () => failureReasonsPage.getDataRowCount(),
            { timeout: 30000 }
        ).toBeGreaterThan(0);
        const existingCode = await failureReasonsPage.getFirstFailureCode();

        await failureReasonsPage.search(existingCode);
        await expect(failureReasonsPage.searchInput).toHaveValue(existingCode);
        await expect.poll(
            () => failureReasonsPage.getDataRowCount()
        ).toBe(1);
        await expect(failureReasonsPage.table).toContainText(existingCode);

        await failureReasonsPage.search(existingCode.slice(
            0,
            Math.min(3, existingCode.length)
        ));
        await expect.poll(
            () => failureReasonsPage.getDataRowCount()
        ).toBeGreaterThan(0);

        await failureReasonsPage.search(`pw-no-match-${Date.now()}`);
        await expect(failureReasonsPage.page.getByText(
            'No failure codes match your search.',
            { exact: true }
        )).toBeVisible();

        await failureReasonsPage.search('@#$%^&');
        await expect(failureReasonsPage.searchInput).toHaveValue('@#$%^&');

        await failureReasonsPage.clearSearch();
        await expect(failureReasonsPage.searchInput).toHaveValue('');
        await expect.poll(
            () => failureReasonsPage.getDataRowCount()
        ).toBeGreaterThan(0);
    });

    test('FR034-FR047: verifies list scrolling and items-per-page behavior', async () => {
        await expect.poll(
            () => failureReasonsPage.getDataRowCount(),
            { timeout: 30000 }
        ).toBeGreaterThan(0);

        await failureReasonsPage.table.scrollIntoViewIfNeeded();
        await expect(failureReasonsPage.table).toBeVisible();

        const lastRowText = await failureReasonsPage.table.locator('tbody tr')
            .last()
            .getByRole('cell')
            .nth(1)
            .innerText();
        expect(lastRowText.trim().length).toBeGreaterThan(0);

        await expect(failureReasonsPage.previousButton).toBeDisabled();
        await expect(failureReasonsPage.nextButton).toBeDisabled();

        const pageSizes = await failureReasonsPage.openPageSizeOptions();
        for (const size of ['25', '50', '75', '100']) {
            await expect(pageSizes.filter({
                hasText: size
            }).first()).toBeVisible();
        }
        await failureReasonsPage.page.keyboard.press('Escape');

        await failureReasonsPage.changePageSize(50);
        await expect(failureReasonsPage.pageSizeSelector).toContainText('50');
        await expect.poll(
            () => failureReasonsPage.getDataRowCount()
        ).toBe(24);
        await expect(failureReasonsPage.previousButton).toBeDisabled();
        await expect(failureReasonsPage.nextButton).toBeDisabled();
    });

    test('FR048-FR050: verifies safe navigation back to Settings', async () => {
        await failureReasonsPage.navigateBackToSettings();
        await expect(failureReasonsPage.page.getByRole('heading', {
            name: 'Settings',
            exact: true
        })).toBeVisible();
    });
});
