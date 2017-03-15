/// <reference path="../../_d.ts/_common.d.ts" />
ap.plantdisplayedit = (function () {
    "use strict";
    // - ************ PRIVATE VARIABLES ************
    var divApContainer, divPlantListAside;
    var ractView, tplPlantDisplayEdit;
    var plantEditVM, newPictureFile;
    var isBuilt = false;
    // - ************ PRIVATE FUNCTIONS ************
    // ***
    // *** Data Functions -------------------------------------
    //
    var loadPlant = function (id) {
        return $.get("/json/PlantDisplayEdit/GetItem/" + id);
    };
    var savePlant = function (plant) {
        return $.post("/json/PlantDisplayEdit/Save", $.param(plant));
    };
    var addPicture = function (plantId, file) {
        var fd = new FormData();
        fd.append(file.name, file);
        return $.ajax({
            type: 'post',
            url: "/json/Pictures/Add/?plantId=" + plantId,
            data: fd,
            processData: false,
            contentType: false
        });
    };
    var deletePicture = function (pictureId) {
        return $.post("/json/Pictures/Delete", $.param({ pictureId: pictureId }));
    };
    var loadCross = function (crossId, genusId, seedPlantId) {
        return $.get("/json/CrossEdit/GetCross/?crossId=" + crossId + "&genusId=" + genusId + "&seedPlantId=" + seedPlantId);
    };
    var saveCross = function (cross) {
        return $.post("/json/CrossEdit/Save", $.param(cross));
    };
    var deleteCross = function (crossId) {
        return $.post("/json/CrossEdit/Delete", $.param({ crossId: crossId }));
    };
    var loadPollenCrosses = function (pollenPlantId) {
        return $.get("/json/SeedCrossList/GetListForPollenPlant/?pollenPlantId=" + pollenPlantId);
    };
    // Parsley data custom validators
    var parsleyCustomValidators = function () {
        ParsleyValidator
            .addValidator("datetime", function (value) { return !isNaN(Date.parse(value)); }, 32)
            .addMessage("en", "datetime", "Must be a valid date.")
            .addValidator("uniquename", function (newname) {
            return !_.find(plantEditVM.allIdsNames, function (item) {
                return ((+item.value != plantEditVM.plant.plantId) && (item.name == newname));
            });
        }, 32)
            .addMessage("en", "uniquename", "This plant name is already used.");
    };
    // ***
    // *** UI Build / Refresh -------------------------------------
    //
    var buildView = function () {
        if (!isBuilt) {
            ractView = new Ractive({
                el: divPlantListAside,
                template: tplPlantDisplayEdit,
                data: plantEditVM,
                oncomplete: function () {
                    $("#frmEditPlant").parsley();
                    $("#inpNewPicture").change(function () {
                        newPictureFile = this.files[0];
                    });
                    ap.modalCarousel.init();
                }
            });
            isBuilt = true;
        }
        else {
            ractView.reset(plantEditVM);
        }
    };
    // ***
    // *** Operations -------------------------------------
    //
    var addViewFunctions = function () {
        var extras = {
            genusNameFromId: function (genusId) {
                return _.find(plantEditVM.genusSL, function (item) { return (item.value == genusId); }).name;
            },
            formNameFromId: function (formId) {
                return _.find(plantEditVM.plantFormSL, function (item) { return (item.value == formId); }).name;
            },
            statusNameFromId: function (statusId) {
                return _.find(plantEditVM.plantStatusSL, function (item) { return (item.value == statusId); }).name;
            }
        };
        _.assign(plantEditVM, extras);
    };
    var editPlant = function (plantId, mode) {
        return loadPlant(plantId).done(function (result) {
            plantEditVM = result;
            plantEditVM.plant.pictureIdsArray = plantEditVM.plant.pictureIdsArray || [];
            plantEditVM.mode = mode;
            // If new plant, set genus from filter
            if (plantEditVM.plant.plantId === 0) {
                plantEditVM.plant.genusId = $("#selGenusFilter").val();
            }
            addViewFunctions();
            buildView();
            ractView.set("mode", mode);
        });
    };
    // ***
    // *** UI Events -------------------------------------
    //
    var bindEvents = function () {
        divApContainer.on("click", "a.js-plant-detail", function (e) {
            e.preventDefault();
            var item = this;
            var currentMode = ap.ui.getUIState();
            var modMode = {
                mode: item.dataset["setmode"],
                seedPlantId: +item.dataset["plantid"],
                crossId: -1
            };
            _.assignWith(currentMode, modMode, function customizer(objValue, srcValue) {
                return ((srcValue === undefined) || (srcValue != srcValue)) ? objValue : srcValue; // != is test for NaN
            });
            if (currentMode.mode == "clear") {
                isBuilt = false;
            }
            else {
                editPlant(currentMode.seedPlantId, currentMode.mode);
            }
            ap.events.publish("SetUIMode", currentMode);
        });
        divApContainer.on("click", "button.js-edit-save", function (e) {
            e.preventDefault();
            savePlant(plantEditVM.plant).done(function (result) {
                var ui = ap.ui.getUIState();
                if (result.isSuccess) {
                    ractView.set("plant.plantId", result.seedPlantSummary.plantId);
                    ap.seedcrosslist.updatePlant(result.seedPlantSummary);
                    ui.mode = "display";
                    ractView.set("mode", ui.mode);
                    ap.events.publish("SetUIMode", ui);
                }
                else {
                    ractView.set("errors", result.errors);
                }
                divPlantListAside.scrollTop(0);
            });
        });
        // Pictures
        divApContainer.on("click", "a.js-add-picture", function (e) {
            e.preventDefault();
            var link = $(this);
            if (link.hasClass("u-disabled"))
                return false;
            var plantId = link.data("plantid");
            if (!newPictureFile) {
                swal("No picture file selected", "", "error");
                return;
            }
            if (newPictureFile.type != "image/jpeg") {
                swal("File must be a jpeg", "", "error");
                return;
            }
            addPicture(plantId, newPictureFile).done(function (result) {
                if (result.isSuccess) {
                    plantEditVM.plant.pictureIdsArray.push(result.pictureId);
                    $("#inpNewPicture").val(null);
                    newPictureFile = null;
                }
                else {
                    swal(result.message, "", "error");
                }
            });
            link.addClass("u-disabled");
        });
        divApContainer.on("click", "a.js-show-picture", function (e) {
            e.preventDefault();
            var pictureIndex = +$(this).data("pictureindex");
            ap.modalCarousel.open(pictureIndex);
        });
        divApContainer.on("click", "a.js-delete-picture", function (e) {
            e.preventDefault();
            var item = $(this), pictureId = +item.data("pictureid"), pictureIndex = +item.data("pictureindex");
            swal({
                title: "Delete this picture?",
                type: "warning",
                showCancelButton: true,
                confirmButtonColor: "#DD6B55",
                confirmButtonText: "Delete it!",
                closeOnConfirm: false
            }, function (isConfirmed) {
                if (isConfirmed) {
                    deletePicture(pictureId);
                    plantEditVM.plant.pictureIdsArray.splice(pictureIndex, 1);
                    swal("Deleted!", "", "success");
                }
                else
                    swal("Canceled");
            });
        });
        divApContainer.on("change", "#inpNewPicture", function (e) {
            var inp = this, link = $("a.js-add-picture");
            if (inp.files && inp.files.length) {
                link.removeClass("u-disabled");
            }
            else {
                link.addClass("u-disabled");
            }
        });
        // Crosses
        divApContainer.on("click", "a.js-edit-cross", function (e) {
            e.preventDefault();
            var item = this, ev = {
                seedPlantId: +item.dataset["plantid"],
                crossId: +item.dataset["crossid"],
                mode: "cross"
            }, genusId = +item.dataset["genusid"];
            ap.events.publish("SetUIMode", ev);
            editPlant(ev.seedPlantId, ev.mode).done(function () {
                loadCross(ev.crossId, genusId, ev.seedPlantId).done(function (result) {
                    plantEditVM.crossEditVM = result;
                    if (ractView) {
                        ractView.set("crossEditVM", result);
                        ractView.set("mode", ev.mode);
                    }
                });
            });
        });
        divApContainer.on("click", "button.js-cross-save", function (e) {
            e.preventDefault();
            saveCross(plantEditVM.crossEditVM.cross).done(function (result) {
                var ui = ap.ui.getUIState();
                if (result.isSuccess) {
                    ap.seedcrosslist.updateCross(result.crossSummary);
                    ui.mode = "display";
                    ractView.set("mode", ui.mode);
                    ap.events.publish("SetUIMode", ui);
                }
                else
                    ractView.set("crossEditVM.errors", result.errors);
                divPlantListAside.scrollTop(0);
            });
        });
        divApContainer.on("click", "a.js-cross-delete", function (e) {
            e.preventDefault();
            swal({ title: "Delete this cross?", type: "warning", showCancelButton: true }, function (isConfirmed) {
                if (isConfirmed) {
                    deleteCross(plantEditVM.crossEditVM.cross.crossId).done(function (result) {
                        var ui = ap.ui.getUIState();
                        ap.seedcrosslist.removeCross(plantEditVM.plant.plantId, plantEditVM.crossEditVM.cross.crossId);
                        ui.mode = "display";
                        ractView.set("mode", ui.mode);
                        ap.events.publish("SetUIMode", ui);
                        divPlantListAside.scrollTop(0);
                    });
                }
            });
        });
        // As Pollen Plant List
        divApContainer.on("click", "a.js-aspollen-list", function (e) {
            e.preventDefault();
            var item = $(this), ev = {
                seedPlantId: +item.data("plantid"),
                crossId: -1,
                mode: "pollen"
            };
            ap.events.publish("SetUIMode", ev);
            editPlant(ev.seedPlantId, ev.mode).done(function () {
                loadPollenCrosses(ev.seedPlantId).done(function (result) {
                    plantEditVM.crossListForPollen = result;
                    if (ractView) {
                        ractView.set("crossListForPollen", result);
                        ractView.set("mode", ev.mode);
                    }
                });
            });
        });
    };
    // - ******************* PUBLIC *******************
    var publicObj = {
        init: function () {
            // ui
            divApContainer = $(".ap-container");
            divPlantListAside = $(".ap-plantlist-aside");
            tplPlantDisplayEdit = $("#tplPlantDisplayEdit").html();
            parsleyCustomValidators();
            bindEvents();
        },
        setIsBuilt: function (val) {
            isBuilt = val;
        }
    };
    return publicObj;
}());
//# sourceMappingURL=ap-plantdisplayedit.js.map