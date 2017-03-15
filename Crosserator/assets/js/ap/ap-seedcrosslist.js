/// <reference path="../../_d.ts/_common.d.ts" />
ap.seedcrosslist = (function () {
    "use strict";
    // - ************ PRIVATE VARIABLES ************
    var divApContainer, divPlantListFilter, divPlantList;
    var ractFilter, ractList, tplFilter, tplList;
    var filterVM, seedPollenListVM;
    // Current state (pre change)
    var currentSeedListIndex = -1, currentCrossListIndex = -1, currentMode = "";
    // - ************ PRIVATE FUNCTIONS ************
    // ***
    // *** Data Functions -------------------------------------
    //
    var loadList = function (filter) {
        return $.get("/json/SeedCrossList/GetList/?" + $.param(filter));
    };
    // ***
    // *** UI Build / Refresh -------------------------------------
    //
    var buildFilter = function () {
        ractFilter = new Ractive({
            el: divPlantListFilter,
            template: tplFilter,
            data: filterVM
        });
    };
    var buildList = function (isRefresh) {
        loadList(filterVM.filterValues).done(function (result) {
            seedPollenListVM = result;
            _.forEach(seedPollenListVM.seedSummaries, function (o) {
                o.crossSummaries = o.crossSummaries || []; // Assure empty array for all crosses
            });
            if (!isRefresh) {
                ractList = new Ractive({
                    el: divPlantList,
                    template: tplList,
                    data: seedPollenListVM
                });
            }
            else {
                ractList.set(seedPollenListVM);
            }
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
        if (pi > -1) {
            ci = _.findIndex(seedPollenListVM.seedSummaries[pi].crossSummaries, function (cs) {
                return cs.crossId == crossId;
            });
        }
        return {
            plantIndex: pi,
            crossIndex: ci
        };
    };
    // ***
    // *** UI Events -------------------------------------
    //
    var bindEvents = function () {
        divPlantListFilter.on("click", "a.js-list-refresh", function (e) {
            e.preventDefault();
            buildList(true);
            ap.plantdisplayedit.setIsBuilt(false);
            var ev = {
                mode: "clear",
                seedPlantId: -1,
                crossId: -1
            };
            ap.events.publish("SetUIMode", ev);
            if (localStorage)
                localStorage.setItem("seedCrossFilter", JSON.stringify(filterVM.filterValues));
        });
        // Subscribes
        ap.events.subscribe("SetUIMode", function (info) {
            var pci = getIndexesForPlantCross(info.seedPlantId, info.crossId);
            if (currentSeedListIndex > -1) {
                ractList.set("seedSummaries[" + currentSeedListIndex + "].seedItemMode", false);
                if ((currentCrossListIndex > -1) && seedPollenListVM.seedSummaries[currentSeedListIndex].crossSummaries[currentCrossListIndex])
                    ractList.set("seedSummaries[" + currentSeedListIndex + "].crossSummaries[" + currentCrossListIndex + "].crossItemMode", false);
            }
            currentSeedListIndex = pci.plantIndex;
            currentCrossListIndex = pci.crossIndex;
            if (info.mode !== undefined)
                currentMode = info.mode;
            if (currentSeedListIndex > -1) {
                ractList.set("seedSummaries[" + currentSeedListIndex + "].seedItemMode", currentMode);
                if (currentCrossListIndex > -1)
                    ractList.set("seedSummaries[" + currentSeedListIndex + "].crossSummaries[" + currentCrossListIndex + "].crossItemMode", currentMode);
            }
        });
    };
    // - ******************* PUBLIC *******************
    var publicObj = {
        init: function () {
            // ui
            divApContainer = $(".ap-container");
            divPlantListFilter = $(".ap-plantlist-filter");
            divPlantList = $(".ap-plantlist");
            tplFilter = $("#tplFilter").html();
            tplList = $("#tplList").html();
            filterVM = JSON.parse($("#jsonPlantListFilterVM").html());
            var savedFilter = localStorage && localStorage.getItem("seedCrossFilter");
            if (savedFilter)
                _.assign(filterVM.filterValues, JSON.parse(savedFilter));
            bindEvents();
            buildFilter();
            buildList(false);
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
}());
//# sourceMappingURL=ap-seedcrosslist.js.map