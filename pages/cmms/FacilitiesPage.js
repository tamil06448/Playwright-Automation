class FacilitiesPage {
    constructor(page) {
        this.page = page;
        this.heading = page.getByRole('heading', {
            name: 'Facilities',
            exact: true
        });
        this.addFacilityButton = page.getByRole('button', {
            name: 'Facility',
            exact: true
        }).last();
        this.facilityCards = page.locator('div.border.rounded-lg').filter({
            hasText: 'Active Shifts:'
        });
        this.addDialog = page.getByRole('dialog', {
            name: 'Add Facility',
            exact: true
        });
        this.editDialog = page.getByRole('dialog', {
            name: 'Edit Facility',
            exact: true
        });
        this.facilityNameInput = this.addDialog.getByPlaceholder(
            'Enter facility name',
            { exact: true }
        );
        this.gpsLocationInput = this.addDialog.getByPlaceholder(
            'Enter GPS coordinates',
            { exact: true }
        );
        this.shiftSelector = this.addDialog.getByRole('combobox');
        this.saveButton = this.addDialog.getByRole('button', {
            name: 'Save',
            exact: true
        });
        this.cancelAddButton = this.addDialog.getByRole('button', {
            name: 'Cancel',
            exact: true
        });
    }

    async navigateToFacilities() {
        await this.page.getByRole('button', {
            name: 'Settings',
            exact: true
        }).first().click();
        await this.page.getByRole('heading', {
            name: 'Facilities',
            exact: true
        }).click();
        await this.heading.waitFor({ state: 'visible' });
    }

    async getFacilityCardCount() {
        return this.facilityCards.count();
    }

    getLastFacilityCard() {
        return this.facilityCards.last();
    }

    async openAddFacility() {
        await this.addFacilityButton.click();
        await this.addDialog.waitFor({ state: 'visible' });
    }

    async enterTemporaryAddValues() {
        await this.facilityNameInput.fill('   ');
        await this.gpsLocationInput.fill('@#$%^&');
    }

    async openShiftOptions() {
        await this.shiftSelector.click();
        return this.page.getByRole('option');
    }

    async cancelAddFacility() {
        await this.cancelAddButton.click();
        await this.addDialog.waitFor({ state: 'hidden' });
    }

    async openActions(card) {
        await card.getByRole('button').click();
        await this.page.getByRole('menu').waitFor({ state: 'visible' });
    }

    async openEditFacility(card) {
        await this.openActions(card);
        await this.page.getByRole('menuitem', {
            name: 'Edit',
            exact: true
        }).click();
        await this.editDialog.waitFor({ state: 'visible' });
    }

    async cancelEditFacility() {
        await this.editDialog.getByRole('button', {
            name: 'Cancel',
            exact: true
        }).click();
        await this.editDialog.waitFor({ state: 'hidden' });
    }

    async openDeleteAction(card) {
        await this.openActions(card);
        await this.page.getByRole('menu').getByText('Delete', {
            exact: true
        }).click();
    }

    async navigateBackToSettings() {
        await this.page.goBack();
    }
}

module.exports = { FacilitiesPage };
