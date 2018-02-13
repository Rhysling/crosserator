/// <reference path="../../_d.ts/_common.d.ts" />

ap.vwDisplayEdit = function () {

	"use strict";

	// - ************ PRIVATE VARIABLES ************
	var divDetail: JQuery,
			divWrapper: JQuery;

	var vw: IVueDisplayEdit;

	var plantDisplayEditVM: IPlantDisplayEditVM,
			newPictureFile: IFileForUpload;


	// - ************ PRIVATE FUNCTIONS ************
	// ***
	// *** Data Functions -------------------------------------
	//

	var loadPlant = function (id: number) {
		return $.get("/json/PlantDisplayEdit/GetItem/" + id);
	};

	var savePlant = function (plant: IPlantDetail) {
		return $.post("/json/PlantDisplayEdit/Save", $.param(plant));
	};

	var addPicture = function (plantId: number, file: any) { //file: IFileForUpload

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

	var deletePicture = function (pictureId: number) {
		return $.post("/json/Pictures/Delete", $.param({ pictureId: pictureId }));
	};


	var loadCross = function (crossId: number, genusId: number, seedPlantId: number) {
		return $.get("/json/CrossEdit/GetCross/?crossId=" + crossId + "&genusId=" + genusId + "&seedPlantId=" + seedPlantId);
	};

	var saveCross = function (cross: ICross) {
		return $.post("/json/CrossEdit/Save", $.param(cross));
	};

	var deleteCross = function (crossId: number) {
		return $.post("/json/CrossEdit/Delete", $.param({ crossId: crossId }));
	};


	var loadPollenCrosses = function (pollenPlantId: number) {
		return $.get("/json/SeedCrossList/GetListForPollenPlant/?pollenPlantId=" + pollenPlantId);
	};


	// Parsley data custom validators

	var parsleyCustomValidators = function () {
		ParsleyValidator
			.addValidator("datetime", function (value) { return !isNaN(Date.parse(value)); }, 32)
			.addMessage("en", "datetime", "Must be a valid date.")

			.addValidator("uniquename", function (newname) {
				return !_.find(plantDisplayEditVM.allIdsNames, function (item: INameValueItem) {
					return ((+item.value != plantDisplayEditVM.plant.plantId) && (item.name == newname));
				});
			}, 32)
			.addMessage("en", "uniquename", "This plant name is already used.");
	};


	// ***
	// *** UI Build / Refresh -------------------------------------
	//

	var buildUpdateVw = function (model: IPlantDisplayEditVM) {

		if (!vw) {
			// Build View
			plantDisplayEditVM = model;

			vw = <IVueDisplayEdit>new Vue({
				el: "#ap-vw-displayedit",
				template: "#tplDisplayEdit",
				data: plantDisplayEditVM,

				methods: {
					genusNameFromId: function (genusId) {
						return _.find(plantDisplayEditVM.genusSL, function (item: INameValueItem) { return (item.value == genusId); }).name;
					},
					formNameFromId: function (formId) {
						return _.find(plantDisplayEditVM.plantFormSL, function (item: INameValueItem) { return (item.value == formId); }).name;
					},
					statusNameFromId: function (statusId) {
						return _.find(plantDisplayEditVM.plantStatusSL, function (item: INameValueItem) { return (item.value == statusId); }).name;
					},

					editPlant: function () {
						var info: IUIMode = {
							genusId: this.plant.genusId,
							seedPlantId: this.plant.plantId,
							crossId: -1,
							mode: "edit"
						};
						ap.events.publish("SetUIMode", info);
						divDetail.scrollTop(0);
					},

					savePlant: function () {
						if (plantDisplayEditVM.plant.plantName == "New Plant") {
							vw.errors = ["Choose a name for this plant."];
							divDetail.scrollTop(0);
							return;
						}

						savePlant(plantDisplayEditVM.plant).done(function (result: { isSuccess: boolean, seedPlantSummary: ISeedPlantSummary, errors: string[] }) {

							var ui = ap.ui.getUIState();

							if (result.isSuccess) {
								vw.errors = [];
								vw.plant.plantId = result.seedPlantSummary.plantId;
								vw.plant.createDate = result.seedPlantSummary.createDate;
								vw.plant.createDateDisp = result.seedPlantSummary.createDateDisp;
								vw.plant.modifiedDate = result.seedPlantSummary.modifiedDate;
								vw.plant.modifiedDateDisp = result.seedPlantSummary.modifiedDateDisp;

								ap.vwSeedCrossList.updatePlant(result.seedPlantSummary);

								ui.seedPlantId = result.seedPlantSummary.plantId;
								ui.mode = "display";
								ap.events.publish("SetUIMode", ui);
							}
							else {
								vw.errors = result.errors;
							}

							divDetail.scrollTop(0);
						});
					},

					cancelPlant: function () {
						if (this.plant.plantId == 0) {
							let info: IUIMode = {
								genusId: this.plant.genusId,
								seedPlantId: -1,
								crossId: -1,
								mode: ""
							};
							ap.events.publish("SetUIMode", info);
							return;
						}

						let info: IUIMode = {
							genusId: this.plant.genusId,
							seedPlantId: this.plant.plantId,
							crossId: -1,
							mode: "display"
						};
						ap.events.publish("DisplayPlant", info);
					},

					// Pictures

					addPicture: function (e) {
						var link = $(e.target);
						if (link.hasClass("u-disabled")) return false;

						var plantId = plantDisplayEditVM.plant.plantId;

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
								plantDisplayEditVM.plant.pictureIdsArray.push(result.pictureId);
								$("#inpNewPicture").val(null);
								newPictureFile = null;
							}
							else {
								swal(result.message, "", "error");
							}

						});

						link.addClass("u-disabled");
					},

					showPicture: function (e) {
						ap.modalCarousel.open(+e.currentTarget.dataset.pictureindex);
					},

					deletePicture: function (e) {
						var pictureId = +e.target.dataset.pictureid,
							pictureIndex = +e.target.dataset.pictureindex;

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
								plantDisplayEditVM.plant.pictureIdsArray.splice(pictureIndex, 1);
								swal("Deleted!", "", "success");
							}
							else
								swal("Canceled");
						});
					}
				},

				computed: {
					isEditMode: function () {
						return (this.mode == "edit") || (this.mode == "cross");
					},
					isDisplayMode: function () {
						return (this.mode == "display");
					},
					isClearMode: function () {
						return (!this.mode);
					}
				},

				mounted: function () {
					ap.events.publish("DisplayEditBuilt", null);
					$("#frmEditPlant").parsley();
					$("#inpNewPicture").change(function () {
						newPictureFile = this.files[0];
					});

					ap.modalCarousel.init();
				}
			});
		}
		else {
			_.assign(plantDisplayEditVM, model);
		}

	};


	// ***
	// *** Operations -------------------------------------
	//

	var addViewFunctions = function () {

		var extras = {





		};

		_.assign(plantDisplayEditVM, extras);
	};




	// ***
	// *** UI Events -------------------------------------
	//
	var bindEvents = function () {

		// Picture input
		divWrapper.on("change", "#inpNewPicture", function (e) {

			var inp = <HTMLInputElement>this,
				link = $("a.js-add-picture");

			if (inp.files && inp.files.length) {
				link.removeClass("u-disabled");
			} else {
				link.addClass("u-disabled");
			}

		});

		// Subscribes

		ap.events.subscribe("DisplayPlant", function (info: IUIMode) {
			loadPlant(info.seedPlantId)
				.done(function (result: IPlantDisplayEditVM) {
					result.plant.pictureIdsArray = result.plant.pictureIdsArray || [];
					result.mode = info.mode;
					buildUpdateVw(result);
					ap.events.publish("SetUIMode", info);

			}).fail(function (err) {

			});
		});

		ap.events.subscribe("EditPlant", function (info: IUIMode) {

			if (info.seedPlantId == 0) {

				loadPlant(info.seedPlantId)
					.done(function (result: IPlantDisplayEditVM) {
						result.plant.plantName = "New Plant";
						result.plant.genusId = info.genusId;
						buildUpdateVw(result);
						ap.events.publish("SetUIMode", info);

					}).fail(function (err) {

					});
			}


		});

		ap.events.subscribe("SetUIMode", function (info: IUIMode) {
			if (vw)
				vw.mode = info.mode;

		});

	};



	// - ******************* PUBLIC *******************

	var publicObj = {
		init: function () {

			// ui
			divWrapper = $(".ap-panel-wrapper");
			divDetail = $(".ap-panel-detail");

			parsleyCustomValidators();
			bindEvents();
		}
	};

	return publicObj;

}();
