class BillOfMaterialsPage {
    constructor(page) {
        this.page = page;
        this.heading = page.getByRole('heading', {
            name: /^Bill of Materials \(\d+ records\)$/
        });
        this.description = page.getByText('Manage bill of Material', {
            exact: true
        });
        this.searchButton = page.locator('button:has(svg.lucide-search)').first();
        this.searchInput = page.getByRole('searchbox');
        this.filterButton = page.locator('button:has(svg.lucide-filter)').first();
        this.chooseColumnsButton = page.locator(
            'button:has(svg.lucide-columns2)'
        ).first();
        this.filtersHeading = page.getByRole('heading', {
            name: 'Filters',
            exact: true
        });
        this.chooseColumnsHeading = page.getByRole('heading', {
            name: 'Choose Columns',
            exact: true
        });
        this.createButton = page.getByRole('button', {
            name: 'Bill Of Material',
            exact: true
        });
        this.createDialog = page.getByRole('dialog', {
            name: 'Create New Bill of Material',
            exact: true
        });
        this.nameInput = page.getByLabel('* Name', { exact: true });
        this.quantityInput = page.getByRole('spinbutton', {
            name: '* Quantity',
            exact: true
        });
        this.assetCombobox = this.createDialog.getByRole('combobox').nth(0);
        this.partCombobox = this.createDialog.getByRole('combobox').nth(1);
        this.addPartButton = page.getByRole('button', {
            name: 'Add Part',
            exact: true
        });
        this.saveButton = page.getByRole('button', {
            name: 'Save',
            exact: true
        });
        this.cancelButton = page.getByRole('button', {
            name: 'Cancel',
            exact: true
        });
        this.editDialog = page.getByRole('dialog', {
            name: 'Edit Bill of Material',
            exact: true
        });
        this.updateButton = page.getByRole('button', {
            name: 'Update',
            exact: true
        });
        this.table = page.getByRole('table');
        this.itemsPerPageSelector = page.getByRole('combobox').filter({
            hasText: /^(25|50|75|100)$/
        }).last();
        this.previousButton = page.getByRole('button', {
            name: 'Previous',
            exact: true
        });
        this.nextButton = page.getByRole('button', {
            name: 'Next',
            exact: true
        });
    }

    async navigateToBillOfMaterials() {
        await this.page.keyboard.press('Escape');
        await this.page.keyboard.press('Escape');
        await this.page.keyboard.press('Escape');
        await this.page.getByRole('button', {
            name: 'Bill of Material',
            exact: true
        }).first().click({ force: true });
        await this.heading.waitFor({ state: 'visible' });
        await this.table.waitFor({ state: 'visible' });
    }

    async openSearch() {
        if (!(await this.searchInput.isVisible().catch(() => false))) {
            await this.searchButton.click({ force: true });
        }
        await this.searchInput.waitFor({ state: 'visible' });
    }

    async search(query) {
        await this.openSearch();
        await this.searchInput.fill(query);
    }

    async clearSearch() {
        await this.openSearch();
        await this.searchInput.clear();
    }

    async openFilters() {
        if (await this.filtersHeading.isVisible().catch(() => false)) {
            return;
        }
        await this.filterButton.click();
        await this.filtersHeading.waitFor({ state: 'visible' });
    }

    async openChooseColumns() {
        await this.chooseColumnsButton.click();
        await this.chooseColumnsHeading.waitFor({ state: 'visible' });
    }

    async openCreateForm() {
        await this.createButton.click();
        await this.createDialog.waitFor({ state: 'visible' });
    }

    async cancelCreate() {
        await this.cancelButton.click();
    }

    async fillCreateForm(data) {
        await this.openCreateForm();
        await this.nameInput.fill(data.name);
        await this.assetCombobox.click();
        await this.page.getByRole('option', {
            name: data.assetName,
            exact: true
        }).click({ force: true });
        await this.partCombobox.click();
        await this.page.getByRole('option', {
            name: data.partName,
            exact: true
        }).click({ force: true });
        await this.quantityInput.fill(String(data.quantity));
        await this.addPartButton.click();
    }

    async createBillOfMaterials(data) {
        await this.fillCreateForm(data);
        await this.saveButton.click();
    }

    async openFirstActions() {
        const firstDataRow = this.table.getByRole('row').nth(1);
        await firstDataRow.getByRole('button').last().click();
    }

    async changePageSize(size) {
        await this.itemsPerPageSelector.click();
        await this.page.getByRole('option', {
            name: String(size),
            exact: true
        }).click();
    }
}

module.exports = { BillOfMaterialsPage };
