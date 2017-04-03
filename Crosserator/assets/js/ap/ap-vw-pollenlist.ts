/// <reference path="../../_d.ts/_common.d.ts" />

ap.vwPollenList = function () {

	"use strict";

	// - ************ PRIVATE VARIABLES ************

	var vw: IVuePollenList;

	var pollenListVM: {
		mode: string;
		crossListForPollen: ISeedCrossSummary[];
	};


	// - ************ PRIVATE FUNCTIONS ************
	// ***
	// *** Data Functions -------------------------------------
	//

	var loadPollenCrosses = function (pollenPlantId: number) {
		return $.get("/json/SeedCrossList/GetListForPollenPlant/?pollenPlantId=" + pollenPlantId);
	};


	// ***
	// *** UI Build / Refresh -------------------------------------
	//

	var buildUpdateVw = function (model: { mode: UIModeType; crossListForPollen: ISeedCrossSummary[];}) {

		if (!vw) {
			// Build View
			pollenListVM = model;

			vw = <IVuePollenList>new Vue({
				el: "#ap-vw-pollenlist",
				template: "#tplPollenList",
				data: pollenListVM,

				methods: {
					displayPlant: function (ev) {
						var info: IUIMode = {
							seedPlantId: +ev.target.dataset.plantid,
							genusId: +ev.target.dataset.genusid,
							crossId: -1,
							mode: "display"
						};
						ap.events.publish("DisplayPlant", info);
					},
					editCross: function (ev) {
						var info: IUIMode = {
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

				computed: {

				},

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

		ap.events.subscribe("DisplayPollenList", function (info: IUIMode) {

			loadPollenCrosses(info.seedPlantId).done(function (result: ISeedCrossSummary[]) {
				buildUpdateVw({
					mode: "pollen",
					crossListForPollen: result
				});

				ap.events.publish("SetUIMode", info);
			});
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

			bindEvents();
		}
	};

	return publicObj;

}();
