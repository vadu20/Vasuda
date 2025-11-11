sap.ui.define(["sap/ui/model/odata/v2/ODataModel", "sap/m/MessageBox"], function(e, r) {
    "use strict";
    var t = function() {
      return new e("/sap/opu/odata/sap/ZSD_REQUEST_FORM_SRV/", {
        useBatch: false,
        defaultUpdateMethod: "Put"
      })
    };
    return {
      odataModel: t(),
      getOdataModel: function() {
        return this.odataModel
      },
      read: function(e, r) {
        r = r || {};
        var t = $.extend({}, r);
        var n = new Promise(function(n, a) {
          t.success = function() {
            if (r.success) {
              r.success.apply(this, arguments)
            }
            n(arguments)
          }.bind(this);
          t.error = function(e) {
            if (r.error) {
              r.error.apply(this, arguments)
            }
            a(arguments)
          }.bind(this);
          this.odataModel.metadataLoaded().then(function() {
            this.odataModel.read(e, t)
          }.bind(this))
        }.bind(this));
        return n
      },
      handleOdataError: function(e) {
        var r, t = [];
        if (e.responseText) {
          var n;
          try {
            n = JSON.parse(e.responseText);
            var a = new sap.ui.model.json.JSONModel(n);
            var o = a.getProperty("/error/innererror/errordetails");
            r = a.getProperty("/error/message/value");
            if (o) {
              t = o.map(function(e) {
                return e.message
              })
            }
          } catch (t) {
            r = e.responseText
          }
        }
        if (t.length == 0) {
          t.push(r || "Unrecognized Error Response")
        }
        this.openErrorDialog(t, {
          title: "Service Error"
        })
      },
      openErrorDialog: function(e, t) {
        var n = e instanceof Array ? e.join("\n") : e;
        r.error(n, t)
      },
      openSuccessDialog: function(e, t) {
        var n = e instanceof Array ? e.join("\n") : e;
        r.success(n, t)
      },
      openAlertDialog: function(e, t) {
        var n = e instanceof Array ? e.join("\n") : e;
        r.alert(n, t)
      },
      create: function(e, r, t) {
        return this.performMaintainOperation(e, r, t, "create")
      },
      update: function(e, r, t) {
        return this.performMaintainOperation(e, r, t, "update")
      },
      performMaintainOperation: function(e, r, t, n) {
        var a = new $.Deferred;
        t = t || {};
        var o = $.extend({}, t);
        o.success = function() {
          if (t.success) {
            t.success.apply(this, arguments)
          }
          a.resolve(arguments)
        }.bind(this);
          o.error = function (e) {
          if (t.error) {
            t.error.apply(this, arguments)
          }
          a.reject(arguments)
        }.bind(this);
        this.odataModel.metadataLoaded().then(function() {
          if (n == "create") {
            this.odataModel.create(e, r, o)
          } else {
            this.odataModel.update(e, r, o)
          }
        }.bind(this));
        return a
      }
    }
  });