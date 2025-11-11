sap.ui.define(["sap/ui/base/Object", "com/interplex/zamlabreq/utils/ValueHelper", "sap/ui/model/Filter", "sap/ui/model/FilterOperator", "sap/m/MessageBox"], function(e, t, r, i, o) {
    "use strict";
    return e.extend("com.interplex.zamlabreq.utils.filterBar", {
      constructor: function(e, t, r, i, o, a) {
        sap.ui.base.Object.apply(this);
        this._oFilterBarConfig = e;
        this._oValueHelpDialog = t;
        this._sEntitySetName = r;
        this._sEntityTypeName = i;
        this._oController = o;
        this._mandatory = a;
        this._propertyReq = undefined
      },
      getFilterBar: function(e) {
        var t = [],
          r;
        for (var i = 0; i < this._oFilterBarConfig.length; i++) {
          r = "/#" + this._sEntityTypeName + "/" + this._oFilterBarConfig[i].name + "/@sap:label";
          var o = new sap.ui.comp.filterbar.FilterGroupItem({
            advancedMode: true,
            isRunningInValueHelpDialog: true,
            showClearButton: false,
            groupName: this._oFilterBarConfig[i].groupName,
            name: this._oFilterBarConfig[i].name,
            mandatory: this._oFilterBarConfig[i].mandatory,
            label: this._oController.getOwnerComponent().getModel().getProperty(r),
            partOfCurrentVariant: this._oFilterBarConfig[i].partOfCurrentVariant,
            visibleInFilterBar: this._oFilterBarConfig[i].visibleInFilterBar,
            control: new this._oFilterBarConfig[i].control({
              maxLength: 20
            })
          });
          t.push(o)
        }
        var a = new sap.ui.comp.filterbar.FilterBar({
          showClearButton: true,
          expandAdvancedArea: true,
          filterGroupItems: t,
          search: function(e) {
            n(e)
          }.bind(this)
        });
        var n = function(e) {
          this._propertyReq = false;
          var t = e.getSource().getAllFilterItems();
          var r = this._filter(t);
          if (this._mandatory && r.length === 0 && this._propertyReq === false) {
            var i = this._oController.getText("atLeatFilter");
            this.handleErrorMessageBoxPress("", i)
          } else {
            if (!this._propertyReq) {
              this._filterTable(r);
              this._oValueHelpDialog.getTable().getBinding().filter(r)
            }
          }
        }.bind(this);
        return a
      },
    
      _filterTable: function(e) {
      
        e = e.filter(function(filter) {
          return filter.sPath !== "DUMMY";
        });
      
        var t = this._oValueHelpDialog;
        t.getTableAsync().then(function(r) {
          if (r.bindRows) {
            r.getBinding("rows").filter(e); 
          }
          if (r.bindItems) {
            r.getBinding("items").filter(e); 
          }
          t.update();
        });
      },
      
   _filter: function(e) {
        var t = [], o;
        for (var a = 0; a < e.length; a++) {
          var n;
        
          if (e[a].getControl() instanceof sap.m.Input) {
            n = e[a].getControl().getValue();
          } else if (e[a].getControl() instanceof sap.m.ComboBox || e[a].getControl() instanceof sap.m.Select) {
            n = e[a].getControl().getSelectedKey();
          }
         if (n === "DUMMY") {
            continue;
          }
         if (n) {
            t.push(new r(e[a].getProperty("name"), i.Contains, n));
          } else if (e[a].getMandatory()) { 
            this._propertyReq = true;
            o = this._oController.getText("mandatoryFieldErrroMessage");
            this.handleErrorMessageBoxPress(e[a].getLabel(), o);
            return [];
          }
        }
        return t;
      },
      
      handleErrorMessageBoxPress: function(e, t) {
        var r = e ? '"' + e + '"' + " " + t : t;
        var i = this._oController.getOwnerComponent().getContentDensityClass();
        o.error(r, {
          styleClass: i ? "sapUiSizeCompact" : ""
        })
      }
    })
  });