import wixUsers from 'wix-users';
import wixData from 'wix-data';
import wixLocation from 'wix-location';

$w.onReady(async function () {
    const user = wixUsers.currentUser;

    if (!user.loggedIn) {
        wixLocation.to("/login");
        return;
    }

    const memberId = user.id;
    const userEmail = await wixUsers.currentUser.getEmail();

    const res = await wixData.query("Users")
        .eq("wixMemberId", memberId)
        .find();

    if (res.items.length > 0) {
        const role = res.items[0].role;

        if (role !== "student") {
            // Student না হলে admin dashboard এ পাঠাও
            wixLocation.to("/unauthorized");
        }
    } else {
        wixLocation.to("/login");
    }

    showStudentBookings(userEmail)

});

function showStudentBookings(userEmail) {
    // Query ClassBookings collection for this user
    wixData.query("ClassBookings")
        .eq("userLoginEmail", userEmail) // filter by current user's email
        .find()
        .then((results) => {
            if (results.items.length > 0) {
                $w("#showStudentBookingsRepeater").data = results.items;
            } else {
                console.log("No bookings found for this user.");
                $w("#showStudentBookingsRepeater").data = [];
            }
        })
        .catch((err) => {
            console.error("Query error:", err);
        });

    // Set repeater text elements
    $w("#showStudentBookingsRepeater").onItemReady(($item, itemData, index) => {
        $item("#emailText").text = itemData.email || "";
        $item("#amountText").text = itemData.paymentAmount ? "$" + itemData.paymentAmount : "";
        $item("#classNameText").text = itemData.className || "";
        $item("#calssDay").text = itemData.classDay || "";
        $item("#calssImage").src = itemData.image || "";

    });
}