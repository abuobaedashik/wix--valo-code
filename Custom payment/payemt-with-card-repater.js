import { createClassPayment } from 'backend/pay.jsw';
import wixData from 'wix-data';
import wixPay from 'wix-pay';
import wixUsers from 'wix-users';
import wixLocation from 'wix-location';

$w.onReady(function () {

    $w("#dynamicDataset").onReady(() => {
        const itemData = $w("#dynamicDataset").getCurrentItem();
        console.log("classSchedule: ", itemData)
    });

    $w("#testButton").onClick(async () => {
        try {
            // Check if user is logged in
            if (!wixUsers.currentUser.loggedIn) {
                await wixUsers.promptLogin();
                return; // Stop execution until user logs in
            }

            const email = await wixUsers.currentUser.getEmail();

            // Get the current item from the dataset
            const itemData = $w("#dynamicDataset").getCurrentItem();

            // Step 1: Create payment in backend
            const payment = await createClassPayment(itemData);

            // Step 2: Start Wix Pay with payment id
            const result = await wixPay.startPayment(payment.id, {
                termsAndConditionsLink: 'https://www.koreatownartcenter.org/terms-and-conditions'
            });

            if (result.status ) {
            //    === "Successful"
                // Step 3: Prepare booking data
                const bookingData = {
                    classId: itemData._id,
                    userLoginEmail: email,
                    className: itemData.className,
                    classDay: itemData.classDay,
                    classStartedTime: itemData.classStartedTime,
                    classEndTime: itemData.classEndTime,
                    image: itemData.image,
                    classLength: itemData.classLength,
                    price: itemData.price,
                    location: itemData.location,
                    description: itemData.description,
                    link: itemData.link,
                    status: "Booked",
                    paymentStatus: result.status,
                    firstName: result.userInfo?.firstName || "",
                    lastName: result.userInfo?.lastName || "",
                    email: result.userInfo?.email || "",
                    phone: result.userInfo?.phone || "",
                    country: result.userInfo?.country || "",
                    transactionId: result.transactionId || "",
                    paymentAmount: result.payment?.amount || 0,
                    paymentCurrency: result.payment?.currency || "",
                    paymentId: result.payment?.id || "",
                    bookedAt: new Date()
                };

                // Step 4: Save booking
                await wixData.insert("ClassBookings", bookingData);
                wixLocation.to("/student-dashboard");
                console.log("data found ",bookingData)
            }

        } catch (error) {
            console.error("Payment error:", error);
        }
    });

});