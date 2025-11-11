sap.ui.define( ["sap/ui/base/Object", "com/interplex/zamlabreq/utils/Constants", "com/interplex/zamlabreq/utils/filterBar", "sap/m/ColumnListItem", "sap/m/Label", "sap/ui/model/type/String"], function ( e, t, n, o, i, s ) {
  "use strict";
  var oGlobalValueHelpDialog; // Declare a global variable to hold the dialog reference
  return e.extend( "com.interplex.zamlabreq.utils.ValueHelper", {
    _oController: undefined,
    _sEntitySetName: undefined,
    _sEntityTypeName: undefined,
    _sEntityPath: undefined,
    _sVHFieldName: undefined,
    _supportMultiselect: undefined,
    _aColFieldName: [],
    _sTitle: undefined,
    _aColumnList: [],
    _oControl: undefined,
    _mandatory: undefined,
    _afterCloseFunction: undefined,
    constructor: function ( e ) {
      sap.ui.base.Object.apply( this );
      this._oController = e.oController;
      this._sEntitySetName = e.sVHEntitySetName;
      this._sEntityTypeName = e.sVHEntityTypeName;
      this._sVHFieldName = e.sVHFieldName;
      this._supportMultiselect = e.supportMultiselect;
      this._aColFieldName = e.aColumnFieldName;
      this._sEntityPath = "/" + e.sVHEntitySetName;
      this._oFilterBarConfig = e.oFilterBarConfig;
      this._oControl = e.Control;
      this._afterCloseFunction = e.afterCloseFunction;
      this._mandatory = e.mandatory
    },
    // openValueHelp: function () {
    //   var e = this;
    //   var t = "/#" + this._sEntityTypeName + "/" + this._sVHFieldName + "/@sap:label";
    //   var s = this._oController.getOwnerComponent().getModel().getProperty( t );
    //   var l = new sap.ui.comp.valuehelpdialog.ValueHelpDialog( {
    //     title: s,
    //     modal: true,
    //     supportMultiselect: this._supportMultiselect,
    //     supportRanges: false,
    //     supportRangesOnly: false,
    //     ok: function ( t ) {
    //       var n = t.getParameter( "tokens" );
    //       if ( n && n.length === 1 ) {
    //         var o = n[0].getCustomData()[0].getValue();
    //         e._oControl.setValue( o[e._sVHFieldName] )
            
    //       } else if ( n && n.length > 1 ) {
    //         e._oControl.setTokens( n )
    //       }
    //       if ( e._afterCloseFunction ) {
    //         e._afterCloseFunction( t, e._oControl )
    //       }
    //       this.close()
    //     },
        
    //     cancel: function ( e ) {
    //       this.close()
    //     },
    //     afterClose: function () {
    //       this.destroy()
    //     }
    //   } );
    //   var a = new sap.ui.model.json.JSONModel;
    //   var r = [];
    //   var u, m;
    //   for ( var d = 0; d < e._aColFieldName.length; d++ ) {
    //     m = "/#" + e._sEntityTypeName + "/" + e._aColFieldName[d] + "/@sap:label";
    //     u = {
    //       label: e._oController.getOwnerComponent().getModel().getProperty( m ),
    //       template: e._aColFieldName[d],
    //       value: 1021
    //     };
    //     r.push( u )
    //   }
    //   a.setData( {
    //     cols: r
    //   } );
    //   l.getTableAsync().then( function ( e ) {
    //     l.setModel( a, "columns" );
    //     l.setModel( this._oController.getOwnerComponent().getModel() );
    //     if ( e.bindRows ) {
    //       e.bindAggregation( "rows", this._sEntityPath )
    //       if ( this._sEntityPath === "/CustomerSet" ) {
    //         let oBinding = e.getBinding( "rows" );
    //         let aFilters = [];
    //         aFilters.push( new sap.ui.model.Filter( "Vkorg", "EQ", "1020" ) );
    //         oBinding.filter( aFilters );
    //       }
    //     }
    //     if ( e.bindItems ) {
    //       e.bindAggregation( "items", this._sEntityPath, function () {
    //         return new o( {
    //           cells: r.map( function ( e ) {
    //             return new i( {
    //               text: "{" + e.template + "}"
    //             } )
    //           } )
    //         } )
    //       } )
    //     }
    //     l.update()
    //   }.bind( this ) );
    //   var p = new n( this._oFilterBarConfig, l, this._sEntitySetName, this._sEntityTypeName, this._oController, this._mandatory );
     
    //   l.setFilterBar( p.getFilterBar() );
    //   var _ = this._oController.getOwnerComponent().getContentDensityClass ? this._oController.getOwnerComponent().getContentDensityClass() : "sapUiSizeCozy";
    //   l.addStyleClass( _ );
    //   l.setContentWidth( "85%" );
    //   l.setVerticalScrolling( false );
    //   if ( this._sEntitySetName === "CustomerSet" ) {
    //     l.getFilterBar().getFilterGroupItems()[2].getControl().setValue( "1020" );
    //     l.getFilterBar().getFilterGroupItems()[3].getControl().setText( "DUMMY" );

    //     l.getFilterBar().getFilterGroupItems()[3].getControl().attachPress( this.onDummyPress.bind( this ) );
    //   }
    //   oGlobalValueHelpDialog = l;
    //   l.open()
    // },
    openValueHelp: function () {
      var e = this;
      var t = "/#" + this._sEntityTypeName + "/" + this._sVHFieldName + "/@sap:label";
      var s = this._oController.getOwnerComponent().getModel().getProperty(t);
      var l = new sap.ui.comp.valuehelpdialog.ValueHelpDialog({
        title: s,
        modal: true,
        supportMultiselect: this._supportMultiselect,
        supportRanges: false,
        supportRangesOnly: false,
        ok: function (t) {
          var n = t.getParameter("tokens");
          if (n && n.length === 1) {
            var o = n[0].getCustomData()[0].getValue();
            e._oControl.setValue(o[e._sVHFieldName]);
          } else if (n && n.length > 1) {
            e._oControl.setTokens(n);
          }
          if (e._afterCloseFunction) {
            e._afterCloseFunction(t, e._oControl);
          }
          this.close();
        },
        cancel: function () {
          this.close();
        },
        afterClose: function () {
          this.destroy();
        }
      });

      var a = new sap.ui.model.json.JSONModel();
      var r = [];
      var u, m;
      for (var d = 0; d < e._aColFieldName.length; d++) {
        m = "/#" + e._sEntityTypeName + "/" + e._aColFieldName[d] + "/@sap:label";
        u = {
          label: e._oController.getOwnerComponent().getModel().getProperty(m),
          template: e._aColFieldName[d],
          value: 1021
        };
        r.push(u);
      }
      a.setData({
        cols: r
      });
      
      l.getTableAsync().then(function (e) {
        l.setModel(a, "columns");
        l.setModel(this._oController.getOwnerComponent().getModel());
        
        if (e.bindRows) {
          e.bindAggregation("rows", this._sEntityPath);
          if (this._sEntityPath === "/CustomerSet") {
            let oBinding = e.getBinding("rows");
            let aFilters = [];
            aFilters.push(new sap.ui.model.Filter("Vkorg", "EQ", "1020"));
            oBinding.filter(aFilters);
          }
        }

        if (e.bindItems) {
          e.bindAggregation("items", this._sEntityPath, function () {
            return new o({
              cells: r.map(function (e) {
                return new i({
                  text: "{" + e.template + "}"
                });
              })
            });
          });
        }
        l.update();
      }.bind(this));

      var p = new n(this._oFilterBarConfig, l, this._sEntitySetName, this._sEntityTypeName, this._oController, this._mandatory);
      l.setFilterBar(p.getFilterBar());

      var _ = this._oController.getOwnerComponent().getContentDensityClass ? this._oController.getOwnerComponent().getContentDensityClass() : "sapUiSizeCozy";
      l.addStyleClass(_);
      l.setContentWidth("85%");
      l.setVerticalScrolling(false);

      if (this._sEntitySetName === "CustomerSet") {
        var filterItems = l.getFilterBar().getFilterGroupItems();

        // Check if the required filter items exist
        if (filterItems[2] && filterItems[2].getControl()) {
          filterItems[2].getControl().setValue("1020");
        } else {
          console.warn("Control at index 2 is undefined or invalid.");
        }

        if (filterItems[3] && filterItems[3].getControl()) {
          filterItems[3].getControl().setText("DUMMY");
          filterItems[3].getControl().attachPress(this.onDummyPress.bind(this));
        } else {
          console.warn("Control at index 3 is undefined or invalid.");
        }
      }

      oGlobalValueHelpDialog = l;
      l.open();
    },
    onDummyPress: function ( oEvent ) {
      debugger
      var t = this;
     
      this._oControl.getModel( "Request" ).setProperty( "/Customerid", "DUMMY" );

      this._oControl.getModel( "worklistView" ).setProperty( "/customerName", "" );
      this._oControl.getModel( "Request" ).setProperty( "/Customername", "" );

      if ( oGlobalValueHelpDialog ) {
        oGlobalValueHelpDialog.close();
      }
    }
  } )
} );