sap.ui.define(["sap/ui/core/format/DateFormat", "com/interplex/zamlabreq/i18n/I18n", "sap/ui/core/format/NumberFormat"], function(e, t, r) {
    "use strict";
    var a = r.getCurrencyInstance({
      currencyCode: false,
      decimalSeparator: t.getText("label.format.decimalSeparator"),
      groupingSeparator: t.getText("label.format.thousandsSeparator")
    });
    var n = function(e) {
      return e !== null && isFinite(e)
    };
    var u = {
      decimals: 3,
      decimalSeparator: t.getText("label.format.decimalSeparator"),
      groupingSeparator: t.getText("label.format.thousandsSeparator")
    };
    return {
      DefaultFloatType: new sap.ui.model.type.Float(u),
      isValidNumber: function(e) {
        return n(e)
      },
      formatCurrencyValue: function(e) {
        return n(e) ? a.format(e) : ""
      },
      numberUnit: function(e) {
        if (!e) {
          return ""
        }
        return parseFloat(e).toFixed(2)
      },
      dateFormatter: function(t) {
        if (t instanceof Date) {
          var r = e.getDateTimeInstance({
            pattern: "dd-MM-yyyy"
          });
          return r.format(t)
        } else {
          return "Total:"
        }
      },
      dateDiffIndays: function(e, t) {
        return Math.floor((Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) - Date.UTC(e.getFullYear(), e.getMonth(), e.getDate())) / (1e3 * 60 * 60 * 24))
      },
      removeLeadingZero: function(e, t) {
        if (t === "X") {
          return " "
        } else {
          return e.replace(/^0+/, "")
        }
      },
      addLeadingZero: function(e, t) {
        return e.padStart(t, "0")
      },
      activeTotal: function(e) {
        if (e === "X") {
          return true
        } else {
          return false
        }
      },
      maxDate: function(e) {
        var t = new Date;
        if (e) {
          e = new Date(t.setDate(t.getDate()))
        }
        return t
      },
      dateFormatterCreate: function(t) {
        var r = new Date;
        var a = e.getDateTimeInstance({
          pattern: "dd-MM-yyyy"
        });
        if (t) {
          return a.format(t)
        } else {
          return a.format(r)
        }
      },
      dateFormatterCreate1: function(e) {
        var t = new Date;
        if (e) {
          e = new Date(t.setDate(t.getDate() - e))
        }
        return t
      },
      dateTimeFormatter: function(t) {
        var r = e.getDateTimeInstance({
          pattern: "yyyy-MM-ddT00:00:00"
        });
        return r.format(t)
      },
      todayDate: function(t) {
        var r = new Date;
        var a = e.getDateTimeInstance({
          pattern: "yyyy-MM-ddT00:00:00"
        });
        return a.format(r)
      },
      sumOfSource: function(e) {
        return t.getText("label.format.decimalSeparator") + ":" + e
      },
      getDate: function(e) {
        var t = new Date;
        if (e) {
          return this.dateFormatter(t.setDate(1 - e))
        } else {
          return this.dateFormatter(t)
        }
      },
      setStatus: function(e) {
        e = e.trim();
        if (e === "S") {
          return "Success"
        } else if (e === "W") {
          return "Warning"
        } else if (e === "E") {
          return "Error"
        } else {
          return "None"
        }
      },
      setStatusText: function(e) {
        e = e.trim();
        if (e === "S") {
          return "Success"
        } else if (e === "W") {
          return "Warning"
        } else if (e === "E") {
          return "Error"
        } else {
          return "None"
        }
      },
      markDeletion: function(e) {
        if (e) {
          return "Error"
        } else {
          return "Success"
        }
      },
      currencyEditable: function(e) {
        if (e === 10 || e === "10") {
          return true
        } else {
          return false
        }
      },
      date_diff_indays: function(e, t) {
        return Math.floor((Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) - Date.UTC(e.getFullYear(), e.getMonth(), e.getDate())) / (1e3 * 60 * 60 * 24))
      }
    }
  });