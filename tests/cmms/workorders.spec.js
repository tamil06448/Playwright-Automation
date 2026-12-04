const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/cmms/LoginPage');
const { WorkOrdersPage } = require('../../pages/cmms/WorkOrdersPage');
const testData = require('../../test-data/cmms/cmms-test-data');

test.describe('CMMS work orders', () => {
    let workOrdersPage;

    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);
        workOrdersPage = new WorkOrdersPage(page);
        await loginPage.navigate(testData.baseUrl);
        await loginPage.login(
            testData.credentials.email,
            testData.credentials.password
        );
        await expect(page.getByRole('heading', {
            name: 'Dashboard',
            exact: true
        }).first()).toBeVisible({ timeout: 20000 });
        await workOrdersPage.navigateToWorkOrders();
    });

    test('Displays the work order list and observed columns', async () => {
        await expect(workOrdersPage.workOrdersHeading).toContainText(/\d+ records/);

        for (const header of [
            '#WO',
            'Subject',
            'Asset',
            'Status',
            'Assigned To',
            'Supervisor',
            'WO Category',
            '#WR'
        ]) {
            await expect(workOrdersPage.workOrdersTable.getByRole('columnheader', {
                name: header,
                exact: true
            })).toBeVisible();
        }
    });

    test('Opens work order search and accepts a synthetic query', async () => {
        const query = `pw-no-match-${Date.now()}`;
        await workOrdersPage.searchWorkOrders(query);

        await expect(workOrdersPage.searchInput).toHaveValue(query);
    });

    test('Displays the full template work order fields', async ({ page }) => {
        await workOrdersPage.openNewWorkOrderForm();
        const templates = await workOrdersPage.getAvailableTemplates();
        expect(templates.length, 'The template chooser must list available templates')
            .toBeGreaterThan(0);
        for (const template of templates) {
            expect(template.name).not.toBe('');
            expect(template.fieldCount).toBeGreaterThan(0);
        }
        const fullestTemplate = templates.reduce((fullest, template) =>
            template.fieldCount > fullest.fieldCount ? template : fullest
        );
        await workOrdersPage.selectTemplate(fullestTemplate.name);

        for (const field of [
            'Subject *',
            'WO Category',
            'Priority',
            'Due Date',
            'Assignees',
            'Supervisors'
        ]) {
            await expect(page.getByText(field, { exact: true }).last())
                .toBeVisible();
        }
        await expect(page.getByRole('button', {
            name: 'Select Assets',
            exact: true
        })).toBeVisible();
    });

    test('Shows the observed templates and opens the Quick Work Order form', async ({ page }) => {
        await workOrdersPage.openNewWorkOrderForm();
        if (!(await workOrdersPage.subjectInput.isVisible())) {
            const templates = await workOrdersPage.getAvailableTemplates();
            expect(templates.length, 'The template chooser must list available templates')
                .toBeGreaterThan(0);
            for (const template of templates) {
                expect(template.name).not.toBe('');
                expect(template.fieldCount).toBeGreaterThan(0);
            }
            const quickTemplate = templates.find(template =>
                /^quick\b/i.test(template.name)
            );
            expect(quickTemplate, 'The displayed configuration must include a Quick template')
                .toBeTruthy();
            await workOrdersPage.selectTemplate(quickTemplate.name);
        } else {
            await expect(workOrdersPage.subjectInput).toBeVisible();
        }

        await expect(workOrdersPage.subjectInput).toBeVisible();
        await expect(page.getByText('Priority', { exact: true }).last())
            .toBeVisible();
        await expect(page.getByText('Due Date', { exact: true }).last())
            .toBeVisible();
        await expect(workOrdersPage.createButton).toBeVisible();
    });

    test('Exposes the Back to Template control in the Quick Work Order form', async () => {
        await workOrdersPage.openNewWorkOrderForm();
        if (!(await workOrdersPage.subjectInput.isVisible())) {
            const templates = await workOrdersPage.getAvailableTemplates();
            const quickTemplate = templates.find(template =>
                /^quick\b/i.test(template.name)
            );
            expect(quickTemplate, 'The displayed configuration must include a Quick template')
                .toBeTruthy();
            await workOrdersPage.selectTemplate(quickTemplate.name);
        }

        await expect(workOrdersPage.backToTemplateButton).toBeVisible();
    });

    test('Handles invalid, special-character, long, and cleared work order searches safely', async () => {
        for (const query of [
            `pw-no-match-${Date.now()}`,
            '@#$%^&',
            'PW'.repeat(150)
        ]) {
            await workOrdersPage.searchWorkOrders(query);
            await expect(workOrdersPage.searchInput).toHaveValue(query);
        }
        await workOrdersPage.clearSearch();
        await expect(workOrdersPage.searchInput).toHaveValue('');
    });

    test('Inspects work order pagination and available reset controls', async ({ page }) => {
        const previous = page.getByRole('button', { name: 'Previous', exact: true });
        const next = page.getByRole('button', { name: 'Next', exact: true });
        await expect(previous).toBeVisible();
        await expect(next).toBeVisible();

        const resetButton = page.getByRole('button', {
            name: /reset/i
        });
        if (await resetButton.count()) {
            await expect(resetButton.first()).toBeVisible();
        }
    });

    test('Inspects Work Order create form close behavior without saving', async ({ page }) => {
        await workOrdersPage.openNewWorkOrderForm();
        await expect(workOrdersPage.subjectInput).toBeVisible();
        await expect(page.getByRole('button', {
            name: 'Cancel',
            exact: true
        })).toHaveCount(0);
        await page.getByRole('button', {
            name: 'Work Orders',
            exact: true
        }).first().click();
        await expect(workOrdersPage.workOrdersTable).toBeVisible();
    });
});

test('Creates and deletes a synthetic work order', async () => {
    test.skip(
        true,
        'The submit flow requires facility/asset context, but the inspected facility selector exposed no selectable options; a create/delete cycle could not be verified safely.'
    );
});
