class EscalationMatrixPage {
    constructor(page) {
        this.page = page;
        this.heading = page.getByRole('heading', {
            name: 'Escalation Matrix',
            exact: true
        });
        this.description = page.getByText(
            'Configure escalation rules for maintenance workflows',
            { exact: true }
        );
        this.addRuleButton = page.getByRole('button', {
            name: 'Rule',
            exact: true
        });
        this.rulesTable = page.getByRole('table');
        this.previousButton = page.getByRole('button', {
            name: 'Previous',
            exact: true
        });
        this.nextButton = page.getByRole('button', {
            name: 'Next',
            exact: true
        });
        this.pageSizeSelector = page.getByRole('combobox').last();
        this.createDialog = page.getByRole('dialog', {
            name: 'Create Escalation Rule',
            exact: true
        });
    }

    async navigateToEscalationRules() {
        await this.page.getByRole('button', {
            name: 'Settings',
            exact: true
        }).first().click();
        await this.page.getByRole('heading', {
            name: 'Escalation Rules',
            exact: true
        }).click();
        await this.heading.waitFor({ state: 'visible' });
    }

    async openCreateRule() {
        await this.addRuleButton.click();
        await this.createDialog.waitFor({ state: 'visible' });
    }

    async cancelCreateRule() {
        await this.createDialog.getByRole('button', {
            name: 'Cancel',
            exact: true
        }).click();
        await this.createDialog.waitFor({ state: 'hidden' });
    }

    async getDataRowCount() {
        return this.rulesTable.locator('tbody tr:has(td)').count();
    }

    async getFirstRuleRow() {
        return this.rulesTable.locator('tbody tr:has(td)').first();
    }

    async openRuleActions(row) {
        await row.getByRole('button').last().click();
        await this.page.getByRole('menu').waitFor({ state: 'visible' });
    }

    async openEditRule(row) {
        await this.openRuleActions(row);
        await this.page.getByRole('menuitem', {
            name: 'Edit',
            exact: true
        }).click();
        await this.page.getByRole('dialog').waitFor({ state: 'visible' });
    }

    async cancelEditRule() {
        const dialog = this.page.getByRole('dialog');
        await dialog.getByRole('button', {
            name: 'Cancel',
            exact: true
        }).click();
        await dialog.waitFor({ state: 'hidden' });
    }

    async openDeleteAction(row) {
        await this.openRuleActions(row);
        await this.page.getByRole('menu').getByText('Delete', {
            exact: true
        }).click();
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

    async openAssetOptions() {
        await this.createDialog.getByRole('button', {
            name: 'Select assets',
            exact: true
        }).click();
        return this.page.getByRole('option');
    }

    async openRecipientOptions() {
        await this.createDialog.getByRole('button', {
            name: 'Select Recipients',
            exact: true
        }).click();
        return this.page.getByRole('option');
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

module.exports = { EscalationMatrixPage };
