class WorkRequestsPage {
    constructor(page) {
        this.page = page;
        this.heading = page.getByRole('heading', {
            name: /^Work Requests \(\d+ records\)$/
        });
        this.activeCheckbox = page.getByRole('checkbox', { name: 'Active' });
        this.myTeamCheckbox = page.getByRole('checkbox', { name: 'My Team' });
        this.searchButton = page.locator('button:has(svg.lucide-search)').first();
        this.searchInput = page.getByRole('searchbox', {
            name: 'Search work requests...'
        });
        this.filterButton = page.locator('button:has(svg.lucide-filter)').first();
        this.chooseColumnsButton = page.locator(
            'button:has(svg.lucide-columns2)'
        ).first();
        this.filtersHeading = page.getByRole('heading', {
            name: 'Filters',
            exact: true
        });
        this.addFilterButton = page.getByRole('button', {
            name: 'Add filter',
            exact: true
        });
        this.chooseColumnsHeading = page.getByRole('heading', {
            name: 'Choose Columns',
            exact: true
        });
        this.createButton = page.getByRole('button', {
            name: 'Work Request',
            exact: true
        });
        this.createHeading = page.getByRole('button', {
            name: 'Create Work Request',
            exact: true
        });
        this.subjectInput = page.getByLabel('Subject*', { exact: true });
        this.assetCategoryButton = page.getByRole('button', {
            name: 'Select Asset Category',
            exact: true
        });
        this.assetButton = page.getByRole('button', {
            name: 'Select asset',
            exact: true
        });
        this.priorityCombobox = page.getByRole('combobox').filter({
            hasText: 'Select priority'
        });
        this.categoryCombobox = page.getByRole('combobox').filter({
            hasText: 'Select category'
        });
        this.descriptionInput = page.getByLabel('Description', {
            exact: true
        });
        this.teamButton = page.getByText('Teams*', { exact: true })
            .locator('..')
            .getByRole('button');
        this.cancelButton = page.getByRole('button', {
            name: 'Cancel',
            exact: true
        });
        this.submitButton = page.getByRole('button', {
            name: 'Submit Request',
            exact: true
        });
        this.updateButton = page.getByRole('button', {
            name: 'Update Request',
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

    async navigateToWorkRequests() {
        const cancelDrawer = this.page.getByRole('button', {
            name: 'Cancel',
            exact: true
        });
        if (await cancelDrawer.isVisible().catch(() => false)) {
            await cancelDrawer.click();
        }
        await this.page.getByRole('button', {
            name: 'Work Requests',
            exact: true
        }).first().click({ force: true });
        await this.heading.waitFor({ state: 'visible' });
        await this.table.waitFor({ state: 'visible' });
    }

    async setActiveFilter(selected) {
        if ((await this.activeCheckbox.isChecked()) !== selected) {
            await this.activeCheckbox.setChecked(selected);
        }
    }

    async setMyTeamFilter(selected) {
        if ((await this.myTeamCheckbox.isChecked()) !== selected) {
            await this.myTeamCheckbox.setChecked(selected);
        }
    }

    async resetCheckboxFilters() {
        await this.setActiveFilter(false);
        await this.setMyTeamFilter(false);
    }

    async openSearch() {
        if (!(await this.searchInput.isVisible().catch(() => false))) {
            await this.searchButton.click();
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

    async addFilter(columnName, conditionName, value) {
        await this.openFilters();
        await this.addFilterButton.click();
        const columnCombobox = this.page.locator(
            'button[role="combobox"]'
        ).filter({ hasText: 'Subject' }).last();
        await columnCombobox.click();
        await this.page.getByRole('option', {
            name: columnName,
            exact: true
        }).click();
        const conditionCombobox = this.page.locator(
            'button[role="combobox"]'
        ).filter({ hasText: 'Equal' }).last();
        await conditionCombobox.click();
        await this.page.getByRole('option', {
            name: conditionName,
            exact: true
        }).click();
        await this.page.getByPlaceholder('Enter filter value').fill(value);
        await this.page.getByRole('button', {
            name: 'Apply',
            exact: true
        }).click();
    }

    async openChooseColumns() {
        await this.chooseColumnsButton.click();
        await this.chooseColumnsHeading.waitFor({ state: 'visible' });
    }

    async openCreateForm() {
        await this.createButton.click();
        await this.subjectInput.waitFor({ state: 'visible' });
    }

    async createWorkRequest(data) {
        await this.openCreateForm();
        await this.subjectInput.fill(data.subject);
        await this.descriptionInput.fill(data.description);
        await this.priorityCombobox.click();
        await this.page.getByRole('option', {
            name: data.priority,
            exact: true
        }).click();
        await this.categoryCombobox.click();
        await this.page.getByRole('option', {
            name: data.category,
            exact: true
        }).click();
        await this.teamButton.click();
        await this.page.getByRole('menu').getByRole('checkbox').first().check();
        await this.page.keyboard.press('Escape');
        await this.submitButton.click();

        const facilityDialog = this.page.getByRole('dialog');
        if (await facilityDialog.isVisible().catch(() => false)) {
            await facilityDialog.getByRole('radio', {
                name: 'Customer-A-Fac-1',
                exact: true
            }).check();
            await facilityDialog.getByRole('button', {
                name: 'OK',
                exact: true
            }).click();
        }
    }

    async cancelCreate() {
        await this.cancelButton.click();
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

module.exports = { WorkRequestsPage };
