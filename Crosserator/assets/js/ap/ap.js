/// <reference path="../../_d.ts/_common.d.ts" />
// 'ap' defined on Master Page and declared in common.d.ts
!function (ap, $) {
    "use strict";
    // Launch *******************************************
    var launchOnReady = function () {
        $(document).ready(function () {
            // Any prelaunch activity here ***
            //if (ap.templateManager) ap.templateManager.init();
            if (ap.ui)
                ap.ui.init();
            if (ap.vwSeedCrossList)
                ap.vwSeedCrossList.init();
            if (ap.vwDisplayEdit)
                ap.vwDisplayEdit.init();
            if (ap.vwCrossEdit)
                ap.vwCrossEdit.init();
            if (ap.vwPollenList)
                ap.vwPollenList.init();
            if (ap.vwFilter)
                ap.vwFilter.init();
            // Launch ****
            var pageModuleName = "page" + ap.controller + ap.action;
            // Launch init call based on view if required
            if (pageModuleName && ap[pageModuleName]) {
                if (ap[pageModuleName].init)
                    ap[pageModuleName].init();
            }
        });
    };
    // Set Underscore Template Variable = 'data' *******************
    //_.templateSettings.variable = "data";
    launchOnReady();
    // Polyfills *******************
    // Forced JSON to support SignalR
    //Modernizr.load([
    //	// JSON
    //	{
    //		test: Modernizr.json,
    //		nope: ['/_Content/scripts/lib/json3.min.js'],
    //		complete: launchOnReady
    //	}
    //]);
}(ap, jQuery);
//# sourceMappingURL=ap.js.map