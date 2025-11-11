sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/ui/core/format/DateFormat"
], function (Controller, JSONModel, DateFormat) {
  "use strict";

  return Controller.extend("time.controller.View1", {

    onInit: function () {
      this._createTimesheetFilters();
      var today = new Date();
      var startOfWeek = this._getStartOfWeek(today);
      var endOfWeek = this._getEndOfWeek(startOfWeek);

      var oModel = new JSONModel({
        startDate: startOfWeek,
        endDate: endOfWeek,
        plannedWorkingTime: "40 h 00 mm",
        recordedWorkingTime: "0 h 00 mm",
        status: "",
        days: [],
        dayRecordingCount: {},
        timesheetData: null
      });

      this.getView().setModel(oModel, "lopUpdateModel");
      this.loadWeekDaysDetails(startOfWeek, endOfWeek);
      this._loadDays(startOfWeek, endOfWeek);
      this.setStatusBasedOnApproval(oModel.getData().timesheetData);

      var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
      oRouter
        .getRoute("RouteView1")
        .attachPatternMatched(this._onRouteMatched, this);
    },
    setStatusBasedOnApproval: function (timesheetData) {
      var oModel = this.getView().getModel("lopUpdateModel");
      var status = "Pending";
      if (timesheetData && timesheetData.length > 0) {
        timesheetData.forEach(function (entry) {
          if (entry.Approve) {
            status = "Approved";
          } else if (entry.Reject) {
            status = "Rejected";
          }
        });
      }
      oModel.setProperty("/status", status);
      oModel.refresh(true);
    },

    _onRouteMatched: function () {
      this.loadWeekDaysDetails();
    },
    loadWeekDaysDetails: function (startOfWeek, endOfWeek) {
      var that = this;
      var oDataModel = this.getOwnerComponent().getModel();
      var aFilters = this._createTimesheetFilters(startOfWeek, endOfWeek);

      oDataModel.read("/TimesheetSet", {
        filters: aFilters,
        success: function (oData) {
          var lopUpdateModel = that.getView().getModel("lopUpdateModel");
          var modelData = lopUpdateModel.getData();

          modelData.timesheetData = oData.results;

          that.processTimesheetData(modelData.timesheetData, modelData);
        },
        error: function (oError) {
          console.log(oError);
        }
      });
    },

    processTimesheetData: function (timesheetData, modelData) {
      var dayAbbreviations = {
        Sun: "Sunday",
        Mon: "Monday",
        Tue: "Tuesday",
        Wed: "Wednesday",
        Thu: "Thursday",
        Fri: "Friday",
        Sat: "Saturday"
      };

      modelData.days.forEach(function (dayRecord) {
        const [_, currentDate, currentMonth] = dayRecord.day.split(' ');

        var dayLogs = timesheetData.filter(function (log) {
          const dateObj = new Date(log.CreatedAt);
          const date = dateObj.getUTCDate().toString().padStart(2, '0');
          const month = dateObj.toLocaleString('en-US', { month: 'short' });
          return parseInt(currentDate) === parseInt(date) && currentMonth === month;
        });

        var totalHours = dayLogs.reduce(function (sum, log) {
          if (log.LogHours && log.LogHours.ms) {
            const ms = log.LogHours.ms;
            const hours = Math.floor(ms / 3600000);
            const minutes = Math.floor((ms % 3600000) / 60000);
            return sum + (hours + minutes / 60);
          }
          return sum;
        }, 0);

        var hours = Math.floor(totalHours);
        var minutes = Math.round((totalHours - hours) * 60);

        dayRecord.recordedTime = `${hours} h ${minutes.toString().padStart(2, '0')} mm`;
        dayRecord.recordedWorkingTime = dayLogs.length;
      });

      var totalWorkingTime = modelData.days.reduce(function (sum, day) {
        if (day.recordedTime) {
          var matches = day.recordedTime.match(/(\d+)\s?h\s?(\d+)\s?mm/);
          if (matches) {
            var hours = parseInt(matches[1], 10);
            var minutes = parseInt(matches[2], 10);
            return sum + hours + (minutes / 60);
          }
        }
        return sum;
      }, 0);

      var totalHours = Math.floor(totalWorkingTime);
      var totalMinutes = Math.round((totalWorkingTime - totalHours) * 60);

      modelData.totalWorkingTime = `${totalHours} h ${totalMinutes.toString().padStart(2, "0")} mm`;

      this.getView().getModel("lopUpdateModel").setData(modelData);
      this.getView().getModel("lopUpdateModel").refresh();
    },

    calculateTotalHours: function (data) {
      const result = data.reduce((acc, item) => {
        const date = new Date(item.CreatedAt).toLocaleDateString('en-US', {
          day: '2-digit',
          month: 'short',
        });

        const hours = parseFloat(item.LogHours) || 0;

        if (!acc[date]) {
          acc[date] = 0;
        }

        acc[date] += hours;
        return acc;
      }, {});

      return Object.keys(result).map(date => ({ [date]: result[date] }));

    },

    formatDateRange: function (startDate, endDate) {
      if (!startDate || !endDate) {
        return "";
      }

      var oStartDate = new Date(startDate);
      var oEndDate = new Date(endDate);

      if (isNaN(oStartDate.getTime()) || isNaN(oEndDate.getTime())) {
        return "";
      }

      var customDateFormat = function (date) {
        var day = date.getDate();
        var month = date.toLocaleString('default', { month: 'short' });
        var year = date.getFullYear();
        return day + " " + month + " " + year;
      };

      var formattedStartDate = customDateFormat(oStartDate);
      var formattedEndDate = customDateFormat(oEndDate);

      return formattedStartDate + " - " + formattedEndDate;
    },
    _createTimesheetFilters: function (startDate, endDate) {
      var startDateFormatted = this.formatDate(startDate);
      var endDateFormatted = this.formatDate(endDate);

      var aFilters = [
        new sap.ui.model.Filter("CreatedAt", sap.ui.model.FilterOperator.GE, startDateFormatted),
        new sap.ui.model.Filter("CreatedAt", sap.ui.model.FilterOperator.LE, endDateFormatted)
      ];

      return aFilters;
    },




    
    onPreviousWeekPress: function () {
      this._updateWeek(-1);
    },

    onNextWeekPress: function () {
      this._updateWeek(1);
    },

    _updateWeek: function (weekChange) {
      var oModel = this.getView().getModel("lopUpdateModel");
      var modelData = oModel.getData();
      var currentStartDate = modelData.startDate;
      var newStartDate = new Date(currentStartDate);
      newStartDate.setDate(newStartDate.getDate() + weekChange * 7);
      var newEndDate = new Date(newStartDate);
      newEndDate.setDate(newStartDate.getDate() + 6);

      modelData.startDate = newStartDate;
      modelData.endDate = newEndDate;

      this._loadDays(newStartDate, newEndDate);

      var filteredData = this._filterTimesheetData(newStartDate, newEndDate, modelData.timesheetData);

      this.processTimesheetData(filteredData, modelData);
      this.setStatusBasedOnApproval(filteredData);
      this.formatStatus(filteredData);
    },
    formatStatus: function (filteredData) {
      if (filteredData.Approve === true) {
        return "SuccessStatus";
      } else if (filteredData.Reject === true) {
        return "ErrorStatus";
      }
      return "WarningStatus";
    },


    setStatusBasedOnApproval: function (filteredData) {
      var oModel = this.getView().getModel("lopUpdateModel");

      var status = "Pending";


      if (Array.isArray(filteredData) && filteredData.length > 0) {
        filteredData.forEach(function (entry) {
          if (entry.Approve) {
            status = "Approved";
          } else if (entry.Reject) {
            status = "Rejected";
          }
        });
      } else {

        console.log("filteredData is not an array or is empty");
      }

      oModel.setProperty("/status", status);
      console.log(status);

      oModel.refresh(true);
    },
    getStatusColor: function (status) {
      switch (status) {
        case "Approved":
          return "Success";
        case "Rejected":
          return "Error";
        case "Pending":
          return "Warning";
        default:
          return "None";
      }
    },

    getRecordedTimeColor: function (sRecordedTime) {
      if (sRecordedTime && sRecordedTime !== "0 h 00 mm") {
        return "Success";
      }
      return "Error";
    },


    getTimeColor: function (sTime) {
      if (sTime && sTime !== "0 h 00 mm") {
        return "Success";
      }
      return "Error";
    },


    _filterTimesheetData: function (startDate, endDate, timesheetData) {
      return timesheetData.filter(function (log) {
        var logDate = new Date(log.CreatedAt);
        return logDate >= startDate && logDate <= endDate;
      });
    },


    _loadDays: function (startDate, endDate) {
      var oModel = this.getView().getModel("lopUpdateModel");

      var days = [];
      var currentDate = new Date(startDate);

      while (currentDate <= endDate) {
        var formattedDay = this._getDayOfWeek(currentDate) + " " + this._formatDate(currentDate);

        days.push({
          day: formattedDay,
          plannedTime: "8 h 00 mm",
          recordedTime: "0 h 00 mm",
          recordings: ""
        });
        currentDate.setDate(currentDate.getDate() + 1);
      }

      oModel.setProperty("/days", days);
    },

    _getStartOfWeek: function (date) {
      var day = date.getDay();
      var diff = date.getDate() - day;
      return new Date(date.setDate(diff));
    },

    _getEndOfWeek: function (startDate) {
      var endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
      return endDate;
    },

    _formatDate: function (date) {
      var oDateFormat = DateFormat.getDateInstance({ pattern: "d MMM" });
      return oDateFormat.format(date);
    },

    _getDayOfWeek: function (date) {
      var days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      return days[date.getDay()];
    },



    onTimelog: function (oEvent) {
      var oContext = oEvent.getSource().getBindingContext("lopUpdateModel");
      var oSelectedData = oContext.getObject();

      var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
      oRouter.navTo("RouteView2", {
        date: oSelectedData.day
      });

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


   
    onSubmit: function () {
      var dateData = this.getView().getModel("lopUpdateModel").getData();

      var startOfWeek = dateData.startDate;
      var endOfWeek = dateData.endDate;

      var lopUpdateModel = this.getView().getModel("lopUpdateModel");
      var timesheetData = lopUpdateModel.getData().timesheetData;

      var filteredData = timesheetData.filter(function (item) {
        var logDate = new Date(item.CreatedAt);
        return logDate >= startOfWeek && logDate <= endOfWeek;
      });

      if (filteredData.length > 0) {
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

        var oPayload = {
          UserName: oUserId,
          ApprovedBy: oUserId,
          ApprovedAt: "2024-12-04T00:00:00",
          ApprovedFlag: false,
          BeginDate: this.formatDate(startOfWeek),
          EndDate: this.formatDate(endOfWeek),
          TimesheetApprItemSet: []
        };

        filteredData.forEach(function (item) {
          oPayload.TimesheetApprItemSet.push({
            UserName: item.UserName || "",
            Project: item.Project || "",
            LogId: item.LogId || "",
            OtherLog: item.OtherLog || "",
            CreatedAt: this.formatDate(item.CreatedAt) || null,
            LogTitle: item.LogTitle || "",
            CreatedBy: item.CreatedBy || "",
            Notes: item.Notes || "",
            Approve: false,
            Reject: false,
            Flag: "S",
            ApprovedBy: "",
            LogHours: item.LogHours || ""
          });
        }, this);

        var oModel = this.getOwnerComponent().getModel();
        oModel.create("/TimesheetApprSet", oPayload, {
          success: function (oData, response) {
            sap.m.MessageBox.success("Timesheet submitted successfully!");
          },
          error: function (oError) {
            sap.m.MessageBox.error("Failed to submit the timesheet. Please try again.");
          }
        });
      } else {
        sap.m.MessageBox.error("No timesheet data found for the selected date range.");
      }
    },


  });
});



