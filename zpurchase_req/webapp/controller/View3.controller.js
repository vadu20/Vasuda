
sap.ui.define([
    "sap/ui/core/mvc/Controller",

], (Controller) => {
    "use strict";

    return Controller.extend("com.interplex.zpurchasereq.controller.View3", {


        onInit: function () {
            this.orderNumber();

            var oInput = this.byId("idDocDateInput");
            if (oInput) {
                var oToday = new Date();

                var dd = String(oToday.getDate()).padStart(2, '0');
                var mm = String(oToday.getMonth() + 1).padStart(2, '0');
                var yyyy = oToday.getFullYear();

                var sToday = dd + '-' + mm + '-' + yyyy;

                oInput.setValue(sToday);
            }
        },

        formatDate: function (date) {
            if (!(date instanceof Date) || isNaN(date.getTime())) {
                return null;
            }

            var oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
                pattern: "yyyy-MM-dd",
                style: "long",
            });

            return oDateFormat.format(date) + "T00:00:00";
        },
        onNavBack: function () {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("RouteView1");
        },
        orderNumber: function () {
            var that = this;
            var oModel = this.getOwnerComponent().getModel();

            oModel.read("/OrderSet", {
                success: function (oData) {
                    var orderModel = new sap.ui.model.json.JSONModel(oData.results);
                    that.getView().setModel(orderModel, "orderModel");
                    console.log("orderModel", orderModel);
                },
                error: function (oError) {
                    new sap.m.MessageBox.error("Unable to fetch Order");
                }
            })
        },
        onSearch: function () {
            var that = this;
            var oModel = this.getOwnerComponent().getModel();
            var oInput = this.byId("_IDGenFilterGroupItem4").getControl();
            var sOrderNumber = oInput.getValue();
            var sPath = "/CreateHeaderSet('" + sOrderNumber + "')";

            oModel.read(sPath, {
                success: function (oData) {
                    if (!oData.DocDate) {
                        var oToday = new Date();
                        var dd = String(oToday.getDate()).padStart(2, '0');
                        var mm = String(oToday.getMonth() + 1).padStart(2, '0');
                        var yyyy = oToday.getFullYear();
                        oData.DocDate = dd + '-' + mm + '-' + yyyy;
                    }

                    var oHeaderModel = new sap.ui.model.json.JSONModel(oData);
                    that.getView().setModel(oHeaderModel, "oHeaderModel");

                    that.orderItemData();
                    console.log("oHeaderModel", oHeaderModel);
                },
                error: function (oError) {
                    sap.m.MessageBox.error("Unable to Fetch Header and Item Data");
                }
            });
        },

        onSearch1: function () {
            var that = this;
            var oModel = this.getOwnerComponent().getModel();
            var oInput = this.byId("_IDGenFilterGroupItem4").getControl();
            var sOrderNumber = oInput.getValue();
            var sPath = "/CreateHeaderSet('" + sOrderNumber + "')";
            oModel.read(sPath, {
                success: function (oData) {
                    var oInput = that.getView().byId("idDocDateInput");
                    if (oInput && !oData.DocDate) {
                        var oToday = new Date();
                        var dd = String(oToday.getDate()).padStart(2, '0');
                        var mm = String(oToday.getMonth() + 1).padStart(2, '0');
                        var yyyy = oToday.getFullYear();
                        oInput.setValue(dd + '-' + mm + '-' + yyyy);
                    }
                    var oHeaderModel = new sap.ui.model.json.JSONModel(oData);
                    that.getView().setModel(oHeaderModel, "oHeaderModel");
                    that.orderItemData();
                    console.log("oHeaderModel", oHeaderModel);
                },
                error: function (oError) {
                    new sap.m.MessageBox.error("Unable to Fetch Header and Item Data");
                }
            })
        },
        orderItemData: function () {
            var that = this;
            var oModel = this.getOwnerComponent().getModel();
            var oInput = this.byId("_IDGenFilterGroupItem4").getControl();

            var sOrderNumber = oInput.getValue();
            var aFilters = [];
            if (sOrderNumber) {
                aFilters.push(new sap.ui.model.Filter("OrderNumber", sap.ui.model.FilterOperator.EQ, sOrderNumber));
            }
            oModel.read("/CreateItemSet", {
                filters: [aFilters],

                success: function (oData) {
                    var orderItemModel = new sap.ui.model.json.JSONModel(oData.results);
                    that.getView().setModel(orderItemModel, "orderItemModel");
                    console.log("orderItemModel", orderItemModel);
                }
            })
        },
        onSave: function () {
            var that = this;
            var oModel = this.getOwnerComponent().getModel();

            var oHeaderModel = this.getView().getModel("oHeaderModel");
            var oHeaderData = oHeaderModel.getData();
            if (!oHeaderData.StorageLocation || oHeaderData.StorageLocation.trim() === "") {
                sap.m.MessageBox.error("Please enter Storage Location before saving.");
                return;
            }

            var oItemModel = this.getView().getModel("orderItemModel");
            var aItemsData = oItemModel ? oItemModel.getData() : [];

            var oPayload = {
                MrnNo: oHeaderData.MrnNo,
                DocDate: this.formatDate(new Date(oHeaderData.DocDate)),
                WorkCenter: oHeaderData.WorkCenter,
                Material: oHeaderData.Material,
                UoM: oHeaderData.UoM,
                OrderNumber: oHeaderData.OrderNumber,
                UserName: oHeaderData.UserName,
                Reference: oHeaderData.Reference,
                PlanPlant: oHeaderData.PlanPlant,
                StorageLocation: oHeaderData.StorageLocation,
                HeaderText: oHeaderData.HeaderText,
                Type: oHeaderData.Type,
                Message: oHeaderData.Message,
                TargetQuantity: oHeaderData.TargetQuantity,
                CreateData: aItemsData.map(function (item) {
                    return {
                        Item: item.Item,
                        WorkCenter: item.WorkCenter,
                        ShortText: item.ShortText,
                        Material: item.Material,
                        UoM: item.UoM,
                        FromLocation: item.FromLocation,
                        ApplyUom: item.ApplyUom,
                        MovementType: item.MovementType,
                        Operation: item.Operation,
                        MaterialDescription: item.MaterialDescription,
                        FromPlant: item.FromPlant,
                        DestPlant: item.DestPlant,
                        DestLoc: item.DestLoc,
                        OrderNumber: item.OrderNumber,
                        ReqmtQty: item.ReqmtQty,
                        ApplyQty: item.ApplyQty,
                        IssueQty: item.IssueQty,
                        TotalQtyIssued: item.TotalQtyIssued,
                        BalQtyToIssue: item.BalQtyToIssue
                    };
                })
            };

            console.log("Payload to send:", oPayload);


            oModel.create("/CreateHeaderSet", oPayload, {
                success: function (oResponse) {
                    sap.m.MessageBox.success("Data Posted successfully!");
                    console.log("Response:", oResponse);
                },
                error: function (oError) {
                    sap.m.MessageBox.error("Error saving data!");
                    console.error(oError);
                }
            });
        },

        onSelectOrder: function (oEvent) {
            var oSelected = oEvent.getSource().getBindingContext("orderModel").getObject();
            var sOrder = oSelected.Aufnr;

            var oInput = this.byId("_IDGenFilterGroupItem4").getControl();
            oInput.setValue(sOrder);

            this._oValueHelpDialog.close();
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
            var oTable = sap.ui.getCore().byId("orderTable");
            var oBinding = oTable.getBinding("items");
            var aFilters = [];
            if (sQuery) {
                aFilters.push(new sap.ui.model.Filter([
                    new sap.ui.model.Filter("Abkrs", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("Auart", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("Aufnr", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("Kokrs", sap.ui.model.FilterOperator.Contains, sQuery),

                ], false));
            }
            oBinding.filter(aFilters);
        },

        onSuggestMRN: function (oEvent) {
            var sTerm = oEvent.getParameter("suggestValue");
            var aFilters = [];

            if (sTerm) {
                aFilters.push(new sap.ui.model.Filter("Aufnr", sap.ui.model.FilterOperator.Contains, sTerm));
            }

            oEvent.getSource().bindAggregation("suggestionItems", {
                path: "orderModel>/",
                template: new sap.m.SuggestionItem({
                    text: "{orderModel>Aufnr}"
                }),
                filters: aFilters
            });
        },
        onValueHelpOrder: function (oEvent) {
            var oView = this;

            if (!this._oValueHelpDialog) {
                this._oValueHelpDialog = sap.ui.xmlfragment(
                    "com.interplex.zpurchasereq.fragments.order",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialog);
            }

            var oModel = this.getOwnerComponent().getModel("orderModel");
            this._oValueHelpDialog.setModel(oModel);

            this._oValueHelpDialog.open();
        },
        onVHClose: function () {
            this._oValueHelpDialog.close();
        },
    });
});