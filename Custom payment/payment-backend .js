// backend/pay.jsw
import wixPayBackend from 'wix-pay-backend';

/**
 * Create a payment for a class
 * @param {Object} classItem - The class data
 * @returns {Promise} Payment object
 */
export function createClassPayment(classItem) {
    return wixPayBackend.createPayment({
        amount: classItem.price,        // Payment amount
        currency: "USD",                // Currency
        items: [
            {
                name: classItem.className,
                quantity: 1,
                price: classItem.price
            }
        ]
    });
}