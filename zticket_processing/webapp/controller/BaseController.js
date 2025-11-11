sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/BusyIndicator",
    "sap/m/MessageBox",
  ],
  function (Controller, BusyIndicator, MessageBox) {
    "use strict";

    return Controller.extend(
      "ztpr.zticketprocessing.controller.BaseController",
      {
        // formatDate: function (date) {

        //   var oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
        //     pattern: "yyyy-MM-dd",
        //     style: "long",
        //   });

        //   date = oDateFormat.format(date);
        //   return date + "T00:00:00";

        // },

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

        formatTimeFromMs: function (time) {
          const date = new Date(time.ms);
          const hours = date.getUTCHours().toString().padStart(2, "0");
          const minutes = date.getUTCMinutes().toString().padStart(2, "0");
          const seconds = date.getUTCSeconds().toString().padStart(2, "0");
          return `PT${hours}H${minutes}M${seconds}S`;
        },

        sendbackenddata: function (para, Att) {
          //validations  for all the fields//

          var msg = "";
          var counter = 0;
          var type;

          // debugger

          var files = this.getView()
            .getModel("dashboard")
            .getProperty("/UploadedAttachment");

          ////file validation////

          /*if (files == undefined){
                         type="E"
                               counter = counter + 1
                               msg+=+counter+").Please Attach the Required File for the Ticket\n"
                    }else{
                        
                        if( para == "T"){
                              for(var i=0;i<files.length;i++){
                                  let filetype = files[i].Type;
                                  if( filetype !== "FS" || "TS" || "BRD"){
                                      type="E"
                                           counter = counter + 1
                                           msg+=+counter+").Please Choose the Correct FileType for Submitting the Ticket on Attachment Section\n"
                                  }
                                  
                              }
                            }
                    }*/

          // if ( para === "CRD" ) {
          //   var crDoc = files.filter(
          //     ( obj ) => obj.Type === "Code Review Doc"
          //   );

          //   if ( crDoc.length === 0 ) {
          //     type = "E";
          //     counter = counter + 1;
          //     msg +=
          //       +counter +
          //       ").Please attach the required Code Review document on Attachment Section\n";
          //   }
          // }

          // if (this.getView().getModel("datamodel2").getData().RICEF_ID === "") {
          //   type = "E";
          //   counter = counter + 1;
          //   msg += +counter + ").Please Fill RICEF_ID\n";
          // }

          var devType = this.getView().getModel("datamodel2").getData().TcType;
          if (devType !== "Leave/Vacation") {
            var description = this.getView()
              .getModel("datamodel2")
              .getData().Description;
            if (!description || description === "") {
              type = "E";
              counter = counter + 1;
              msg += counter + "). Please Fill Description\n";
            }
          }

          // Add other validation checks here if needed

          if (this.getView().getModel("datamodel2").getData().TcType === "") {
            type = "E";
            counter = counter + 1;
            msg += +counter + ").Please Fill Dev Type\n";
          }

          if (devType !== "Leave/Vacation") {
            var ModuleTc = this.getView()
              .getModel("datamodel2")
              .getData().ModuleTc;
            if (!ModuleTc || ModuleTc === "") {
              type = "E";
              counter = counter + 1;
              msg += counter + "). Please Fill Module\n";
            }
          }

          if (devType !== "Leave/Vacation") {
            var BusnUnit = this.getView()
              .getModel("datamodel2")
              .getData().BusnUnit;
            if (!BusnUnit || BusnUnit === "") {
              type = "E";
              counter = counter + 1;
              msg += counter + "). Please Fill Region\n";
            }
          }

          if (devType !== "Leave/Vacation") {
            var FsTcCre = this.getView()
              .getModel("datamodel2")
              .getData().FsTcCre;
            if (!FsTcCre || FsTcCre === "") {
              type = "E";
              counter = counter + 1;
              msg += counter + "). Please Select Creation Date\n";
            }
          }

          if (devType !== "Leave/Vacation") {
            var FuncConst = this.getView()
              .getModel("datamodel2")
              .getData().FuncConst;
            if (!FuncConst || FuncConst === "") {
              type = "E";
              counter = counter + 1;
              msg += counter + "). Please Fill Functional Consultant\n";
            }
          }

          if (
            this.getView().getModel("datamodel2").getData().FuncConst.length > 0
          ) {
            var val = this.getView().getModel("datamodel2").getData().FuncConst;
            var model = this.getView().getModel("fuctUserModel").getData();

            var modeldata = model.filter((obj) => {
              if (obj.Name === val) {
                return obj.Name;
              }
            });
            if (modeldata.length === 0) {
              type = "E";
              counter = counter + 1;
              msg +=
                +counter + ").Please Enter The Valid Functional Consultant\n";
            }
          }

          if (devType !== "Leave/Vacation") {
            var TechPs = this.getView().getModel("datamodel2").getData().TechPs;
            if (!TechPs || TechPs === "") {
              type = "E";
              counter = counter + 1;
              msg += counter + "). Please Fill  Technical Consultant\n";
            }
          }

          if (
            this.getView().getModel("datamodel2").getData().TechPs.length > 0
          ) {
            var val = this.getView().getModel("datamodel2").getData().TechPs;
            var model = this.getView().getModel("techUserModel").getData();

            var modeldata = model.filter((obj) => {
              if (obj.Name === val) {
                return obj.Name;
              }
            });
            if (modeldata.length === 0) {
              type = "E";
              counter = counter + 1;
              msg +=
                +counter + ").Please Enter The Valid Technical Consultant\n";
            }
          }

          if (devType !== "Leave/Vacation") {
            var SysDetails = this.getView()
              .getModel("datamodel2")
              .getData().SysDetails;
            if (!SysDetails || SysDetails === "") {
              type = "E";
              counter = counter + 1;
              msg += counter + "). Please Select The System detail\n";
            }
          }

          if (devType === "Leave/Vacation") {
            var ActualStartingDate = this.getView()
              .getModel("datamodel2")
              .getData().ActualStartingDate;
            if (!ActualStartingDate || ActualStartingDate === "") {
              type = "E";
              counter = counter + 1;
              msg += counter + "). Please Select Actual Starting Date\n";
            }
          }

          if (devType === "Leave/Vacation") {
            var ActualEndingDate = this.getView()
              .getModel("datamodel2")
              .getData().ActualEndingDate;
            if (!ActualEndingDate || ActualEndingDate === "") {
              type = "E";
              counter = counter + 1;
              msg += counter + "). Please Select Actual Ending Date\n";
            }
          }
          if (devType === "Leave/Vacation") {
            var TechPs = this.getView()
              .getModel("datamodel2")
              .getData().TechPs;
            if (!TechPs || TechPs === "") {
              type = "E";
              counter = counter + 1;
              msg += counter + "). Please Select Technical Consultant\n";
            }
          }
          if (devType === "Leave/Vacation") {
            var FuncConst = this.getView()
              .getModel("datamodel2")
              .getData().FuncConst;
            if (!FuncConst || FuncConst === "") {
              type = "E";
              counter = counter + 1;
              msg += counter + "). Please Select Functional Consultant\n";
            }
          }

          if (devType !== "Leave/Vacation") {
            var DevType = this.getView()
              .getModel("datamodel2")
              .getData().DevType;
            if (!DevType || DevType === "") {
              type = "E";
              counter = counter + 1;
              msg += counter + "). Please Fill RICEF Type\n";
            }
          }

          if (devType !== "Leave/Vacation") {
            var DevStatus = this.getView()
              .getModel("datamodel2")
              .getData().DevStatus;
            if (!DevStatus || DevStatus === "") {
              type = "E";
              counter = counter + 1;
              msg += counter + "). Please Fill RICEF Status\n";
            }
          }

          if (devType !== "Leave/Vacation") {
            var Priority = this.getView()
              .getModel("datamodel2")
              .getData().Priority;
            if (!Priority || Priority === "") {
              type = "E";
              counter = counter + 1;
              msg += counter + "). Please Fill Priority\n";
            }
          }

          if (devType !== "Leave/Vacation") {
            var Complexity = this.getView()
              .getModel("datamodel2")
              .getData().Complexity;
            if (!Complexity || Complexity === "") {
              type = "E";
              counter = counter + 1;
              msg += counter + "). Please Fill Complexity\n";
            }
          }

          if (
            this.getView().getModel("datamodel2").getData().UtTester.length > 0
          ) {
            var val = this.getView().getModel("datamodel2").getData().UtTester;
            var model = this.getView().getModel("utUserModel").getData();

            var modeldata = model.filter((obj) => {
              if (obj.Name === val) {
                return obj.Name;
              }
            });

            if (modeldata.length === 0) {
              type = "E";
              counter = counter + 1;
              msg += +counter + ").Please Enter The Valid UT Person\n";
            }
          }

          if (type === "E") {
            // Shows all the Validations in popup
            sap.m.MessageBox.warning(msg);
          } else {
            var data = {
              // This is the Data or Payload we are passing to Backend
              Accept: this.getView().getModel("datamodel2").getData().Accept,
              AddFlag: this.getView().getModel("datamodel2").getData().AddFlag,
              Aging: this.getView().getModel("datamodel2").getData().Aging,
              AttachFlag: Att,
              AttachNewCount: this.getView().getModel("datamodel2").getData()
                .AttachNewCount,
              AttachOldCount: this.getView().getModel("datamodel2").getData()
                .AttachOldCount,
              BusnUnit: this.getView().getModel("datamodel2").getData()
                .BusnUnit,

              Cancel: this.getView().getModel("datamodel2").getData().Cancel,
              ChangedAt: "",
              CloseFlag: this.getView().getModel("datamodel2").getData()
                .CloseFlag,
              Complexity: this.getView().getModel("datamodel2").getData()
                .Complexity,
              Cr: this.getView().getModel("datamodel2").getData().Cr,
              // CrDate: this.formatDate(this.getView().getModel( "datamodel2" ).getData().CrDate),
              CrDone: this.getView().getModel("datamodel2").getData().CrDone,
              CreatedBy: this.getView().getModel("datamodel2").getData()
                .CreatedBy,
              CrHide: this.getView().getModel("datamodel2").getData().CrHide,
              // CrTime: crTime,
              CrTime: this.formatTimeFromMs(
                this.getView().getModel("datamodel2").getData().CrTime
              ),
              DeleteTc: this.getView().getModel("datamodel2").getData()
                .DeleteTc,
              Description: this.getView().getModel("datamodel2").getData()
                .Description,
              DevStatus: this.getView().getModel("datamodel2").getData()
                .DevStatus,
              DevType: this.getView().getModel("datamodel2").getData().DevType,
              Enq: this.getView().getModel("datamodel2").getData().Enq,
              Flag: para,
              FsDes: this.getView().getModel("datamodel2").getData().FsDes,
              FsReceDate: this.formatDate(
                this.getView().getModel("datamodel2").getData().FsReceDate
              ),
              FsTargetCom: this.formatDate(
                this.getView().getModel("datamodel2").getData().FsTargetCom
              ),
              FsTcCre: this.formatDate(
                this.getView().getModel("datamodel2").getData().FsTcCre
              ),
              DefectCount: this.getView().getModel("datamodel2").getData()
                .DefectCount,
              FsTcRef: this.getView().getModel("datamodel2").getData().FsTcRef,
              FuncConst: this.getView().getModel("datamodel2").getData()
                .FuncConst,
              FunctId: this.getView().getModel("datamodel2").getData().FunctId,
              FuntFlag: this.getView().getModel("datamodel2").getData()
                .FuntFlag,
              Hold: this.getView().getModel("datamodel2").getData().Hold,
              ModuleTc: this.getView().getModel("datamodel2").getData()
                .ModuleTc,
              Ncr: this.getView().getModel("datamodel2").getData().Ncr,
              PrdFlag: this.getView().getModel("datamodel2").getData().PrdFlag,
              Priority: this.getView().getModel("datamodel2").getData()
                .Priority,
              Remarks: this.getView().getModel("datamodel2").getData().Remarks,
              RemFlag: this.getView().getModel("datamodel2").getData().RemFlag,
              Save1: this.getView().getModel("datamodel2").getData().Save1,
              Submit: this.getView().getModel("datamodel2").getData().Submit,
              SysDetails: this.getView().getModel("datamodel2").getData()
                .SysDetails,
              TcCreate: this.formatDate(
                this.getView().getModel("datamodel2").getData().TcCreate
              ),
              TcTime: this.formatTimeFromMs(
                this.getView().getModel("datamodel2").getData().TcTime
              ),
              TcType: this.getView().getModel("datamodel2").getData().TcType,
              TechFlag: this.getView().getModel("datamodel2").getData()
                .TechFlag,
              TechId: this.getView().getModel("datamodel2").getData().TechId,
              TechPs: this.getView().getModel("datamodel2").getData().TechPs,
              TicketBucket: "",
              RICEF_ID: this.getView().byId("ricefID").getValue(),
              TicketStatus: this.getView().getModel("datamodel2").getData()
                .TicketStatus,
              Uat: this.getView().getModel("datamodel2").getData().Uat,
              UatId: this.getView().getModel("datamodel2").getData().UatTester,
              UatMail: this.getView().getModel("datamodel2").getData().UatMail,
              UatTester: this.getView().getModel("datamodel2").getData()
                .UatTester,
              UpdateAttach: this.getView().getModel("datamodel2").getData()
                .UpdateAttach,
              UpdateFlag: this.getView().getModel("datamodel2").getData()
                .UpdateFlag,
              Ut: this.getView().getModel("datamodel2").getData().Ut,
              UtId: this.getView().getModel("datamodel2").getData().UtId,
              UtTester: this.getView().getModel("datamodel2").getData()
                .UtTester,
              Zsave: this.getView().getModel("datamodel2").getData().Zsave,
              PlannedStartingDate: this.formatDate(
                this.getView().getModel("datamodel2").getData()
                  .PlannedStartingDate
              ),
              PlannedEndingDate: this.formatDate(
                this.getView().getModel("datamodel2").getData()
                  .PlannedEndingDate
              ),
              ActualStartingDate: this.formatDate(
                this.getView().getModel("datamodel2").getData()
                  .ActualStartingDate
              ),
              ActualEndingDate: this.formatDate(
                this.getView().getModel("datamodel2").getData().ActualEndingDate
              ),
              MDEfforts: this.getView().getModel("datamodel2").getData()
                .MDEfforts,
              Unhold: this.getView().getModel("datamodel2").getData().Unhold,
              Value: this.getView().getModel("datamodel2").getData().Value,

              ProjectName: this.getView().byId("projectInputId").getValue(),
              OtherType: this.getView().byId("otherRicefInput").getValue(),
            };

            return this.TransferdatatoBackend(data); // This function passes the data to view2 controller
          }
        },
      }
    );
  }
);
