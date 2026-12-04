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
        this.addFormHeading = page.getByRole('heading', {
            name: 'New facility',
            exact: true
        });
        this.facilityNameInput = page.getByPlaceholder(
            'Enter facility name',
            { exact: true }
        );
        this.gpsLocationInput = page.getByPlaceholder(
            'Enter GPS coordinates',
            { exact: true }
        );
        this.shiftSelector = page.getByRole('combobox').filter({
            hasText: 'Select Shift'
        });
        this.createFacilityButton = page.getByRole('button', {
            name: 'Create facility',
            exact: true
        });
        this.cancelButton = page.getByRole('button', {
            name: 'Cancel',
            exact: true
        });
        this.saveEditButton = page.getByRole('button', {
            name: 'Save',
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
        await this.addFormHeading.waitFor({ state: 'visible' });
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
        await this.cancelButton.click();
        await this.addFormHeading.waitFor({ state: 'hidden' });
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
        await this.saveEditButton.waitFor({ state: 'visible' });
    }

    async cancelEditFacility() {
        await this.cancelButton.click();
        await this.saveEditButton.waitFor({ state: 'hidden' });
    }

    async navigateBackToSettings() {
        await this.page.goBack();
    }
}

module.exports = { FacilitiesPage };
