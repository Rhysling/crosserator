/// <reference path="../../../_d.ts/_common.d.ts" />
ap.modalCarousel = (function () {
    "use strict";
    var publicObj = {};
    // - ************ PRIVATE VARIABLES ************
    var divUnderlay, divCarousel, carouselImages, btnModalClose, win;
    var winWidMax = 1160, winWidMin = 500, marginWidMax = 100, marginWidMin = 10, imgWidth = 960, imgHeight = 720, imgAR = imgWidth / imgHeight;
    // - ************ PRIVATE FUNCTIONS ************
    // ***
    // *** Data Functions -------------------------------------
    //
    // ***
    // *** UI Behaviors -------------------------------------
    //
    var sizingFromWinWidth = function (winWidth) {
        var rv = { marginWidth: 0, imgWidth: imgWidth };
        if (winWidth >= winWidMax) {
            rv.marginWidth = (winWidth - imgWidth) / 2;
            //rv.imgWidth = imgWidth;
            return rv;
        }
        if (winWidth <= winWidMin) {
            rv.marginWidth = marginWidMin;
            rv.imgWidth = winWidth - rv.marginWidth * 2;
            return rv;
        }
        // m = aw + b
        var a = (marginWidMax - marginWidMin) / (winWidMax - winWidMin), b = marginWidMax - a * winWidMax;
        rv.marginWidth = a * winWidth + b;
        rv.imgWidth = winWidth - rv.marginWidth * 2;
        return rv;
    };
    var resizeCarouselImages = function () {
        var rv = sizingFromWinWidth(win.width());
        carouselImages.width(rv.imgWidth);
        //carouselImages.height(rv.imgWidth / imgAR);
        divCarousel.css("left", rv.marginWidth);
    };
    // ***
    // *** UI Events -------------------------------------
    //
    var bindEvents = function () {
        btnModalClose.on("click", function (e) {
            e.preventDefault();
            publicObj.close();
        });
        divUnderlay.on("click", function (e) {
            e.preventDefault();
            publicObj.close();
        });
        win.on("resize", function (e) {
            resizeCarouselImages();
        });
    };
    // - ******************* PUBLIC *******************
    publicObj.open = function (pictureIndex) {
        if (pictureIndex !== undefined)
            divCarousel.carousel(pictureIndex);
        else
            divCarousel.carousel();
        resizeCarouselImages();
        divUnderlay.fadeIn(200);
        divCarousel.fadeIn(200);
    };
    publicObj.close = function () {
        divCarousel.fadeOut(200);
        divUnderlay.fadeOut(200);
    };
    publicObj.init = function () {
        // ui
        divUnderlay = $("#ap-carousel-underlay");
        // Create if doesn't exist
        if (!divUnderlay.length) {
            divUnderlay = $('<div id="ap-carousel-underlay"></div>').appendTo("body");
        }
        divCarousel = $(".ap-modal-carousel");
        carouselImages = $(".carousel-inner .item img");
        btnModalClose = $(".js-close");
        win = $(window);
        bindEvents();
    };
    return publicObj;
}());
//# sourceMappingURL=ap-modal-carousel.js.map