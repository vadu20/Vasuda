sap.ui.define([
    "./BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/routing/History",
    "../model/formatter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Filter",
    "com/interplex/zamlabreq/common/ODataCallProvider",
    "sap/m/MessageToast",
    "sap/m/PDFViewer"
], function (BaseController, i, History,formatter, o, a, u, r,PDFViewer) {
    "use strict";

    return BaseController.extend("com.interplex.zamlabreq.controller.Object", {

        formatter: formatter,

        onInit: function () {
            var appView = new sap.ui.model.json.JSONModel({
                visible: false,
              });
              this.getView().setModel(appView, "appView");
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
                createSalesOrder: false,
                currency: "SGD",
                customerState: "None",
                edit: false,
            });
            this.setModel(this.oViewModel, "worklistView");
            this.getRouter().getRoute("Detail").attachPatternMatched(this._onObjectMatched, this);
            this.oMessage = new i({});
            this.setModel(this.oMessage, "message");
            this.propertiesHeader = ["Customerid", "Projectid"];
            this.propertiesItems = ["Materialnumber", "Currency", "Unitprice", "Quantity"];
            this._popover();
            this.oTable = this.byId("idItemTable");


        },
      
        initiateRequestFormModel: function() {
            
            var e, t, s = this.getOwnerComponent().getModel();
            e = s.createEntry("RequestHeaderSet", {
              properties: {},
              success: function() {
                t = s.createEntry("RequestItemsSet", {
                  properties: {},
                  success: function(t) {
                    delete e.getObject().RequestToItemsNav;
                    var s = e.getObject();
                    delete s.__metadata;
                    delete t.__metadata;
                    s.RequestToItemsNav.results = [t];
                    this.oRequestForm = new sap.ui.model.json.JSONModel([]);
                    this.getOwnerComponent().setModel(this.oRequestForm, "Request");
                    this.oRequestForm.setData(JSON.parse(JSON.stringify(s)));
                    this.getOwnerComponent().setModel(JSON.parse(JSON.stringify(t)), "RequestItem")
                    this._createModels();
                    this._loadData()
                    if (this.mode === "CREATE") {
                        this._setCreateData();
                    } else if (this.mode === "DISPLAY") {
                        this._setDisplayData();
                    } else if (this.mode === "EDIT") {
                        this._setEditData();
                    }
                  }.bind(this)
                });
                s.submitChanges()
              }.bind(this)
            });
            s.submitChanges()
          },
        _createModels: function () {
            this.requestForm = this.getOwnerComponent().getModel("Request").getData();
            this.RequestToItemsNav = this.getOwnerComponent().getModel("RequestItem");
            this.item = 0;
            this.oRequestForm = new i([]);
            this.setModel(this.oRequestForm, "Request");
            this.oRequestForm.setData(JSON.parse(JSON.stringify(this.requestForm)));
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
            this.oJobTypeSet = new i([]);
            this.setModel(this.oJobTypeSet, "JobTypeSet");
            this.oColumnsModel = new i({});
            this.setModel(this.oColumnsModel, "ColumnsModel");
            this.propertiesColumnsHeaderMaterial = ["Werks", "Matnr", "Maktx"];
            this.propertiesColumnsHeaderCustomer = ["Vkorg", "Kunnr", "Name1"];
            // this.mode = null
        },
        _loadData: function () {
            this.oViewModel.setProperty("/detailPageBusy", true);
            var e = [];
            e.push(new a("Spras", sap.ui.model.FilterOperator.EQ, this.getLanguage()));
            this.JobTypeSet = u.read("/JobTypeSet", {
                filters: e
            });
            this.JobTypeSet.then(function (e) {
                this.oJobTypeSet.setData(e[0].results)
            }.bind(this), function (e) { }.bind(this));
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
            Promise.allSettled([this.oTestGroupsSet, this.SampleConditionSet, this.SampleRetentionTimeSet, this.TestingLeadTimeSet, this.SampleTypeSet, this.JobTypeSet]).then(function (e) {
                this.oViewModel.setProperty("/detailPageBusy", false)
            }.bind(this), function (e) {
                this.oViewModel.setProperty("/detailPageBusy", false)
            }.bind(this))
        },
        _loadMaterialTableData: function (e) {
            this.oTableMaterial = l.byId("idMaterialValueHelp", "materialvalueHelpTable");
            var t = [];
            var s = this.getOwnerComponent().getModel();
            for (var i = 0; i < this.propertiesColumnsHeaderMaterial.length; i++) {
                var r = "label.tableColumn." + this.propertiesColumnsHeaderMaterial[i];
                var a = "auto";
                t.push({
                    columnName: this.propertiesColumnsHeaderMaterial[i],
                    colDes: this.getText(r),
                    columnWidth: a,
                    filterValue: "",
                    sorted: ""
                })
            }
            this.getView().getModel("ColumnsModel").setData(t);
            this.oTableMaterial.bindAggregation("items", {
                path: "/MaterialSet",
                template: new sap.m.ColumnListItem({
                    type: "Navigation",
                    press: this.onMaterialSelection.bind(this),
                    cells: t.map(function (e) {
                        return new sap.m.Text({
                            text: {
                                path: e.columnName
                            }
                        })
                    }.bind(this))
                })
            });
            this.oTableMaterial.setModel(s);
            this.onSearchMaterial()
        },
        onSearchMaterial: function (e) {
            var t = l.byId("idMaterialValueHelp", "idMaterialFilterBar").getAllFilterItems();
            var s = this._filter(t);
            this.oTableMaterial.getBinding("items").filter(s)
        },
        _loadCustomerTableData: function (e) {
            this.oTableCustomer = l.byId("idCustomerValueHelp", "CustomerValueHelpTable");
            var t = [];
            var s = this.getOwnerComponent().getModel();
            for (var i = 0; i < this.propertiesColumnsHeaderCustomer.length; i++) {
                var r = "label.tableColumn." + this.propertiesColumnsHeaderCustomer[i];
                var a = "auto";
                t.push({
                    columnName: this.propertiesColumnsHeaderCustomer[i],
                    colDes: this.getText(r),
                    columnWidth: a,
                    filterValue: "",
                    sorted: ""
                })
            }
            this.getView().getModel("ColumnsModel").setData(t);
            this.oTableCustomer.bindAggregation("items", {
                path: "/CustomerSet",
                template: new sap.m.ColumnListItem({
                    type: "Navigation",
                    press: this.onCustomerSelection.bind(this),
                    cells: t.map(function (e) {
                        return new sap.m.Text({
                            text: {
                                path: e.columnName
                            }
                        })
                    }.bind(this))
                })
            });
            this.oTableCustomer.setModel(s);
            this.onSearchCustomer()
        },
        onSearchCustomer: function (e) {
            debugger;
            var t = l.byId("idCustomerValueHelp", "idCustomerFilterBar").getAllFilterItems();
            var s = this._filter(t);
            this.oTableCustomer.getBinding("items").filter(s)
        },
        _filter: function (e) {
            var t = [];
            for (var s = 0; s < e.length; s++) {
                var i;
                if (e[s].getControl() instanceof sap.m.Input) {
                    i = e[s].getControl().getValue()
                } else {
                    i = e[s].getControl().getSelectedKey()
                }
                if (i) {
                    t.push(new a(e[s].getProperty("name"), o.Contains, i))
                }
            }
            t.push(new a("Spras", sap.ui.model.FilterOperator.EQ, this.getLanguage()));
            return t
        },
        onAddItem: function () {
            var e = this.oViewModel.getProperty("/visibleRowCount");
            e = e + 1;
            this.oViewModel.setProperty("/visibleRowCount", e);
            var t = this.oRequestForm.getData().RequestToItemsNav.results,
                s = t.length - 1;
            if (s === -1) {
                this.RequestToItemsNav.Item = 10;
                this.RequestToItemsNav.Currency = "";
                t.push(JSON.parse(JSON.stringify(this.RequestToItemsNav)))
            } else {
                this.RequestToItemsNav.Item = parseInt(t[s].Item) + 10;
                this.RequestToItemsNav.Currency = t[0].Currency;
                t.push(JSON.parse(JSON.stringify(this.RequestToItemsNav)))
            }
            this.refreshModel("Request")
        },
        onDeleteItem: function () {
            var e = this.oTable.getSelectedIndex();
            if (e !== -1) {
                var t = this.oRequestForm.getData().RequestToItemsNav.results[e];
                if (!t.Jobid || t.Jobid !== "0000000000") {
                    if (t.Loekz) {
                        t.Loekz = false
                    } else {
                        t.Loekz = true
                    }
                    this.refreshModel("Request")
                } else {
                    t.Loekz = false;
                    this.oRequestForm.getData().RequestToItemsNav.results.splice(e, 1);
                    this.refreshModel("Request");
                    this._reorderItemCount();
                    var s = this.oViewModel.getProperty("/visibleRowCount");
                    s = s - 1;
                    this.oViewModel.setProperty("/visibleRowCount", s)
                }
            }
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
        _getData: function (e) {
            var t = JSON.parse(JSON.stringify(this.getModel("Request").getData()));
            delete t.__metadata;
            delete t.RequestToItemsNav;
            return t
        },
        onDelete: function (e) {
            this.selectedRecord = this._getData();
            this.sMsg = this.getText("confirmDeletion");
            this._confirmDailog()
        },
        addScript: function (url) {
            var script = document.createElement('script');
            script.type = 'application/javascript';
            script.src = url;
            document.head.appendChild(script);
        },
        onPrint: async function (oEvent) {
            var sJobId = this.getView().getModel("Request").getProperty("/Jobid");
            var sServiceURL = this.getView().getModel().sServiceUrl;
            var sSource = sServiceURL + "/pdfDataSet(Jobid='" + sJobId + "')/$value";
            var opdfViewer = new PDFViewer();
            opdfViewer.setSource(sSource);
            opdfViewer.setTitle("Request Form");
            opdfViewer.open();	
            
            // this.addScript('https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js');

            // this.getView().getModel("Request").setProperty("/visible", false);

            // const oOptions = {
            //     margin: [0.3, 0, 0.5, 0],
            //     filename: 'testing-pdf-print-rahul.pdf',
            //     image: { type: 'jpeg', quality: 0.98 },
            //     html2canvas: { scale: 2 },
            //     jsPDF: { unit: 'in', format: 'A3', orientation: 'l' },
            //     pagebreak: { avoid: 'tr' }
            // };

            // const element1 = this.getView().byId("ObjectPageLayout").getDomRef();

            // await html2pdf().set(oOptions).from(element1).save();

            // this.getView().getModel("Request").setProperty("/visible", true);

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
            this.selectedRecord.Createdon = this.selectedRecord.Createdon.substr(0, 23);
            sap.ui.core.BusyIndicator.show(0);
            this.getModel().create("/RequestHeaderSet", this.selectedRecord, {
                success: function (e, t) {
                    this.onNavBack();
                    r.show(this.getText("deletedSuccessfully"));
                    sap.ui.core.BusyIndicator.hide()
                }.bind(this),
                error: function (e) {
                    sap.ui.core.BusyIndicator.hide()
                }.bind(this)
            })
        },
        // onSalesDetails: function (e) {
        //     this.aPayLoad = this._getData();
        //     if (!this.aPayLoad.Salesorder) {
        //         if (!this._oSalesInfoDialogDetail) {
        //             this._oSalesInfoDialogDetail = sap.ui.xmlfragment("idSalesInfoDialogDetail", "com.interplex.requestform.fragment.SalesOrderInfoDetail", this)
        //         }
        //         this._resetState(this._oSalesInfoDialogDetail.getContent()[0].getContent());
        //         this.getView().addDependent(this._oSalesInfoDialogDetail);
        //         this._oSalesInfoDialogDetail.open()
        //     } else {
        //         u.openAlertDialog(this.getText("salesOrderExist"))
        //     }
        // },
        onSalesDetails: function (e) {
            this.aPayLoad = this._getData();
            if (!this.aPayLoad.Salesorder) {
                if (!this._oSalesInfoDialogDetail) {
                    this._oSalesInfoDialogDetail = sap.ui.xmlfragment("idSalesInfoDialogDetail", "com.interplex.zamlabreq.fragment.SalesOrderInfoDetail", this);
                }
              
                const oModel = this.getView().getModel("Request");
                oModel.setProperty("/Spart", "O1"); 
                // oModel.setProperty("/Plant","1021")
                
        
                this._resetState(this._oSalesInfoDialogDetail.getContent()[0].getContent());
                this.getView().addDependent(this._oSalesInfoDialogDetail);
                this._oSalesInfoDialogDetail.open();
            } else {
                u.openAlertDialog(this.getText("salesOrderExist"));
            }
        },
        
        onSubmit: function (e) {
            // var t = this._oSalesInfoDialogDetail.getContent()[0].getContent();
            // if (this._validate(t)) {
            //     this.aPayLoad = this._getData();
            //     this.aPayLoad.Createdon = this.aPayLoad.Createdon.substr(0, 23);
            //     this.onCreateSalesOrder(this.aPayLoad)
            // }
            // Rahul Commented abobe and added below 
            // var aPayLoad = this.byId("reqeustForm").getModel().getObject(this.sObjectPath);
            var oContent = this._oSalesInfoDialogDetail.getContent()[0].getContent();
            if (this._validate(oContent)) {
                // var aPayLoad = this.getSelectedRecord();
                this.aPayLoad = this._getData();
                if (this.aPayLoad.Createdon === null) {
                    this.aPayLoad.Createdon = new Date().getFullYear() + "-" + new Date().getMonth() + "-" + new Date().getDate() + "T00:00:00.000";
                }
                else {

                    this.aPayLoad.Createdon = this.aPayLoad.Createdon.substr(0, 23);
                }
                this.onCreateSalesOrder(this.aPayLoad);
            }
        },
        onCreateSalesOrder: function (e) {
            sap.ui.core.BusyIndicator.show(0);
            this.getModel().create("/SalesOrderSet", e, {
                success: function (e, t) {
                    var s = e.Communication.split(";");
                    if (s[0].substr(0, 1) === "-") {
                        sap.m.MessageBox.error(s[0])
                        sap.ui.core.BusyIndicator.hide()
                    } else {
                        var i = [];
                        var r = this.getResourceBundle().getText("jobIdText");
                        for (var a = 0; a < s.length; a++) {
                            var o = {};
                            if (s[a]) {
                                o.type = s[a].split("|")[0];
                                o.msg = r + " " + s[a].split("|")[1];
                                i.push(o)
                            }
                        }
                        this.oMessage.setData(i);
                        this.onClose();
                        sap.ui.core.BusyIndicator.hide()
                    }
                }.bind(this),
                error: function (e) {
                    this.onClose();
                    u.handleOdataError(e);
                    sap.ui.core.BusyIndicator.hide()
                }.bind(this)
            })
        },
        onClose: function (e) {
            if (this._oSalesInfoDialogDetail) {
                this._oSalesInfoDialogDetail.close()
            }
            if (this._valueBatchHelpDialogMatnr) {
                this._valueBatchHelpDialogMatnr.close()
            }
            if (this._valueHelpDialogCustomer) {
                this._valueHelpDialogCustomer.close()
            }
        },
        onNavBack: function () {
            this.getRouter().navTo("RouteMain", {})
        },
        _updateRequestObject: function (e) {
            if (!e) {
                this.onNavBack()
            }
        },
        _updateProperty: function (e, t) {
            this.oViewModel.setProperty(e, t)
        },
        onEdit: function (e) {
            // this._setEditData();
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

        _setDisplayData: function() {
            this.oMessage.setData({});
            this.oRequestForm.setData(JSON.parse(JSON.stringify(this.requestForm)));
            var t = this.jobid;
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
        _onObjectMatched: function (e) {
            this.mode = e.getParameter("arguments").mode;
            this.jobid = e.getParameter("arguments").jobId;
            this.getOwnerComponent().getModel().metadataLoaded().then(function () {
                this.initiateRequestFormModel();
            }.bind(this));
            if (this.mode === "CREATE") {
                this.mode = "CREATE";
            } else if (this.mode === "DISPLAY") {
                this.mode = "DISPLAY";
            } else if (this.mode === "EDIT") {
                this.mode = "EDIT";
            }
           
        },
        _setEditData: function() {
            var t = this.jobid;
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
                    this._updateProperty("/currency", e.RequestToItemsNav.results[0].Currency);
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
        _setCreateData: function() {
            this.oViewModel.setProperty("/visibleRowCount", 1);
            this.oRequestForm.setData(JSON.parse(JSON.stringify(this.requestForm)));
            this.oRequestForm.getData().RequestToItemsNav.results[0].Item = 10;
            this.oRequestForm.getData().Samplecondition = "0000";
            this.oRequestForm.getData().Sampleconditiont = "0000";
            this.oRequestForm.getData().Testingleadtime = "";
            this.oRequestForm.getData().Sampleretentiontime = "";
            this.oRequestForm.getData().Samplecondition = "";
            this.refreshModel("Request");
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
            var s = e.getParameter("newValue") === "" ? "" : parseFloat(e.getParameter("newValue")).toFixed(3);
            var i = t[3].getValue() === "" ? "" : parseFloat(t[3].getValue()).toFixed(3);
            if (i && s) {
                t[4].setValue(parseFloat(i * s).toFixed(3))
            } else {
                t[4].setValue("")
            }
            this._calculateTotal()
        },
        onUnitPriceLiveChange: function (e) {
            var t = e.getSource().getParent().getCells();
            var s = t[2].getValue() === "" ? "" : parseFloat(t[2].getValue()).toFixed(3);
            var i = e.getParameter("newValue") === "" ? "" : parseFloat(e.getParameter("newValue")).toFixed(3);
            if (i && s) {
                t[4].setValue(parseFloat(i * s).toFixed(3))
            } else {
                t[4].setValue("")
            }
            this._calculateTotal()
        },
        _calculateTotal: function (e) {
            var t = this.oRequestForm.getData();
            var s = t.RequestToItemsNav.results;
            var i = 0;
            for (var r = 0; r < s.length; r++) {
                var a = s[r].Total === "" ? "" : parseFloat(s[r].Total).toFixed(3);
                if (a) {
                    i = parseFloat(i, 3) + parseFloat(s[r].Total)
                }
            }
            t.Netwr = i.toFixed(3)
        },
        getPayLoad: function (e) {
            var aPayLoad = this.oRequestForm.getData();
            var aData = Object.assign({}, aPayLoad);
            var itemData = [];
            var currency = this.getModel("worklistView").getProperty("/currency");
            var customerName=this.getModel("Request").getProperty("/Customername");
            aPayLoad.Createdon = this.formatter.todayDate();
            aPayLoad.Waerk = currency;
            aPayLoad.Customername=customerName;
            // aData.Jobtype = aData.Jobtype.substr(0,3);
            delete aData.RequestToItemsNav;
            aData.Netwr = aData.Netwr.toString();
            for (var j = 0; j < aPayLoad.RequestToItemsNav.results.length; j++) {
                aPayLoad.RequestToItemsNav.results[j].Customerid = aData.Customerid;
                aPayLoad.RequestToItemsNav.results[j].Projectid = aData.Projectid;
                aPayLoad.RequestToItemsNav.results[j].Currency = currency;
                aPayLoad.RequestToItemsNav.results[j].Customername = customerName;
                aPayLoad.RequestToItemsNav.results[j].Item = aPayLoad.RequestToItemsNav.results[j].Item.toString();
                itemData.push(aPayLoad.RequestToItemsNav.results[j]);
            }
            aData.RequestToItemsNav = itemData;
            return aData;
        },
        onSaveRequestForm: function (e) {
            this.sMsg = this.getResourceBundle().getText(this.mode);
            var t = this.byId("idSOHeader").getContent();
            // this.byId("idInput").setEditable(false);
            if (this._validate(t) && this._validateItems()) {
                var s = this.getPayLoad();
                this.getModel().create("/RequestHeaderSet", s, {
                    success: function (e, t) {
                        this.onNavBack();
                        r.show(this.sMsg);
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
                    if (s instanceof sap.m.Input) {
                        var i = s.getValue()
                    } else if (s instanceof sap.m.ComboBox) {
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
                var r = s[i].getCells();
                for (var a = 0; a < r.length; a++) {
                    if (r[a] instanceof sap.m.Input) {
                        if (r[a].getRequired()) {
                            var o = r[a].getValue();
                            if (o) {
                                r[a].setValueState("None");
                                r[a].setValueStateText("")
                            } else {
                                r[a].setValueState("Error");
                                r[a].setValueStateText(this.getText("mandatoryFieldErrroMessage"));
                                r[a].focus(true);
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
        onMessagePopoverPress: function (e) {
            this._oPopover.openBy(e.getSource())
        },
        refreshModel: function (e) {
            this.getModel(e).refresh(true)
        },
        handleLoadItems: function (oEvent) {
            oEvent.getSource().getBinding("items").resume()
        },
        // onTestGroupChange: function (oEvent) {
        //     let sGrpName = oEvent.getSource().getSelectedItem().getAdditionalText();
        //     let jModel = oEvent.getSource().getParent().getItems()[1].getModel("TestServiceSet");
        //     if(!this.aTestServices){
        //         this.aTestServices = jModel.getData();
        //     }
        //     let aServData = this.aTestServices.filter(function(oRec){
        //         if(oRec.Groupname===sGrpName){
        //             return true;
        //         }
        //     });
        //     jModel.setData(aServData);
        //     jModel.updateBindings();
        //     // var s = this._TestServiceData(t);
        //     // var r = new i(s);
        //     // var a = e.getSource().getParent().getCells()[3];
        //     // var o = new sap.ui.core.ListItem({
        //     //     key: "{Serviceid}",
        //     //     text: "{Shortdescription}",
        //     //     additionalText: "{Groupname}"
        //     // });
        //     // a.bindAggregation("items", "/", o);
        //     // a.setModel(r)
        // },
        onTestGroupChange: function (oEvent) {
            let sGrpName = oEvent.getSource().getSelectedItem().getAdditionalText(); 
            let oParent = oEvent.getSource().getParent(); 
        
            let oTestServiceComboBox = oParent.getItems()[1]; 
            let oTestServiceBinding = oTestServiceComboBox.getBinding("items"); 
        
            if (!this.aTestServices) {
                this.aTestServices = oTestServiceComboBox.getModel("TestServiceSet").getData(); 
            }
            let aFilteredServices = this.aTestServices.filter(function (oRec) {
                return oRec.Groupname === sGrpName;
            });
            oTestServiceBinding.filter(new sap.ui.model.Filter("Groupname", sap.ui.model.FilterOperator.EQ, sGrpName));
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
        handleValueHelpTestServices: function (e) {
            var t = ["Serviceid", "Shortdescription", "Groupname"];
            var s = [{
                groupName: "__$INTERNAL$",
                name: "Serviceid",
                visibleInFilterBar: true,
                supportMultiselect: false,
                control: sap.m.Input
            }, {
                groupName: "__$INTERNAL$",
                name: "Shortdescription",
                visibleInFilterBar: true,
                supportMultiselect: false,
                control: sap.m.Input
            }, {
                groupName: "__$INTERNAL$",
                name: "Groupname",
                visibleInFilterBar: true,
                partOfCurrentVariant: true,
                supportMultiselect: false,
                control: sap.m.Input
            }];
            var i = {
                Control: e.getSource().getParent().getCells()[3],
                oController: this,
                sVHEntitySetName: "TestServiceSet",
                sVHEntityTypeName: "TestService",
                sVHFieldName: "Serviceid",
                supportMultiselect: false,
                aColumnFieldName: t,
                
                oFilterBarConfig: s
            };
            this._onSelectionChange(i)
        },
        handleValueHelpMatnr: function (e) {
            var t = ["Matnr", "Maktg", "Werks"];
            var s = [{
                groupName: "__$INTERNAL$",
                name: "Matnr",
                label: this.getText("selectionScreen.Matnr"),
                visibleInFilterBar: true,
                partOfCurrentVariant: true,
                supportMultiselect: false,
                control: sap.m.Input
            }, {
                groupName: "__$INTERNAL$",
                name: "Maktg",
                label: this.getText("selectionScreen.Maktg"),
                visibleInFilterBar: true,
                partOfCurrentVariant: true,
                supportMultiselect: false,
                control: sap.m.Input
            }, {
                groupName: "__$INTERNAL$",
                name: "Werks",
                label: this.getText("selectionScreen.Werks"),
                visibleInFilterBar: true,
                partOfCurrentVariant: true,
                supportMultiselect: false,
                control: sap.m.Input
            }];
            var i = {
                Control: e.getSource().getParent().getParent().getCells()[1].getItems()[0],
                oController: this,
                sVHEntitySetName: "MaterialSet",
                sVHEntityTypeName: "Material",
                sVHFieldName: "Matnr",
                mandatory: true,
                aColumnFieldName: t,
                supportMultiselect: false,
                afterCloseFunction: this.afterCloseFunction,
                oFilterBarConfig: s
            };
            this._onSelectionChange(i)
        },
        handleValueHelpCustomer: function (e) {
            var t = ["Kunnr", "Name1", "Vkorg", "DUMMY"];
            var s = [{
                groupName: "__$INTERNAL$",
                name: "Kunnr",
                label: this.getText("selectionScreen.Kunnr"),
                visibleInFilterBar: true,
                supportMultiselect: false,
                control: sap.m.Input
            }, {
                groupName: "__$INTERNAL$",
                name: "Name1",
                label: this.getText("selectionScreen.Name1"),
                visibleInFilterBar: true,
                supportMultiselect: false,
                control: sap.m.Input
            }, {
                groupName: "__$INTERNAL$",
                name: "Vkorg",
                label: this.getText("selectionScreen.Vkorg"),
                visibleInFilterBar: true,
                partOfCurrentVariant: true,
                supportMultiselect: false,
                control: sap.m.Input
            },
            {
           
            groupName: "__$INTERNAL$",
            name: "DUMMY",
            label: this.getText("dummy"),
            visibleInFilterBar: true,
            partOfCurrentVariant: true,
            supportMultiselect: false,
            control: sap.m.Button,
            text: "Dummy",
            press: "onDummyPress" 
               
        }];
            var i = {
                Control: e.getSource(),
                oController: this,
                sVHEntitySetName: "CustomerSet",
                sVHEntityTypeName: "Customer",
                sVHFieldName: "Kunnr",
                mandatory: true,
                aColumnFieldName: t,
                supportMultiselect: false,
                afterCloseFunction: this.afterCloseFunction,
                oFilterBarConfig: s
            };
            this._onSelectionChange(i)
        },
     
     
        valueHelpCurrencyCode: function (e) {
            var t = ["Waers"];
            var s = [{
                groupName: "__$INTERNAL$",
                name: "Waers",
                visibleInFilterBar: true,
                supportMultiselect: true,
                mandatory: false,
                control: sap.m.Input
            }];
            var i = {
                Control: e.getSource(),
                oController: this,
                sVHEntitySetName: "CurrencyCodesSet",
                sVHEntityTypeName: "CurrencyCodes",
                sVHFieldName: "Waers",
                supportMultiselect: false,
                mandatory: true,
                aColumnFieldName: t,
                afterCloseFunction: this.afterCloseFunction,
                oFilterBarConfig: s
            };
            this._onSelectionChange(i)
        },
        valueHelpSalesOrganization: function (e) {
            this._getValueHelp(this.getText("selectSalesOrganization"), e.getSource(), "/SalesOrganizationSet", "Vkorg", "Vtext", "", "Spras", this.getLanguage());
            this.getOwnerComponent().ValueHelperSimple.openDialog()
        },
        valueHelpSalesDocumentType: function (e) {
            this._getValueHelp(this.getText("salesDocumentType"), e.getSource(), "/SalesDocumentTypeSet", "Auart", "Bezei", "", "Spras", this.getLanguage());
            this.getOwnerComponent().ValueHelperSimple.openDialog()
        },
        valueHelpDistributionChannel: function (e) {
            this._getValueHelp(this.getText("distributionChannel"), e.getSource(), "/DistributionChannelSet", "Vtweg", "Vtext", "", "Spras", this.getLanguage());
            this.getOwnerComponent().ValueHelperSimple.openDialog()
        },
        valueHelpDivisions: function (e) {
            this._getValueHelp(this.getText("divisions"), e.getSource(), "/DivisionsSet", "Spart", "Vtext", "", "Spras", this.getLanguage());
            this.getOwnerComponent().ValueHelperSimple.openDialog()
        },
        valueHelpPlant: function (e) {
            this._getValueHelp(this.getText("divisions"), e.getSource(), "/PlantSet", "Werks", "Name1", "", "", this.getLanguage());
            this.getOwnerComponent().ValueHelperSimple.openDialog()
        },
        valueHelpCustomer: function (e) {
            var t = this.byId("idCustomerName");
            this._getValueHelp("Select Customer", e.getSource(), "/CustomerSet", "Kunnr", "Name1", t);
            this.getOwnerComponent().ValueHelperSimple.openDialog()
        },
        valueHelpMaterial: function (e) {
            this._getValueHelp("Select Material", e.getSource(), "/MaterialSet", "Matnr", "Maktg", "", "Spras", this.getLanguage(), "Werks");
            this.getOwnerComponent().ValueHelperSimple.openDialog()
        },
        converttoUpper: function (e) {
            var convCurr = e.getSource().getValue().toUpperCase();
            e.getSource().setValue(convCurr);
        }, 
        onCustomerLiveChange: function (e) {
            var t = this.getResourceBundle().getText("customerIdMinimumLength"),
                s = [],
                i = "/CustomerSet";
            if (e.getParameter("newValue").length < 6) {
                this.getModel("Request").setProperty("/Customername", t);
                this.getModel("worklistView").setProperty("/customerState", "Error")
            } else if (e.getParameter("newValue").length >= 6) {
                this.getModel("Request").setProperty("/Customername", "");
                this.getModel("worklistView").setProperty("/customerState", "None");
                s.push(new a("Kunnr", sap.ui.model.FilterOperator.Contains, e.getParameter("newValue")));
                var r = {
                    filters: s,
                    success: function (e, t) {
                        if (e.results.length === 0) {
                            this.getModel("Request").setProperty("/Customername", this.getResourceBundle().getText("customerDoesNotExist"));
                            this.getModel("worklistView").setProperty("/customerState", "Error")
                        } else if (e.results.length > 0) {
                            this.getModel("Request").setProperty("/Customername", e.results[0].Name1);
                            this.getModel("worklistView").setProperty("/customerState", "Success")
                        }
                    }.bind(this),
                    error: function (e) {
                        this.getModel("Request").setProperty("/Customername", this.getResourceBundle().getText("customerFetchError"));
                        this.getModel("worklistView").setProperty("/customerState", "Error")
                    }.bind(this)
                };
                this.getModel().read(i, r)
            }
        }
    });

});
