const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/cmms/LoginPage');
const { FacilitiesPage } = require('../../pages/cmms/FacilitiesPage');
const testData = require('../../test-data/cmms/cmms-test-data');

test.describe('CMMS Facilities (read-only)', () => {
    test.describe.configure({ timeout: 90000 });

    let facilitiesPage;

    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);
        facilitiesPage = new FacilitiesPage(page);
        await loginPage.navigate(testData.baseUrl);
        await loginPage.login(
            testData.credentials.email,
            testData.credentials.password
        );
        await expect(page.getByRole('heading', {
            name: 'Dashboard',
            exact: true
        })).toBeVisible({ timeout: 30000 });
        await facilitiesPage.navigateToFacilities();
    });

    test.afterEach(async ({ page }, testInfo) => {
        if (testInfo.status !== testInfo.expectedStatus) {
            await page.screenshot({
                path: testInfo.outputPath('facilities-failure.png'),
                fullPage: true
            });
        }
    });

    test('FAC001-FAC008: verifies Facilities card view and records', async () => {
        await expect(facilitiesPage.heading).toBeVisible();
        await expect(facilitiesPage.page.getByText(
            'Manage your facilities and their shift schedules',
            { exact: true }
        )).toBeVisible();
        await expect.poll(() => facilitiesPage.getFacilityCardCount(), {
            timeout: 30000
        }).toBeGreaterThan(0);
        await expect(facilitiesPage.facilityCards.first()).toBeVisible();
        await facilitiesPage.getLastFacilityCard().scrollIntoViewIfNeeded();
        await expect(facilitiesPage.getLastFacilityCard()).toBeVisible();
    });

    test('FAC009-FAC017: inspects Add Facility fields and validation safely', async () => {
        await expect(facilitiesPage.addFacilityButton).toBeVisible();
        await expect(facilitiesPage.addFacilityButton).toBeEnabled();

        await expect.poll(() => facilitiesPage.getFacilityCardCount(), {
            timeout: 30000
        }).toBeGreaterThan(0);
        const initialCount = await facilitiesPage.getFacilityCardCount();
        await facilitiesPage.openAddFacility();
        await expect(facilitiesPage.addDialog).toBeVisible();

        await expect(facilitiesPage.addDialog.getByText(
            'Facility Name *',
            { exact: true }
        ).first()).toBeVisible();
        await expect(facilitiesPage.addDialog.getByText(
            'GPS Location',
            { exact: true }
        ).first()).toBeVisible();
        await expect(facilitiesPage.addDialog.getByText(
            'Shift Type',
            { exact: true }
        ).first()).toBeVisible();
        await expect(facilitiesPage.addDialog.getByText(
            'Start Time',
            { exact: true }
        ).first()).toBeVisible();
        await expect(facilitiesPage.addDialog.getByText(
            'End Time',
            { exact: true }
        ).first()).toBeVisible();
        await expect(facilitiesPage.addDialog.getByText(
            'Start Date',
            { exact: true }
        ).first()).toBeVisible();

        await expect(facilitiesPage.facilityNameInput).toHaveAttribute(
            'placeholder',
            'Enter facility name'
        );
        await expect(facilitiesPage.gpsLocationInput).toHaveAttribute(
            'placeholder',
            'Enter GPS coordinates'
        );
        await expect(facilitiesPage.facilityNameInput).toBeVisible();

        await facilitiesPage.enterTemporaryAddValues();
        await expect(facilitiesPage.saveButton).toBeEnabled();

        await facilitiesPage.shiftSelector.click();
        for (const shiftName of [
            'A',
            'B',
            'C',
            '1 st Shift',
            '2 st Shift',
            '3 st Shift',
            'General Shift'
        ]) {
            await expect(facilitiesPage.page.getByRole('option', {
                name: shiftName,
                exact: true
            })).toBeVisible();
        }
        await facilitiesPage.page.keyboard.press('Escape');

        await facilitiesPage.cancelAddFacility();
        await expect(facilitiesPage.addDialog).not.toBeVisible();
        expect(await facilitiesPage.getFacilityCardCount()).toBe(initialCount);
    });

    test('FAC018-FAC020: verifies Edit and Delete menu options', async () => {
        await expect.poll(() => facilitiesPage.getFacilityCardCount(), {
            timeout: 30000
        }).toBeGreaterThan(0);
        const card = facilitiesPage.facilityCards.filter({
            hasText: 'Customer-A-Fac-1'
        }).first();
        await facilitiesPage.openActions(card);

        await expect(facilitiesPage.page.getByRole('menuitem', {
            name: 'Edit',
            exact: true
        })).toBeVisible();
        await expect(facilitiesPage.page.getByRole('menu').getByText(
            'Delete',
            { exact: true }
        )).toBeVisible();
        await facilitiesPage.page.keyboard.press('Escape');
    });

    test('FAC021-FAC029: inspects Edit Facility and cancels without updating', async () => {
        await expect.poll(() => facilitiesPage.getFacilityCardCount(), {
            timeout: 30000
        }).toBeGreaterThan(0);
        const card = facilitiesPage.facilityCards.filter({
            hasText: 'Customer-A-Fac-1'
        }).first();
        const originalText = (await card.innerText()).trim();
        await facilitiesPage.openEditFacility(card);

        await expect(facilitiesPage.editDialog.getByText(
            'Facility Name *',
            { exact: true }
        ).first()).toBeVisible();
        await expect(facilitiesPage.editDialog.getByPlaceholder(
            'Enter facility name',
            { exact: true }
        ).first()).toHaveValue('Customer-A-Fac-1');
        await expect(facilitiesPage.editDialog.getByPlaceholder(
            'Enter GPS coordinates',
            { exact: true }
        ).first()).toHaveValue('9.91793, 78.152758');
        await expect(facilitiesPage.editDialog.getByRole('button', {
            name: 'Cancel',
            exact: true
        })).toBeVisible();
        await expect(facilitiesPage.editDialog.getByRole('button', {
            name: 'Update',
            exact: true
        })).toBeVisible();

        await facilitiesPage.cancelEditFacility();
        await expect(facilitiesPage.editDialog).not.toBeVisible();
        expect((await card.innerText()).trim()).toBe(originalText);
    });

    test('FAC030-FAC036: reports Delete action behavior without confirming deletion', async () => {
        await expect.poll(() => facilitiesPage.getFacilityCardCount(), {
            timeout: 30000
        }).toBeGreaterThan(0);
        const card = facilitiesPage.facilityCards.filter({
            hasText: 'Customer-A-Fac-1'
        }).first();
        const originalText = (await card.innerText()).trim();

        await facilitiesPage.openDeleteAction(card);
        await expect(card).toBeVisible();
        expect((await card.innerText()).trim()).toBe(originalText);

        await expect(facilitiesPage.page.getByRole('dialog')).toHaveCount(0);
    });

    test('FAC037-FAC040: verifies vertical scrolling and browser back navigation', async () => {
        await expect.poll(() => facilitiesPage.getFacilityCardCount(), {
            timeout: 30000
        }).toBeGreaterThan(0);

        const scrollBefore = await facilitiesPage.page.evaluate(
            () => document.scrollingElement.scrollTop
        );
        await facilitiesPage.getLastFacilityCard().scrollIntoViewIfNeeded();
        await expect(facilitiesPage.getLastFacilityCard()).toBeVisible();

        const scrollAfter = await facilitiesPage.page.evaluate(
            () => document.scrollingElement.scrollTop
        );
        expect(scrollAfter).toBeGreaterThanOrEqual(scrollBefore);

        await facilitiesPage.navigateBackToSettings();
        await expect(facilitiesPage.heading).toBeVisible();
        await facilitiesPage.page.getByRole('button', {
            name: 'Settings',
            exact: true
        }).first().click();
        await expect(facilitiesPage.page.getByRole('heading', {
            name: 'Settings',
            exact: true
        })).toBeVisible();
    });
});
