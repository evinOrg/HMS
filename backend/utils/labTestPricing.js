/**
 * Lab Test Pricing Configuration
 * All prices in rupees (₹)
 */

export const LAB_TEST_PRICING = {
    "Blood Test": 200,
    "Urine Test": 250,
    "X-Ray": 300,
    "CT Scan": 1000,
    "Ultrasound": 1500,
    "ECG": 150,
    "Other": 100,
}

/**
 * Get price for a specific test type
 * @param {string} testType - The type of lab test
 * @returns {number} - The price of the test
 */
export const getTestPrice = (testType) => {
    return LAB_TEST_PRICING[testType] || LAB_TEST_PRICING["Other"]
}

/**
 * Get all available test types with their prices
 * @returns {Array} - Array of test types with prices
 */
export const getAvailableTests = () => {
    return Object.entries(LAB_TEST_PRICING).map(([name, price]) => ({
        name,
        price,
    }))
}
