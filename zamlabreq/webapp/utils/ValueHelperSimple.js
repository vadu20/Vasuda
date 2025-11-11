sap.ui.define(["sap/ui/base/Object", "sap/m/MessageBox", "sap/m/SelectDialog", "sap/ui/model/Filter", "sap/ui/model/FilterOperator"], function(e, i, t, s, n) {
    return e.extend("com.interplex.zamlabreq.utils.ValueHelper", {
      constructor: function(e) {
        this._oComponent = e
      },
      setUpDialog: function(e) {
        this._createDialog(e)
      },
      openDialog: function() {
        this._valueHelpDialog.open()
      },
      closeDialog: function() {
        this._valueHelpDialog.close()
      },
      _createDialog: function(e) {
        if (!this._valueHelpDialog) {
          this._valueHelpDialog = new t({
            search: this._handleSearch.bind(this),
            confirm: this._handleConfirm.bind(this),
            cancel: this._handleCancel.bind(this)
          });
          this._valueHelpDialog.addStyleClass("sapUiSizeCompact");
          this._valueHelpDialog.setModel(this._oComponent.getModel())
        }
        this._mProperties = e;
        this._bindAggregation(e.mBindings);
        this._setTitle(e.Title)
      },
      _createListTemplate: function(e) {
        var i = new sap.m.StandardListItem({
          title: "{" + e.description + "}",
          info: "{" + e.key + "}",
          description: "{" + e.desc + "}",
          infoState: "Success"
        });
        i.addStyleClass("sapUiSizeCompact");
        return i
      },
      _bindAggregation: function(e) {
        var i = this._createListTemplate(e);
        this._valueHelpDialog.bindAggregation("items", {
          path: e.sPath,
          template: i
        });
        if (e.spras) {
          this._valueHelpDialog.getBinding("items").filter(new s({
            path: e.spras,
            operator: n.EQ,
            value1: e.langu.toString()
          }))
        }
      },
      _setTitle: function(e) {
        this._valueHelpDialog.setTitle(e)
      },
      _handleSearch: function(e) {
        this._mProperties.mBindings.desc = this._mProperties.mBindings.desc === undefined ? this._mProperties.mBindings.key : this._mProperties.mBindings.desc;
        var i = e.getParameter("value");
        var t = e.getSource().getBinding("items");
        if (i.length > 0) {
          var a = new s({
            filters: [new s({
              path: this._mProperties.mBindings.key,
              operator: n.Contains,
              value1: i
            }), new s({
              path: this._mProperties.mBindings.description,
              operator: n.Contains,
              value1: i
            }), new s({
              path: this._mProperties.mBindings.desc,
              operator: n.Contains,
              value1: i
            })],
            and: true
          });
          t.filter(a)
        } else {
          t.filter()
        }
      },
      _normalizeFilterValue: function(e) {
        if (typeof e == "string") {
          if (String.prototype.normalize && (sap.ui.Device.browser.msie || sap.ui.Device.browser.edge)) {
            e = e.normalize("NFKD")
          }
          e = e.toUpperCase();
          if (String.prototype.normalize) {
            e = e.normalize("NFC")
          }
          return e
        }
        if (e instanceof Date) {
          return e.getTime()
        }
        return e
      },
      _handleConfirm: function(e) {
        var i = this._mProperties.Event;
        i.setValue(e.getParameter("selectedItem").getInfo());
        if (this._mProperties.DescField) {
          this._mProperties.DescField.setText(e.getParameter("selectedItem").getTitle())
        }
      },
      _handleCancel: function() {
        this._valueHelpDialog.close()
      }
    })
  });