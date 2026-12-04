class WorkOrdersPage {
    constructor(page) {
        this.page = page;
        this.workOrdersHeading = page.getByRole('heading', {
            name: /^(All|Work Orders) \(\d+ records\)$/
        });
        this.workOrdersTable = page.getByRole('table');
        this.searchButton = page.locator('button:has(svg.lucide-search)').first();
        this.searchInput = page.getByPlaceholder('Search work orders...');
        this.createWorkOrderButton = page.getByRole('button', {
            name: 'Work Order',
            exact: true
        });
        this.createWorkOrderHeading = page.getByRole('heading', {
            name: 'Create New Work Order',
            exact: true
        });
        this.templateSelectionHeading = page.getByRole('heading', {
            name: 'Select a Template',
            exact: true
        });
        this.subjectInput = page.getByPlaceholder('Enter subject');
        this.nextStepButton = page.getByRole('button', {
            name: 'Next',
            exact: true
        });
        this.backToTemplateButton = page.getByRole('button', {
            name: 'Back to Template',
            exact: true
        });
        this.createButton = page.getByRole('button', {
            name: 'Create',
            exact: true
        });
    }

    async navigateToWorkOrders() {
        await this.page.getByRole('button', {
            name: 'Work Orders',
            exact: true
        }).first().click();
        await this.workOrdersHeading.waitFor({ state: 'visible' });
        await this.workOrdersTable.waitFor({ state: 'visible' });
    }

    async openSearch() {
        if (!(await this.searchInput.isVisible())) {
            await this.searchButton.click();
        }
        await this.searchInput.waitFor({ state: 'visible' });
    }

    async searchWorkOrders(query) {
        await this.openSearch();
        await this.searchInput.fill(query);
    }

    async clearSearch() {
        await this.openSearch();
        await this.searchInput.fill('');
    }

    async openChooseColumns() {
        await this.page.locator('button:has(svg.lucide-columns2)').first().click();
        await this.page.getByRole('heading', {
            name: 'Choose Columns',
            exact: true
        }).waitFor({ state: 'visible' });
    }

    async closeDialog() {
        await this.page.keyboard.press('Escape');
    }

    async openNewWorkOrderForm() {
        await this.createWorkOrderButton.click();
        await this.createWorkOrderHeading.waitFor({ state: 'visible' });
        await this.page.waitForFunction(() => {
            const subject = document.querySelector('input[placeholder="Enter subject"]');
            const chooserHeading = Array.from(document.querySelectorAll('h4'))
                .find(heading => heading.textContent.trim() === 'Select a Template');
            const templatePanel = chooserHeading &&
                chooserHeading.parentElement &&
                chooserHeading.parentElement.parentElement;
            const hasVisibleTemplate = templatePanel &&
                Array.from(templatePanel.querySelectorAll(
                    'div.rounded-lg.border.cursor-pointer'
                )).some(card => card.getClientRects().length > 0);
            return (subject && subject.getClientRects().length > 0) ||
                Boolean(chooserHeading && hasVisibleTemplate);
        });
    }

    async getAvailableTemplates() {
        if (!(await this.templateSelectionHeading.isVisible()) &&
            await this.backToTemplateButton.isVisible()) {
            await this.backToTemplateButton.click();
        }
        await this.templateSelectionHeading.waitFor({ state: 'visible' });
        const templatePanel = this.templateSelectionHeading
            .locator('..')
            .locator('..');
        const cards = await templatePanel
            .locator('div.rounded-lg.border.cursor-pointer')
            .evaluateAll(elements => elements.map(element => {
                const lines = element.innerText
                    .split('\n')
                    .map(line => line.trim())
                    .filter(Boolean);
                const fieldLine = lines.find(line => /^\d+\s+fields?$/i.test(line));
                return {
                    name: lines[0] || '',
                    fieldCount: fieldLine ? Number(fieldLine.match(/^\d+/)[0]) : null
                };
            }));
        return cards;
    }

    async clickControlBeforeTransition(control, description) {
        await control.waitFor({ state: 'visible' });
        const bounds = await control.boundingBox();
        if (!bounds) {
            if (await this.subjectInput.isVisible()) {
                return;
            }
            throw new Error(`${description} is not visible`);
        }
        await this.page.mouse.click(
            bounds.x + bounds.width / 2,
            bounds.y + bounds.height / 2
        );
    }

    async selectTemplate(templateName) {
        if (await this.subjectInput.isVisible()) {
            if (/^quick\b/i.test(templateName)) {
                return;
            }
            await this.backToTemplateButton.click();
            await this.templateSelectionHeading.waitFor({ state: 'visible' });
        }

        const templates = await this.getAvailableTemplates();
        const selectedTemplate = templates.find(template =>
            template.name === templateName
        );
        if (!selectedTemplate) {
            throw new Error(
                `Template "${templateName}" is unavailable. ` +
                `Visible templates: ${templates.map(template => template.name).join(', ') || 'none'}`
            );
        }
        if (!Number.isInteger(selectedTemplate.fieldCount)) {
            throw new Error(`Template "${templateName}" has no readable field count`);
        }

        const templatePanel = this.templateSelectionHeading
            .locator('..')
            .locator('..');
        const templateCard = templatePanel
            .locator('div.rounded-lg.border.cursor-pointer')
            .filter({ hasText: templateName });
        await this.clickControlBeforeTransition(
            templateCard,
            `Template card "${templateName}"`
        );
        await this.page.waitForFunction(expectedCount => {
            const isVisible = element => element && element.getClientRects().length > 0;
            const subject = document.querySelector('input[placeholder="Enter subject"]');
            const next = Array.from(document.querySelectorAll('button'))
                .find(button => button.textContent.trim() === 'Next');
            const selectedCount = Array.from(document.querySelectorAll('*'))
                .some(element => element.children.length === 0 &&
                    element.textContent.trim() === `${expectedCount} fields selected` &&
                    isVisible(element));
            return isVisible(subject) || (isVisible(next) && selectedCount);
        }, selectedTemplate.fieldCount);
        if (!(await this.subjectInput.isVisible())) {
            const bounds = await this.page.locator('button').evaluateAll(buttons => {
                const next = buttons.find(button =>
                    button.textContent.trim() === 'Next' &&
                    button.getClientRects().length > 0
                );
                if (!next) {
                    return null;
                }
                const { x, y, width, height } = next.getBoundingClientRect();
                return { x, y, width, height };
            });
            if (bounds) {
                await this.page.mouse.click(
                    bounds.x + bounds.width / 2,
                    bounds.y + bounds.height / 2
                );
            }
        }
        await this.subjectInput.waitFor({ state: 'visible' });
    }

}

module.exports = { WorkOrdersPage };
