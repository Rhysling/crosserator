/// <reference path="../../_d.ts/_common.d.ts" />
ap.vwCrossEdit = function () {
    "use strict";
    // - ************ PRIVATE VARIABLES ************
    var divDetail;
    var vw;
    var crossEditVM;
    // - ************ PRIVATE FUNCTIONS ************
    // ***
    // *** Data Functions -------------------------------------
    //
    var loadCross = function (crossId, genusId, seedPlantId) {
        return $.get("/json/CrossEdit/GetCross/?crossId=" + crossId + "&genusId=" + genusId + "&seedPlantId=" + seedPlantId);
    };
    var saveCross = function (cross) {
        return $.post("/json/CrossEdit/Save", $.param(cross));
    };
    var deleteCross = function (crossId) {
        return $.post("/json/CrossEdit/Delete", $.param({ crossId: crossId }));
    };
    // ***
    // *** UI Build / Refresh -------------------------------------
    //
    var buildUpdateVw = function (model) {
        if (!vw) {
            // Build View
            crossEditVM = model;
            vw = new Vue({
                el: "#ap-vw-crossedit",
                template: "#tplCrossEdit",
                data: crossEditVM,
                methods: {
                    saveCross: function () {
                        saveCross(crossEditVM.cross).done(function (result) {
                            var ui = ap.ui.getUIState();
                            if (result.isSuccess) {
                                vw.errors = [];
                                var cs = result.crossSummary;
                                ap.vwSeedCrossList.updateCross(cs);
                                ui.mode = "display";
                                ui.crossId = cs.crossId;
                                ap.events.publish("SetUIMode", ui);
                            }
                            else
                                vw.errors = result.errors;
                            divDetail.scrollTop(0);
                        });
                    },
                    cancelCross: function () {
                        var ui = ap.ui.getUIState();
                        ui.mode = "display";
                        ap.events.publish("SetUIMode", ui);
                    },
                    deleteCross: function () {
                        swal({ title: "Delete this cross?", type: "warning", showCancelButton: true }, function (isConfirmed) {
                            if (isConfirmed) {
                                deleteCross(crossEditVM.cross.crossId).done(function (result) {
                                    var ui = ap.ui.getUIState();
                                    ap.vwSeedCrossList.removeCross(crossEditVM.cross.seedPlantId, crossEditVM.cross.crossId);
                                    ui.mode = "display";
                                    ui.crossId = -1;
                                    ap.events.publish("SetUIMode", ui);
                                    divDetail.scrollTop(0);
                                });
                            }
                        });
                    }
                },
                computed: {},
                mounted: function () {
                    //ap.events.publish("CrossEditBuilt", null);
                    //$("#frmEditCross").parsley();
                }
            });
        }
        else {
            _.assign(crossEditVM, model);
        }
    };
    // ***
    // *** Operations -------------------------------------
    //
    // ***
    // *** UI Events -------------------------------------
    //
    var bindEvents = function () {
        // Subscribes
        ap.events.subscribe("EditCross", function (info) {
            loadCross(info.crossId, info.genusId, info.seedPlantId)
                .done(function (result) {
                result.mode = info.mode;
                buildUpdateVw(result);
                ap.events.publish("SetUIMode", info);
            }).fail(function (err) {
            });
        });
        ap.events.subscribe("SetUIMode", function (info) {
            if (vw)
                vw.mode = info.mode;
        });
    };
    // - ******************* PUBLIC *******************
    var publicObj = {
        init: function () {
            // ui
            divDetail = $(".ap-panel-detail");
            bindEvents();
        }
    };
    return publicObj;
}();
//# sourceMappingURL=ap-vw-crossedit.js.map