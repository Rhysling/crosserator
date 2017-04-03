/// <reference path="../../_d.ts/_common.d.ts" />

ap.vwCrossEdit = function () {

	"use strict";

	// - ************ PRIVATE VARIABLES ************
	var divDetail: JQuery;

	var vw: IVueCrossEdit,
			vwList: IVueCrossBriefList;

	var crossEditVM: ICrossEditVM,
			crossBriefListVM: ICrossBriefListVM;


	// - ************ PRIVATE FUNCTIONS ************
	// ***
	// *** Data Functions -------------------------------------
	//

	var loadCross = function (crossId: number, genusId: number, seedPlantId: number) {
		return $.get("/json/CrossEdit/GetCross/?crossId=" + crossId + "&genusId=" + genusId + "&seedPlantId=" + seedPlantId);
	};

	var saveCross = function (cross: ICross) {
		return $.post("/json/CrossEdit/Save", $.param(cross));
	};

	var deleteCross = function (crossId: number) {
		return $.post("/json/CrossEdit/Delete", $.param({ crossId: crossId }));
	};


	var loadCrossBriefList = function (crossYear: number) {
		return $.get("/json/CrossEdit/GetCrossBriefList/?crossYear=" + crossYear);
	};

	var loadNextCrossNumForYear = function (crossYear: number) {
		return $.get("/json/CrossEdit/GetNextCrossNumForYear/?crossYear=" + crossYear);
	};

	// ***
	// *** UI Build / Refresh -------------------------------------
	//

	var buildUpdateVw = function (model: ICrossEditVM) {

		if (!vw) {
			// Build View
			crossEditVM = model;

			vw = <IVueCrossEdit>new Vue({
				el: "#ap-vw-crossedit",
				template: "#tplCrossEdit",
				data: crossEditVM,

				methods: {
					saveCross: function () {
						saveCross(crossEditVM.cross).done(function (result) {

							var ui = ap.ui.getUIState();

							if (result.isSuccess) {
								vw.errors = [];
								var cs: ICrossSummary = result.crossSummary;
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

				watch: {
					showCrossList: function (newSCL) {
						if (newSCL) {
							var cny = (crossBriefListVM && crossBriefListVM.crossNumberYear) || (crossEditVM && crossEditVM.cross && crossEditVM.cross.crossNumberYear) || new Date().getFullYear();
							refreshCrossBriefList(cny);
						} else {
							if (crossBriefListVM && crossBriefListVM.showCrossList)
								crossBriefListVM.showCrossList = false;
						}
					}
				},

				computed: {

				},

				mounted: function () {
					//ap.events.publish("CrossEditBuilt", null);
					//$("#frmEditCross").parsley();

				}
			});

			var unwatch = vw.$watch("cross.crossNumberYear", function (newVal: number, oldVal) {
				loadNextCrossNumForYear(newVal).done(function (result: number) {
					crossEditVM.nextCrossNumberForYear = result;

					if (crossEditVM.cross.crossId == 0)
						crossEditVM.cross.crossNumber = result;
				});
			});
		}
		else {
			_.assign(crossEditVM, model);
		}

	};

	var buildUpdateVwList = function (model: ICrossBriefListVM) {

		if (!vwList) {
			// Build View
			crossBriefListVM = model;

			vwList = <IVueCrossBriefList>new Vue({
				el: "#ap-vw-crossbrief-list",
				template: "#tplCrossBriefList",
				data: crossBriefListVM,

				methods: {

				},

				watch: {
					crossNumberYear: function (newCNY: number) {
						refreshCrossBriefList(newCNY);
					}
				},

				computed: {
					isShown: function () {
						return (this.mode == "cross") && this.showCrossList;
					}
				},

				mounted: function () {


				}
			});
		}
		else {
			_.assign(crossBriefListVM, model);
		}

	};



	// ***
	// *** Operations -------------------------------------
	//

	var refreshCrossBriefList = function (crossYear: number) {
		loadCrossBriefList(crossYear)
			.done(function (result: ICrossBriefListVM) {

				result.showCrossList = true;
				buildUpdateVwList(result);

			}).fail(function (err) {

			});
	};



	// ***
	// *** UI Events -------------------------------------
	//
	var bindEvents = function () {


		// Subscribes

		ap.events.subscribe("EditCross", function (info: IUIMode) {
			loadCross(info.crossId, info.genusId, info.seedPlantId)
				.done(function (result: ICrossEditVM) {
					result.mode = info.mode;
					buildUpdateVw(result);
					ap.events.publish("SetUIMode", info);

				}).fail(function (err) {

				});
		});

		ap.events.subscribe("SetUIMode", function (info: IUIMode) {
			if (vw)
				vw.mode = info.mode;

			if (vwList)
				vwList.mode = info.mode;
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
