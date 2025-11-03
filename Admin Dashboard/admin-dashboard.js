// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction
import wixUsers from 'wix-users';
import wixData from 'wix-data';
import wixLocation from 'wix-location';
import wixWindow from 'wix-window';
import { getAllClasses } from 'backend/classes.jsw';

$w.onReady(async function () {
    const user = wixUsers.currentUser;

    const classes = await getAllClasses();
    console.log("👉 Classes data astace yeeeeee :", classes);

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

        if (role !== "admin") {
         
            wixLocation.to("/unauthorized");
        }
    } else {
        wixLocation.to("/login"); 
    }

    // class add to   dropdown 
    try {
        const classes = await getAllClasses();

        const options = classes.map(c => ({
            label: c.title, 
            value: c._id
        }));

        $w('#className').options = options;

        console.log("✅ Dropdown loaded with classes seccesssssssssss:", options);
    } catch (err) {
        console.error("❌ Error loading dropdown:", err);
    }

    // class get by dropdown  

    // if (!selectedClassId) {
    //   $w("#alertText").text = "⚠️ Please select a class first.";
    //   return;
    // } 

    // ✅ Schedule submit button
    $w("#submit").onClick(async () => {
        const selectedClassId = $w('#className').value;
        console.log(selectedClassId)

        const classData = await wixData.get("Classes", selectedClassId);

        // const DropdownData = {
        //   className: classData?.title,
        //   classTime: classData?.classLength,
        //   classStartedDate: classData?.classStartedDate,
        //   location: classData?.location,
        //   image: classData?.image,
        //   description: classData?.description,
        //   price: classData?.price,
        //   link: classData["link-classes-1-title"],  // field name onujayi
        //   createdAt: new Date()
        // };
        const classStartedTime = $w("#classStartedtime").value;
        const classEndTime = $w("#classendtime").value;
        const creationDate = $w("#creationDate").value;
        const classDay = $w("#classDay").value;
        // console.log("dropdown er id onushare data asce ", DropdownData)

        // Validation
        if (!classStartedTime || !classEndTime || !creationDate || !classDay) {
            wixWindow.openLightbox("AlertLightbox", {
                message: "⚠️ Please fill all fields before submitting.",
                type: "warning"
            });
            return;
        }
        const newSchedule = {
            classStartedTime,
            classEndTime,
            creationDate,
            classDay,
            className: classData?.title,
            classLength: classData?.classLength,
            classStartedDate: classData?.classStartedDate,
            location: classData?.location,
            image: classData?.image,
            description: classData?.description,
            price: classData?.price,
            link: classData["link-classes-1-title"],
            createdAt: new Date()
        };

        console.log(newSchedule, "shedule add with all info ")

        $w("#alertText").text = "⏳ Saving schedule...";

        wixData.insert("ClassSchedule", newSchedule)
            .then(() => {
                // $w("#alertText").text = "✅ Schedule saved successfully!";
                wixWindow.openLightbox("AlertLightbox", {
                    message: "✅ Schedule saved successfully!",
                    type: "success"
                });
                // Reset form
                $w("#className").value = "";
                $w("#classStartedtime").value = "";
                $w("#classendtime").value = "";
                $w("#creationDate").value = null;
                $w("#classDay").value = "";
            })
            .catch((err) => {
                console.error("Insert Error:", err);
                // $w("#alertText").text = "❌ Error saving schedule. Try again.";
                wixWindow.openLightbox("AlertLightbox", {
                    message: "❌ Error saving schedule. Try again.",
                    type: "error"
                });
            });
    });

});