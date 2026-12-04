const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/cmms/LoginPage');
const { UsersPage } = require('../../pages/cmms/UsersPage');
const testData = require('../../test-data/cmms/cmms-test-data');

test.describe('CMMS Users and Teams (read-only)', () => {
    test.describe.configure({ timeout: 90000 });

    let usersPage;

    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);
        usersPage = new UsersPage(page);
        await loginPage.navigate(testData.baseUrl);
        await loginPage.login(
            testData.credentials.email,
            testData.credentials.password
        );
        await expect(page.getByRole('heading', {
            name: 'Dashboard',
            exact: true
        })).toBeVisible({ timeout: 30000 });
        await usersPage.navigateToUsers();
    });

    test.afterEach(async ({ page }, testInfo) => {
        if (testInfo.status !== testInfo.expectedStatus) {
            await page.screenshot({
                path: testInfo.outputPath('users-failure.png'),
                fullPage: true
            });
        }
    });

    test('USR001-USR006: displays Users listing, total count, and columns', async () => {
        await expect(usersPage.heading).toBeVisible();
        await expect(usersPage.usersTab).toHaveAttribute('aria-selected', 'true');
        await expect(usersPage.usersTable).toBeVisible();

        for (const header of [
            'First Name',
            'Last Name',
            'Role',
            'Designation',
            'Facility',
            'User ID',
            'Contact',
            'Actions'
        ]) {
            await expect(usersPage.usersTable.getByRole('columnheader', {
                name: header,
                exact: true
            })).toBeVisible();
        }

        expect(await usersPage.getDataRowCount()).toBeGreaterThan(0);
        await expect(usersPage.page.getByText(/Showing \d+\s*-\s*\d+ of \d+/)).toBeVisible();
    });

    test('USR007-USR009: searches by a valid user name', async () => {
        const firstRow = await usersPage.getFirstUserRow();
        const firstName = (await firstRow.getByRole('cell').nth(0).innerText()).trim();
        await usersPage.searchUser(firstName);
        await expect(usersPage.searchInput).toHaveValue(firstName);
        await expect.poll(() => usersPage.getDataRowCount()).toBeGreaterThan(0);
        await expect(usersPage.usersTable.getByRole('row').filter({
            hasText: firstName
        }).first()).toBeVisible();
    });

    test('USR010: searches by partial user name', async () => {
        const firstRow = await usersPage.getFirstUserRow();
        const firstName = (await firstRow.getByRole('cell').nth(0).innerText()).trim();
        await usersPage.searchUser(firstName.slice(0, Math.min(3, firstName.length)));
        await expect.poll(() => usersPage.getDataRowCount()).toBeGreaterThan(0);
    });

    test('USR011: documents that the current user search does not match email-like User IDs', async () => {
        const headers = (await usersPage.usersTable.getByRole('columnheader')
            .allTextContents()).map(header => header.trim().toLocaleLowerCase());
        expect(headers).not.toContain('email');

        const emailLikeUserId = await usersPage.getFirstVisibleEmailLikeUserId();
        expect(emailLikeUserId,
            'A visible User ID must contain an email-like value to check the search limitation')
            .toBeTruthy();

        await usersPage.searchUser(emailLikeUserId);
        await expect(usersPage.searchInput).toHaveValue(emailLikeUserId);
        await expect.poll(() => usersPage.getDataRowCount()).toBe(0);
        await expect(usersPage.page.getByText('Showing 0 - 0 of 0', {
            exact: true
        })).toBeVisible();

        await usersPage.searchInput.press('Enter');
        await expect.poll(() => usersPage.getDataRowCount()).toBe(0);
        await usersPage.clearSearch();
        await expect.poll(() => usersPage.getDataRowCount()).toBeGreaterThan(0);
    });

    test('USR012-USR013: handles invalid and empty search', async () => {
        await usersPage.searchUser(testData.workRequests.search.invalid);
        await expect(usersPage.searchInput).toHaveValue(
            testData.workRequests.search.invalid
        );
        await expect(usersPage.usersTable.locator('tbody tr')).toHaveCount(0);
        await expect(usersPage.page.getByText('Showing 0 - 0 of 0', {
            exact: true
        })).toBeVisible();

        await usersPage.clearSearch();
        await expect.poll(() => usersPage.getDataRowCount()).toBeGreaterThan(0);
    });

    test('USR014-USR019: navigates between Users and Teams without leaving the module', async () => {
        await expect(usersPage.usersTab).toBeVisible();
        await expect(usersPage.teamsTab).toBeVisible();
        await usersPage.navigateToTeams();
        await expect(usersPage.teamsTab).toHaveAttribute('aria-selected', 'true');
        await expect(usersPage.heading).toBeVisible();
        expect(await usersPage.teamsPanel.getByRole('heading', {
            level: 3
        }).count()).toBeGreaterThan(0);

        await usersPage.navigateBackToUsers();
        await expect(usersPage.usersTab).toHaveAttribute('aria-selected', 'true');
        await expect(usersPage.usersTable).toBeVisible();
        expect(await usersPage.getDataRowCount()).toBeGreaterThan(0);
    });

    test('USR020-USR042: inspects Create User fields and empty validation without saving', async () => {
        const initialRows = await usersPage.getDataRowCount();
        await expect(usersPage.addUserButton).toBeVisible();
        await expect(usersPage.addUserButton).toBeEnabled();
        await usersPage.openCreateUser();

        for (const field of [
            usersPage.firstNameInput,
            usersPage.lastNameInput,
            usersPage.userIdInput,
            usersPage.passwordInput,
            usersPage.phoneInput
        ]) {
            await expect(field).toBeVisible();
            await expect(field).toHaveAttribute('required', '');
        }
        await expect(usersPage.firstNameInput).toHaveAttribute('placeholder', 'Enter first name');
        await expect(usersPage.lastNameInput).toHaveAttribute('placeholder', 'Enter last name');
        await expect(usersPage.userIdInput).toHaveAttribute('type', 'email');
        await expect(usersPage.passwordInput).toHaveAttribute('type', 'password');
        await expect(usersPage.phoneInput).toHaveAttribute('type', 'tel');
        for (const field of [
            usersPage.userIdInput,
            usersPage.passwordInput,
            usersPage.phoneInput
        ]) {
            await expect(field).toHaveAttribute('placeholder', /.+/);
        }

        for (const fieldLabel of [
            'Role *',
            'Designation *',
            'Report To',
            'Facility'
        ]) {
            await expect(usersPage.createDialog.getByText(fieldLabel, {
                exact: true
            })).toBeVisible();
        }

        await usersPage.roleSelector.click();
        for (const role of ['Manager', 'Engineer', 'Requester']) {
            await expect(usersPage.page.getByRole('option', {
                name: role,
                exact: true
            })).toBeVisible();
        }
        await usersPage.page.keyboard.press('Escape');

        for (const selector of [
            usersPage.designationSelector,
            usersPage.supervisorSelector
        ]) {
            await selector.click();
            expect(await usersPage.page.getByRole('option').count()).toBeGreaterThan(0);
            await usersPage.page.keyboard.press('Escape');
        }

        await usersPage.facilitiesSelector.click();
        expect(await usersPage.page.getByRole('option').count()).toBeGreaterThan(0);
        await usersPage.page.keyboard.press('Escape');

        await expect(usersPage.createUserButton).toBeEnabled();
        await usersPage.createUserButton.click();
        const emptyValidity = await usersPage.createDialog.evaluate((dialog) =>
            Array.from(dialog.querySelectorAll('input[required]')).filter(
                (input) => input.validity.valueMissing
            ).length
        );
        expect(emptyValidity).toBeGreaterThan(0);

        await usersPage.userIdInput.fill('invalid-email');
        expect(await usersPage.userIdInput.evaluate(
            (input) => input.validity.typeMismatch
        )).toBe(true);

        await usersPage.cancelCreateUser();
        await expect(usersPage.createDialog).not.toBeVisible();
        await expect.poll(() => usersPage.getDataRowCount()).toBe(initialRows);
    });

    test('USR043-USR046: reports available user actions and confirms View is not offered', async () => {
        const firstRow = await usersPage.getFirstUserRow();
        await usersPage.openUserActions(firstRow);
        const menu = usersPage.page.getByRole('menu');
        await expect(menu.getByRole('menuitem', {
            name: 'Edit User',
            exact: true
        })).toBeVisible();
        await expect(menu.getByRole('menuitem', {
            name: 'Reset Password',
            exact: true
        })).toBeVisible();
        await expect(menu.getByRole('menuitem', {
            name: 'View',
            exact: true
        })).toHaveCount(0);
        await usersPage.page.keyboard.press('Escape');
    });

    test('USR050-USR053: opens Edit User for inspection and cancels without saving', async () => {
        const row = await usersPage.getFirstUserRow();
        const initialName = (await row.innerText()).trim();
        const rowValues = await row.getByRole('cell').allTextContents();
        const expectedValues = {
            firstName: rowValues[0].trim(),
            lastName: rowValues[1].trim(),
            role: rowValues[2].trim(),
            designation: rowValues[3].trim(),
            userId: rowValues[5].trim()
        };
        await usersPage.openEditUser(row);

        for (const label of [
            'First Name *',
            'Last Name *',
            'User ID *',
            'Phone Number',
            'Role *',
            'Designation *',
            'Report To',
            'Facility'
        ]) {
            await expect(usersPage.editDialog.getByText(label, {
                exact: true
            })).toBeVisible();
        }
        await expect(usersPage.editUserIdInput).toBeDisabled();
        await expect(usersPage.editDialog.getByRole('button', {
            name: 'Update User',
            exact: true
        })).toBeVisible();

        if (expectedValues.firstName) {
            await expect(usersPage.editFirstNameInput).toHaveValue(
                expectedValues.firstName
            );
        }
        if (expectedValues.lastName) {
            await expect(usersPage.editLastNameInput).toHaveValue(
                expectedValues.lastName
            );
        }
        if (expectedValues.userId) {
            await expect(usersPage.editUserIdInput).toHaveValue(
                expectedValues.userId
            );
        }

        const editDropdowns = usersPage.editDialog.getByRole('combobox');
        const roleValue = (await editDropdowns.nth(0).innerText()).trim();
        if (roleValue !== 'Select role') {
            expect(roleValue).toBe(expectedValues.role);
        }
        const designationValue = (await editDropdowns.nth(1).innerText()).trim();
        if (designationValue !== 'Select designation') {
            expect(designationValue.toLocaleLowerCase()).toBe(
                expectedValues.designation.toLocaleLowerCase()
            );
        }

        await usersPage.cancelEditUser();
        await expect(usersPage.editDialog).not.toBeVisible();
        const rowAfterCancel = await usersPage.getFirstUserRow();
        expect((await rowAfterCancel.innerText()).trim() === initialName).toBe(true);
    });

    test('USR060-USR062: documents that the First Name column is not sortable', async () => {
        await usersPage.changePageSize(50);
        await expect(usersPage.pageSizeSelector).toContainText('50');
        const paginationText = await usersPage.page.getByText(
            /Showing \d+\s*-\s*\d+ of \d+/
        ).innerText();
        const [, visibleEnd, totalRows] = paginationText.match(
            /Showing \d+\s*-\s*(\d+) of (\d+)/
        );
        expect(Number(visibleEnd)).toBe(Number(totalRows));

        const header = usersPage.usersTable.getByRole('columnheader', {
            name: 'First Name',
            exact: true
        });
        const sortAffordance = await header.evaluate(element => ({
            ariaSort: element.getAttribute('aria-sort'),
            nestedControls: element.querySelectorAll('button,[role="button"]').length,
            icons: element.querySelectorAll('svg').length,
            cursor: getComputedStyle(element).cursor
        }));
        expect(sortAffordance.ariaSort).toBeNull();
        expect(sortAffordance.nestedControls).toBe(0);
        expect(sortAffordance.icons).toBe(0);
        expect(sortAffordance.cursor).not.toBe('pointer');

        const initialNames = await usersPage.getVisibleFirstNames();
        await header.click();
        await expect.poll(() => usersPage.getVisibleFirstNames())
            .toEqual(initialNames);
        await header.click();
        await expect.poll(() => usersPage.getVisibleFirstNames())
            .toEqual(initialNames);
    });

    test('USR063-USR072: verifies page size, pagination and scroll dimensions', async () => {
        await expect(usersPage.previousButton).toBeDisabled();
        await usersPage.pageSizeSelector.click();
        for (const size of ['25', '50', '75', '100']) {
            await expect(usersPage.page.getByRole('option', {
                name: size,
                exact: true
            })).toBeVisible();
        }
        await usersPage.page.keyboard.press('Escape');

        await usersPage.changePageSize(50);
        await expect.poll(() => usersPage.getDataRowCount()).toBeGreaterThan(0);
        await expect(usersPage.nextButton).toBeDisabled();

        await usersPage.changePageSize(25);
        await expect.poll(() => usersPage.getDataRowCount()).toBe(25);
        await expect(usersPage.nextButton).toBeEnabled();
        await usersPage.nextButton.click();
        await expect(usersPage.previousButton).toBeEnabled();
        await expect(usersPage.nextButton).toBeDisabled();
        await usersPage.previousButton.click();
        await expect(usersPage.previousButton).toBeDisabled();

        const scrollResult = await usersPage.usersTable.evaluate((table) => {
            const ancestors = [];
            for (let element = table; element; element = element.parentElement) {
                ancestors.push(element);
            }

            const root = document.scrollingElement;
            const verticalContainer = [root, ...ancestors].find(
                (element) => element.scrollHeight > element.clientHeight
            );
            let verticalScrolled = false;
            if (verticalContainer) {
                const originalTop = verticalContainer.scrollTop;
                verticalContainer.scrollTop = verticalContainer.scrollHeight;
                verticalScrolled = verticalContainer.scrollTop > originalTop;
                verticalContainer.scrollTop = originalTop;
            }

            const horizontalContainer = ancestors.find(
                (element) => element.scrollWidth > element.clientWidth
            );
            let horizontalScrolled = false;
            if (horizontalContainer) {
                const originalLeft = horizontalContainer.scrollLeft;
                horizontalContainer.scrollLeft = horizontalContainer.scrollWidth;
                horizontalScrolled = horizontalContainer.scrollLeft > originalLeft;
                horizontalContainer.scrollLeft = originalLeft;
            }

            return {
                verticalScrollable: Boolean(verticalContainer),
                verticalScrolled,
                horizontalScrollable: Boolean(horizontalContainer),
                horizontalScrolled
            };
        });
        expect(scrollResult.verticalScrolled).toBe(scrollResult.verticalScrollable);
        expect(scrollResult.horizontalScrolled).toBe(scrollResult.horizontalScrollable);
    });
});
