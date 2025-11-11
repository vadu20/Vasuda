sap.ui.define(["sap/ui/model/resource/ResourceModel"], function(e) {
    "use strict";
    var t = new e({
        bundleName: "com.interplex.zamlabreq.i18n.i18n"
    }).getResourceBundle();
    return {
        getText: function(e, n) {
            return t.getText(e, n)
        },
        hasText: function(e) {
            return t.hasText(e)
        }
    }
});
//# sourceMappingURL=I18n-dbg.js.map