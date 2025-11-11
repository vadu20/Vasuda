sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment",
    "sap/ui/model/FilterOperator",
  ],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, JSONModel, MessageBox, Fragment, FilterOperator) {
    "use strict";

    return Controller.extend("time.controller.View2", {
      /**
       * @override
       */
      onInit: function () {
        if (!this._oTimeLogDialog) {
          this._oTimeLogDialog = sap.ui.xmlfragment(
            "time.fragments.project",
            this
          );
          this.getView().addDependent(this._oTimeLogDialog);
        }
        this.onDeleteButtonPress();
        this.project();
        this.task();
        var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
        oRouter.getRoute("RouteView2").attachPatternMatched(this._onRouteMatched, this);
      },
      _onRouteMatched: function (oEvent) {
        var that = this;
        var oModel = this.getOwnerComponent().getModel();
        var sFilterDate = oEvent.getParameter("arguments").date;
        var oDateModel = new sap.ui.model.json.JSONModel({
          sFilterDate: sFilterDate,
        });
        this.getView().setModel(oDateModel, "dateModel");
        oModel.refresh(true);
        oModel.read("/TimesheetSet", {
          success: function (oData) {
            oData.results.forEach(function (item) {
              delete item.__metadata;
              if (item.LogHours) {
                const ms = item.LogHours.ms;
                const date = new Date(ms);
                const hours = date.getUTCHours().toString().padStart(2, "0");
                const minutes = date.getUTCMinutes().toString().padStart(2, "0");
                const seconds = date.getUTCSeconds().toString().padStart(2, "0");
                item.formattedTime = `${hours}:${minutes}:${seconds}`;
              } else {
                console.log("LogHours missing for:", item);
              }
            });
            var oDateFormat = sap.ui.core.format.DateFormat.getInstance({
              pattern: "EEEE d MMM",
            });
            var aFilteredData = oData.results.filter(function (item) {
              return (oDateFormat.format(new Date(item.CreatedAt)) === sFilterDate);
            });

            var timesheetModel = new sap.ui.model.json.JSONModel(aFilteredData);
            that.getView().setModel(timesheetModel, "timesheetModel");
            console.log("timesheetModel", timesheetModel);
            that._updateAddButtonState();

          },
          error: function (oError) {
            console.error("Error reading data:", oError);
          },
        });
      },
      _updateAddButtonState: function () {
        var oButton = this.getView().byId("idAddTimeLogButton");
        var oModel = this.getView().getModel("dateModel");
        var sFilterDate = oModel ? oModel.getProperty("/sFilterDate") : null;
        if (sFilterDate) {
          var selectedDate = new Date(sFilterDate);
          if (isNaN(selectedDate.getTime())) {
            console.error("Invalid selected date:", sFilterDate);
            oButton.setEnabled(false);
            return;
          }
          var today = new Date();
          if (selectedDate.getFullYear() < today.getFullYear()) {
            selectedDate.setFullYear(today.getFullYear());
          }
          selectedDate.setHours(0, 0, 0, 0);
          today.setHours(0, 0, 0, 0);
        
          if (selectedDate.getTime() > today.getTime()) {
            oButton.setEnabled(false);
          } else {
            oButton.setEnabled(true);
          }
        } else {
          oButton.setEnabled(false);

        }
      },



      onAddTimeLog: function () {
        this._Edit();
        this._clearInputFields();
        sap.ui.getCore().byId("btnAddSave").setVisible(true);

        this._oTimeLogDialog.open();
        setTimeout(function () {
          var oDeleteButton = sap.ui.getCore().byId("idDeleteButton");
          if (oDeleteButton) {
            oDeleteButton.setVisible(false);
          } else {
            console.error("Delete button not found!");
          }
        }, 0);
        var oDateModel = this.getView().getModel("dateModel");
        var sFilterDate = oDateModel
          ? oDateModel.getProperty("/sFilterDate")
          : null;
        if (sFilterDate) {
          console.log("sFilterDate:", sFilterDate);

          var oDatePicker = sap.ui.getCore().byId("idDatePicker");
          var currentYear = new Date().getFullYear();

          var sFilterDateWithYear = `${sFilterDate} ${currentYear}`;
          console.log("sFilterDateWithYear:", sFilterDateWithYear);

          var oDateFormatInput = sap.ui.core.format.DateFormat.getDateInstance({
            pattern: "EEEE dd MMM yyyy",
          });

          var parsedDate = oDateFormatInput.parse(sFilterDateWithYear);
          console.log("Parsed Date:", parsedDate);

          if (parsedDate) {
            oDatePicker.setDateValue(parsedDate);
          } else {
            console.error(
              "Failed to parse sFilterDateWithYear:",
              sFilterDateWithYear
            );
          }
        }

        setTimeout(
          function () {
            var oButton = this._oTimeLogDialog
              .getAggregation("buttons")[0]
              .getId();
            if (oButton) {
              var oModel = this.getView().getModel("timesheetModel");
              var flagValue = null;
              if (flagValue === "X" || flagValue === "Y" || flagValue === "Z") {
                this._oTimeLogDialog
                  .getAggregation("buttons")[0]
                  .setProperty("text", "Save");
              } else {
                this._oTimeLogDialog
                  .getAggregation("buttons")[0]
                  .setProperty("text", "Add");

              }
            }
          }.bind(this),
          0
        );
        if (sap.ushell && sap.ushell.Container) {
          var userInfoService = sap.ushell.Container.getService("UserInfo");
          if (userInfoService) {
            var currUser = userInfoService
              .getUser()
              .getFullName()
              .toUpperCase();
            const oNewModel = new sap.ui.model.json.JSONModel({
              CreatedBy: currUser,
              CreatedAt: parsedDate,


            });

            this.getView().setModel(oNewModel, "newModel");

            console.log("Current User:", currUser);
          } else {
            console.error("UserInfo service is not available.");
          }
        } else {
          console.error("sap.ushell.Container is not available.");
        }
      },



      onNav: function (oEvent) {
        var oSelectedRow = oEvent.getSource();
        var oBindingContext = oSelectedRow.getBindingContext("timesheetModel");
        var oModel = this.getView().getModel("timesheetModel");

        var oData = oModel.getProperty(oBindingContext.getPath());
        console.log("slected row", oData);
        var oNewModel = new sap.ui.model.json.JSONModel(oData);
        this.getView().setModel(oNewModel, "newModel");
        oNewModel.refresh(true);
        this._oTimeLogDialog.bindElement({
          path: oBindingContext.getPath(),
          model: "timesheetModel",
        });
        this._oTimeLogDialog.open();
        setTimeout(
          function () {

            var oProjectComboBox = sap.ui.getCore().byId("idProject");
            if (oProjectComboBox) {
              oProjectComboBox.setSelectedKey(oData.Project);
              oProjectComboBox.setValue(oData.Project);
            }
            var oTaskComboBox = sap.ui.getCore().byId("idTask");
            if (oTaskComboBox) {
              oTaskComboBox.setSelectedKey(oData.LogId);
              oTaskComboBox.setValue(oData.LogTitle);
            }

          }.bind(this),
          100
        );
        setTimeout(function () {
          var oButton = this._oTimeLogDialog.getAggregation("buttons")[0];
          if (oButton) {
            var flagValue = oData.Flag;
            oButton.setProperty("text", (flagValue === "X" || flagValue === "Y" || flagValue === "Z") ? "Save" : "Add");
          }
        }.bind(this), 100);
      },

      onBack: function () {
        var oRouter = this.getOwnerComponent().getRouter();
        oRouter.navTo("RouteView1");

      },

      _clearInputFields: function () {

        sap.ui.getCore().byId("idTask").setSelectedKey("");
        sap.ui.getCore().byId("idProject").setSelectedKey("");
        sap.ui.getCore().byId("idHours").setValue("");
        sap.ui.getCore().byId("idRemarks").setValue("");
        sap.ui.getCore().byId("idNewTaskInput").setValue("");
      },
      _Edit: function () {
        sap.ui.getCore().byId("idTask").setEditable(true);
        sap.ui.getCore().byId("idProject").setEditable(true);
        sap.ui.getCore().byId("idHours").setEditable(true);
        sap.ui.getCore().byId("idRemarks").setEditable(true);
        sap.ui.getCore().byId("idNewTaskInput").setEditable(true);
      },

      onDialogClose: function () {
        if (this._oTimeLogDialog) {
          this._oTimeLogDialog.close();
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

      onToggleInputVisibility: function () {
        var oInput = sap.ui.getCore().byId("idNewTaskInput");
        var oLink = sap.ui.getCore().byId("idTaskLink");
        var bVisible = oInput.getVisible();
        oInput.setVisible(!bVisible);
        if (bVisible) {
          oLink.setText("Enter General Log");
        } else {
          oLink.setText("Cancel General Log");
        }
      },

      formatTimeFromMs: function (time) {
        var timeParts = time.split(":");
        var hours = timeParts[0];
        var minutes = timeParts[1];
        var seconds = timeParts[2] || "00";
        return `PT${hours}H${minutes}M${seconds}S`;
      },



      onADDButtonPress: function (oEvent) {
        var t = this;
        var oModel = this.getOwnerComponent().getModel();
        var oProject = sap.ui.getCore().byId("idProject").getSelectedKey();
        var oDate = this.formatDate(
          sap.ui.getCore().byId("idDatePicker").getDateValue()
        );
        var oUser = sap.ui.getCore().byId("idUsername").getValue();
        var oHours = this.formatTimeFromMs(
          sap.ui.getCore().byId("idHours").getValue()
        );
        var oRemarks = sap.ui.getCore().byId("idRemarks").getValue();
        var otherLog = sap.ui.getCore().byId("idNewTaskInput").getValue();
        var oUserId;
        var oApprove = false;
        var oApprovedBy = "";

        if (!oProject || !oDate || !oHours) {
          var missingFields = [];
          if (!oProject) missingFields.push("Project");
          if (!oDate) missingFields.push("Date");
          if (!oHours) missingFields.push("Hours");

          sap.m.MessageBox.error(
            "Please fill the mandatory fields: " + missingFields.join(", ")
          );
          return;
        }
        if (sap.ushell && sap.ushell.Container) {
          var userInfoService = sap.ushell.Container.getService("UserInfo");
          if (userInfoService) {
            oUserId = userInfoService.getUser().getId();
          } else {
            console.error("UserInfo Service is unavailable.");
          }
        } else {
          console.error("UShell not found");
        }

        var oPayload = {
          UserName: oUserId,
          Project: oProject,
          CreatedAt: oDate,
          OtherLog: otherLog,
          CreatedBy: oUser,
          Notes: oRemarks,
          Approve: oApprove,
          LogHours: oHours,
          ApprovedBy: oApprovedBy,
        };

        if (oEvent.getSource().getProperty("text") === "Save") {
          var oBindingContext =
            this.getView().getModel("newModel");
          var oData = oBindingContext.getData();

          if (!oBindingContext) {
            sap.m.MessageToast.show("No valid data selected for update.");
            return;
          }

          // var oData = oBindingContext.getObject();

          oPayload.LogId = oData.LogId;
          oPayload.LogTitle = oData.LogTitle;

          var sPath =
            "/TimesheetSet(UserName='" +
            oData.UserName +
            "',Project='" +
            oData.Project +
            "',LogId='" +

            oData.LogId +
            "',OtherLog='" +
            oData.OtherLog +
            "',CreatedAt=datetime'" +
            oDate +
            "')";

          this.getView().getModel().setUseBatch(false);
          this.getView()
            .getModel()
            .update(sPath, oPayload, {
              success: function () {
                sap.m.MessageBox.success("Data updated successfully");
                this._oTimeLogDialog.close();
                this.getView().getModel("timesheetModel").refresh(true);
              }.bind(this),
              error: function () {
                sap.m.MessageBox.error("Failed to update data");
              }.bind(this),
            });
        } else {
          var oTaskItem = sap.ui.getCore().byId("idTask").getSelectedItem();
          oPayload.LogId = oTaskItem ? oTaskItem.getAdditionalText() : "";
          oPayload.LogTitle = oTaskItem ? oTaskItem.getText() : "";

          oModel.create("/TimesheetSet", oPayload, {
            success: function ()
             {
              sap.m.MessageBox.success("Data posted successfully");
              var oTable = this.getView().byId("timesheetTable");
              if (oTable) {
                oTable.getBinding("items").refresh();
              }

              this._oTimeLogDialog.close();
              this.getView().getModel("timesheetModel").refresh(true);
            }.bind(this),
            error: function () {
              sap.m.MessageBox.error(
                "Please fill all mandatory fields before submitting the data."
              );
            }.bind(this),
          });
        }
      },


      onDeleteButtonPress: function () {
        var oBindingContext = this._oTimeLogDialog.getBindingContext("timesheetModel");

        if (!oBindingContext) {
          return;
        }

        var oData = oBindingContext.getObject();
        var oDate = this.formatDate(
          sap.ui.getCore().byId("idDatePicker").getDateValue()
        );

        var sPath =
          "/TimesheetSet(UserName='" +
          oData.UserName +
          "',Project='" +
          oData.Project +
          "',LogId='" +
          oData.LogId +
          "',OtherLog='" +
          oData.OtherLog +
          "',CreatedAt=datetime'" +
          oDate +
          "')";

        this.getView().getModel().setUseBatch(false);
        var oModel = this.getOwnerComponent().getModel();
        // var gpfservice = new sap.ui.model.odata.ODataModel("/sap/opu/odata/sap/ZWM_HU_POST_GR_SRV/");

        oModel.remove(sPath, {
          success: function () {
            var oTableModel = this.getView().getModel("timesheetModel");
            var aData = oTableModel.getProperty("/");
            var iIndex = aData.findIndex(function (item) {
              return (
                item.UserName === oData.UserName &&
                item.Project === oData.Project &&
                item.LogId === oData.LogId &&
                item.CreatedAt === oData.CreatedAt
              );
            });

            if (iIndex !== -1) {
              aData.splice(iIndex, 1);
              oTableModel.setProperty("/", aData);
            }

            sap.m.MessageBox.success("Record deleted successfully!");
            this._oTimeLogDialog.close();
          }.bind(this),
          error: function (oError) {
            sap.m.MessageBox.error("Error deleting record.");
            console.error("Delete failed:", oError);
          }.bind(this),
        });
      },

      project: function () {
        var that = this;
        sap.ui.getCore().byId("idProject").setSelectedKey("");
        var oModel = this.getOwnerComponent().getModel();
        var oUserId;
        if (sap.ushell && sap.ushell.Container) {
          var userInfoService = sap.ushell.Container.getService("UserInfo");
          if (userInfoService) {
            oUserId = userInfoService.getUser().getId();
          } else {
            console.error("UserInfo Service is unavailable.");
          }
        } else {
          console.error("not found");
        }
        var selectedProject = sap.ui
          .getCore()
          .byId("idProject")
          .getSelectedKey();
        var aFilters = [];

        aFilters.push(
          new sap.ui.model.Filter(
            "UserName",
            sap.ui.model.FilterOperator.EQ,
            oUserId
          )
        );

        if (selectedProject) {
          aFilters.push(
            new sap.ui.model.Filter(
              "Project",
              sap.ui.model.FilterOperator.EQ,
              selectedProject
            )
          );
        }
        oModel.read("/TimesheetProjShSet", {
          // filters: aFilters,
          success: function (oData) {

            var projModel = new sap.ui.model.json.JSONModel(oData.results);
            that.getView().setModel(projModel, "projModel");
            console.log("Project Model:", projModel);
            that._clearInputFields();


          },
          error: function (oError) {
            console.error("Error fetching project data:", oError);
          },
        });
      },

      task: function () {
        var that = this;
        var oModel = this.getOwnerComponent().getModel();
        var oUserId1;
        if (sap.ushell && sap.ushell.Container) {
          var userInfoService = sap.ushell.Container.getService("UserInfo");
          if (userInfoService) {
            oUserId1 = userInfoService.getUser().getId();
          } else {
            console.error("UserInfo Service is unavailable.");
          }
        } else {
          console.error("not found");
        }
        var selectedProject1 = sap.ui.getCore().byId("idTask").getSelectedKey();
        var aFilters = [];

        aFilters.push(new sap.ui.model.Filter("UserName", sap.ui.model.FilterOperator.EQ, oUserId1));

        if (selectedProject1) {
          aFilters.push(new sap.ui.model.Filter("LogTitle", sap.ui.model.FilterOperator.EQ, selectedProject1));
        }

        oModel.read("/TimesheetShSet", {
          // filters: aFilters,
          success: function (oData) {

            var taskModel = new sap.ui.model.json.JSONModel(oData.results);
            that.getView().setModel(taskModel, "taskModel");
            console.log("Task Model:", taskModel);
            that._clearInputFields();

          },
          error: function (oError) {
            console.error("Error fetching task data:", oError);
          },
        });
      },


      timesheetLog: function () {
        var that = this;
        var oModel = this.getOwnerComponent().getModel();
        oModel.read("/TimesheetSet", {
          success: function (oData) {
            var updateModel = new JSONModel(oData.results);
            that.getView().setModel(updateModel, "updateModel");
          },
          error: function (oError) {
            console.log(oError);
          },
        });
      },
    });
  }
);
