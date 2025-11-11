sap.ui.define([
    "./BaseController",
    "sap/ui/model/json/JSONModel",
    "../model/formatter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "com/interplex/zamlabreq/common/ODataCallProvider",
], function (BaseController, JSONModel, formatter, Filter, FilterOperator, r, o, s, n) {
    "use strict";

    return BaseController.extend("com.interplex.zamlabreq.controller.Worklist", {

        formatter: formatter,

        onInit: function () {
            var totalModel = new JSONModel();
            this.getView().setModel(totalModel, "totalModel");
            var oJsonModel = new sap.ui.model.json.JSONModel();
            this.getView().setModel(oJsonModel, "oJsonModel");
            this.oViewModel = new r({
                worklistTableTitle: this.getResourceBundle().getText("worklistTableTitle"),
                mainPageBusy: false,
                createSalesOrder: false,
                deleteRequestForm: false,
                customerName: "",
                customerState: "None",
                minDate: "365",
                maxDate: "0"
            });
            this.setModel(this.oViewModel, "worklistView");
            this.getRouter().getRoute("RouteMain").attachPatternMatched(this._onObjectMatched, this);
            this._createModels();
            this._loadTableData();
            this._popover();
            this.sortData("Netwr");
            this.getModel("worklistView").refresh();
        },

        _createModels: function () {
            this.propertiesColumnsHeader = ["Customerid", "Customername", "Jobid", "Createdby", "Createdon", "Netwr", "Salesorder", "InvoiceNumber"];
            this.oColumnsModel = new r({});
            this.setModel(this.oColumnsModel, "ColumnsModel");
            this.oMessage = new r({});
            this.setModel(this.oMessage, "message")
        },
        handleColumnFilterOpen: function (e) {
            var columnName = e.getSource().getBindingContext("ColumnsModel").getProperty("columnName");

            this.sortData(columnName);

        },


        // onSearch: function (e) {
        //     var that=this;
        //     if (!this.useDateError) {
        //         var t = this.byId("idFilterBar").getAllFilterItems();
        //         var r = this._filter(t); 

        //         var oModel = this.getOwnerComponent().getModel();
        //         oModel.read("/RequestHeaderSet", {
        //             filters: r, 
        //             success: function (oData) {

        //                 that.getView().getModel("oJsonModel").setData(oData.results);


        //             },
        //             error: function (oError) {
        //                 console.error("Error fetching data:", oError);
        //             }
        //         });
        //     } else {
        //         var o = this.getText("UseDateError") + "." + this.getText("usedateDiff");
        //         n.openErrorDialog(o);
        //     }

        //     this.oViewModel.setProperty("/enableAllocateReq", false);
        //     this.byId("reqeustForm").removeSelections(true);
        // },


        // sortData: function ( columnName, r ) {
        //     var that = this;
        //     that.columnName = columnName;
        //     if ( !this.sortState ) {
        //         this.sortState = {};
        //     }
        //     this.sortState[columnName] = !this.sortState[columnName];
        //     var oModel = this.getOwnerComponent().getModel();
        //     oModel.read( "/RequestHeaderSet", {
        //         filters: [r],
        //         success: function ( oData ) {
        //             var aSortedData;
        //             if ( columnName === "Netwr" ) {
        //                 aSortedData = oData.results.sort( function ( a, b ) {
        //                     return that.sortState[columnName]
        //                         ? parseFloat( b.Netwr || 0 ) - parseFloat( a.Netwr || 0 ) 
        //                         : parseFloat( a.Netwr || 0 ) - parseFloat( b.Netwr || 0 ); 
        //                 } );
        //             }
        //             else if (columnName === "Jobid") {
        //                 aSortedData = oData.results.sort(function (a, b) {
        //                     var hasSpaceA = a.Jobid.trim() === ""; 
        //                     var hasSpaceB = b.Jobid.trim() === ""; 

        //                     if (hasSpaceA && hasSpaceB) {
        //                         return 0;
        //                     }
        //                     if (hasSpaceA) {
        //                         return 1;
        //                     }
        //                     if (hasSpaceB) {
        //                         return -1;
        //                     }

        //                     var jobidA = parseInt(a.Jobid.replace(/\D/g, ''), 10);
        //                     var jobidB = parseInt(b.Jobid.replace(/\D/g, ''), 10);

        //                     return that.sortState[columnName]
        //                         ? jobidA - jobidB 
        //                         : jobidB - jobidA; 
        //                 });
        //             }
        //             else if ( columnName === "Salesorder" ) {
        //                 aSortedData = oData.results.sort( function ( a, b ) {
        //                     return that.sortState[columnName]
        //                         ? ( b.Salesorder || 0 ) - ( a.Salesorder || 0 ) 
        //                         : ( a.Salesorder || 0 ) - ( b.Salesorder || 0 ); 
        //                 } );
        //             } 
        //             else if (columnName === "Customerid") {
        //                 aSortedData = oData.results.sort(function (a, b) {
        //                     return that.sortState[columnName]
        //                         ? (b.Customerid || "").localeCompare(a.Customerid || "") 
        //                         : (a.Customerid || "").localeCompare(b.Customerid || ""); 
        //                 });
        //             } 
        //             else if (columnName === "Customername") {
        //                 aSortedData = oData.results.sort(function (a, b) {
        //                     return that.sortState[columnName]
        //                         ? (b.Customername || "").localeCompare(a.Customername || "") 
        //                         : (a.Customername || "").localeCompare(b.Customername || ""); 
        //                 });
        //             }
        //             else if (columnName === "Createdby") {
        //                 aSortedData = oData.results.sort(function (a, b) {
        //                     var createdbyA = a.Createdby.match(/\d+/); 
        //                     var createdbyB = b.Createdby.match(/\d+/); 

        //                     createdbyA = createdbyA ? parseInt(createdbyA[0]) : 0;
        //                     createdbyB = createdbyB ? parseInt(createdbyB[0]) : 0;

        //                     return that.sortState[columnName]
        //                         ? createdbyB - createdbyA 
        //                         : createdbyA - createdbyB; 
        //                 });
        //             } 

        //             else if (columnName === "Createdon") {
        //                 aSortedData = oData.results.sort(function (a, b) {
        //                     var createdonA = a.Createdon instanceof Date ? a.Createdon : new Date(a.Createdon);
        //                     var createdonB = b.Createdon instanceof Date ? b.Createdon : new Date(b.Createdon);

        //                     if (isNaN(createdonA) && isNaN(createdonB)) return 0;
        //                     if (isNaN(createdonA)) return that.sortState[columnName] ? 1 : -1;
        //                     if (isNaN(createdonB)) return that.sortState[columnName] ? -1 : 1;

        //                     return that.sortState[columnName]
        //                         ? createdonB - createdonA 
        //                         : createdonA - createdonB; 
        //                 });
        //             }

        //             else if (columnName === "InvoiceNumber") {
        //                 aSortedData = oData.results.sort(function (a, b) {
        //                     return that.sortState[columnName]
        //                         ? (b.InvoiceNumber || "").localeCompare(a.InvoiceNumber || "") 
        //                         : (a.InvoiceNumber || "").localeCompare(b.InvoiceNumber || ""); 
        //                 });
        //             }
        //             else {
        //                 aSortedData = oData.results;
        //             }
        //             var oNetwrSum = aSortedData.reduce( function ( sum, item ) {
        //                 return sum + parseFloat( item.Netwr || 0 );
        //             }, 0 );

        //             that.getView().getModel( "totalModel" ).setProperty( "/oNetwrSum", oNetwrSum );
        //             that.getView().getModel("oJsonModel").setData(aSortedData);


        //             that._loadTableData();
        //         },
        //         error: function ( oError ) {
        //             console.error( "Error loading data:", oError );
        //         }
        //     } );
        // },

        onSearch: function (e) {
            var that = this;
            if (!this.useDateError) {
                var t = this.byId("idFilterBar").getAllFilterItems();
                var r = this._filter(t);

                var oModel = this.getOwnerComponent().getModel();
                oModel.read("/RequestHeaderSet", {
                    filters: r,
                    success: function (oData) {

                        that.getView().getModel("oJsonModel").setData(oData.results);


                    },
                    error: function (oError) {
                        console.error("Error fetching data:", oError);
                    }
                });
            } else {
                var o = this.getText("UseDateError") + "." + this.getText("usedateDiff");
                n.openErrorDialog(o);
            }

            this.oViewModel.setProperty("/enableAllocateReq", false);
            this.byId("reqeustForm").removeSelections(true);
        },

        sortData: function (columnName) {
            var that = this;
            if (!this.sortState) {
                this.sortState = {};
            }
            this.sortState[columnName] = !this.sortState[columnName];

            var oJsonModel = this.getView().getModel("oJsonModel");
            var aData = oJsonModel.getData();

            if (!Array.isArray(aData)) {
                console.error("Expected an array but got:", aData);
                return;
            }

            var aSortedData;
            if (columnName === "Netwr") {
                aSortedData = [...aData].sort(function (a, b) {
                    return that.sortState[columnName]
                        ? parseFloat(b.Netwr || 0) - parseFloat(a.Netwr || 0)
                        : parseFloat(a.Netwr || 0) - parseFloat(b.Netwr || 0);
                });
            }
            else if (columnName === "Jobid") {
                aSortedData = [...aData].sort(function (a, b) {
                    var hasSpaceA = a.Jobid.trim() === "";
                    var hasSpaceB = b.Jobid.trim() === "";

                    if (hasSpaceA && hasSpaceB) return 0;
                    if (hasSpaceA) return 1;
                    if (hasSpaceB) return -1;

                    var jobidA = parseInt(a.Jobid.replace(/\D/g, ''), 10);
                    var jobidB = parseInt(b.Jobid.replace(/\D/g, ''), 10);

                    return that.sortState[columnName] ? jobidA - jobidB : jobidB - jobidA;
                });
            }
            else if (columnName === "Salesorder") {
                aSortedData = [...aData].sort(function (a, b) {
                    return that.sortState[columnName]
                        ? (b.Salesorder || 0) - (a.Salesorder || 0)
                        : (a.Salesorder || 0) - (b.Salesorder || 0);
                });
            }
            else if (columnName === "Createdby") {
                aSortedData = [...aData].sort(function (a, b) {
                    var createdbyA = a.Createdby.match(/\d+/);
                    var createdbyB = b.Createdby.match(/\d+/);

                    createdbyA = createdbyA ? parseInt(createdbyA[0]) : 0;
                    createdbyB = createdbyB ? parseInt(createdbyB[0]) : 0;

                    return that.sortState[columnName]
                        ? createdbyB - createdbyA
                        : createdbyA - createdbyB;
                });
            }
            else if (columnName === "Customerid") {
                aSortedData = [...aData].sort(function (a, b) {
                    return that.sortState[columnName]
                        ? (b.Customerid || "").localeCompare(a.Customerid || "")
                        : (a.Customerid || "").localeCompare(b.Customerid || "");
                });
            }
            else if (columnName === "Customername") {
                aSortedData = [...aData].sort(function (a, b) {
                    return that.sortState[columnName]
                        ? (b.Customername || "").localeCompare(a.Customername || "")
                        : (a.Customername || "").localeCompare(b.Customername || "");
                });
            }
            else if (columnName === "Createdon") {
                aSortedData = [...aData].sort(function (a, b) {
                    var createdonA = a.Createdon instanceof Date ? a.Createdon : new Date(a.Createdon);
                    var createdonB = b.Createdon instanceof Date ? b.Createdon : new Date(b.Createdon);

                    if (isNaN(createdonA) && isNaN(createdonB)) return 0;
                    if (isNaN(createdonA)) return that.sortState[columnName] ? 1 : -1;
                    if (isNaN(createdonB)) return that.sortState[columnName] ? -1 : 1;

                    return that.sortState[columnName] ? createdonB - createdonA : createdonA - createdonB;
                });
            }
            else if (columnName === "InvoiceNumber") {
                aSortedData = [...aData].sort(function (a, b) {
                    return that.sortState[columnName]
                        ? (b.InvoiceNumber || "").localeCompare(a.InvoiceNumber || "")
                        : (a.InvoiceNumber || "").localeCompare(b.InvoiceNumber || "");
                });
            }
            else {
                aSortedData = [...aData];
            }


            var oNetwrSum = aSortedData.reduce(function (sum, item) {
                return sum + parseFloat(item.Netwr || 0);
            }, 0);


            this.getView().getModel("totalModel").setProperty("/oNetwrSum", oNetwrSum);
            oJsonModel.setData(aSortedData);

            this._loadTableData();
        },



        _loadTableData: function (e) {
            var t = this;
            this.oTable = this.getView().byId("reqeustForm");
            var t = [];
            var r = this.getOwnerComponent().getModel();
            var oJsonModel = this.getView().getModel("oJsonModel");

            this.oTable.setModel(oJsonModel);
            var aSortedData = oJsonModel ? oJsonModel.getData() : [];
            for (var o = 0; o < this.propertiesColumnsHeader.length; o++) {
                var s = "label.tableColumn." + this.propertiesColumnsHeader[o];
                var a = "auto";
                if (this.propertiesColumnsHeader[o] === "Customername" || this.propertiesColumnsHeader[o] === "Customerid") {
                    t.push({
                        columnName: this.propertiesColumnsHeader[o],
                        colDes: this.getText(s),
                        columnWidth: "20rem",
                        mergeDuplicates: false,
                        filterValue: "",
                        sorted: false,
                    });
                } else {
                    t.push({
                        columnName: this.propertiesColumnsHeader[o],
                        colDes: this.getText(s),
                        columnWidth: a,
                        mergeDuplicates: false,
                        filterValue: "",
                        sorted: false,
                    });
                }
            }
            this.getView().getModel("ColumnsModel").setData(t);
            this.oTable.bindAggregation("items", {
                path: "/",
                template: new sap.m.ColumnListItem({
                    type: "Navigation",
                    press: this.onEdit.bind(this),
                    cells: t.map(function (e) {
                        if (e.columnName === "Customername") {
                            return new sap.m.ObjectIdentifier({
                                title: {
                                    path: e.columnName
                                },
                                titleActive: true,
                                visible: {
                                    parts: ["Total"],
                                    formatter: function (sTotal) {
                                        return sTotal !== 'X';
                                    }
                                }
                            });
                        } else if (e.columnName === "Customerid") {
                            return new sap.m.ObjectIdentifier({
                                title: {
                                    path: e.columnName
                                },
                                visible: {
                                    parts: ["Total"],
                                    formatter: function (sTotal) {
                                        return sTotal !== 'X';
                                    }
                                }
                            });
                        } else if (e.columnName === "Createdon") {
                            return new sap.m.Text({
                                text: {
                                    path: e.columnName,
                                    formatter: this.formatter.dateFormatter
                                }
                            });
                        } else if (e.columnName === "Jobid") {
                            return new sap.m.Text({
                                text: {
                                    parts: [e.columnName, "Total"],
                                    formatter: this.formatter.removeLeadingZero
                                }
                            });
                        } else if (e.columnName === "Netwr") {
                            return new sap.m.ObjectIdentifier({
                                title: {
                                    path: e.columnName
                                },
                                titleActive: {
                                    path: "Total",
                                    formatter: this.formatter.activeTotal
                                }
                            });
                        }

                        else if (e.columnName === "InvoiceNumber") {
                            return new sap.m.Link({
                                text: {
                                    path: e.columnName
                                },
                                press: function (oEvent) {
                                    var sInvoiceNumber = oEvent.getSource().getText();
                                    if (!this._busyDialog) {
                                        this._busyDialog = new sap.m.BusyDialog({
                                            text: "Loading PDF, please wait..."
                                        });
                                    }

                                    this._busyDialog.open();

                                    var sExtractedInvoiceNumber = sInvoiceNumber.split("-").pop();

                                    var oInvoiceNumberFilter = new sap.ui.model.Filter(
                                        "InvoiceNumber",
                                        sap.ui.model.FilterOperator.EQ,
                                        sExtractedInvoiceNumber
                                    );

                                    var oModel = this.getOwnerComponent().getModel();

                                    var that = this;
                                    oModel.read("/pdfInvoiceSet", {
                                        filters: [oInvoiceNumberFilter],
                                        success: function (oData) {
                                            console.log("Success:", oData);

                                            if (oData && oData.results && oData.results.length > 0) {
                                                var pdfContentBase64 = oData.results[0].pdfContent;
                                                var binaryData = atob(pdfContentBase64);

                                                var byteArray = new Uint8Array(binaryData.length);
                                                for (var i = 0; i < binaryData.length; i++) {
                                                    byteArray[i] = binaryData.charCodeAt(i);
                                                }

                                                var blob = new Blob([byteArray], { type: "application/pdf" });

                                                var url = URL.createObjectURL(blob);

                                                window.open(url, "_blank");
                                                that._busyDialog.close();
                                            } else {
                                                sap.m.MessageBox.error(
                                                    "No PDF content found for the specified InvoiceNumber."
                                                );
                                            }
                                        },
                                        error: function (oError) {
                                            MessageBox.error("Failed to load the PDF: " + oError.responseText);
                                        },
                                    });
                                }.bind(this)
                            });
                        }

                        else {
                            return new sap.m.Text({
                                text: {
                                    path: e.columnName
                                },
                                wrapping: true,
                                wrappingType: "Hyphenated"
                            });
                        }
                    }.bind(this)),
                    selectable: {
                        parts: ["Total"],
                        formatter: function (sTotal) {
                            return sTotal !== 'X';
                        },
                    },
                }),
            });
            this.oTable.attachUpdateFinished(function () {
                this._updateFooter();
            }.bind(this));

            this.oTable.attachSelectionChange(function () {
                this._updateFooter();
            }.bind(this));

            this._updateFooter = function () {
                var aItems = this.oTable.getItems();
                var oNetwrSumAll = 0;
                var oNetwrSumSelected = 0;
                var iSelectedCount = 0;
                aItems.forEach(function (oItem) {
                    var oContext = oItem.getBindingContext();
                    if (oContext) {
                        var oData = oContext.getObject();
                        var netwrValue = parseFloat(oData.Netwr || 0);

                        oNetwrSumAll += netwrValue;

                        if (oItem.getSelected()) {
                            oNetwrSumSelected += netwrValue;
                            iSelectedCount++;
                        }
                    }
                });

                var sDisplayValue = iSelectedCount > 0
                    ? oNetwrSumSelected
                    : oNetwrSumAll;

                var oTotalModel = this.getView().getModel("totalModel");
                oTotalModel.setProperty("/oDisplayValue", sDisplayValue);

                if (this.oFooterRow) {
                    this.oFooterRow.destroy();
                }
                this.oFooterRow = new sap.m.ColumnListItem({
                    cells: t.map(function (e) {
                        if (e.columnName === "Netwr") {
                            return new sap.m.ObjectIdentifier({
                                title: "{totalModel>/oDisplayValue}",
                                titleActive: false,
                            });
                        } else {
                            return new sap.m.Text({
                                text: "",
                            });
                        }
                    }),
                });
                this.oTable.addItem(this.oFooterRow);
            }.bind(this);
            this.oTable.setModel(oJsonModel);
        },


        onAfterRendering: function () {
            this.onSearch()
        },
        onCustomerLiveChange: function (e) {
            var t = this.getResourceBundle().getText("customerIdMinimumLength"),
                r = [],
                s = "/CustomerSet";
            if (e.getParameter("newValue").length < 6) {
                this.getModel("worklistView").setProperty("/customerName", t);
                this.getModel("worklistView").setProperty("/customerState", "Error")
            } else if (e.getParameter("newValue").length === "") {
                this.getModel("worklistView").setProperty("/customerName", "");
                this.getModel("worklistView").setProperty("/customerState", "None")
            } else if (e.getParameter("newValue").length >= 6) {
                this.getModel("worklistView").setProperty("/customerName", "");
                this.getModel("worklistView").setProperty("/customerState", "None");
                r.push(new o("Kunnr", sap.ui.model.FilterOperator.Contains, this.formatter.addLeadingZero(e.getParameter("newValue"))));
                e.getSource().setValue(this.formatter.addLeadingZero(e.getParameter("newValue"), 10));
                var a = {
                    filters: r,
                    success: function (e, t) {
                        if (e.results.length === 0) {
                            this.getModel("worklistView").setProperty("/customerName", this.getResourceBundle().getText("customerDoesNotExist"));
                            this.getModel("worklistView").setProperty("/customerState", "Error")
                        } else if (e.results.length > 0) {
                            this.getModel("worklistView").setProperty("/customerName", e.results[0].Name1);
                            this.getModel("worklistView").setProperty("/customerState", "Success")
                        }
                    }.bind(this),
                    error: function (e) {
                        this.getModel("worklistView").setProperty("/customerName", this.getResourceBundle().getText("customerFetchError"));
                        this.getModel("worklistView").setProperty("/customerState", "Error")
                    }.bind(this)
                };
                this.getModel().read(s, a)
            }
        },
        onUpdateFinished: function (e) {
            var t, r = e.getSource(),
                o = e.getParameter("total");
            if (o && r.getBinding("items").isLengthFinal()) {
                t = this.getResourceBundle().getText("worklistTableTitleCount", [o])
            } else {
                t = this.getResourceBundle().getText("worklistTableTitle")
            }
            this.getModel("worklistView").setProperty("/worklistTableTitle", t)
        },
        _filter: function (e) {
            var t = [];
            for (var r = 0; r < e.length; r++) {
                var a;
                if (e[r].getControl() instanceof sap.m.ComboBox) {
                    a = e[r].getControl().getSelectedKey()
                } else if (e[r].getControl() instanceof sap.m.MultiInput) {
                    a = e[r].getControl().getTokens()
                } else if (e[r].getControl() instanceof sap.m.Input) {
                    a = e[r].getControl().getValue()
                } else if (e[r].getControl() instanceof sap.m.DateRangeSelection) {
                    a = e[r].getControl().getValue()
                }
                if (!a) {
                    if (e[r].getControl().getItems) {
                        if (e[r].getControl().getItems().length > 0) {
                            for (var i = 0; i < e[r].getControl().getItems().length; i++) {
                                if (e[r].getControl().getItems()[i] instanceof sap.m.Input) {
                                    a = e[r].getControl().getItems()[i].getValue()
                                } else if (e[r].getControl().getItems()[i] instanceof sap.m.ComboBox) {
                                    a = e[r].getControl().getItems()[i].getSelectedKey()
                                } else if (e[r].getControl().getItems()[i] instanceof sap.m.DateRangeSelection) {
                                    a = e[r].getControl().getItems()[i].getValue()
                                } else if (e[r].getControl().getItems()[i] instanceof sap.m.MultiInput) {
                                    a = e[r].getControl().getItems()[i].getValue()
                                }
                            }
                        }
                    }
                }
                if (a) {
                    if (e[r].getProperty("name") === "Createdon") {
                        var n = a.substr(6, 4) + a.substr(3, 2) + a.substr(0, 2);
                        var l = a.substr(19, 4) + a.substr(16, 2) + a.substr(13, 2);
                        t.push(new o("Comments", s.BT, n, l))
                    } else if (e[r].getProperty("name") === "Salesorder") {
                        for (var i = 0; i < e[r].getControl().getTokens().length; i++) {
                            a = e[r].getControl().getTokens()[i].getKey()
                            t.push(new o(e[r].getProperty("name"), s.Contains, a))
                            a = "";
                        }
                    } else {
                        t.push(new o(e[r].getProperty("name"), s.Contains, a))
                    }
                }
            }
            t.push(new o("Loekz", s.EQ, false));
            return t
        },

        onHandleValuehelpSalesOrder: function (oEvent) {
            var aInput = this.byId("_IDGenInput4").getTokens();

            var oModel = this.getView().getModel();
            var aProducts = oModel.getProperty("/SalesOrderNumber");

            if (!this._oValueHelpDialog) {
                this._oValueHelpDialog = sap.ui.xmlfragment("com.interplex.zamlabreq.fragment.SalesOrder", this);
                this.getView().addDependent(this._oValueHelpDialog);
            }

            for (var inputValue = 0; inputValue < aInput.length; inputValue++) {
                for (var type = 0; type < aProducts.length; type++) {
                    if (aProducts[type].Name === aInput[inputValue].getText()) {
                        aProducts[type].selected = true;
                    }
                }
                oModel.setProperty("/SalesOrderNumberSet", aProducts);
            }
            this._oValueHelpDialog.open();
        },



        handleValueHelpOrderClose: function (oEvent) {
            this.byId("_IDGenInput4").removeAllTokens();
            var oSelectedItems = oEvent.getParameter("selectedItems"),
                oInput = this.byId("_IDGenInput4");
            var aTitle = [];
            for (var title = 0; title < oSelectedItems.length; title++) {
                var text = oSelectedItems[title].getTitle();
                aTitle.push(text);
            }

            for (var plant = 0; plant < aTitle.length; plant++) {
                this.byId("_IDGenInput4").addToken(new sap.m.Token({
                    key: aTitle[plant],
                    text: aTitle[plant]
                }));
            }
            if (!oSelectedItems) {
                oInput.resetProperty("value");
            }
        },



        // onUseDateChange: function ( e ) {
        //     var t = e.getParameter( "from" ),
        //         r = e.getParameter( "to" );
        //     if ( t !== null && r !== null ) {
        //         var o = this.formatter.date_diff_indays( t, r );
        //         if ( o > 60 ) {
        //             e.getSource().setValueState( "Error" );
        //             e.getSource().setValueStateText( this.getText( "usedateDiff" ) );
        //             e.getSource().focus();
        //             this.useDateError = true
        //         } else {
        //             e.getSource().setValueState( "None" );
        //             e.getSource().setValueStateText( "" );
        //             this.useDateError = false
        //         }
        //     } else {
        //         e.getSource().setValueState( "Error" );
        //         e.getSource().setValueStateText( this.getText( "mandatoryFieldErrroMessage" ) );
        //         e.getSource().focus();
        //         this.useDateError = true
        //     }
        // },
        onSelectionChange: function (e) {
            var t = this.getView().byId("reqeustForm"),
                r = t.getSelectedContextPaths(),
                o = t.getModel().getObject(r[0]);
            if (r.length > 0) {
                if (r.length === 1) {
                    if (o.Total === "X") {
                        this.oViewModel.setProperty("/createSalesOrder", false);
                        this.oViewModel.setProperty("/deleteRequestForm", false)
                    } else {
                        this.oViewModel.setProperty("/createSalesOrder", true);
                        this.oViewModel.setProperty("/deleteRequestForm", true)
                    }
                } else {
                    this.oViewModel.setProperty("/createSalesOrder", true);
                    this.oViewModel.setProperty("/deleteRequestForm", true)
                }
            } else {
                this.oViewModel.setProperty("/createSalesOrder", false);
                this.oViewModel.setProperty("/deleteRequestForm", false)
            }
        },
        getSelectedJobIds: function (e) {
            var t = e.getSource().getParent().getParent(),
                r = t.getSelectedContextPaths(),
                o = {},
                s = t.getModel().getObject(r[0]);
            o.Communication = s.Jobid;
            return o
        },
        getSelectedRecord: function (e) {
            var t = this.byId("reqeustForm"),
                r = t.getSelectedContextPaths(),
                o = t.getModel().getObject(r[0]);
            if (o) {
                delete o.__metadata;
                delete o.RequestToItemsNav
            }
            return o
        },
        getSelectedRecords: function (e) {
            var t = this.byId("reqeustForm"),
                r = t.getSelectedContextPaths(),
                o = [];
            for (var s = 0; s < r.length; s++) {
                var a = t.getModel().getObject(r[s]);
                if (a && a.Total !== "X") {
                    delete a.__metadata;
                    delete a.RequestToItemsNav
                }
                o.push(a)
            }
            return o
        },
        onDelete: function (e) {
            this.selectedRecord = this.getSelectedRecord(e);
            this.sMsg = this.getText("confirmDeletion");
            this._confirmDailog()
        },
        _confirmDailog: function (e) {
            var t = new sap.m.Dialog({
                title: this.getText("salesOrderConfirm"),
                type: "Message",
                content: new sap.m.Text({
                    text: this.sMsg
                }),
                beginButton: new sap.m.Button({
                    type: sap.m.ButtonType.Emphasized,
                    text: this.getText("salesOrderSubmit"),
                    press: function () {
                        this._triggerDelete();
                        t.close()
                    }.bind(this)
                }),
                endButton: new sap.m.Button({
                    text: this.getText("salesOrderCancel"),
                    press: function () {
                        t.close()
                    }
                }),
                afterClose: function () {
                    t.destroy()
                }
            });
            t.open()
        },
        _triggerDelete: function (e) {
            this.selectedRecord.Loekz = true;
            this.selectedRecord.Createdon = this.formatter.dateTimeFormatter(this.selectedRecord.Createdon);
            sap.ui.core.BusyIndicator.show(0);
            this.getModel().create("/RequestHeaderSet", this.selectedRecord, {
                success: function (e, t) {
                    this.onSearch();
                    i.show(this.getText("deletedSuccessfully"));
                    sap.ui.core.BusyIndicator.hide()
                }.bind(this),
                error: function (e) {
                    sap.ui.core.BusyIndicator.hide()
                }.bind(this)
            })
        },
        onCreate: function () {
            this.getRouter().navTo("Detail", {
                mode: "CREATE"
            });

        },
        onEdit: function (e) {
            var t = e.getSource().getBindingContext().getProperty("Total");
            if (!t) {
                this.getRouter().navTo("Detail", {
                    jobId: e.getSource().getBindingContext().getProperty("Jobid"),
                    mode: "DISPLAY"
                })
            }
        },
        onShowSalesOrder: function (e) {
            var t = e.getSource().getBindingContext().getPath();
            var r = e.getSource().getParent().getParent().getModel().getObject(t);
            this.getRouter().navTo("SalesOrder", {
                SalesOrder: r.Salesorder
            })
        },
        handleBatchValueHelp: function (e) {
            this.inputId = e.getSource().getId();
            if (!this._valueBatchHelpDialog) {
                this._valueBatchHelpDialog = sap.ui.xmlfragment("com.interplex.zamlabreq.fragment.Customer", this);
                this.getView().addDependent(this._valueBatchHelpDialog)
            }
            this._valueBatchHelpDialog.getBinding("items").filter([]);
            this._valueBatchHelpDialog.open()
        },
        _handleBatchValueHelpSearch: function (e) {
            var t = e.getParameter("value");
            var r = [];
            r.push(new o("Kunnr", s.Contains, t));
            r.push(new o("Mcod1", s.Contains, t.toUpperCase().toString()));
            r.push(new o("Mcod2", s.Contains, t.toUpperCase().toString()));
            e.getSource().getBinding("items").filter(new o({
                filters: r,
                and: false
            }))
        },
        _handleBatchValueHelpClose: function (e) {
            var t = e.getParameter("selectedItem");
            if (t) {
                var r = sap.ui.getCore().byId(this.inputId);
                r.setValue(t.getTitle().toUpperCase())
            }
            e.getSource().getBinding("items").filter([])
        },
        onMessagePopoverPress: function (e) {
            this._oPopover.openBy(e.getSource())
        },
        onCreateSalesOrder: function (e) {
            sap.ui.core.BusyIndicator.show(0);
            this.getModel().create("/SalesOrderSet", e, {
                success: function (e, t) {
                    this.onSearch();
                    var r = e.Communication.split(";");
                    var o = this.oMessage.getData().length ? this.oMessage.getData() : [];
                    var s = this.getResourceBundle().getText("jobIdText");
                    for (var a = 0; a < r.length; a++) {
                        var i = {};
                        if (r[a]) {
                            i.type = r[a].split("|")[0];
                            i.msg = s + " " + r[a].split("|")[1];
                            o.push(i)
                        }
                    }
                    this.oMessage.setData(o);
                    this.onRefreshModel("message");
                    this.onClose();
                    sap.ui.core.BusyIndicator.hide()
                }.bind(this),
                error: function (e) {
                    this.onClose();
                    n.handleOdataError(e);
                    sap.ui.core.BusyIndicator.hide()
                }.bind(this)
            })
        },
        // onSubmit: function ( e ) {
        //     this.oMessage.setData( {} );
        //     var t = this._oSalesInfoDialog.getContent()[0].getContent();
        //     if ( this._validate( t ) ) {
        //         var r = this.getSelectedRecords();
        //         for ( var o = 0; o < r.length; o++ ) {
        //             if ( !r[o].Salesorder ) {
        //                 this.onCreateSalesOrder( r[o] )
        //             }
        //         }
        //     }
        // },
        onSubmit: function (e) {
            this.oMessage.setData({});
            var t = this._oSalesInfoDialog.getContent()[0].getContent();

            if (this._validate(t)) {
                var r = this.getSelectedRecords();
                console.log("Selected Records:", r);

                for (var o = 0; o < r.length; o++) {
                    console.log("Processing record:", r[o]);
                    this.onCreateSalesOrder(r[o]); // Call onCreateSalesOrder for all records
                }
            }
        },


        // onSalesDetails: function ( e ) {
        //     this.sObjectPath = e.getSource().getParent().getParent().getSelectedContextPaths()[0];
        //     this.aPayLoad = this.getSelectedRecord();
        //     if ( !this.aPayLoad.Salesorder ) {
        //         if ( !this._oSalesInfoDialog ) {
        //             this._oSalesInfoDialog = sap.ui.xmlfragment( "idSalesInfoDialog", "com.interplex.zamlabreq.fragment.SalesOrderInfo", this )
        //         }
        //         this._oSalesInfoDialog.bindElement( {
        //             path: this.sObjectPath
        //         } );
        //         this._resetState( this._oSalesInfoDialog.getContent()[0].getContent() );
        //         this.getView().addDependent( this._oSalesInfoDialog );
        //         this._oSalesInfoDialog.open()
        //     } else {
        //         n.openAlertDialog( this.getText( "salesOrderExist" ) )
        //     }
        // },
        
        onSalesDetails: function (e) {
            this.sObjectPath = e.getSource().getParent().getParent().getSelectedContextPaths()[0];
            this.aPayLoad = this.getSelectedRecord();

            if (!this._oSalesInfoDialog) {
                this._oSalesInfoDialog = sap.ui.xmlfragment("idSalesInfoDialog", "com.interplex.zamlabreq.fragment.SalesOrderInfo", this);
                this.getView().addDependent(this._oSalesInfoDialog);
            }

            var oForm = this._oSalesInfoDialog.getContent()[0];
            oForm.getContent().forEach(function (control) {
                if (control.setValue) {
                    control.setValue("");
                }
            });

            sap.ui.core.Fragment.byId("idSalesInfoDialog", "a_IDGenInput1").setValue("OR"); 
            sap.ui.core.Fragment.byId("idSalesInfoDialog", "a_IDGenInput2").setValue("1020");
            sap.ui.core.Fragment.byId("idSalesInfoDialog", "a_IDGenInput3").setValue("10");
            sap.ui.core.Fragment.byId("idSalesInfoDialog", "a_IDGenInput4").setValue("O1"); 
            sap.ui.core.Fragment.byId("idSalesInfoDialog", "a_IDGenInput5").setValue("1021"); 

            this._oSalesInfoDialog.bindElement({
                path: this.sObjectPath
            });

            this._resetState(oForm.getContent());
            this._oSalesInfoDialog.open();
        },



        onClose: function (e) {
            if (this._oSalesInfoDialog) {
                this._oSalesInfoDialog.close()
            }
        },
        _onObjectMatched: function (e) {
            this.onSearch()
        },
        handleValueHelpCustomer: function (e) {
            var t = ["Kunnr", "Name1", "Vkorg"];
            var r = [{
                groupName: "__$INTERNAL$",
                name: "Kunnr",
                visibleInFilterBar: true,
                supportMultiselect: true,
                mandatory: false,
                control: sap.m.Input
            }, {
                groupName: "__$INTERNAL$",
                name: "Name1",
                visibleInFilterBar: true,
                supportMultiselect: true,
                mandatory: false,
                control: sap.m.Input
            }, {
                groupName: "__$INTERNAL$",
                name: "Vkorg",
                visibleInFilterBar: true,
                partOfCurrentVariant: true,
                supportMultiselect: true,
                mandatory: false,
                control: sap.m.Input,
                defaultInputValue: '1020'
            }];
            var o = {
                Control: e.getSource(),
                oController: this,
                sVHEntitySetName: "CustomerSet",
                sVHEntityTypeName: "Customer",
                sVHFieldName: "Kunnr",
                supportMultiselect: false,
                mandatory: true,
                aColumnFieldName: t,
                afterCloseFunction: this.afterCloseFunction,
                oFilterBarConfig: r
            };
            this._onSelectionChange(o)
        },
        valueHelpSalesOrganization: function (e) {
            var t = ["Vkorg", "Vtext"];
            var r = [{
                groupName: "__$INTERNAL$",
                name: "Vkorg",
                visibleInFilterBar: true,
                supportMultiselect: true,
                control: sap.m.Input
            }, {
                groupName: "__$INTERNAL$",
                name: "Vtext",
                visibleInFilterBar: true,
                supportMultiselect: true,
                control: sap.m.Input
            }];
            var o = {
                Control: e.getSource(),
                oController: this,
                sVHEntitySetName: "SalesOrganizationSet",
                sVHEntityTypeName: "SalesOrganization",
                sVHFieldName: "Vkorg",
                aColumnFieldName: t,
                oFilterBarConfig: r
            };
            this._onSelectionChange(o)
        },
        valueHelpSalesDocumentType: function (e) {
            var t = ["Auart", "Bezei"];
            var r = [{
                groupName: "__$INTERNAL$",
                name: "Auart",
                visibleInFilterBar: true,
                supportMultiselect: true,
                control: sap.m.Input
            }, {
                groupName: "__$INTERNAL$",
                name: "Bezei",
                visibleInFilterBar: true,
                supportMultiselect: true,
                control: sap.m.Input
            }];
            var o = {
                Control: e.getSource(),
                oController: this,
                sVHEntitySetName: "SalesDocumentTypeSet",
                sVHEntityTypeName: "SalesDocumentType",
                sVHFieldName: "Auart",
                aColumnFieldName: t,
                oFilterBarConfig: r
            };
            this._onSelectionChange(o)
        },
        valueHelpDistributionChannel: function (e) {
            var t = ["Vtweg", "Vtext"];
            var r = [{
                groupName: "__$INTERNAL$",
                name: "Vtweg",
                visibleInFilterBar: true,
                supportMultiselect: true,
                control: sap.m.Input
            }, {
                groupName: "__$INTERNAL$",
                name: "Vtext",
                visibleInFilterBar: true,
                supportMultiselect: true,
                control: sap.m.Input
            }];
            var o = {
                Control: e.getSource(),
                oController: this,
                sVHEntitySetName: "DistributionChannelSet",
                sVHEntityTypeName: "DistributionChannel",
                sVHFieldName: "Vtweg",
                aColumnFieldName: t,
                oFilterBarConfig: r
            };
            this._onSelectionChange(o)
        },
        valueHelpDivisions: function (e) {
            var t = ["Spart", "Vtext"];
            var r = [{
                groupName: "__$INTERNAL$",
                name: "Spart",
                visibleInFilterBar: true,
                supportMultiselect: true,
                mandatory: true,
                control: sap.m.Input
            }, {
                groupName: "__$INTERNAL$",
                name: "Vtext",
                visibleInFilterBar: true,
                supportMultiselect: true,
                mandatory: false,
                control: sap.m.Input
            }];
            var o = {
                Control: e.getSource(),
                oController: this,
                sVHEntitySetName: "DivisionsSet",
                sVHEntityTypeName: "Divisions",
                sVHFieldName: "Spart",
                aColumnFieldName: t,
                oFilterBarConfig: r
            };
            this._onSelectionChange(o)
        },
        valueHelpPlant: function (e) {
            var t = ["Werks", "Name1"];
            var r = [{
                groupName: "__$INTERNAL$",
                name: "Werks",
                visibleInFilterBar: true,
                supportMultiselect: true,
                control: sap.m.Input
            }, {
                groupName: "__$INTERNAL$",
                name: "Name1",
                visibleInFilterBar: true,
                supportMultiselect: true,
                control: sap.m.Input
            }];
            var o = {
                Control: e.getSource(),
                oController: this,
                sVHEntitySetName: "PlantSet",
                sVHEntityTypeName: "Plant",
                sVHFieldName: "Werks",
                aColumnFieldName: t,
                oFilterBarConfig: r
            };
            this._onSelectionChange(o)
        }

    });
});
