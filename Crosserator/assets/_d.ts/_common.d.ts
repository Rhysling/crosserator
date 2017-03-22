/// <reference path="rpk-utilities.d.ts" />
/// <reference path="jquery-extensions.d.ts" />
/// <reference path="dwb-pubsub.d.ts" />
/// <reference path="ractive.d.ts" />
/// <reference path="parsleyjs.d.ts" />
/// <reference path="sweet-alert.d.ts" />

/// <reference path="generated/manualmodels.d.ts" />
/// <reference path="../../node_modules/@types/jquery/index.d.ts" />
/// <reference path="../../node_modules/@types/lodash/index.d.ts" />
/// <reference path="../../node_modules/@types/toastr/index.d.ts" />

/// <reference path="../../node_modules/@types/es6-promise/index.d.ts" />

declare var ap: Iap;

interface Iap {
	controller: string;
	action: string;
	buildNumber: number;
	isProduction: boolean;

	initData: any;

	pageAccountManage: any;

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