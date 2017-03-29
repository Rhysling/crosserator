/// <reference path="../../_d.ts/_common.d.ts" />
ap.vwFilter = function () {
    "use strict";
    // - ************ PRIVATE VARIABLES ************
    var vw, filterVM;
    // - ************ PRIVATE FUNCTIONS ************
    // ***
    // *** Data Functions -------------------------------------
    //
    // ***
    // *** UI Build / Refresh -------------------------------------
    //
    // ***
    // *** Utilities -------------------------------------
    //
    // ***
    // *** UI Events -------------------------------------
    //
    var bindEvents = function () {
        // Subscribes
    };
    // - ******************* PUBLIC *******************
    var publicObj = {
        init: function () {
            filterVM = ap.initData;
            var savedFilter = localStorage && localStorage.getItem("seedCrossFilter");
            if (savedFilter)
                _.assign(filterVM.filterValues, JSON.parse(savedFilter));
            vw = new Vue({
                el: '#ap-vw-filter',
                data: filterVM,
                methods: {
                    addPlant: function () {
                        ap.events.publish("EditPlant", {
                            genusId: this.filterValues.genusId,
                            seedPlantId: 0,
                            crossId: 0,
                            mode: "edit"
                        });
                    },
                    refreshList: function () {
                        ap.events.publish("RefreshList", filterVM.filterValues);
                        if (localStorage)
                            localStorage.setItem("seedCrossFilter", JSON.stringify(filterVM.filterValues));
                    }
                },
                computed: {},
                mounted: function () {
                    ap.events.publish("PlantlistFilterBuilt", null);
                }
            });
            // Load initial list
            ap.events.publish("RefreshList", filterVM.filterValues);
            //bindEvents();
        }
    };
    return publicObj;
}();
//# sourceMappingURL=ap-vw-filter.js.map