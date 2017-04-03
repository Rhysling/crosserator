

// vue-global.d.ts
//import * as V from "../../node_modules/vue/types/index";

//declare global {
//	const Vue: typeof V
//}

interface IVue {
	el: string;
	methods?: any;
	computed?: any;
	watch?: any;
	mounted?: () => void;
	$watch?: any;
}

interface IVueDisplayEdit extends IVue, IPlantDisplayEditVM {
	data: IPlantDisplayEditVM;
}

interface IVueCrossEdit extends IVue, ICrossEditVM {
	data: ICrossEditVM;
}

interface IVueCrossBriefList extends IVue, ICrossBriefListVM {
	data: ICrossBriefListVM;
}

interface IVuePollenList extends IVue {
	data: {
		mode: string;
		crossListForPollen: ISeedCrossSummary[];
	};
	mode: string;
	crossListForPollen: ISeedCrossSummary[];
}

declare var Vue: any;