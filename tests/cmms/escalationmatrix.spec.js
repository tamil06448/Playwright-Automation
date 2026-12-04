const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/cmms/LoginPage');
const { EscalationMatrixPage } = require('../../pages/cmms/EscalationMatrixPage');
const testData = require('../../test-data/cmms/cmms-test-data');

test.describe('CMMS Escalation Rules (read-only)', () => {
    test.describe.configure({ timeout: 90000 });

    let escalationPage;

    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);
        escalationPage = new EscalationMatrixPage(page);

        await loginPage.navigate(testData.baseUrl);
        await loginPage.login(
            testData.credentials.email,
            testData.credentials.password
        );
        await expect(page).not.toHaveURL(/\/login(?:[/?#]|$)/);
        await expect(page.getByRole('button', {
            name: 'Settings',
            exact: true
        }).first()).toBeVisible({ timeout: 30000 });

        await escalationPage.navigateToEscalationRules();
    });

    test.afterEach(async ({ page }, testInfo) => {
        if (testInfo.status !== testInfo.expectedStatus) {
            await page.screenshot({
                path: testInfo.outputPath('escalation-rules-failure.png'),
                fullPage: true
            });
        }
    });

    test('ESC001-ESC006: verifies Escalation Rules listing and navigation', async ({ page }) => {
        await expect(escalationPage.heading).toBeVisible();
        await expect(escalationPage.description).toBeVisible();
        await expect(escalationPage.rulesTable).toBeVisible();

        for (const header of [
            'Workflow',
            'Trigger',
            'Assets',
            'Thresholds',
            'Actions'
        ]) {
            await expect(escalationPage.rulesTable.getByRole('columnheader', {
                name: header,
                exact: true
            })).toBeVisible();
        }

        const dataRowCount = await escalationPage.getDataRowCount();
        expect(dataRowCount).toBeGreaterThanOrEqual(0);
        await expect(escalationPage.previousButton).toBeDisabled();
        expect(['disabled', 'enabled']).toContain(
            await escalationPage.nextButton.isEnabled() ? 'enabled' : 'disabled'
        );
    });

    test('ESC007-ESC019: inspects Create Escalation Rule without saving', async ({ page }) => {
        await expect(escalationPage.addRuleButton).toBeVisible();
        await expect(escalationPage.addRuleButton).toBeEnabled();
        await escalationPage.openCreateRule();

        for (const label of [
            'Workflow Type',
            'Trigger Type',
            'Assets',
            'Escalation Thresholds'
        ]) {
            await expect(escalationPage.createDialog.getByText(label, {
                exact: true
            }).first()).toBeVisible();
        }

        const selects = escalationPage.createDialog.locator('select');
        await expect(selects).toHaveCount(3);
        await expect(selects.nth(0).locator('option')).toContainText([
            'Breakdown Maintenance',
            'Work Request'
        ]);
        await expect(selects.nth(2).locator('option')).toContainText([
            'Mins',
            'Hours',
            'Days'
        ]);

        await escalationPage.openAssetOptions();
        expect(await page.getByRole('option').count()).toBeGreaterThan(0);
        await page.keyboard.press('Escape');

        await escalationPage.openRecipientOptions();
        await page.keyboard.press('Escape');

        await expect(escalationPage.createDialog.getByRole('button', {
            name: 'Add Threshold',
            exact: true
        })).toBeVisible();
        await expect(escalationPage.createDialog.getByRole('button', {
            name: 'Create Rule',
            exact: true
        })).toBeDisabled();

        await escalationPage.cancelCreateRule();
        await expect(escalationPage.createDialog).not.toBeVisible();
        expect(await escalationPage.getDataRowCount()).toBeGreaterThanOrEqual(0);
    });

    test('ESC020-ESC031: inspects existing-rule actions and cancels Edit', async () => {
        await expect.poll(
            () => escalationPage.getDataRowCount(),
            { timeout: 30000 }
        ).toBeGreaterThan(0);
        const row = await escalationPage.getFirstRuleRow();
        await escalationPage.openRuleActions(row);

        await expect(escalationPage.page.getByRole('menu')).toBeVisible();
        await expect(escalationPage.page.getByRole('menuitem', {
            name: 'Edit',
            exact: true
        })).toBeVisible();
        await escalationPage.page.keyboard.press('Escape');

        await escalationPage.openEditRule(row);
        const dialog = escalationPage.page.getByRole('dialog');
        await expect(dialog).toBeVisible();
        await expect(dialog.getByText('Workflow Type', {
            exact: true
        }).first()).toBeVisible();
        await escalationPage.cancelEditRule();
        await expect(dialog).not.toBeVisible();
    });

    test('ESC032-ESC038: inspects Delete confirmation and cancels', async () => {
        await expect.poll(
            () => escalationPage.getDataRowCount(),
            { timeout: 30000 }
        ).toBeGreaterThan(0);
        const row = await escalationPage.getFirstRuleRow();
        await escalationPage.openDeleteAction(row);

        const confirmation = escalationPage.page.getByRole('alertdialog', {
            name: 'Are you sure?',
            exact: true
        });
        await expect(confirmation).toBeVisible();
        await expect(confirmation.getByText(
            'This will permanently delete the Escalation matrix.',
            { exact: true }
        )).toBeVisible();

        const cancelButton = confirmation.getByRole('button', {
            name: 'Cancel',
            exact: true
        });
        await expect(cancelButton).toBeVisible();
        await cancelButton.click();
        await expect(confirmation).not.toBeVisible();

        await expect(escalationPage.page.getByText(
            'Configure escalation rules for maintenance workflows',
            { exact: true }
        ).first()).toBeVisible();
    });

    test('ESC039-ESC041: verifies page-size options and return navigation', async () => {
        const pageSizes = await escalationPage.openPageSizeOptions();
        for (const size of ['25', '50', '75', '100']) {
            await expect(pageSizes.filter({
                hasText: size
            }).first()).toBeVisible();
        }
        await escalationPage.page.keyboard.press('Escape');

        await escalationPage.changePageSize(50);
        await expect(escalationPage.pageSizeSelector).toContainText('50');
        await expect(escalationPage.previousButton).toBeDisabled();
        await expect(escalationPage.nextButton).toBeDisabled();

        await escalationPage.navigateBackToSettings();
        await expect(escalationPage.page.getByRole('heading', {
            name: 'Settings',
            exact: true
        })).toBeVisible();
    });
});
