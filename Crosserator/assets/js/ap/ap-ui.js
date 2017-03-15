/// <reference path="../../_d.ts/_common.d.ts" />
ap.ui = (function () {
    "use strict";
    // - ************ PRIVATE VARIABLES ************
    var win, divPlantListFilter, divPlantList, divPlantListAside, divPlantListFilterCover, divPlantListCover;
    var currentUIMode = {
        seedPlantId: 0,
        crossId: 0,
        mode: ""
    };
    // - ************ PRIVATE FUNCTIONS ************
    // ***
    // *** UI Behaviors -------------------------------------
    //
    var resizeContainers = function () {
        var horizontalEase = 600, verticalEase = 245, newWidth = win.width() - horizontalEase, newHeight = win.height() - verticalEase;
        if (newWidth < 150) {
            divPlantListAside.hide();
        }
        else {
            //divPlantListAside.width(newWidth);
            divPlantListAside.show();
        }
        divPlantList.height(newHeight);
        divPlantListAside.height(newHeight);
        divPlantListFilterCover.css(divPlantListFilter.position());
        divPlantListFilterCover.width(divPlantListFilter.width());
        divPlantListFilterCover.height(divPlantListFilter.height());
        divPlantListCover.css(divPlantList.position());
        divPlantListCover.width(divPlantList.width());
        divPlantListCover.height(divPlantList.height());
    };
    // ***
    // *** UI Events -------------------------------------
    //
    var bindEvents = function () {
        win.on("resize", function (e) {
            resizeContainers();
        });
        // Subscribes
        ap.events.subscribe("SetUIMode", function (info) {
            if (info.mode == "edit" || info.mode == "cross") {
                divPlantListFilterCover.addClass("u-displayed");
                divPlantListCover.addClass("u-displayed");
            }
            else {
                divPlantListFilterCover.removeClass("u-displayed");
                divPlantListCover.removeClass("u-displayed");
            }
            if (info.mode == "clear")
                divPlantListAside.html("");
            _.assign(currentUIMode, info);
        });
    };
    // - ******************* PUBLIC *******************
    var publicObj = {
        init: function () {
            // ui
            divPlantListFilter = $(".ap-plantlist-filter");
            divPlantList = $(".ap-plantlist");
            divPlantListAside = $(".ap-plantlist-aside");
            divPlantListFilterCover = $(".ap-plantlist-filter-cover");
            divPlantListCover = $(".ap-plantlist-cover");
            win = $(window);
            bindEvents();
            ap.seedcrosslist.init();
            resizeContainers();
        },
        getUIState: function () {
            return currentUIMode;
        }
    };
    return publicObj;
}());
//# sourceMappingURL=ap-ui.js.map