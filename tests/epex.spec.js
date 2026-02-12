const { test } = require('@playwright/test');
const { EpexMarketPage } = require('../pages/EpexMarketPage');
const { writeToCSV } = require('../utils/csvWriter');

/**
 * Returns yesterday's date in YYYY-MM-DD format
 */
function getYesterdayDate() {
    const date = new Date();
    date.setDate(date.getDate() - 1);
    return date.toISOString().split('T')[0];
}

test('Scrape EPEX market data and write to CSV', async ({ page }) => {

    const marketPage = new EpexMarketPage(page);
    const deliveryDate = getYesterdayDate();

    console.log(`Fetching market data for: ${deliveryDate}`);

    await marketPage.navigate(deliveryDate);
    await marketPage.waitForTable();

    const marketData = await marketPage.scrapeMarketData();

    console.log(`Extracted ${marketData.length} rows.`);

    await writeToCSV(marketData);

});
