/// <reference path="../../_d.ts/_common.d.ts" />
ap.pageAdminPicAudit = function () {
    "use strict";
    // - ************ PRIVATE VARIABLES ************
    var spnDisplayName;
    var model;
    // - ************ PRIVATE FUNCTIONS ************
    // ***
    // *** Data Functions -------------------------------------
    //
    var getViewModel = function (forUserId) {
        return $.get("/json/AdminPicAudit/GetViewModel/?forUserId=" + forUserId);
    };
    var saveDisplayName = function (value) {
        return $.post("/json/AccountJson/ChangeDisplayName", $.param(value));
    };
    var saveEmail = function (value) {
        return $.post("/json/AccountJson/ChangeEmail", $.param(value));
    };
    var savePassword = function (value) {
        return $.post("/json/AccountJson/ChangePassword", $.param(value));
    };
    // ***
    // *** Validations -------------------------------------
    //
    // ***
    // *** Operations -------------------------------------
    //
    var refresh = function () {
        getViewModel(0).done(function (result) {
            model = result;
            alert("Done.");
        });
    };
    //savePlant(plantEditVM.plant).done(function (result) {
    //	var ui = ap.ui.getUIState();
    //	if (result.isSuccess) {
    //		ractView.set("plant.plantId", result.seedPlantSummary.plantId);
    //		ap.seedcrosslist.updatePlant(result.seedPlantSummary);
    //		ui.mode = "display";
    //		ractView.set("mode", ui.mode);
    //		ap.events.publish("SetUIMode", ui);
    //	}
    //	else {
    //		ractView.set("errors", result.errors);
    //	}
    //	divPlantListAside.scrollTop(0);
    //});
    // ***
    // *** UI Events -------------------------------------
    //
    var bindEvents = function () {
        //divPlantListFilter.on("click", "a.js-list-refresh", function (e) {
        //	e.preventDefault();
        //	buildList(true);
        //	ap.plantdisplayedit.setIsBuilt(false);
        //	var ev: IUIMode = {
        //		mode: "clear",
        //		seedPlantId: -1,
        //		crossId: -1
        //	};
        //	ap.events.publish("SetUIMode", ev);
        //	if (localStorage)
        //		localStorage.setItem("seedCrossFilter", JSON.stringify(filterVM.filterValues));
        //});
        // Subscribes
        //ap.events.subscribe("xxxx", function (info: IUIMode) {
        //});
    };
    // - ******************* PUBLIC *******************
    var publicObj = {
        init: function () {
            // ui
            spnDisplayName = $("#spnDisplayName");
            refresh();
            bindEvents();
            //buildFilter();
            //buildList(false);
        }
    };
    return publicObj;
}();
//# sourceMappingURL=ap-page-admin-picaudit.js.map