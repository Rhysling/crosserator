/// <reference path="../../_d.ts/_common.d.ts" />
ap.vwPollenList = function () {
    "use strict";
    // - ************ PRIVATE VARIABLES ************
    var vw;
    var pollenListVM;
    // - ************ PRIVATE FUNCTIONS ************
    // ***
    // *** Data Functions -------------------------------------
    //
    var loadPollenCrosses = function (pollenPlantId) {
        return $.get("/json/SeedCrossList/GetListForPollenPlant/?pollenPlantId=" + pollenPlantId);
    };
    // ***
    // *** UI Build / Refresh -------------------------------------
    //
    var buildUpdateVw = function (model) {
        if (!vw) {
            // Build View
            pollenListVM = model;
            vw = new Vue({
                el: "#ap-vw-pollenlist",
                template: "#tplPollenList",
                data: pollenListVM,
                methods: {
                    displayPlant: function (ev) {
                        var info = {
                            seedPlantId: +ev.target.dataset.plantid,
                            genusId: +ev.target.dataset.genusid,
                            crossId: -1,
                            mode: "display"
                        };
                        ap.events.publish("DisplayPlant", info);
                    },
                    editCross: function (ev) {
                        var info = {
                            seedPlantId: +ev.target.dataset.plantid,
                            genusId: +ev.target.dataset.genusid,
                            crossId: +ev.target.dataset.crossid,
                            mode: "display"
                        };
                        ap.events.publish("DisplayPlant", info);
                        info.mode = "cross";
                        ap.events.publish("EditCross", info);
                    }
                },
                computed: {},
                mounted: function () {
                }
            });
        }
        else {
            _.assign(pollenListVM, model);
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
        ap.events.subscribe("DisplayPollenList", function (info) {
            loadPollenCrosses(info.seedPlantId).done(function (result) {
                buildUpdateVw({
                    mode: "pollen",
                    crossListForPollen: result
                });
                ap.events.publish("SetUIMode", info);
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
            bindEvents();
        }
    };
    return publicObj;
}();
//# sourceMappingURL=ap-vw-pollenlist.js.map