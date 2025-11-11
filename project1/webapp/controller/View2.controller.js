sap.ui.define([
    "sap/ui/core/mvc/Controller"
], (Controller) => {
    "use strict";

    return Controller.extend("project1.controller.View2", {
        onInit() {
           
        },
       onNavBack:function(){
        var oRouter= sap.ui.core.UIComponent.getRouterFor(this);
        oRouter.navTo("RouteView1");
       }


    });
});