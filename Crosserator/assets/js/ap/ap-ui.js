/// <reference path="../../_d.ts/_common.d.ts" />
ap.ui = function () {
    "use strict";
    // - ************ PRIVATE VARIABLES ************
    var win, divFilter, divList, divDetail, divWrapper, divFilterCover, divListCover, divDetailCover;
    var verticalEase = 270, minWinWidth = 700;
    var uiState = {
        genusId: 1,
        seedPlantId: -1,
        crossId: -1,
        mode: ""
    };
    // - ************ PRIVATE FUNCTIONS ************
    // ***
    // *** UI Behaviors -------------------------------------
    //
    var resizeContainers = _.debounce(function () {
        var wrapperHeight = win.height() - verticalEase;
        divWrapper.height(wrapperHeight);
        // *** Filter Cover ***
        var w = divFilter.width() + 10;
        var h = divFilter.height() + 10;
        divFilterCover.width(w);
        divFilterCover.height(h);
        // *** List Cover ***
        w = divList.width();
        h = wrapperHeight;
        divListCover.width(w);
        divListCover.height(h);
        // *** DisplayEdit  & Cover ***
        // Hide if narrow
        if (win.width() < minWinWidth) {
            divDetail.hide();
            divDetailCover.width(150);
        }
        else {
            divDetail.show();
            w = divDetail.width();
            divDetailCover.width(w);
            divDetailCover.height(h);
        }
    }, 50);
    // ***
    // *** UI Events -------------------------------------
    //
    var bindEvents = function () {
        win.on("resize", function (e) {
            resizeContainers();
        });
        // Subscribes
        // Bind elements after UI built
        ap.events.subscribe("SetUIMode", function (info) {
            if (info.mode == "edit" || info.mode == "cross") {
                divFilterCover.addClass("u-displayed");
                divListCover.addClass("u-displayed");
            }
            else {
                divFilterCover.removeClass("u-displayed");
                divListCover.removeClass("u-displayed");
            }
            uiState = info;
        });
    };
    // - ******************* PUBLIC *******************
    var publicObj = {
        init: function () {
            // ui
            win = $(window);
            divFilter = $(".ap-panel-filter");
            divFilterCover = $(".ap-panel-filter-cover");
            divWrapper = $(".ap-panel-wrapper");
            divList = $(".ap-panel-list");
            divListCover = $(".ap-panel-list-cover");
            divDetail = $(".ap-panel-detail");
            divDetailCover = $(".ap-panel-detail-cover");
            bindEvents();
            resizeContainers();
        },
        getUIState: function () {
            return uiState;
        }
    };
    return publicObj;
}();
//# sourceMappingURL=ap-ui.js.map