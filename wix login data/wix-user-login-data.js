
// ***********************************************  login data stored into User data collection **********************************

import wixUsers from 'wix-users';
import wixData from 'wix-data';
import wixLocation from 'wix-location';

$w.onReady(function () {

    // Login event
    wixUsers.onLogin(async (user) => {
        try {
            const memberId = user.id;
            const email = await user.getEmail();

            // 1️⃣ Check if user exists in Users collection
            const existing = await wixData.query("Users")
                .eq("wixMemberId", memberId)
                .find();

            

            let userData;
            if (existing.items.length === 0) {
                // If not found, insert new user
                userData = {
                    wixMemberId: memberId,
                    email: email,
                    name: "",          // later can update from profile page
                    role: "student",   // default role
                    createdAt: new Date()
                };

                await wixData.insert("Users", userData);
                    console.log("Users data:", userData);
                console.log("✅ User added to Users collection");

            } else {
                // If already exists, use existing data
                userData = existing.items[0];
                console.log("ℹ️ User already exists in Users collection");
            }

            // 2️⃣ Role-based redirect
            const role = userData.role;
            console.log("Logged in user role:", role, userData);

            if (role === "admin") {
                wixLocation.to("/admin-dashboard"); 
                console.log("Redirect to admin dashboard");
            } else if (role === "student") {
                wixLocation.to("/student-dashboard");
                console.log("Redirect to student dashboard");
            } else {
                wixLocation.to("/"); // default fallback
                console.log("Unknown role, redirect to home");
            }

        } catch (err) {
            console.error("❌ Error while handling login:", err);
        }
    });

});


