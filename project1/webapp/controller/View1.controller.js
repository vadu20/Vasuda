sap.ui.define([
    "sap/ui/core/mvc/Controller"
], (Controller) => {
    "use strict";

    return Controller.extend("project1.controller.View1", {
        onInit() {
            var that = this;
            var oModel = new sap.ui.model.json.JSONModel({
                persons: [
                    { firstname: "John", lastname: "Doe" },
                    { firstname: "Jane", lastname: "Smith" }
                ]
            });
            that.getView().setModel(oModel, "oModel");
        },
        onNavPress:function(){
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("RouteView2");
        }, 
        onValueHelpRequest:function(oEvent){
           if(!this._valueHelpDialog){
            this._valueHelpDialog=sap.ui.xmlfragment("project1.fragments.data", this);
            this.getView().addDependent(this._valueHelpDialog);
            this._valueHelpDialog.open();
           }
        },


    });
});