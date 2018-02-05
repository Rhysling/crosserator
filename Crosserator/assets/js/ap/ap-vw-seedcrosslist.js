/// <reference path="../../_d.ts/_common.d.ts" />
ap.vwSeedCrossList = function () {
    "use strict";
    // - ************ PRIVATE VARIABLES ************
    var vw;
    var apLoading;
    var seedPollenListVM, seedPollenListXfer;
    var currentState = {
        plantIndex: -1,
        crossIndex: -1,
        mode: ""
    };
    // - ************ PRIVATE FUNCTIONS ************
    // ***
    // *** Data Functions -------------------------------------
    //
    var loadList = function (filter) {
        apLoading.removeClass("u-hidden");
        return $.get("/json/SeedCrossList/GetList/?" + $.param(filter));
    };
    // ***
    // *** UI Build / Refresh -------------------------------------
    //
    var buildUpdateVw = function (filter) {
        loadList(filter)
            .done(function (result) {
            seedPollenListXfer = result;
            _.forEach(seedPollenListXfer.seedSummaries, function (o) {
                o.crossSummaries = o.crossSummaries || []; // Assure empty array for all crosses
            });
            if (!vw) {
                // Build View
                seedPollenListVM = seedPollenListXfer;
                vw = new Vue({
                    el: "#ap-vw-seedcrosslist",
                    //template: "#tplSeedCrossList",
                    data: seedPollenListVM,
                    methods: {
                        displayPlant: function (ev) {
                            var info = {
                                seedPlantId: +ev.target.dataset.plantid,
                                crossId: -1,
                                mode: "display"
                            };
                            ap.events.publish("DisplayPlant", info);
                        },
                        displayPollenList: function (ev) {
                            var info = {
                                seedPlantId: +ev.target.dataset.plantid,
                                crossId: -1,
                                mode: "display"
                            };
                            ap.events.publish("DisplayPlant", info);
                            info.mode = "pollen";
                            ap.events.publish("DisplayPollenList", info);
                        },
                        editCross: function (ev) {
                            var info = {
                                seedPlantId: +ev.target.dataset.plantid,
                                crossId: +ev.target.dataset.crossid,
                                genusId: +ev.target.dataset.genusid,
                                mode: "display"
                            };
                            ap.events.publish("DisplayPlant", info);
                            info.mode = "cross";
                            ap.events.publish("EditCross", info);
                        }
                    },
                    computed: {},
                    mounted: function () {
                        ap.ui.resize();
                    }
                });
            }
            else {
                // Update View
                vw.seedSummaries = seedPollenListXfer.seedSummaries;
                vw.isRowLimited = seedPollenListXfer.isRowLimited;
            }
        })
            .always(function () {
            apLoading.addClass("u-hidden");
        });
    };
    // ***
    // *** Utilities -------------------------------------
    //
    var getIndexesForPlantCross = function (plantId, crossId) {
        var pi, ci = -1;
        pi = _.findIndex(seedPollenListVM.seedSummaries, function (sps) {
            return sps.plantId == plantId;
        });
        if (pi === undefined)
            pi = -1;
        if (pi > -1) {
            ci = _.findIndex(seedPollenListVM.seedSummaries[pi].crossSummaries, function (cs) {
                return cs.crossId == crossId;
            });
        }
        if (ci === undefined)
            ci = -1;
        return {
            plantIndex: pi,
            crossIndex: ci
        };
    };
    // ***
    // *** UI Events -------------------------------------
    //
    var bindEvents = function () {
        // Subscribes
        ap.events.subscribe("RefreshList", function (filter) {
            buildUpdateVw(filter);
        });
        ap.events.subscribe("SetUIMode", function (info) {
            var pci = getIndexesForPlantCross(info.seedPlantId, info.crossId);
            var valS, valC;
            if (currentState.plantIndex > -1) {
                valS = vw.seedSummaries[currentState.plantIndex];
                valS.viewMode = "";
                Vue.set(vw.seedSummaries, currentState.plantIndex, valS);
                if ((currentState.crossIndex > -1) && vw.seedSummaries[currentState.plantIndex].crossSummaries[currentState.crossIndex]) {
                    valC = vw.seedSummaries[currentState.plantIndex].crossSummaries[currentState.crossIndex];
                    valC.viewMode = "";
                    Vue.set(vw.seedSummaries[currentState.plantIndex].crossSummaries, currentState.crossIndex, valC);
                }
            }
            currentState = {
                plantIndex: pci.plantIndex,
                crossIndex: pci.crossIndex,
                mode: info.mode
            };
            if (currentState.plantIndex > -1) {
                valS = vw.seedSummaries[currentState.plantIndex];
                valS.viewMode = currentState.mode;
                Vue.set(vw.seedSummaries, currentState.plantIndex, valS);
                if (currentState.crossIndex > -1) {
                    valC = vw.seedSummaries[currentState.plantIndex].crossSummaries[currentState.crossIndex];
                    valC.viewMode = currentState.mode;
                    Vue.set(vw.seedSummaries[currentState.plantIndex].crossSummaries, currentState.crossIndex, valC);
                }
            }
        });
    };
    // - ******************* PUBLIC *******************
    var publicObj = {
        init: function () {
            // ui
            apLoading = $(".apLoading");
            bindEvents();
        },
        updatePlant: function (plantSummary) {
            var pci = getIndexesForPlantCross(plantSummary.plantId, -1);
            if (pci.plantIndex == -1) {
                if (!seedPollenListVM.seedSummaries)
                    seedPollenListVM.seedSummaries = [];
                seedPollenListVM.seedSummaries.unshift(plantSummary);
            }
            else {
                // Grab existing crossSummaries
                plantSummary.crossSummaries = seedPollenListVM.seedSummaries[pci.plantIndex].crossSummaries;
                seedPollenListVM.seedSummaries.splice(pci.plantIndex, 1, plantSummary);
            }
        },
        updateCross: function (crossSummary) {
            var pci = getIndexesForPlantCross(crossSummary.seedPlantId, crossSummary.crossId);
            if (pci.plantIndex > -1) {
                if (pci.crossIndex > -1) {
                    seedPollenListVM.seedSummaries[pci.plantIndex].crossSummaries.splice(pci.crossIndex, 1, crossSummary);
                }
                else {
                    seedPollenListVM.seedSummaries[pci.plantIndex].crossSummaries = seedPollenListVM.seedSummaries[pci.plantIndex].crossSummaries || [];
                    seedPollenListVM.seedSummaries[pci.plantIndex].crossSummaries.push(crossSummary);
                }
            }
        },
        removeCross: function (plantId, crossId) {
            var pci = getIndexesForPlantCross(plantId, crossId);
            if (pci.plantIndex > -1) {
                if (pci.crossIndex > -1) {
                    seedPollenListVM.seedSummaries[pci.plantIndex].crossSummaries.splice(pci.crossIndex, 1);
                }
            }
        }
    };
    return publicObj;
}();
//# sourceMappingURL=ap-vw-seedcrosslist.js.map