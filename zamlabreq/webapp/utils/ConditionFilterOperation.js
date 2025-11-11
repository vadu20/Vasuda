sap.ui.define(["sap/ui/base/Object", "com/interplex/zamlabreq/utils/ValueHelper", "sap/ui/model/Filter", "sap/ui/model/FilterOperator", "sap/m/MessageBox"], function(e, t, i, r, s) {
    "use strict";
    return e.extend("com.interplex.zamlabreq.utils.filterBar", {
      constructor: function(e, t, i, r, s, o) {
        sap.ui.base.Object.apply(this);
        this._oFilterBarConfig = e;
        this._oValueHelpDialog = t;
        this._sEntitySetName = i;
        this._sEntityTypeName = r;
        this._oController = s;
        this._mandatory = o;
        this._propertyReq = undefined
      }
    })
  });