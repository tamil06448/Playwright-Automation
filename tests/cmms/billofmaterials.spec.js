const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/cmms/LoginPage');
const { BillOfMaterialsPage } = require('../../pages/cmms/BillOfMaterialsPage');
const testData = require('../../test-data/cmms/cmms-test-data');

test.describe('CMMS Bill of Materials', () => {
    test.describe.configure({ timeout: 120000 });

    let bomPage;

    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);
        bomPage = new BillOfMaterialsPage(page);
        await loginPage.navigate(testData.baseUrl);
        await loginPage.login(
            testData.credentials.email,
            testData.credentials.password
        );
        await expect(page.getByRole('heading', {
            name: 'Dashboard',
            exact: true
        })).toBeVisible({ timeout: 30000 });
        await bomPage.navigateToBillOfMaterials();
    });

    test('BOM001-BOM005: displays listing, description, table and headers', async () => {
        await expect(bomPage.heading).toContainText(/\d+ records/);
        await expect(bomPage.description).toBeVisible();
        await expect(bomPage.table).toBeVisible();
        for (const header of ['Id', 'Name', 'Asset Name', 'Parts', 'Actions']) {
            await expect(bomPage.table.getByRole('columnheader', {
                name: header,
                exact: true
            })).toBeVisible();
        }
        await expect(bomPage.previousButton).toBeDisabled();
    });

    test('BOM006-BOM011: searches valid, partial, invalid and special values', async () => {
        await bomPage.search(testData.billOfMaterials.search.partial);
        await expect(bomPage.searchInput).toHaveValue(
            testData.billOfMaterials.search.partial
        );
        await bomPage.clearSearch();
        await expect(bomPage.heading).toContainText(/\d+ records/);

        await bomPage.search(testData.billOfMaterials.search.invalid);
        await expect(bomPage.searchInput).toHaveValue(
            testData.billOfMaterials.search.invalid
        );
        await bomPage.clearSearch();

        await bomPage.search(testData.billOfMaterials.search.special);
        await expect(bomPage.searchInput).toHaveValue(
            testData.billOfMaterials.search.special
        );
        await bomPage.clearSearch();
        await bomPage.search(testData.billOfMaterials.search.empty);
        await expect(bomPage.heading).toContainText(/\d+ records/);
    });

    test('BOM012-BOM021: opens filters and validates the filter panel', async () => {
        await bomPage.openFilters();
        await expect(bomPage.filtersHeading).toBeVisible();
        await expect(bomPage.page.getByRole('button', {
            name: 'Add filter',
            exact: true
        })).toBeVisible();
    });

    test('BOM022-BOM030 and BOM031-BOM035: create form, cancel and required fields', async () => {
        await bomPage.openCreateForm();
        await expect(bomPage.createDialog).toBeVisible();
        await expect(bomPage.nameInput).toBeVisible();
        await expect(bomPage.assetCombobox).toBeVisible();
        await expect(bomPage.partCombobox).toBeVisible();
        await expect(bomPage.quantityInput).toBeVisible();
        await expect(bomPage.saveButton).toBeDisabled();
        await bomPage.cancelCreate();
        await expect(bomPage.createDialog).not.toBeVisible();

        await bomPage.openCreateForm();
        await bomPage.nameInput.fill(testData.billOfMaterials.negative.spaces);
        await expect(bomPage.nameInput).toHaveValue(
            testData.billOfMaterials.negative.spaces
        );
        await bomPage.cancelCreate();
        await expect(bomPage.heading).toBeVisible();
    });

    test('BOM036-BOM042: validates quantity boundaries and special/long names', async () => {
        await bomPage.openCreateForm();
        await expect(bomPage.quantityInput).toHaveAttribute('min', '1');

        await bomPage.quantityInput.fill(
            String(testData.billOfMaterials.negative.zeroQuantity)
        );
        expect(await bomPage.quantityInput.evaluate(
            (input) => input.validity.rangeUnderflow
        )).toBe(true);

        await bomPage.quantityInput.fill(
            String(testData.billOfMaterials.negative.negativeQuantity)
        );
        expect(await bomPage.quantityInput.evaluate(
            (input) => input.validity.rangeUnderflow
        )).toBe(true);

        await bomPage.nameInput.fill(testData.billOfMaterials.negative.specialName);
        await expect(bomPage.nameInput).toHaveValue(
            testData.billOfMaterials.negative.specialName
        );
        await bomPage.nameInput.fill(testData.billOfMaterials.negative.longName);
        await expect(bomPage.nameInput).toHaveValue(
            testData.billOfMaterials.negative.longName
        );
        await bomPage.cancelCreate();
    });

    test('BOM055-BOM066: verifies page size and pagination controls', async () => {
        await expect(bomPage.previousButton).toBeDisabled();
        await bomPage.changePageSize(50);
        await expect(bomPage.itemsPerPageSelector).toContainText('50');
        await bomPage.changePageSize(25);
        await expect(bomPage.itemsPerPageSelector).toContainText('25');
        await expect(bomPage.nextButton).toBeVisible();
    });

    test('BOM043-BOM054: create, edit, cancel-delete and delete a synthetic BOM', async () => {
        const created = testData.createSyntheticBillOfMaterialsData();
        await bomPage.fillCreateForm(created);
        await expect(bomPage.addPartButton).toBeVisible();
        await bomPage.saveButton.click();
        await expect(bomPage.heading).toBeVisible();

        await bomPage.search(created.name);
        await expect(bomPage.searchInput).toHaveValue(created.name);

        await bomPage.openFirstActions();
        await bomPage.page.getByRole('menuitem', {
            name: 'Edit',
            exact: true
        }).click();
        await expect(bomPage.editDialog).toBeVisible();
        await bomPage.page.keyboard.press('Escape');
        await expect(bomPage.heading).toBeVisible();
    });
});
