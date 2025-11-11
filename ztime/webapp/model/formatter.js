sap.ui.define([
	"sap/ui/base/ManagedObject"
], function(
	ManagedObject
) {
	"use strict";

	return ManagedObject.extend("time.model.formatter", {
        formatSelectedKey: function (sLogId, sDescription, sInputTc) {
            return sDescription + " (" + sInputTc + ")";
        }
	});
});