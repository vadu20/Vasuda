sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/FilterOperator",
],
  function (Controller, FilterOperator) {
    "use strict";

    return Controller.extend("timelogappr.controller.View1", {
      onInit: function () {
        var oItemLenModel = new sap.ui.model.json.JSONModel();
        this.getView().setModel(oItemLenModel, "oItemLenModel");
        this.approve();

      },

      onSelectRecord: function (oEvent) {
        this._selectedRows = [];
        const isSelected = oEvent.getParameter("selected");
        const context = oEvent.getSource().getBindingContext("oApproveModel");
        const selectedRecord = context.getObject();

        if (isSelected) {
          this._selectedRows.push(selectedRecord);
        } else {
          this._selectedRows = this._selectedRows.filter(
            (item) => item !== selectedRecord
          );
        }
      },
  
      approve: function () {
        var t = this;
        var oUserId="";
        var aFilters = [];

        if (sap.ushell && sap.ushell.Container) {
          var userInfoService = sap.ushell.Container.getService("UserInfo");
          if (userInfoService) {
            oUserId = userInfoService.getUser().getId();
          } else {
            console.error("UserInfo Service is unavailable.");
          }
        }

        if (oUserId) {
          aFilters.push(
            new sap.ui.model.Filter(
              "UserName",
              sap.ui.model.FilterOperator.EQ,
              oUserId
            )
          );
        }

        var oModel = this.getOwnerComponent().getModel();
        oModel.read("/TimesheetApprItemSet", {
          filters: aFilters,
          success: function (oData) {
            function formatLogHours(ms) {
              const date = new Date(ms);
              const hours = date.getUTCHours().toString().padStart(2, "0");
              const minutes = date.getUTCMinutes().toString().padStart(2, "0");
              const seconds = date.getUTCSeconds().toString().padStart(2, "0");
              return `${hours}:${minutes}:${seconds}`;
            }

            oData.results.forEach(function (item) {
              if (item.LogHours && item.LogHours.ms) {
                item.formattedTime = formatLogHours(item.LogHours.ms); 
              } else {
                console.log("LogHours missing for:", item);
              }
            });

            var oApproveModel = new sap.ui.model.json.JSONModel(oData.results);
            t.getView().setModel(oApproveModel, "oApproveModel");

            var aUniqueCreatedBy = [...new Set(oData.results.map(item => item.CreatedBy))];

            var oCreatedByModel = new sap.ui.model.json.JSONModel({
              CreatedByItems: aUniqueCreatedBy.map(value => ({
                key: value,
                text: value
              }))
            });
            t.getView().setModel(oCreatedByModel, "CreatedByModel");

            // Set item count to the model
            t.getView().getModel("oItemLenModel").setData(oData.results.length);
            t.getView().getModel("oItemLenModel").refresh();
          },
          error: function () {
            console.error("Error while reading TimesheetApprItemSet.");
          }
        });
      },

      onPressGo: function () {
        var t = this;
        var aFilter = [];
        var oBinding = this.getView().byId("timesheetTable").getBinding("items");

        var userName = this.byId("username").getSelectedItems();
        var startDate = this.getView().byId("idDateRangeSelection").getDateValue();
        var endDate = this.getView().byId("idDateRangeSelection").getSecondDateValue();

        if (!userName.length > 0 &&
          (!startDate || !endDate)) {
          !oBinding.filter([]);
        } else {
          for (var i = 0; i < userName.length; i++) {
            aFilter.push(
              new sap.ui.model.Filter({
                path: "CreatedBy",
                operator: FilterOperator.EQ,
                value1: userName[i].getText(),
              })
            );
          }
          if (startDate && endDate) {
            aFilter.push(
              new sap.ui.model.Filter({
                path: "CreatedAt",
                operator: sap.ui.model.FilterOperator.BT,
                value1: startDate,
                value2: endDate,
              })
            );
          }
          oBinding.filter(aFilter);
          t.getView()
            .getModel("oItemLenModel")
            .setData(
              t.getView().byId("timesheetTable").getBinding("items").aIndices.length
            );
          t.getView().getModel("oItemLenModel").refresh();
        }

      },
      onPressClear: function () {
        this.getView().byId("username").setValue("");
        this.getView().byId("idDateRangeSelection").setValue("");
        var oBinding = this.getView().byId("timesheetTable").getBinding("items");
        !oBinding.filter([]);
        this.getView()
          .getModel("oItemLenModel")
          .setData(
            this.getView().byId("timesheetTable").getBinding("items").aIndices.length
          );
        this.getView().getModel("oItemLenModel").refresh();
      },
      onSearch: function (oEvent) {
        var t = this;
        var sQuery = oEvent.getParameter("query");
        if (oEvent.getId() == "liveChange") {
          sQuery = oEvent.getParameter("newValue");
        }
        var oFilter1 = new sap.ui.model.Filter("CreatedAt", "EQ", sQuery);
        var oFilter2 = new sap.ui.model.Filter(
          "CreatedBy",
          "Contains",
          sQuery
        );
        var oFilter3 = new sap.ui.model.Filter("Project", "Contains", sQuery);
        var oFilter4 = new sap.ui.model.Filter("LogId", "Contains", sQuery);
        var oFilter5 = new sap.ui.model.Filter(
          "LogTitle",
          "Contains",
          sQuery
        );
        var oFilter6 = new sap.ui.model.Filter(
          "LogHours",
          "EQ",
          sQuery
        );
        var oFilter7 = new sap.ui.model.Filter("Notes", "Contains", sQuery);
        /*var oFilter8=new sap.ui.model.Filter("Requester","Contains",sQuery);*/
        var oFilter9 = new sap.ui.model.Filter(
          "CreatedBy",
          "Contains",
          sQuery
        );

        var aFilters = new sap.ui.model.Filter([
          oFilter1,
          oFilter2,
          oFilter3,
          oFilter4,
          oFilter5,
          oFilter6,
          oFilter7,
          oFilter9,

        ]);
        var oTable = this.getView().byId("timesheetTable");
        var oBinding = oTable.getBinding("items");

        oBinding.filter([aFilters]);

        // t.getView()
        //   .getModel( "oItemLenModel" )
        //   .setData(
        //     t.getView().byId( "timesheetTable" ).getBinding( "items" ).aIndices.length
        //   );
        // t.getView().getModel( "oItemLenModel" ).refresh();
      },

      onApprove: function () {

        var oTable = this.byId("timesheetTable");
        var aSelectedContexts = oTable.getSelectedContexts();
        var oDateRangeSelection = this.byId("idDateRangeSelection");
        var oStartDate = oDateRangeSelection.getDateValue();
        var oEndDate = oDateRangeSelection.getSecondDateValue();

        if (!aSelectedContexts.length) {
          sap.m.MessageToast.show("No records selected for approval");
          return;
        }

        var formatDate = function (date) {
          if (!(date instanceof Date) || isNaN(date.getTime())) {
            return null;
          }
          var oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
            pattern: "yyyy-MM-dd",
            style: "long",
          });
          return oDateFormat.format(date) + "T00:00:00";
        };
        var oUserId = "";
        if (sap.ushell && sap.ushell.Container) {
          var userInfoService = sap.ushell.Container.getService("UserInfo");
          if (userInfoService) {
            oUserId = userInfoService.getUser().getId();
          } else {
            console.error("UserInfo Service is unavailable.");
          }
        } else {
          console.error("sap.ushell.Container not found");
        }

        var aPayload = {
          UserName: oUserId,
          ApprovedBy: oUserId,
          ApprovedAt: "2024-12-04T00:00:00",

          BeginDate: formatDate(oStartDate),
          EndDate: formatDate(oEndDate),
          ApprovedFlag: false,
          TimesheetApprItemSet: []
        };


        aSelectedContexts.forEach(function (item) {
          var oData = item.getObject();

          aPayload.TimesheetApprItemSet.push({
            UserName: oData.UserName,
            Project: oData.Project,
            LogId: oData.LogId,
            OtherLog: oData.OtherLog,
            CreatedAt: formatDate(oData.CreatedAt),
            LogTitle: oData.LogTitle,
            CreatedBy: oData.CreatedBy,
            Notes: oData.Notes,
            Approve: false,
            Reject: false,
            Flag: "A",
            ApprovedBy: "",
            LogHours: oData.LogHours
          });
        });


        console.log("Payload for Approval:", aPayload);

        var oModel = this.getView().getModel();
        oModel.create("/TimesheetApprSet", aPayload, {
          success: function () {
            sap.m.MessageBox.success("Records approved successfully!");
          },
          error: function (oError) {
            sap.m.MessageBox.error("Failed to approve records. Please try again.");
          }
        });
      },
      onReject: function () {
        var oTable = this.byId("timesheetTable");
        var aSelectedContexts = oTable.getSelectedContexts(); // Get selected rows
        var oDateRangeSelection = this.byId("idDateRangeSelection");
        var oStartDate = oDateRangeSelection.getDateValue();
        var oEndDate = oDateRangeSelection.getSecondDat
        if (!aSelectedContexts.length) {
          sap.m.MessageToast.show("No records selected for rejection");
          return;
        }

        var formatDate = function (date) {
          if (!(date instanceof Date) || isNaN(date.getTime())) {
            return null;
          }
          var oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
            pattern: "yyyy-MM-dd",
            style: "long",
          });
          return oDateFormat.format(date) + "T00:00:00";
        };
        var oUserId = "";
        if (sap.ushell && sap.ushell.Container) {
          var userInfoService = sap.ushell.Container.getService("UserInfo");
          if (userInfoService) {
            oUserId = userInfoService.getUser().getId();
          } else {
            console.error("UserInfo Service is unavailable.");
          }
        } else {
          console.error("sap.ushell.Container not found");
        }

        var aPayload = {
          UserName: oUserId,
          ApprovedBy: oUserId,
          ApprovedAt: "2024-12-04T00:00:00",
          ApprovedFlag: false,
          BeginDate: formatDate(oStartDate),
          EndDate: formatDate(oEndDate),
          TimesheetApprItemSet: []
        };

        aSelectedContexts.forEach(function (ctx) {
          var oData = ctx.getObject();

          aPayload.TimesheetApprItemSet.push({
            UserName: oData.UserName || "",
            Project: oData.Project || "",
            LogId: oData.LogId || "",
            OtherLog: oData.OtherLog || "",
            CreatedAt: formatDate(oData.CreatedAt) || null,
            LogTitle: oData.LogTitle || "",
            CreatedBy: oData.CreatedBy || "",
            Notes: oData.Notes || "",
            Approve: false,
            Reject: true,
            Flag: "R",
            ApprovedBy: "",
            LogHours: oData.LogHours || ""
          });
        });

        console.log("Payload for Rejection:", aPayload);

        var oModel = this.getView().getModel();
        oModel.create("/TimesheetApprSet", aPayload, {
          success: function () {
            sap.m.MessageBox.success("Records rejected successfully!");
          },
          error: function (oError) {
            sap.m.MessageBox.error("Failed to reject records. Please try again.");
          }
        });
      },
      onSelectAll: function () {

        var oTable = this.byId("timesheetTable");

        oTable.getItems().forEach(function (oItem) {
          oItem.setSelected(true);
        });


        var oModel = this.getView().getModel("oApproveModel");
        var oData = oModel.getData();

        oData.forEach(function (item) {
          item.selected = true;
        });

        oModel.refresh();
      },

      onDisselectAll: function () {
        var oTable = this.byId("timesheetTable");

        var oBinding = oTable.getBinding("items");

        oTable.getItems().forEach(function (oItem) {
          oItem.setSelected(false);
        });

        var oModel = this.getView().getModel("oApproveModel");
        var oData = oModel.getData();

        oData.forEach(function (item) {
          item.selected = false;
        });

        oModel.refresh();
      }




    });
  });
