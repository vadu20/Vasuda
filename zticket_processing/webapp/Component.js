sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/Device",
    "ztpr/zticketprocessing/model/models",
    "sap/ui/model/json/JSONModel" // Importing JSONModel
], function (UIComponent, Device, models, JSONModel) {
    "use strict";

    return UIComponent.extend("ztpr.zticketprocessing.Component", {
        metadata: {
            manifest: "json"
        },

        /**
         * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
         * @public
         * @override
         */
        init: function () {
            // Call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // Enable routing
            this.getRouter().initialize();

            // Set the device model
            this.setModel(models.createDeviceModel(), "device");

            // Create and set the global model
            this.globalModel = {
                ticketage: "0D 0H 0M",
                BUData: []
            };
            this.setModel(this.globalModel, "globalModel");

            // Create and set datamodel1 as a global model
            var datamodel1 = new JSONModel(); // Create a new instance of JSONModel
            this.setModel(datamodel1, "datamodel1");  // Set it globally as "datamodel1"
            
            // Create and set the new model as a global model
            var oFilterModel = new sap.ui.model.json.JSONModel({
                filters: {}
            });
            this.setModel(oFilterModel, "filterModel"); // Set it globally as "newModel"
        }
    });
});
