// NAMESPACE -- Crosserator.Models ********

interface ICross {
	createDate : any;
	createDateDisp : string;
	crossDate : any;
	crossDateDisp : string;
	crossId : number;
	crossNotes : string;
	crossNumber : number;
	crossNumberYear : number;
	genusId : number;
	isDeleted : boolean;
	isFailed : boolean;
	modifiedDate : any;
	modifiedDateDisp : string;
	outcomeNotes : string;
	pollenPlantId : number;
	//Excluded- repo : any;
	seedPlantId : number;
	threadColor : string;
	// ***** Methods *****
	//Excluded- delete : number;
	//Excluded- exists : boolean;
	//Excluded- fetch : ICross[];
	//Excluded- first : ICross;
	//Excluded- firstOrDefault : ICross;
	//Excluded- insert : any;
	//Excluded- isNew : boolean;
	//Excluded- page : ICross;
	//Excluded- query : ICross;
	//Excluded- single : ICross;
	//Excluded- singleOrDefault : ICross;
	//Excluded- skipTake : ICross[];
	//Excluded- update : number;
}

interface ICrossCount {
	itemCount : number;
	plantId : number;
	//Excluded- repo : any;
	// ***** Methods *****
	//Excluded- delete : number;
	//Excluded- exists : boolean;
	//Excluded- fetch : ICrossCount[];
	//Excluded- first : ICrossCount;
	//Excluded- firstOrDefault : ICrossCount;
	//Excluded- insert : any;
	//Excluded- isNew : boolean;
	//Excluded- page : ICrossCount;
	//Excluded- query : ICrossCount;
	//Excluded- single : ICrossCount;
	//Excluded- singleOrDefault : ICrossCount;
	//Excluded- skipTake : ICrossCount[];
	//Excluded- update : number;
}

interface ICrossSummary {
	crossDate : any;
	crossDateDisp : string;
	crossId : number;
	crossNumber : number;
	crossNumberYear : number;
	isFailed : boolean;
	pollenPlantId : number;
	pollenPlantName : string;
	pollenPlantPictureIds : string;
	pollenPlantPictureIdsArray : number[];
	//Excluded- repo : any;
	seedPlantId : number;
	threadColor : string;
	// ***** Methods *****
	//Excluded- delete : number;
	//Excluded- exists : boolean;
	//Excluded- fetch : ICrossSummary[];
	//Excluded- first : ICrossSummary;
	//Excluded- firstOrDefault : ICrossSummary;
	//Excluded- insert : any;
	//Excluded- isNew : boolean;
	//Excluded- page : ICrossSummary;
	//Excluded- query : ICrossSummary;
	//Excluded- single : ICrossSummary;
	//Excluded- singleOrDefault : ICrossSummary;
	//Excluded- skipTake : ICrossSummary[];
	//Excluded- update : number;
}

interface IPlantDetail {
	acquiredDate : any;
	acquiredDateDisp : string;
	acquiredFrom : string;
	createDate : any;
	createDateDisp : string;
	crossCount : number;
	foliage : string;
	formId : number;
	formNote : string;
	genusId : number;
	isDeleted : boolean;
	modifiedDate : any;
	modifiedDateDisp : string;
	nectaries : string;
	notes : string;
	origin : string;
	other : string;
	photo : string;
	pictureIds : string;
	pictureIdsArray : number[];
	plantId : number;
	plantName : string;
	plantStatusId : number;
	pollenCount : number;
	//Excluded- repo : any;
	reverse : string;
	sepals : string;
	// ***** Methods *****
	//Excluded- delete : number;
	//Excluded- exists : boolean;
	//Excluded- fetch : any[];
	//Excluded- first : any;
	//Excluded- firstOrDefault : any;
	//Excluded- insert : any;
	//Excluded- isNew : boolean;
	//Excluded- page : any;
	//Excluded- query : any;
	//Excluded- single : any;
	//Excluded- singleOrDefault : any;
	//Excluded- skipTake : any[];
	//Excluded- update : number;
}

interface IPlantPicture {
	id : number;
	isDeleted : boolean;
	plantId : number;
	//Excluded- repo : any;
	// ***** Methods *****
	//Excluded- delete : number;
	//Excluded- exists : boolean;
	//Excluded- fetch : IPlantPicture[];
	//Excluded- first : IPlantPicture;
	//Excluded- firstOrDefault : IPlantPicture;
	//Excluded- insert : any;
	//Excluded- isNew : boolean;
	//Excluded- page : IPlantPicture;
	//Excluded- query : IPlantPicture;
	//Excluded- single : IPlantPicture;
	//Excluded- singleOrDefault : IPlantPicture;
	//Excluded- skipTake : IPlantPicture[];
	//Excluded- update : number;
}

interface IPollenCount {
	itemCount : number;
	plantId : number;
	//Excluded- repo : any;
	// ***** Methods *****
	//Excluded- delete : number;
	//Excluded- exists : boolean;
	//Excluded- fetch : IPollenCount[];
	//Excluded- first : IPollenCount;
	//Excluded- firstOrDefault : IPollenCount;
	//Excluded- insert : any;
	//Excluded- isNew : boolean;
	//Excluded- page : IPollenCount;
	//Excluded- query : IPollenCount;
	//Excluded- single : IPollenCount;
	//Excluded- singleOrDefault : IPollenCount;
	//Excluded- skipTake : IPollenCount[];
	//Excluded- update : number;
}

interface ISeedCrossSummary {
	crossDate : any;
	crossDateDisp : string;
	crossId : number;
	crossNumber : number;
	crossNumberYear : number;
	genusId : number;
	isFailed : boolean;
	plantStatusId : number;
	pollenPlantId : number;
	pollenPlantName : string;
	pollenPlantPictureIds : string;
	pollenPlantPictureIdsArray : number[];
	//Excluded- repo : any;
	seedPlantId : number;
	seedPlantName : string;
	seedPlantPictureIds : string;
	seedPlantPictureIdsArray : number[];
	seedPlantPollenCount : number;
	threadColor : string;
	// ***** Methods *****
	//Excluded- delete : number;
	//Excluded- exists : boolean;
	//Excluded- fetch : ISeedCrossSummary[];
	//Excluded- first : ISeedCrossSummary;
	//Excluded- firstOrDefault : ISeedCrossSummary;
	//Excluded- insert : any;
	//Excluded- isNew : boolean;
	//Excluded- page : ISeedCrossSummary;
	//Excluded- query : ISeedCrossSummary;
	//Excluded- single : ISeedCrossSummary;
	//Excluded- singleOrDefault : ISeedCrossSummary;
	//Excluded- skipTake : ISeedCrossSummary[];
	//Excluded- update : number;
}

interface ISeedPlantSummary {
	crossSummaries : ICrossSummary[];
	genusId : number;
	pictureIds : string;
	pictureIdsArray : number[];
	plantId : number;
	plantName : string;
	plantStatusId : number;
	pollenCount : number;
	//Excluded- repo : any;
	// ***** Methods *****
	//Excluded- delete : number;
	//Excluded- exists : boolean;
	//Excluded- fetch : ISeedPlantSummary[];
	//Excluded- first : ISeedPlantSummary;
	//Excluded- firstOrDefault : ISeedPlantSummary;
	//Excluded- insert : any;
	//Excluded- isNew : boolean;
	//Excluded- page : ISeedPlantSummary;
	//Excluded- query : ISeedPlantSummary;
	//Excluded- single : ISeedPlantSummary;
	//Excluded- singleOrDefault : ISeedPlantSummary;
	//Excluded- skipTake : ISeedPlantSummary[];
	//Excluded- update : number;
}


// NAMESPACE -- Crosserator.Models.Core ********

interface INameValueItem {
	name : string;
	value : string;
}

interface IPlantListFilter {
	genusId : number;
	includeFailed : boolean;
	plantNameLike : string;
	status : number;
}


// NAMESPACE -- Crosserator.Models.ViewModels ********

interface ICrossEditVM {
	cross : ICross;
	crossPlantSL : INameValueItem[];
	crossYearSL : INameValueItem[];
	errors : string[];
	seedPlantName : string;
}

interface IPlantDisplayEditVM {
	allIdsNames : INameValueItem[];
	crossEditVM : ICrossEditVM;
	crossListForPollen : ISeedCrossSummary[];
	errors : string[];
	genusSL : INameValueItem[];
	mode : string;
	plant : IPlantDetail;
	plantFormSL : INameValueItem[];
	plantStatusSL : INameValueItem[];
}

interface IPlantListFilterVM {
	filterValues : IPlantListFilter;
	genusSL : INameValueItem[];
	statusSL : INameValueItem[];
}

interface ISeedPollenListVM {
	isRowLimited : boolean;
	seedSummaries : ISeedPlantSummary[];
}

