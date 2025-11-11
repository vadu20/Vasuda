sap.ui.define([
    "./BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/routing/History",
    "../model/formatter"
], function (BaseController, JSONModel, History, formatter) {
    "use strict";

    return BaseController.extend("com.interplex.zamlabreq.controller.SalesOrder", {

        formatter: formatter,

        onInit: function () {
            this.oViewModel = new i({
                pageTitle: this.getResourceBundle().getText("worklistTableTitle"),
                editable: false,
                update: false,
                save: false,
                editButton: true,
                displayButton: false,
                customerName: "",
                visibleRowCount: 1,
                materialDescription: "",
                detailPageBusy: false,
                createSalesOrder: false
            });
            this.setModel(this.oViewModel, "worklistView");
            this.requestForm = {
                Customerid: "",
                Projectid: "",
                Custpo: "",
                Testingleadtime: "",
                Sampleretentiontime: "",
                Samplecondition: "",
                Jobid: "",
                Jobtype: "",
                Createdby: "",
                Createdon: "",
                Netwr: 0,
                RequestToItemsNav: {
                    results: [{
                        Item: 10,
                        Customerid: "",
                        Projectid: "",
                        Materialnumber: "",
                        Testgroup: "",
                        Testservices: "",
                        Sampletype: "",
                        Quantity: "",
                        Unitprice: "",
                        Currency: "",
                        Total: "",
                        Sampleremarks: "",
                        Materialsalestext: ""
                    }]
                }
            };
            this.RequestToItemsNav = {
                Item: 10,
                Customerid: "",
                Projectid: "",
                Materialnumber: "",
                Testgroup: "",
                Testservices: "",
                Sampletype: "",
                Quantity: "",
                Unitprice: "",
                Currency: "",
                Total: "",
                Sampleremarks: "",
                Materialsalestext: ""
            };
            this.item = 0;
            this.oRequestForm = new i([]);
            this.setModel(this.oRequestForm, "Request");
            this.oRequestForm.setData(JSON.parse(JSON.stringify(this.requestForm)));
            this.getRouter().getRoute("Create").attachPatternMatched(this._onObjectMatchedCreate, this);
            this.getRouter().getRoute("Display").attachPatternMatched(this._onObjectMatchedDisplay, this);
            this.getRouter().getRoute("Edit").attachPatternMatched(this._onObjectMatchedEdit, this);
            this.oMessage = new i({});
            this.setModel(this.oMessage, "message");
            this.propertiesHeader = ["Customerid", "Projectid"];
            this.propertiesItems = ["Materialnumber", "Currency", "Unitprice", "Quantity"];
            this._popover();
            this.oTable = this.byId("idItemTable");
            this._createModels();
            this._loadData()
        },
        _createModels: function () {
            this.TestGroup = new Map;
            this.oTestGroupsSet = new i([]);
            this.setModel(this.oTestGroupsSet, "TestGroupsSet");
            this.oTestServiceSet = new i([]);
            this.setModel(this.oTestServiceSet, "TestServiceSet");
            this.oSampleConditionSet = new i([]);
            this.setModel(this.oSampleConditionSet, "SampleConditionSet");
            this.oSampleRetentionTimeSet = new i([]);
            this.setModel(this.oSampleRetentionTimeSet, "SampleRetentionTimeSet");
            this.oTestingLeadTimeSet = new i([]);
            this.setModel(this.oTestingLeadTimeSet, "TestingLeadTimeSet");
            this.oSampleTypeSet = new i([]);
            this.setModel(this.oSampleTypeSet, "SampleTypeSet");
            this.oCurrencyCodesSet = new i([]);
            this.setModel(this.oCurrencyCodesSet, "CurrencyCodesSet");
            this.mode = null
        },
        _loadData: function () {
            this.oViewModel.setProperty("/detailPageBusy", true);
            var e = [];
            e.push(new r("Spras", sap.ui.model.FilterOperator.EQ, this.getLanguage()));
            this.TestGroupsSet = u.read("/TestGroupsSet", {
                filters: e
            });
            this.TestGroupsSet.then(function (e) {
                this.oTestGroupsSet.setData(e[0].results)
            }.bind(this), function (e) { }.bind(this));
            this.TestServiceSet = u.read("/TestServiceSet", {
                filters: e
            });
            this.TestServiceSet.then(function (e) {
                this.oTestServiceSet.setData(e[0].results)
            }.bind(this), function (e) { }.bind(this));
            this.SampleConditionSet = u.read("/SampleConditionSet", {});
            this.SampleConditionSet.then(function (e) {
                this.oSampleConditionSet.setData(e[0].results)
            }.bind(this), function (e) { }.bind(this));
            this.SampleRetentionTimeSet = u.read("/SampleRetentionTimeSet", {
                filters: e
            });
            this.SampleRetentionTimeSet.then(function (e) {
                this.oSampleRetentionTimeSet.setData(e[0].results)
            }.bind(this), function (e) { }.bind(this));
            this.TestingLeadTimeSet = u.read("/TestingLeadTimeSet", {
                filters: e
            });
            this.TestingLeadTimeSet.then(function (e) {
                this.oTestingLeadTimeSet.setData(e[0].results)
            }.bind(this), function (e) { }.bind(this));
            this.SampleTypeSet = u.read("/SampleTypeSet", {
                filters: e
            });
            this.SampleTypeSet.then(function (e) {
                this.oSampleTypeSet.setData(e[0].results)
            }.bind(this), function (e) { }.bind(this));
            Promise.allSettled([this.oTestGroupsSet, this.SampleConditionSet, this.SampleRetentionTimeSet, this.TestingLeadTimeSet, this.SampleTypeSet]).then(function (e) {
                this.oViewModel.setProperty("/detailPageBusy", false)
            }.bind(this), function (e) {
                this.oViewModel.setProperty("/detailPageBusy", false)
            }.bind(this))
        },
        onAddItem: function () {
            var e = this.oViewModel.getProperty("/visibleRowCount");
            e = e + 1;
            this.oViewModel.setProperty("/visibleRowCount", e);
            var t = this.oRequestForm.getData().RequestToItemsNav.results;
            var s = t.length - 1;
            this.RequestToItemsNav.Item = parseInt(t[s].Item) + 10;
            t.push(JSON.parse(JSON.stringify(this.RequestToItemsNav)));
            this.refreshModel("Request")
        },
        onDeleteItem: function () {
            var e = this.oTable.getSelectedIndex();
            if (e !== -1) {
                this.oRequestForm.getData().RequestToItemsNav.results.splice(e, 1);
                this.refreshModel("Request");
                this._reorderItemCount()
            }
            var t = this.oViewModel.getProperty("/visibleRowCount");
            t = t - 1;
            this.oViewModel.setProperty("/visibleRowCount", t)
        },
        onCopyItem: function () {
            var e = this.oViewModel.getProperty("/visibleRowCount");
            e = e + 1;
            this.oViewModel.setProperty("/visibleRowCount", e);
            var t = this.oTable.getSelectedIndex();
            if (t !== -1) {
                var s = this.oRequestForm.getData().RequestToItemsNav.results[t];
                this.oRequestForm.getData().RequestToItemsNav.results.push(Object.assign({}, s));
                this.refreshModel("Request")
            }
            this._reorderItemCount()
        },
        _reorderItemCount: function () {
            var e = this.oRequestForm.getData();
            var t = 10;
            for (var s = 0; s < e.RequestToItemsNav.results.length; s++) {
                e.RequestToItemsNav.results[s].Item = t;
                t += 10
            }
            this.refreshModel("Request")
        },
        onNavBack: function () {
            var e = s.getInstance().getPreviousHash();
            if (e !== undefined) {
                history.go(-1)
            } else {
                this.getRouter().navTo("RouteMain", {})
            }
        },
        _updateProperty: function (e, t) {
            this.oViewModel.setProperty(e, t)
        },
        onEdit: function (e) {
            var t = this.getText("updateRequestForm");
            this._updateProperty("/pageTitle", t);
            this._updateProperty("/editable", true);
            this._updateProperty("/save", false);
            this._updateProperty("/update", true);
            this._updateProperty("/editButton", false);
            this._updateProperty("/displayButton", true)
        },
        onDisplay: function (e) {
            var t = this.getText("displayRequestForm");
            this._updateProperty("/pageTitle", t);
            this._updateProperty("/editable", false);
            this._updateProperty("/save", false);
            this._updateProperty("/update", false);
            this._updateProperty("/editButton", true);
            this._updateProperty("/displayButton", false)
        },
        _onObjectMatchedDisplay: function (e) {
            this.mode = "DISPLAY";
            this.oRequestForm.setData(JSON.parse(JSON.stringify(this.requestForm)));
            var t = e.getParameter("arguments").jobId;
            var s = this.getText("displayRequestForm");
            this._readRequestForm(t);
            this._updateProperty("/pageTitle", s);
            this._updateProperty("/editable", false);
            this._updateProperty("/save", false);
            this._updateProperty("/update", false);
            this._updateProperty("/editButton", true);
            this._updateProperty("/displayButton", false);
            this._updateProperty("/customerName", "")
        },
        _onObjectMatchedEdit: function (e) {
            this.mode = "EDIT";
            var t = e.getParameter("arguments").jobId;
            this.oRequestForm.setData(JSON.parse(JSON.stringify(this.requestForm)));
            var s = this.getText("updateRequestForm");
            this._readRequestForm(t);
            this._updateProperty("/pageTitle", s);
            this._updateProperty("/editable", true);
            this._updateProperty("/save", false);
            this._updateProperty("/update", true);
            this._updateProperty("/editButton", false);
            this._updateProperty("/displayButton", false);
            this._updateProperty("/customerName", "")
        },
        _readRequestForm: function (e) {
            var t = "/RequestHeaderSet(Jobid='{0}')";
            t = t.replace("{0}", e);
            var s = {
                urlParameters: {
                    $expand: "RequestToItemsNav"
                },
                success: function (e, t) {
                    this.oRequestForm.setData(e);
                    this._updateProperty("/customerName", e.Customername);
                    this.oViewModel.setProperty("/visibleRowCount", e.RequestToItemsNav.results.length);
                    sap.ui.core.BusyIndicator.hide()
                }.bind(this),
                error: function (e) {
                    sap.ui.core.BusyIndicator.hide();
                    u.handleOdataError(e)
                }.bind(this)
            };
            sap.ui.core.BusyIndicator.show(0);
            this.getModel().read(t, s)
        },
        _onObjectMatchedCreate: function (e) {
            this.mode = "CREATE";
            this.oRequestForm.setData(JSON.parse(JSON.stringify(this.requestForm)));
            var t = this.getText("createRequestForm");
            this._updateProperty("/pageTitle", t);
            this._updateProperty("/editable", true);
            this._updateProperty("/save", true);
            this._updateProperty("/update", false);
            this._updateProperty("/editButton", false);
            this._updateProperty("/displayButton", false);
            this._updateProperty("/customerName", "")
        },
        onQuantityLiveChange: function (e) {
            var t = e.getSource().getParent().getCells();
            var s = parseFloat(e.getParameter("newValue")).toFixed(3);
            var i = parseFloat(t[6].getValue()).toFixed(3);
            if (i && s) {
                t[7].setValue(parseFloat(i * s).toFixed(3))
            } else {
                t[7].setValue("")
            }
            this._calculateTotal()
        },
        onUnitPriceLiveChange: function (e) {
            var t = e.getSource().getParent().getCells();
            var s = parseFloat(t[5].getValue()).toFixed(3);
            var i = parseFloat(e.getParameter("newValue")).toFixed(3);
            if (i && s) {
                t[7].setValue(parseFloat(i * s).toFixed(3))
            } else {
                t[7].setValue("")
            }
            this._calculateTotal()
        },
        _calculateTotal: function (e) {
            var t = this.oRequestForm.getData();
            var s = t.RequestToItemsNav.results;
            var i = 0;
            for (var a = 0; a < s.length; a++) {
                var r = parseFloat(s[a].Total).toFixed(3);
                if (r) {
                    i = parseFloat(i, 3) + parseFloat(s[a].Total)
                }
            }
            t.Netwr = i.toFixed(3)
        },
        getPayLoad: function (e) {
            var t = this.oRequestForm.getData();
            var s = Object.assign({}, t);
            var i = [];
            delete s.RequestToItemsNav;
            s.Netwr = s.Netwr.toString();
            for (var a = 0; a < t.RequestToItemsNav.results.length; a++) {
                t.RequestToItemsNav.results[a].Customerid = s.Customerid;
                t.RequestToItemsNav.results[a].Projectid = s.Projectid;
                t.RequestToItemsNav.results[a].Item = t.RequestToItemsNav.results[a].Item.toString();
                i.push(t.RequestToItemsNav.results[a])
            }
            s.RequestToItemsNav = i;
            return s
        },
        onSaveRequestForm: function (e) {
            this.sMsg = this.getResourceBundle().getText(this.mode);
            if (this._validateHeader(this.propertiesHeader) && this._validateItems()) {
                var t = this.getPayLoad();
                t.Createdon = this.formatter.todayDate();
                this.getModel().create("/RequestHeaderSet", t, {
                    success: function (e, t) {
                        this.onNavBack();
                        a.show(this.sMsg)
                    }.bind(this),
                    error: function (e) {
                        u.handleOdataError(e)
                    }.bind(this)
                })
            }
        },
        _validateHeader: function (e) {
            this.sErrorTxt = this.getResourceBundle().getText("mandatoryFieldErrroMessage");
            this.hasError = false;
            e.forEach(function (e, t) {
                var s = this.byId(e);
                if (s) {
                    if (s.getValue) {
                        var i = s.getValue()
                    } else if (s.getSelectedKey) {
                        i = s.getSelectedKey()
                    }
                    if (i) {
                        this.byId(e).setValueState("None")
                    } else {
                        this.byId(e).setValueState("Error");
                        this.byId(e).setValueStateText(this.sErrorTxt);
                        this.hasError = true
                    }
                } else {
                    this.byId(e).setValueState("None")
                }
            }.bind(this));
            if (this.hasError) {
                return false
            } else {
                return true
            }
        },
        _validateItems: function (e, t) {
            var s = this.oTable.getRows();
            this.hasError = false;
            for (var i = 0; i < s.length; i++) {
                var a = s[i].getCells();
                for (var r = 0; r < a.length; r++) {
                    if (a[r] instanceof sap.m.Input) {
                        if (a[r].getRequired()) {
                            var o = a[r].getValue();
                            if (o) {
                                a[r].setValueState("None");
                                a[r].setValueStateText("")
                            } else {
                                a[r].setValueState("Error");
                                a[r].setValueStateText(this.getText("mandatoryFieldErrroMessage"));
                                this.hasError = true
                            }
                        }
                    }
                }
            }
            if (this.hasError) {
                return false
            } else {
                return true
            }
        },
        _popover: function (e) {
            this.oMessageList = new sap.m.List({});
            this.oMessageList.bindAggregation("items", {
                path: "/",
                template: new sap.m.StandardListItem({
                    title: "{type}",
                    description: "{msg}"
                })
            });
            this.oMessageList.setModel(this.oMessage);
            var t = new sap.m.Button({
                text: "Close",
                press: function () {
                    this._oPopover.close()
                }.bind(this)
            });
            this._oPopover = new sap.m.ResponsivePopover({
                customHeader: "",
                contentWidth: "440px",
                contentHeight: "440px",
                verticalScrolling: false,
                modal: true,
                content: [this.oMessageList],
                endButton: t
            })
        },
        onMessagePopoverPress: function (e) {
            this._oPopover.openBy(e.getSource())
        },
        refreshModel: function (e) {
            this.getModel(e).refresh(true)
        },
        handleLoadItems: function (e) {
            e.getSource().getBinding("items").resume()
        },
        onTestGroupChange: function (e) {
            var t = e.getSource().getSelectedKey();
            var s = this._TestServiceData(t);
            var a = new i(s);
            var r = e.getSource().getParent().getCells()[3];
            var o = new sap.ui.core.ListItem({
                key: "{Serviceid}",
                text: "{Shortdescription}",
                additionalText: "{Groupname}"
            });
            r.bindAggregation("items", "/", o);
            r.setModel(a)
        },
        _TestServiceData: function (e) {
            var t = this.oTestServiceSet.getData(),
                s = [];
            for (var i = 0; i < t.length; i++) {
                if (t[i].Groupid === e) {
                    s.push(t[i])
                }
            }
            return s
        },
        onSelectionChange: function (e) {
            var t = e.getSource().getSelectedIndices();
            if (t.length > 0) {
                this.oViewModel.setProperty("/createSalesOrder", true)
            } else {
                this.oViewModel.setProperty("/createSalesOrder", false)
            }
        },
        onSalesDetails: function (e) {
            if (!this._oSalesInfoDialog) {
                this._oSalesInfoDialog = sap.ui.xmlfragment("idSalesInfoDialog", "com.interplex.zamlabreq.fragment.SalesOrderInfo", this);
                this.getView().addDependent(this._oSalesInfoDialog)
            }
            this.getView().addDependent(this._oSalesInfoDialog);
            this._oSalesInfoDialog.open()
        },
        onClose: function (e) {
            if (this._oSalesInfoDialog) {
                this._oSalesInfoDialog.close()
            }
        },
        valueHelpCustomer: function (e) {
            var t = this.byId("idCustomerName");
            this._getValueHelp("Select Customer", e.getSource(), "/CustomerSet", "Kunnr", "Name1", t);
            this.getOwnerComponent().ValueHelper.openDialog()
        },
        valueHelpMaterial: function (e) {
            this._getValueHelp("Select Material", e.getSource(), "/MaterialDescriptionsSet", "Matnr", "Maktx");
            this.getOwnerComponent().ValueHelper.openDialog()
        },
        valueHelpCurrencyCode: function (e) {
            this._getValueHelp("Select Currency Code", e.getSource(), "/CurrencyCodesSet", "Waers", "Waers");
            this.getOwnerComponent().ValueHelper.openDialog()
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
            var s = [];
            s.push(new r("Kunnr", o.Contains, t));
            s.push(new r("Mcod1", o.Contains, t.toUpperCase().toString()));
            s.push(new r("Mcod2", o.Contains, t.toUpperCase().toString()));
            e.getSource().getBinding("items").filter(new r({
                filters: s,
                and: false
            }))
        },
        _handleBatchValueHelpClose: function (e) {
            var t = e.getParameter("selectedItem");
            if (t) {
                var s = sap.ui.getCore().byId(this.inputId);
                s.setValue(t.getTitle().toUpperCase())
            }
            e.getSource().getBinding("items").filter([])
        },
        handleBatchValueHelpMatnr: function (e) {
            this.inputId = e.getSource().getParent().getCells()[1];
            if (!this._valueBatchHelpDialogMatnr) {
                this._valueBatchHelpDialogMatnr = sap.ui.xmlfragment("com.interplex.zamlabreq.fragment.Material", this);
                this.getView().addDependent(this._valueBatchHelpDialogMatnr)
            }
            this._valueBatchHelpDialogMatnr.getBinding("items").filter([]);
            this._valueBatchHelpDialogMatnr.open()
        },
        _handleBatchValueHelpSearchMatnr: function (e) {
            var t = e.getParameter("value");
            var s = [];
            s.push(new r("Spras", sap.ui.model.FilterOperator.EQ, this.getLanguage()));
            s.push(new r("Matnr", o.Contains, t.toUpperCase().toString()));
            s.push(new r("Maktg", o.Contains, t.toUpperCase().toString()));
            e.getSource().getBinding("items").filter(new r({
                filters: s,
                and: false
            }))
        },
        _handleBatchValueHelpCloseMatnr: function (e) {
            var t = e.getParameter("selectedItem");
            if (t) {
                this.inputId.setValue(t.getTitle().toUpperCase());
                this._updateProperty("/materialDescription", t.getDescription())
            }
            e.getSource().getBinding("items").filter([])
        }
    });

});
