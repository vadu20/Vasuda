sap.ui.define([
	'sap/ui/core/format/DateFormat',
	"com/interplex/zamlabreq/i18n/I18n",
	'sap/ui/core/format/NumberFormat'
], function (DateFormat, I18n, NumberFormat) {
	"use strict";

	// ---------- PRIVATE ----------

	var oCurrencyFormat = NumberFormat.getCurrencyInstance({
		currencyCode: false,
		decimalSeparator: I18n.getText("label.format.decimalSeparator"),
		groupingSeparator: I18n.getText("label.format.thousandsSeparator")
	});

	var isValidNumber = function (oValue) {
		return oValue !== null && isFinite(oValue);
	};

	var oDefaultFloatConfig = {
		decimals: 3,
		decimalSeparator: I18n.getText("label.format.decimalSeparator"),
		groupingSeparator: I18n.getText("label.format.thousandsSeparator")
	};

	return {
		DefaultFloatType: new sap.ui.model.type.Float(oDefaultFloatConfig),
		/**
		 * @param {(number|string)} fValue - value to be validated
		 * @returns {boolean} true if value is a valid number or string representing a valid number
		 *                    false if NaN, infinite, null or undefined
		 */
		isValidNumber: function (fValue) {
			return isValidNumber(fValue);
		},
		/**
		 * Formats value as currency for tables (hides invalid/missing values)
		 * @param {(number|string)} fValue - value to be validated
		 * @returns {string} formatted currency value (e.g. "R$ 20,00") or empty string
		 */
		formatCurrencyValue: function (fValue) {
			return isValidNumber(fValue) ? oCurrencyFormat.format(fValue) : '';
		},

		/**
		 * Rounds the number unit value to 2 digits
		 * @public
		 * @param {string} sValue the number string to be rounded
		 * @returns {string} sValue with 2 digits rounded
		 */
		numberUnit: function (sValue) {
			if (!sValue) {
				return "";
			}
			return parseFloat(sValue).toFixed(2);
		},

		dateFormatter: function (sValue) {
			if (sValue instanceof Date) {
				var oDateOnlyFormat = DateFormat.getDateTimeInstance({
					pattern: 'dd-MM-yyyy'
				});
				return oDateOnlyFormat.format(sValue);
			} else {
				return "Total:";
			}
		},

		dateDiffIndays: function (dt1, dt2) {
			return Math.floor((Date.UTC(dt2.getFullYear(), dt2.getMonth(), dt2.getDate()) - Date.UTC(dt1.getFullYear(), dt1.getMonth(), dt1.getDate())) /
				(1000 * 60 * 60 * 24));
		},

		removeLeadingZero: function (sValue, pValue) {
			if (pValue === "X") {
				return " ";
			} else {
				return sValue.replace(/^0+/, '');
			}
		},

		addLeadingZero: function (sValue, length) {
			// var sign = Math.sign(this) === -1 ? '-' : '';
			return sValue.padStart(length, "0");
		},

		activeTotal: function (sValue) {
			if (sValue === "X") {
				return true;
			} else {
				return false;
			}
		},

		maxDate: function (sValue) {
			var date = new Date();
			// var oDateOnlyFormat = DateFormat.getDateTimeInstance({
			// 	pattern: "yyyy, MM, dd"
			// });
			if (sValue) {
				sValue = new Date(date.setDate(date.getDate()));
			}
			return date;
		},

		dateFormatterCreate: function (sValue) {
			var date = new Date();
			var oDateOnlyFormat = DateFormat.getDateTimeInstance({
				pattern: 'dd-MM-yyyy'
			});
			if (sValue) {
				return oDateOnlyFormat.format(sValue);
			} else {
				return oDateOnlyFormat.format(date);
			}

		},

		dateFormatterCreate1: function (sValue) {
			var date = new Date();
			// var oDateOnlyFormat = DateFormat.getDateTimeInstance({
			// 	pattern: "yyyy, MM, dd"
			// });
			if (sValue) {
				sValue = new Date(date.setDate(date.getDate() - sValue));
			}
			return date;
		},

		dateTimeFormatter: function (sValue) {
			var oDateOnlyFormat = DateFormat.getDateTimeInstance({
				pattern: 'yyyy-MM-ddT00:00:00'
			});
			return oDateOnlyFormat.format(sValue);
		},

		todayDate: function (sValue) {
			var date = new Date();
			var oDateOnlyFormat = DateFormat.getDateTimeInstance({
				pattern: 'yyyy-MM-ddT00:00:00'
			});
			return oDateOnlyFormat.format(date);
		},

		sumOfSource: function (sValue) {
			return I18n.getText("label.format.decimalSeparator") + ":" + sValue;
		},

		getDate: function (sValue1) {
			var dt = new Date();
			if (sValue1) {
				return this.dateFormatter((dt.setDate(1 - sValue1)));
			} else {
				return this.dateFormatter(dt);
			}
		},

		setStatus: function (sValue) {
			sValue = sValue.trim();
			if (sValue === "S") {
				return "Success";
			} else if (sValue === "W") {
				return "Warning";
			} else if (sValue === "E") {
				return "Error";
			} else {
				return "None";
			}
		},

		setStatusText: function (sValue) {
			sValue = sValue.trim();
			if (sValue === "S") {
				return "Success";
			} else if (sValue === "W") {
				return "Warning";
			} else if (sValue === "E") {
				return "Error";
			} else {
				return "None";
			}
		},

		markDeletion: function (sValue) {
			if (sValue) {
				return "Error";
			} else {
				return "Success";
			}
		},

		currencyEditable: function (sValue) {
			if (sValue === 10 || sValue === "10") {
				return true;
			} else {
				return false;
			}
		},

		date_diff_indays: function (dt1, dt2) {
			return Math.floor((Date.UTC(dt2.getFullYear(), dt2.getMonth(), dt2.getDate()) - Date.UTC(dt1.getFullYear(), dt1.getMonth(), dt1.getDate())) /
				(1000 * 60 * 60 * 24));
		}
	};
});