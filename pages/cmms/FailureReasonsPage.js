class FailureReasonsPage {
    constructor(page) {
        this.page = page;
        this.heading = page.getByRole('heading', {
            name: 'Failure Reasons',
            exact: true
        });
        this.description = page.getByText(
            'Manage breakdown failure reasons',
            { exact: true }
        ).last();
        this.addButton = page.getByRole('button', {
            name: 'Add',
            exact: true
        });
        this.failureCodeInput = page.getByPlaceholder(
            'Enter a new failure code reason',
            { exact: true }
        );
        this.searchInput = page.getByPlaceholder(
            'Search failure codes',
            { exact: true }
        );
        this.importButton = page.getByRole('button', {
            name: 'Import CSV',
            exact: true
        });
        this.table = page.getByRole('table');
        this.previousButton = page.getByRole('button', {
            name: 'Previous',
            exact: true
        });
        this.nextButton = page.getByRole('button', {
            name: 'Next',
            exact: true
        });
        this.pageSizeSelector = page.locator('button[role="combobox"]').filter({
            hasText: /25|50|75|100/
        }).last();
    }

    async navigateToFailureReasons() {
        await this.page.getByRole('button', {
            name: 'Settings',
            exact: true
        }).first().click();
        await this.page.getByRole('heading', {
            name: 'Failure Reasons',
            exact: true
        }).click();
        await this.heading.waitFor({ state: 'visible' });
    }

    async search(value) {
        await this.searchInput.fill(value);
    }

    async clearSearch() {
        await this.searchInput.clear();
    }

    async getDataRowCount() {
        return this.table.locator('tbody tr').count();
    }

    async getFirstFailureCode() {
        const row = this.table.locator('tbody tr').first();
        await row.waitFor({ state: 'visible' });
        return (await row.getByRole('cell').nth(1).innerText()).trim();
    }

    async openPageSizeOptions() {
        await this.pageSizeSelector.click();
        return this.page.getByRole('option');
    }

    async changePageSize(size) {
        await this.pageSizeSelector.click();
        await this.page.getByRole('option', {
            name: String(size),
            exact: true
        }).click();
    }

    async clearUnsavedFailureCode() {
        await this.failureCodeInput.fill('');
    }

    async navigateBackToSettings() {
        await this.page.getByRole('button', {
            name: 'Settings',
            exact: true
        }).first().click();
        await this.page.getByRole('heading', {
            name: 'Settings',
            exact: true
        }).waitFor({ state: 'visible' });
    }
}

module.exports = { FailureReasonsPage };
