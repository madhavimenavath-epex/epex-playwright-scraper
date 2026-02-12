class EpexMarketPage {

    constructor(page) {
        this.page = page;

        // More stable selector
        this.hoursTable = page.locator('div.js-table-values table');

        this.activeRows = this.hoursTable.locator('tbody tr.lvl-1.active');

        this.acceptCookiesBtn = page.getByRole('button', { name: /accept/i });
    }

    /**
     * Navigates to the EPEX Market Results page
     */
    async navigate(deliveryDate) {

        if (!deliveryDate) {
            throw new Error("EpexMarketPage: Delivery date is required (YYYY-MM-DD).");
        }

        const params = new URLSearchParams({
            market_area: 'GB',
            delivery_date: deliveryDate,
            modality: 'Continuous',
            product: '30',
            data_mode: 'table'
        });

        const url = `https://www.epexspot.com/en/market-results?${params}`;

        await this.page.goto(url, { waitUntil: 'domcontentloaded' });

        // Handle cookie banner safely
        if (await this.acceptCookiesBtn.isVisible().catch(() => false)) {
            await this.acceptCookiesBtn.click();
        }
    }

    /**
     * Waits for market data table to load
     */
    async waitForTable() {
        await this.hoursTable.waitFor({ state: 'visible', timeout: 20000 });

        const rowCount = await this.activeRows.count();
        if (rowCount === 0) {
            throw new Error("EpexMarketPage: Table loaded but no active rows found.");
        }
    }

    /**
     * Scrapes required columns: Low, High, Last, Weight Avg
     */
    async scrapeMarketData() {

        const rowCount = await this.activeRows.count();
        const results = [];

        for (let i = 0; i < rowCount; i++) {

            const row = this.activeRows.nth(i);
            const cells = await row.locator('td').allTextContents();

            if (cells.length < 4) {
                console.warn(`Skipping row ${i} - insufficient columns.`);
                continue;
            }

            results.push({
                low: cells[0].trim(),
                high: cells[1].trim(),
                last: cells[2].trim(),
                weightAvg: cells[3].trim()
            });
        }

        if (results.length === 0) {
            throw new Error("EpexMarketPage: No valid market data extracted.");
        }

        return results;
    }
}

module.exports = { EpexMarketPage };
