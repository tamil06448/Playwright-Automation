class UsersPage {
    constructor(page) {
        this.page = page;
        this.heading = page.getByRole('heading', {
            name: 'Users & Teams',
            exact: true
        });
        this.usersTab = page.getByRole('tab', {
            name: 'Users',
            exact: true
        });
        this.teamsTab = page.getByRole('tab', {
            name: 'Teams',
            exact: true
        });
        this.teamsPanel = page.locator('[role="tabpanel"]').last();
        this.searchInput = page.getByPlaceholder('Search Users', {
            exact: true
        });
        this.addUserButton = page.getByRole('button', {
            name: 'User',
            exact: true
        });
        this.usersTable = page.getByRole('table').first();
        this.createDialog = page.getByRole('dialog', {
            name: 'Create New User',
            exact: true
        });
        this.editDialog = page.getByRole('dialog', {
            name: 'Update User',
            exact: true
        });
        this.editFirstNameInput = this.editDialog.getByLabel('First Name *', {
            exact: true
        });
        this.editLastNameInput = this.editDialog.getByLabel('Last Name *', {
            exact: true
        });
        this.editUserIdInput = this.editDialog.getByLabel('User ID *', {
            exact: true
        });
        this.firstNameInput = page.getByLabel('First Name *', {
            exact: true
        });
        this.lastNameInput = page.getByLabel('Last Name *', {
            exact: true
        });
        this.userIdInput = page.getByLabel('User ID *', {
            exact: true
        });
        this.passwordInput = page.getByLabel('Password *', {
            exact: true
        });
        this.phoneInput = page.getByLabel('Phone Number', {
            exact: true
        });
        this.roleSelector = page.getByRole('combobox').filter({
            hasText: 'Select role'
        });
        this.designationSelector = page.getByRole('combobox').filter({
            hasText: 'Select designation'
        });
        this.supervisorSelector = page.getByRole('combobox').filter({
            hasText: 'Select supervisor'
        });
        this.facilitiesSelector = page.getByRole('button', {
            name: 'Select Facilities',
            exact: true
        });
        this.createUserButton = page.getByRole('button', {
            name: 'Create User',
            exact: true
        });
        this.previousButton = page.getByRole('button', {
            name: 'Previous',
            exact: true
        });
        this.nextButton = page.getByRole('button', {
            name: 'Next',
            exact: true
        });
        this.pageSizeSelector = page.getByRole('combobox').last();
    }

    async navigateToUsers() {
        await this.page.getByRole('button', {
            name: 'Users',
            exact: true
        }).first().click();
        await this.heading.waitFor({ state: 'visible' });
        await this.usersTab.waitFor({ state: 'visible' });
        await this.usersTable.getByRole('row').nth(1).waitFor({
            state: 'visible'
        });
    }

    async searchUser(value) {
        await this.searchInput.fill(value);
    }

    async clearSearch() {
        await this.searchInput.clear();
    }

    async navigateToTeams() {
        await this.teamsTab.click();
        await this.teamsTab.waitFor({ state: 'visible' });
    }

    async navigateBackToUsers() {
        await this.usersTab.click();
        await this.usersTab.waitFor({ state: 'visible' });
        await this.usersTable.getByRole('row').first().waitFor({
            state: 'visible'
        });
    }

    async openCreateUser() {
        await this.addUserButton.click();
        await this.createDialog.waitFor({ state: 'visible' });
    }

    async cancelCreateUser() {
        await this.createDialog.getByRole('button', {
            name: 'Cancel',
            exact: true
        }).click();
    }

    async getFirstUserRow() {
        return this.usersTable.getByRole('row').nth(1);
    }

    async getFirstVisibleEmailLikeUserId() {
        const headers = await this.usersTable.getByRole('columnheader')
            .allTextContents();
        const userIdColumn = headers.findIndex(header =>
            header.trim().toLocaleLowerCase() === 'user id'
        );
        if (userIdColumn < 0) {
            return null;
        }

        const rows = await this.usersTable.locator('tbody tr').all();
        for (const row of rows) {
            const value = (await row.getByRole('cell').nth(userIdColumn).innerText())
                .trim();
            if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                return value;
            }
        }
        return null;
    }

    async openUserActions(row) {
        await row.getByRole('button').last().click();
    }

    async openEditUser(row) {
        await this.openUserActions(row);
        await this.page.getByRole('menuitem', {
            name: 'Edit User',
            exact: true
        }).click();
        await this.editDialog.waitFor({ state: 'visible' });
    }

    async cancelEditUser() {
        await this.editDialog.getByRole('button', {
            name: 'Cancel',
            exact: true
        }).click();
    }

    async changePageSize(size) {
        await this.pageSizeSelector.click();
        await this.page.getByRole('option', {
            name: String(size),
            exact: true
        }).click();
    }

    async getDataRowCount() {
        return this.usersTable.locator('tbody tr').count();
    }

    async getVisibleFirstNames() {
        return this.usersTable.getByRole('row').evaluateAll((rows) =>
            rows.slice(1).map((row) => row.querySelector('td')?.textContent.trim() || '')
        );
    }
}

module.exports = { UsersPage };
