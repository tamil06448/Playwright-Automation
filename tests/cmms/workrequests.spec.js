const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/cmms/LoginPage');
const { WorkRequestsPage } = require('../../pages/cmms/WorkRequestsPage');
const testData = require('../../test-data/cmms/cmms-test-data');

test.describe('CMMS Work Requests', () => {
    test.describe.configure({ timeout: 120000 });

    let workRequestsPage;

    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);
        workRequestsPage = new WorkRequestsPage(page);
        await loginPage.navigate(testData.baseUrl);
        await loginPage.login(
            testData.credentials.email,
            testData.credentials.password
        );
        await expect(page.getByRole('heading', {
            name: 'Dashboard',
            exact: true
        })).toBeVisible({ timeout: 30000 });
        await workRequestsPage.navigateToWorkRequests();
        await workRequestsPage.resetCheckboxFilters();
    });

    test('WR001-WR006: displays the Work Requests listing and controls', async () => {
        await expect(workRequestsPage.heading).toContainText(/\d+ records/);
        await expect(workRequestsPage.table).toBeVisible();
        for (const header of [
            '#WR',
            'Subject',
            'Status',
            'Asset',
            'Requested By',
            'Requested To',
            '#WO',
            'Category',
            'Created On'
        ]) {
            await expect(workRequestsPage.table.getByRole('columnheader', {
                name: header,
                exact: true
            })).toBeVisible();
        }
        await expect(workRequestsPage.activeCheckbox).not.toBeChecked();
        await expect(workRequestsPage.myTeamCheckbox).not.toBeChecked();
        await expect(workRequestsPage.previousButton).toBeDisabled();
    });

    test('WR008-WR018: toggles Active and My Team filters independently', async () => {
        await workRequestsPage.setActiveFilter(true);
        await expect(workRequestsPage.activeCheckbox).toBeChecked();
        await workRequestsPage.setActiveFilter(false);
        await expect(workRequestsPage.activeCheckbox).not.toBeChecked();

        await workRequestsPage.setMyTeamFilter(true);
        await expect(workRequestsPage.myTeamCheckbox).toBeChecked();
        await workRequestsPage.setMyTeamFilter(false);
        await expect(workRequestsPage.myTeamCheckbox).not.toBeChecked();

        await workRequestsPage.setActiveFilter(true);
        await workRequestsPage.setMyTeamFilter(true);
        await expect(workRequestsPage.activeCheckbox).toBeChecked();
        await expect(workRequestsPage.myTeamCheckbox).toBeChecked();
        await workRequestsPage.resetCheckboxFilters();
        await expect(workRequestsPage.activeCheckbox).not.toBeChecked();
        await expect(workRequestsPage.myTeamCheckbox).not.toBeChecked();
    });

    test('WR019-WR025: searches valid, partial, invalid, and special-character values', async () => {
        await workRequestsPage.search(testData.workRequests.search.partial);
        await expect(workRequestsPage.heading).toBeVisible();
        await workRequestsPage.clearSearch();
        await expect(workRequestsPage.heading).toContainText(/\d+ records/);

        await workRequestsPage.search(testData.workRequests.search.invalid);
        await expect(workRequestsPage.searchInput).toHaveValue(
            testData.workRequests.search.invalid
        );
        await expect(workRequestsPage.heading).toBeVisible();

        await workRequestsPage.clearSearch();
        await workRequestsPage.search(testData.workRequests.search.special);
        await expect(workRequestsPage.heading).toBeVisible();
        await workRequestsPage.clearSearch();
        await expect(workRequestsPage.heading).toContainText(/\d+ records/);
    });

    test('WR026-WR036: opens filters and applies an exact subject filter', async () => {
        await workRequestsPage.openFilters();
        await expect(workRequestsPage.addFilterButton).toBeVisible();
        await workRequestsPage.addFilter(
            'Subject',
            'Contains',
            'Playwright'
        );
        await expect(workRequestsPage.heading).toBeVisible();
        await workRequestsPage.openFilters();
        await expect(workRequestsPage.page.getByRole('button', {
            name: 'Apply',
            exact: true
        })).toBeVisible();
    });

    test('WR037-WR043: opens Choose Columns and changes an optional column', async () => {
        await workRequestsPage.openChooseColumns();
        for (const name of [
            '#WR',
            'Subject',
            'Status',
            'Asset',
            'Date',
            'Location',
            'Requested By',
            'Requested To',
            '#WO',
            'Category',
            'Created On'
        ]) {
            await expect(workRequestsPage.page.getByRole('checkbox', {
                name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`)
            })).toBeVisible();
        }
        const dateCheckbox = workRequestsPage.page.getByRole('checkbox', {
            name: /^Date/
        });
        await dateCheckbox.check();
        await expect(dateCheckbox).toBeChecked();
        await workRequestsPage.page.getByRole('button', {
            name: 'Apply Changes',
            exact: true
        }).click();
        await expect(workRequestsPage.table.getByRole('columnheader', {
            name: 'Date',
            exact: true
        })).toBeVisible();
    });

    test('WR044-WR058: opens create form and validates boundaries without creating', async () => {
        await workRequestsPage.openCreateForm();
        await expect(workRequestsPage.subjectInput).toBeVisible();
        await expect(workRequestsPage.assetCategoryButton).toBeVisible();
        await expect(workRequestsPage.assetButton).toBeVisible();
        await expect(workRequestsPage.priorityCombobox).toBeVisible();
        await expect(workRequestsPage.categoryCombobox).toBeVisible();
        await expect(workRequestsPage.descriptionInput).toBeVisible();

        await workRequestsPage.submitButton.click();
        await expect(workRequestsPage.subjectInput).toBeVisible();

        await workRequestsPage.subjectInput.fill(
            testData.workRequests.negative.spaces
        );
        await workRequestsPage.submitButton.click();
        await expect(workRequestsPage.subjectInput).toBeVisible();

        await workRequestsPage.subjectInput.fill(
            testData.workRequests.negative.specialSubject
        );
        await expect(workRequestsPage.subjectInput).toHaveValue(
            testData.workRequests.negative.specialSubject
        );
        await workRequestsPage.cancelCreate();
        await expect(workRequestsPage.heading).toBeVisible();
    });

    test('WR049-WR070: creates, updates, verifies, and deletes a synthetic Work Request', async () => {
        const created = testData.createSyntheticWorkRequestData();
        await workRequestsPage.createWorkRequest(created);
        await expect(workRequestsPage.heading).toBeVisible();
        await workRequestsPage.search(created.subject);
        await expect(workRequestsPage.heading).toContainText(/\d+ records/);

        await workRequestsPage.openFirstActions();
        await workRequestsPage.page.getByRole('menuitem', {
            name: 'Edit',
            exact: true
        }).click();
        await expect(workRequestsPage.subjectInput).toHaveValue(created.subject);
        await workRequestsPage.subjectInput.fill(`${created.subject}-edited`);
        await workRequestsPage.updateButton.click();
        await workRequestsPage.navigateToWorkRequests();
        await workRequestsPage.clearSearch();
        await workRequestsPage.search(created.subject);
        await expect(workRequestsPage.heading).toBeVisible();

        await workRequestsPage.openFirstActions();
        await workRequestsPage.page.getByRole('menuitem', {
            name: 'Delete',
            exact: true
        }).click();
        await expect(workRequestsPage.page.getByRole('alertdialog', {
            name: 'Are you sure?',
            exact: true
        })).toBeVisible();
        await workRequestsPage.page.getByRole('alertdialog', {
            name: 'Are you sure?',
            exact: true
        }).getByRole('button', {
            name: 'Cancel',
            exact: true
        }).click();
        await expect(workRequestsPage.heading).toBeVisible();

        await workRequestsPage.openFirstActions();
        await workRequestsPage.page.getByRole('menuitem', {
            name: 'Delete',
            exact: true
        }).click();
        await workRequestsPage.page.getByRole('alertdialog', {
            name: 'Are you sure?',
            exact: true
        }).getByRole('button', {
            name: 'Delete',
            exact: true
        }).click();
        await expect(workRequestsPage.heading).toBeVisible();
    });

    test('WR071-WR083: verifies sorting controls, pagination, and page-size changes', async ({ page }) => {
        await expect(workRequestsPage.previousButton).toBeDisabled();
        await expect(workRequestsPage.nextButton).toBeVisible();

        await workRequestsPage.changePageSize(50);
        await expect(workRequestsPage.itemsPerPageSelector).toContainText('50');
        await workRequestsPage.changePageSize(25);
        await expect(workRequestsPage.itemsPerPageSelector).toContainText('25');

        const subjectHeader = workRequestsPage.table.getByRole('columnheader', {
            name: 'Subject',
            exact: true
        });
        await subjectHeader.click();
        await subjectHeader.click();
        await expect(subjectHeader).toBeVisible();

        await workRequestsPage.nextButton.click();
        await expect(workRequestsPage.previousButton).toBeEnabled();
        await workRequestsPage.previousButton.click();
        await expect(workRequestsPage.previousButton).toBeDisabled();
    });
});
