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
});
