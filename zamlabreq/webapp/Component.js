sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/Device",
    "./model/models",
    "./controller/ErrorHandler",
    "sap/ui/core/UIComponent",
    "com/interplex/zamlabreq/utils/ValueHelperSimple",
    "com/interplex/zamlabreq/model/models",
    "sap/ui/model/json/JSONModel",
    "com/interplex/zamlabreq/i18n/i18n",
], function (UIComponent, Device, models, ErrorHandler,e,i,s,n) {
    "use strict";

    return UIComponent.extend("com.interplex.zamlabreq.Component", {

        metadata : {
            manifest: "json"
        },

        init: function() {
            e.prototype.init.apply(this, arguments);
            this.ValueHelperSimple = new i(this);
            this.getRouter().initialize();
            this.setModel(s.createDeviceModel(), "device");
            // this.getModel().metadataLoaded().then(this._onMetadataLoaded.bind(this))
          },
          // _onMetadataLoaded: function() {
          //   this.initiateRequestFormModel()
          // },


          
          initiateRequestFormModel: function() {
            var e, t, s = this.getModel();
            e = s.createEntry("RequestHeaderSet", {
              properties: {},
              success: function() {
                t = s.createEntry("RequestItemsSet", {
                  properties: {},
                  success: function(t) {
                    delete e.getObject().RequestToItemsNav;
                    var s = e.getObject();
                    delete s.__metadata;
                    delete t.__metadata;
                    s.RequestToItemsNav.results = [t];
                    this.oRequestForm = new n([]);
                    this.setModel(this.oRequestForm, "Request");
                    this.oRequestForm.setData(JSON.parse(JSON.stringify(s)));
                    this.setModel(JSON.parse(JSON.stringify(t)), "RequestItem")
                  }.bind(this)
                });
                s.submitChanges()
              }.bind(this)
            });
            s.submitChanges()
          },
          getContentDensityClass: function() {
            if (this._sContentDensityClass === undefined) {
              if (document.body.classList.contains("sapUiSizeCozy") || document.body.classList.contains("sapUiSizeCompact")) {
                this._sContentDensityClass = ""
              } else if (!t.support.touch) {
                this._sContentDensityClass = "sapUiSizeCompact"
              } else {
                this._sContentDensityClass = "sapUiSizeCozy"
              }
            }
            return this._sContentDensityClass
          }

    });

});