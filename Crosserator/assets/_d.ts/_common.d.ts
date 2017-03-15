/// <reference path="rpk-utilities.d.ts" />
/// <reference path="jquery-extensions.d.ts" />
/// <reference path="dwb-pubsub.d.ts" />
/// <reference path="ractive.d.ts" />
/// <reference path="parsleyjs.d.ts" />
/// <reference path="sweetalert.d.ts" />
/// <reference path="generated/manualmodels.d.ts" />
/// <reference path="../../scripts/typings/jquery/jquery.d.ts" />
/// <reference path="../../scripts/typings/lodash/lodash.d.ts" />
/// <reference path="../../scripts/typings/toastr/toastr.d.ts" />



declare var ap: Iap;

interface Iap {
	controller: string;
	action: string;
	buildNumber: number;
	isProduction: boolean;

	ui: {
		init(): void;
		getUIState(): IUIMode;
	}

	seedcrosslist: {
		init(): void;
		updatePlant(plantSummary: ISeedPlantSummary): void;
		updateCross(crossSummary: ICrossSummary): void;
		removeCross(plantId: number, crossId: number): void;
	}

	plantdisplayedit: {
		init(): void;
		setIsBuilt(val: boolean): void;
	}

	modalCarousel: {
		init(): void;
		open(pictureIndex?: number): void;
		close(): void;
	}
}

// Misc Interfaces

interface IFileForUpload {
	lastModified: Date;
	name: string;
	size: number;
	"type": string; //"image/jpeg"
}