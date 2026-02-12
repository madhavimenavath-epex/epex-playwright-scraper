const fs = require('fs/promises');
const path = require('path');

/**
 * Writes scraped market data into a CSV file.
 * @param {Array<Object>} data - Array of market data objects
 * @param {string} fileName - Output CSV file name
 */
async function writeToCSV(data, fileName = 'market-data.csv') {

    if (!Array.isArray(data) || data.length === 0) {
        throw new Error("CSV Writer: No valid data provided.");
    }

    const filePath = path.join(process.cwd(), fileName);

    const headers = ['Low', 'High', 'Last', 'Weight Avg'];

    const rows = data.map(row => {
        if (!row.low || !row.high || !row.last || !row.weightAvg) {
            throw new Error("CSV Writer: Invalid row structure detected.");
        }

        return [
            sanitize(row.low),
            sanitize(row.high),
            sanitize(row.last),
            sanitize(row.weightAvg)
        ].join(',');
    });

    const csvContent = headers.join(',') + '\n' + rows.join('\n');

    try {
        await fs.writeFile(filePath, csvContent, 'utf-8');
        console.log(`CSV successfully written to: ${filePath}`);
    } catch (error) {
        throw new Error(`CSV Writer: Failed to write file - ${error.message}`);
    }
}

/**
 * Ensures commas inside values do not break CSV format
 */
function sanitize(value) {
    return `"${String(value).replace(/"/g, '""')}"`;
}

module.exports = { writeToCSV };
