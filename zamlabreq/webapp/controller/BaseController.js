sap.ui.define( [
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/UIComponent",
    "sap/m/library",
    "com/interplex/zamlabreq/utils/ValueHelper",
    "sap/ui/core/mvc/Controller",
], function ( Controller, t, mobileLibrary, o, e ) {
    "use strict";

    // shortcut for sap.m.URLHelper
    var URLHelper = mobileLibrary.URLHelper;

    return Controller.extend( "com.interplex.zamlabreq.controller.BaseController", {
        getRouter: function () {
            return t.getRouterFor( this )
        },
        getModel: function ( e ) {
            return this.getView().getModel( e )
        },
        setModel: function ( e, t ) {
            return this.getView().setModel( e, t )
        },
        getResourceBundle: function () {
            return this.getOwnerComponent().getModel( "i18n" ).getResourceBundle()
        },
        getText: function ( e, t ) {
            var r = this.getResourceBundle();
            if ( !r || !r.getText ) {
                return e
            }
            return r.getText( e, t )
        },
        getUserId: function () {
            return sap.ushell.Container.getService( "UserInfo" ).getId()
        },
        onRefreshModel: function ( e ) {
            this.getModel( e ).refresh( true )
        },
        // getLanguage: function () {
        //     if ( sap.ushell ) {
        //         return sap.ushell.Container.getService( "UserInfo" ).getUser().getLanguage()
        //     } else {
        //         return "EN"
        //     }
        // },
        getLanguage: function () {
            if (
                sap.ushell &&
                sap.ushell.Container &&
                sap.ushell.Container.getService
            ) {
                return sap.ushell.Container.getService("UserInfo").getUser().getLanguage();
            } else {
                return "EN"; 
            }
        },
        
        afterCloseFunction: function ( e, t ) {
            var r = e.getParameter( "tokens" );
            console.log(r);
            
            if ( r && r.length > 0 ) {
                var s = r[0].getCustomData()[0].getValue();
                var o = this._sVHFieldName
            }
            switch ( o ) {
                case "Kunnr":
                    this._oControl.getModel( "worklistView" ).setProperty( "/customerName", s.Name1 );
                    this._oControl.getModel( "Request" ).setProperty( "/Customername", s.Name1 );
                    break;
                case "Matnr":
                    t.getParent().getItems()[1].setText( s.Maktx );
                    break;

                default:
            }
        },
        onShareEmailPress: function () {
            var e = this.getModel( "objectView" ) || this.getModel( "worklistView" );
            n.triggerEmail( null, e.getProperty( "/shareSendEmailSubject" ), e.getProperty( "/shareSendEmailMessage" ) )
        },
        openErrorDialog: function ( e, t ) {
            var r = e instanceof Array ? e.join( "\n" ) : e;
            s.error( r, t )
        },
        openSuccessDialog: function ( e, t ) {
            var r = e instanceof Array ? e.join( "\n" ) : e;
            s.success( r, t )
        },
        openAlertDialog: function ( e, t ) {
            var r = e instanceof Array ? e.join( "\n" ) : e;
            s.alert( r, t )
        },
        _resetState: function ( e ) {
            for ( var t = 0; t < e.length; t++ ) {
                if ( e[t] instanceof sap.m.Input || e[t] instanceof sap.m.ComboBox ) {
                    e[t].setValueState( "None" );
                    e[t].setValueStateText( "" )
                }
            }
        },
        _popover: function ( e ) {
            this.sMsg = this.getText( "salesInf" );
            this.oMessageList = new sap.m.List( {} );
            this.oMessageList.bindAggregation( "items", {
                path: "/",
                template: new sap.m.StandardListItem( {
                    title: "{msg}",
                    info: {
                        path: "type",
                        formatter: this.formatter.setStatusText
                    },
                    infoState: {
                        path: "type",
                        formatter: this.formatter.setStatus
                    }
                } )
            } );
            this.oMessageList.setModel( this.oMessage );
            var t = new sap.m.Button( {
                text: "Close",
                press: function () {
                    this._oPopover.close()
                }.bind( this )
            } );
            this._oPopover = new sap.m.ResponsivePopover( {
                contentWidth: "auto",
                contentHeight: "auto",
                resizable: true,
                showHeader: false,
                verticalScrolling: true,
                modal: true,
                content: [this.oMessageList],
                endButton: t
            } )
        },
        _getValueHelp: function ( e, t, r, s, o, n, a, i, l ) {
            this.getOwnerComponent().ValueHelperSimple.setUpDialog( {
                Title: e,
                Event: t,
                DescField: n,
                mBindings: {
                    sPath: r,
                    key: s,
                    description: o,
                    spras: a,
                    langu: i,
                    desc: l
                }
            } )
        },
        _onSelectionChange: function ( e ) {
            var t = new o( e );
            t.openValueHelp()
        },
        _validate: function ( e ) {
            this.hasError = false;
            for ( var t = 0; t < e.length; t++ ) {
                if ( e[t] instanceof sap.m.Input || e[t] instanceof sap.m.TextArea ) {
                    if ( e[t].getRequired() ) {
                        var r = e[t].getValue();
                        if ( r ) {
                            e[t].setValueState( "None" );
                            e[t].setValueStateText( "" )
                        } else {
                            e[t].setValueState( "Error" );
                            e[t].setValueStateText( this.getText( "mandatoryFieldErrroMessage" ) );
                            this.hasError = true
                        }
                    }
                } else if ( e[t] instanceof sap.m.ComboBox ) {
                    if ( e[t].getRequired() ) {
                        var r = e[t].getSelectedKey();
                        if ( r ) {
                            e[t].setValueState( "None" );
                            e[t].setValueStateText( "" )
                        } else {
                            e[t].setValueState( "Error" );
                            e[t].setValueStateText( this.getText( "mandatoryFieldErrroMessage" ) );
                            this.hasError = true
                        }
                    }
                }
            }
            if ( this.hasError ) {
                return false
            } else {
                return true
            }
        }

    } );

} );