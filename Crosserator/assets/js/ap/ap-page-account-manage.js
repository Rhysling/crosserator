/// <reference path="../../_d.ts/_common.d.ts" />
ap.pageAccountManage = function () {
    "use strict";
    // - ************ PRIVATE VARIABLES ************
    var spnDisplayName;
    // - ************ PRIVATE FUNCTIONS ************
    // ***
    // *** Data Functions -------------------------------------
    //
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
    var validateDisplayName = function (name) {
        var nm = RPK.str.trim(name);
        if (nm.length < 2)
            return ["Your name must have at least 2 characters."];
        return [];
    };
    var validatePassword = function (oldPw, newPw, confPw) {
        var res = [];
        if (RPK.str.trim(newPw).length < 6)
            res.push("Password must have at least 6 characters.");
        if (RPK.str.trim(oldPw).length < 2)
            res.push("Old password required.");
        if (newPw !== confPw)
            res.push("Password and confirmation don't match.");
        return res;
    };
    var toastErrors = function (errs) {
        toastr.error(errs.join("<br />"));
    };
    // ***
    // *** Utilities -------------------------------------
    //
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
            var data = {
                userId: ap.initData.userId,
                displayName: ap.initData.displayName,
                newDisplayName: "",
                isEditDisplayName: false,
                email: ap.initData.email,
                newEmail: "",
                isEditEmail: false,
                oldPw: "",
                newPw: "",
                newPwConfirm: "",
                isEditPw: false
            };
            var vw = new Vue({
                el: '#frmVw',
                data: data,
                methods: {
                    editDisplayName: function () {
                        this.isEditDisplayName = true;
                    },
                    saveDisplayName: function () {
                        this.newDisplayName = RPK.str.trim(this.newDisplayName);
                        var res = validateDisplayName(this.newDisplayName);
                        if (res.length > 0)
                            toastErrors(res);
                        else {
                            saveDisplayName({
                                userId: vw.userId,
                                oldValue: "",
                                newValue: vw.newDisplayName,
                                confirmNewValue: ""
                            }).done(function (res) {
                                if (res.isSuccess) {
                                    toastr.success("Success!");
                                    vw.displayName = vw.newDisplayName;
                                    vw.newDisplayName = "";
                                    vw.isEditDisplayName = false;
                                    spnDisplayName.text(vw.displayName);
                                }
                                else {
                                    toastErrors(res.errors);
                                }
                            }).fail(function (res) {
                                toastErrors(["Server error."]);
                            });
                        }
                    },
                    cancelDisplayName: function () {
                        this.isEditDisplayName = false;
                    },
                    editEmail: function () {
                        this.isEditEmail = true;
                    },
                    saveEmail: function () {
                        this.newEmail = RPK.str.trim(this.newEmail);
                        if (!this.newEmail)
                            toastErrors(["Email is missing."]);
                        else {
                            saveEmail({
                                userId: vw.userId,
                                oldValue: "",
                                newValue: vw.newEmail,
                                confirmNewValue: ""
                            }).done(function (res) {
                                if (res.isSuccess) {
                                    toastr.success("Success!");
                                    vw.email = vw.newEmail;
                                    vw.newEmail = "";
                                    vw.isEditEmail = false;
                                }
                                else {
                                    toastErrors(res.errors);
                                }
                            }).fail(function (res) {
                                toastErrors(["Server error."]);
                            });
                        }
                    },
                    cancelEmail: function () {
                        this.isEditEmail = false;
                    },
                    editPw: function () {
                        this.isEditPw = true;
                    },
                    savePw: function () {
                        var res = validatePassword(this.oldPw, this.newPw, this.newPwConfirm);
                        if (res.length > 0)
                            toastErrors(res);
                        else {
                            savePassword({
                                userId: vw.userId,
                                oldValue: vw.oldPw,
                                newValue: vw.newPw,
                                confirmNewValue: vw.newPwConfirm
                            }).done(function (res) {
                                if (res.isSuccess) {
                                    toastr.success("Success!");
                                    vw.oldPw = "";
                                    vw.newPw = "";
                                    vw.newPwConfirm = "";
                                    vw.isEditPw = false;
                                }
                                else {
                                    toastErrors(res.errors);
                                }
                            }).fail(function (res) {
                                toastErrors(["Server error."]);
                            });
                        }
                    },
                    cancelPw: function () {
                        this.isEditPw = false;
                    }
                },
                computed: {
                    editDisabledClass: function () {
                        return {
                            "u-disabled": this.isEditDisplayName || this.isEditEmail || this.isEditPw
                        };
                    }
                }
            });
            //tplFilter = $("#tplFilter").html();
            //tplList = $("#tplList").html();
            //filterVM = JSON.parse($("#jsonPlantListFilterVM").html());
            //var savedFilter = localStorage && localStorage.getItem("seedCrossFilter");
            //if (savedFilter)
            //	_.assign(filterVM.filterValues, JSON.parse(savedFilter));
            bindEvents();
            //buildFilter();
            //buildList(false);
        }
    };
    return publicObj;
}();
//# sourceMappingURL=ap-page-account-manage.js.map