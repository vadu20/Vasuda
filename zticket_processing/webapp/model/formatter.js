sap.ui.define([], function() {
    "use strict";

    return {
        formatTitle: function(tcType) {
            return tcType === 'Project' ? 'Project Title' : 'Other Title';
        },
        // formatRICEFID: function (sDevType, sTechPs) {
        //     if (sDevType === "Leave/Vacation" && sTechPs) {
        //         var oToday = new Date();
        //         var sToday = oToday.toISOString().split("T")[0];  // Format date as 'yyyy-MM-dd'
        //         return "Leave: " + sToday + " - " + sTechPs;
        //     } else {
        //         return ""; // Return an empty string for other cases
        //     }
        // }
    };
});
