
sap.ui.define([
    "sap/ui/core/mvc/Controller",

], (Controller) => {
    "use strict";

    return Controller.extend("com.interplex.zpurchasereq.controller.View2", {

        onInit: function () {
            var device = sap.ui.Device.system;
            if (device.phone == true || device.tablet == true) {
                var layoutMmodel = new JSONModel({ layout: "OneColumn" });
                this.getView().setModel(layoutMmodel, "layout");
            } else {
                var purchaseOrder = this.getOwnerComponent().getModel("i18n").getResourceBundle().getText("purchaseOrderItem");
                var layoutMmodel = new sap.ui.model.json.JSONModel({ layout: "TwoColumnsMidExpanded" });
                this.getView().setModel(layoutMmodel, "layout");
            }
            var activationMmodel = new sap.ui.model.json.JSONModel({ visible: false, purchaseOrder: purchaseOrder });
            this.getView().setModel(activationMmodel, "activation");
            this.mrnData();
        },

        mrnData: function () {
            var that = this;
            var oModel = this.getOwnerComponent().getModel();
            oModel.read("/MRNSet", {
                success: function (oData) {
                    var oMRNModel = new sap.ui.model.json.JSONModel(oData.results);
                    that.getView().setModel(oMRNModel, "oMRNModel");
                    console.log("oMRNModel", oMRNModel);
                },
                error: function (oError) {
                    new sap.m.MessageBox.error("Unable to fetch MRN data");
                }
            })
        },


        onSearch: function (oEvent) {
            var that = this;
            var oModel = this.getOwnerComponent().getModel();

            var sMRN = this.byId("idFilterBar").getFilterGroupItems()[0].getControl().getValue();

            if (!sMRN) {
                sap.m.MessageBox.error("Please enter MRN");
                return;
            }

            var oFilter = new sap.ui.model.Filter("Zmrno", sap.ui.model.FilterOperator.EQ, sMRN);

            oModel.read("/PostHeaderSet", {
                filters: [oFilter],
                success: function (oData) {
                    oData.results.forEach(function (oHeader) {
                        oHeader.BackendErfmg = oHeader.Erfmg;
                        oHeader.Erfmg = "0.000";
                    });

                    var oHeaderModel = new sap.ui.model.json.JSONModel(oData.results);
                    that.getView().setModel(oHeaderModel, "oHeaderModel");
console.log("oHeaderModel", oHeaderModel);
                    if (oData.results && oData.results.length > 0) {
                        var oFirst = oData.results[0];
                        that.byId("txtMRNHeader").setText(oFirst.Zmrno || "");
                        that.byId("txtPlantHeader").setText(oFirst.Werks || "");
                    }
                },
                error: function () {
                    sap.m.MessageBox.error("Unable to fetch header data");
                }
            });
        },
        onLabstChange: function (oEvent) {
            // var oInput = oEvent.getSource();
            // var oItemModel = this.getView().getModel("oItemModel");
            // var oContext = oInput.getBindingContext("oItemModel");

            // if (oContext) {
            //     var sPath = oContext.getPath();
            //     var sValue = oEvent.getParameter("value");
            //     oItemModel.setProperty(sPath + "/Labst", sValue);
            // }

            // this.onApplyQtySum();
            var oCheckBox = oEvent.getSource();
            var bSelected = oEvent.getParameter("selected");
            var oContext = oCheckBox.getBindingContext("oItemModel");

            if (oContext) {
                // ✅ Update model value manually
                oContext.getModel().setProperty(oContext.getPath() + "/Sel", bSelected);
            }

            // ✅ Now that the model is updated, run the total calculation
            this.onApplyQtySum();
        },

        onApplyQtySum: function () {
            // var oItemModel = this.getView().getModel("oItemModel");
            // var oHeaderModel = this.getView().getModel("oHeaderModel");
            // var oHeaderData = this._oSelectedHeaderContext.getObject();
            // var aItemData = oItemModel.getData();

            // var aSelectedItems = aItemData.filter(function (oItem) {
            //     return oItem.Sel === true;
            // });

            // if (aSelectedItems.length > 0) {
            //     var fSum = aSelectedItems.reduce(function (acc, oItem) {
            //         return acc + (parseFloat(oItem.Labst) || 0);
            //     }, 0);
            //     oHeaderData.Erfmg = fSum.toFixed(3);
            // } else {
            //     oHeaderData.Erfmg = oHeaderData.BackendErfmg;
            // }

            // oHeaderModel.refresh(true);
            var oItemModel = this.getView().getModel("oItemModel");
            var oHeaderModel = this.getView().getModel("oHeaderModel");
            var oHeaderData = this._oSelectedHeaderContext.getObject();
            var aItemData = oItemModel.getData();

            var aSelectedItems = aItemData.filter(function (oItem) {
                return oItem.Sel === true;
            });

            if (aSelectedItems.length > 0) {
                var fSum = aSelectedItems.reduce(function (acc, oItem) {
                    return acc + (parseFloat(oItem.Labst) || 0);
                }, 0);
                oHeaderData.Erfmg = fSum.toFixed(3);
            } else {
                // Show 0.000 when no checkbox is selected
                oHeaderData.Erfmg = "0.000";
            }

            oHeaderModel.refresh(true);
        },



        onPress: function (oEvent) {
            var that = this;
            var oModel = this.getOwnerComponent().getModel();

            var oListItem = oEvent.getParameter("listItem");
            var oNewContext = oListItem.getBindingContext("oHeaderModel");
            var oNewHeaderData = oNewContext.getObject();

            // var oPrevContext = this._oSelectedHeaderContext;
            // if (oPrevContext && oPrevContext.getPath() !== oNewContext.getPath()) {
            //     var oPrevHeaderData = oPrevContext.getObject();
            //     oPrevHeaderData.Erfmg = oPrevHeaderData.BackendErfmg;
            // }

            // this._oSelectedHeaderContext = oNewContext;

            // if (!oNewHeaderData.BackendErfmg) {
            //     oNewHeaderData.BackendErfmg = oNewHeaderData.Erfmg;
            // }

            // this.getView().getModel("oHeaderModel").refresh(true);
            var oPrevContext = this._oSelectedHeaderContext;
            if (oPrevContext && oPrevContext.getPath() !== oNewContext.getPath()) {
                var oPrevHeaderData = oPrevContext.getObject();
                oPrevHeaderData.Erfmg = "0.000";
            }

            this._oSelectedHeaderContext = oNewContext;

            // Store original backend value once
            if (!oNewHeaderData.BackendErfmg) {
                oNewHeaderData.BackendErfmg = oNewHeaderData.Erfmg;
            }

            this.getView().getModel("oHeaderModel").refresh(true);


            var aFilters = [];
            if (oNewHeaderData.Idnrk) {
                aFilters.push(new sap.ui.model.Filter("Matnr", sap.ui.model.FilterOperator.EQ, oNewHeaderData.Idnrk));
            }
            if (oNewHeaderData.Werks) {
                aFilters.push(new sap.ui.model.Filter("Werks", sap.ui.model.FilterOperator.EQ, oNewHeaderData.Werks));
            }
            if (oNewHeaderData.Zmrno) {
                aFilters.push(new sap.ui.model.Filter("Zmrno", sap.ui.model.FilterOperator.EQ, oNewHeaderData.Zmrno));
            }
            if (oNewHeaderData.Zmrni) {
                aFilters.push(new sap.ui.model.Filter("Zmrni", sap.ui.model.FilterOperator.EQ, oNewHeaderData.Zmrni));
            }

            var oFilter = new sap.ui.model.Filter({
                filters: aFilters,
                and: true
            });

            oModel.read("/PostItemSet", {
                filters: [oFilter],
                success: function (oData) {
                    oData.results.forEach(function (item) {
                        item.LabstOrig = item.Labst;
                    });
                    var oItemModel = new sap.ui.model.json.JSONModel(oData.results);
                    that.getView().setModel(oItemModel, "oItemModel");
                    that.onApplyQtySum();

                },
                error: function () {
                    sap.m.MessageBox.error("Unable to fetch item data");
                }
            });
        },
        onValueHelpMRN: function (oEvent) {
            var oView = this;

            if (!this._oValueHelpDialog) {
                this._oValueHelpDialog = sap.ui.xmlfragment(
                    "com.interplex.zpurchasereq.fragments.mrn",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialog);
            }

            var oModel = this.getOwnerComponent().getModel("oMRNModel");
            this._oValueHelpDialog.setModel(oModel);

            this._oValueHelpDialog.open();
        },
        onVHClose: function () {
            this._oValueHelpDialog.close();
        },
        onSelectMRN: function (oEvent) {
            var oSelected = oEvent.getSource().getBindingContext("oMRNModel").getObject();
            var sMRN = oSelected.Zmrno;

            var oInput = this.byId("_IDGenFilterGroupItem4").getControl();
            oInput.setValue(sMRN);

            this._oValueHelpDialog.close();
        },
        onConfirm: function (oEvent) {
            var that = this;
            var oModel = this.getOwnerComponent().getModel();

            var oHeaderData = this._oSelectedHeaderContext.getObject();
            var aItemData = this.getView().getModel("oItemModel").getData();

            var aSelectedItems = aItemData.filter(function (item) {
                return item.Sel === true;
            });

            if (aSelectedItems.length === 0) {
                sap.m.MessageBox.error("Please select at least one item to post!");
                return;
            }

            sap.m.MessageBox.confirm(
                "Do you want to create a Transfer Order (TO)?",
                {
                    actions: [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                    onClose: function (sAction) {
                        if (sAction !== sap.m.MessageBox.Action.YES) {
                            return;
                        }

                        var oPayload = {
                            Bdmng: oHeaderData.Bdmng,
                            Meins: oHeaderData.Meins,
                            Erfmg: oHeaderData.Erfmg,
                            Erfme: oHeaderData.Erfme,
                            Werks: oHeaderData.Werks,
                            Idnrk: oHeaderData.Idnrk,
                            Zmrno: oHeaderData.Zmrno,
                            Zmrni: oHeaderData.Zmrni,
                            Type: oHeaderData.Type,
                            Message: oHeaderData.Message,
                            TOCreate: true,
                            PostData: aSelectedItems.map(function (item) {
                                return {
                                    Sel: true,
                                    Matnr: item.Matnr,
                                    Werks: item.Werks,
                                    Lgort: item.Lgort,
                                    Labst: (item.Labst !== item.LabstOrig) ? item.Labst : item.LabstOrig,
                                    Charg: item.Charg,
                                    Hsdat: item.Hsdat,
                                    Zmrno: item.Zmrno,
                                    Zmrni: item.Zmrni,
                                    Lifnr: item.Lifnr,
                                    Zmrie: item.Zmrie
                                };
                            })
                        };

                        oModel.create("/PostHeaderSet", oPayload, {
                            success: function (oData) {
                                var sType = oData.Type;
                                var sMessage = oData.Message;

                                var aMessages = sMessage.split("##");
                                var sFormattedMessage = aMessages.join("\n");

                                if (sType === "S") {
                                    sap.m.MessageBox.success(sFormattedMessage, {
                                        onClose: function () {
                                            that.onPress({
                                                getParameter: function () {
                                                    return {
                                                        getBindingContext: function () {
                                                            return that._oSelectedHeaderContext;
                                                        }
                                                    };
                                                }
                                            });
                                        }
                                    });
                                } else if (sType === "E") {
                                    sap.m.MessageBox.error(sFormattedMessage);
                                }
                            },
                            error: function (oError) {
                                sap.m.MessageBox.error("Error posting data!");
                                console.error(oError);
                            }
                        });
                    }
                }
            );
        },

        onConfirm1: function (oEvent) {
            var oModel = this.getOwnerComponent().getModel();

            var oHeaderData = this._oSelectedHeaderContext.getObject();

            var aItemData = this.getView().getModel("oItemModel").getData();

            var aSelectedItems = aItemData.filter(function (item) {
                return item.Sel === true;
            });
            if (aSelectedItems.length === 0) {
                sap.m.MessageBox.error("Please select at least one item to post!");
                return;
            }
            sap.m.MessageBox.confirm(
                "Do you want to create a Transfer Order (TO)?", {
                actions: [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                onClose: function (sAction) {
                    var bTOCreate = (sAction === sap.m.MessageBox.Action.YES);

                    var oPayload = {
                        Bdmng: oHeaderData.Bdmng,
                        Meins: oHeaderData.Meins,
                        Erfmg: oHeaderData.Erfmg,
                        Erfme: oHeaderData.Erfme,
                        Werks: oHeaderData.Werks,
                        Idnrk: oHeaderData.Idnrk,
                        Zmrno: oHeaderData.Zmrno,
                        Zmrni: oHeaderData.Zmrni,
                        Type: oHeaderData.Type,
                        Message: oHeaderData.Message,
                        TOCreate: bTOCreate,

                        PostData: aSelectedItems.map(function (item) {
                            return {
                                Sel: true,
                                Matnr: item.Matnr,
                                Werks: item.Werks,
                                Lgort: item.Lgort,
                                Labst: (item.Labst !== item.LabstOrig) ? item.Labst : item.LabstOrig,
                                Charg: item.Charg,
                                Hsdat: item.Hsdat,
                                Zmrno: item.Zmrno,
                                Zmrni: item.Zmrni,
                                Lifnr: item.Lifnr,
                                Zmrie: item.Zmrie
                            };
                        })

                    }

                    oModel.create("/PostHeaderSet", oPayload, {
                        success: function (oData) {
                            var sType = oData.Type;
                            var sMessage = oData.Message;

                            var aMessages = sMessage.split("##");

                            var sFormattedMessage = aMessages.join("\n");

                            if (sType === "S") {
                                sap.m.MessageBox.success(sFormattedMessage);
                            } else if (sType === "E") {
                                sap.m.MessageBox.error(sFormattedMessage);
                            }
                        },
                        error: function (oError) {
                            sap.m.MessageBox.error("Error posting data!");
                            console.error(oError);
                        }
                    });
                }
            });
        },

        onOpenFilter: function (oEvent) {
            var that = this;

            if (!this._oFilterPopover) {
                this._oFilterPopover = new sap.m.ResponsivePopover({
                    title: "Search",
                    content: [
                        new sap.m.SearchField({
                            width: "200px",
                            liveChange: that.onFilterMRNTable.bind(that),
                            search: that.onFilterMRNTable.bind(that)
                        })
                    ]
                });
            }

            this._oFilterPopover.openBy(oEvent.getSource());
        },

        onFilterMRNTable: function (oEvent) {
            var sQuery = oEvent.getParameter("newValue") || oEvent.getParameter("query");
            var oTable = sap.ui.getCore().byId("MRNTable");
            var oBinding = oTable.getBinding("items");
            var aFilters = [];
            if (sQuery) {
                aFilters.push(new sap.ui.model.Filter([
                    new sap.ui.model.Filter("Zmrno", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("Aufnr", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("Xblnr", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("Usnam", sap.ui.model.FilterOperator.Contains, sQuery)
                ], false));
            }
            oBinding.filter(aFilters);
        },

        onSuggestMRN: function (oEvent) {
            var sTerm = oEvent.getParameter("suggestValue");
            var oInput = oEvent.getSource();
            var aFilters = [];

            if (sTerm) {
                aFilters.push(
                    new sap.ui.model.Filter("Zmrno", sap.ui.model.FilterOperator.Contains, sTerm)
                );
            }

            oInput.bindAggregation("suggestionItems", {
                path: "oMRNModel>/",
                template: new sap.m.SuggestionItem({
                    text: "{oMRNModel>Zmrno}"
                }),
                filters: aFilters
            });
        },

        onCancel: function () {
            if (sap.ushell && sap.ushell.Container) {
                sap.ushell.Container.getService("CrossApplicationNavigation").toExternal({
                    target: {
                        shellHash: ""
                    }
                });
            } else {
                window.history.go(-1);
            }
        },

    });
});