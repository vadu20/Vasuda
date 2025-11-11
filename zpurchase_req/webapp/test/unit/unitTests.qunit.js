/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"cominterplex/zpurchase_req/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});
