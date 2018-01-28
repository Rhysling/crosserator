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
	//Excluded- page : ICrossCount;
	//Excluded- query : ICrossCount;
	//Excluded- single : ICrossCount;
	//Excluded- singleOrDefault : ICrossCount;
	//Excluded- skipTake : ICrossCount[];
	//Excluded- update : number;
}

interface ICrossStat {
	crossNumberYear : number;
	failedCount : number;
	genus : string;
	genusId : number;
	okCount : number;
	//Excluded- repo : any;
	userId : number;
	// ***** Methods *****
	//Excluded- delete : number;
	//Excluded- exists : boolean;
	//Excluded- fetch : ICrossStat[];
	//Excluded- first : ICrossStat;
	//Excluded- firstOrDefault : ICrossStat;
	//Excluded- insert : any;
	//Excluded- page : ICrossStat;
	//Excluded- query : ICrossStat;
	//Excluded- single : ICrossStat;
	//Excluded- singleOrDefault : ICrossStat;
	//Excluded- skipTake : ICrossStat[];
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
	viewMode : string;
	// ***** Methods *****
	//Excluded- delete : number;
	//Excluded- exists : boolean;
	//Excluded- fetch : ICrossSummary[];
	//Excluded- first : ICrossSummary;
	//Excluded- firstOrDefault : ICrossSummary;
	//Excluded- insert : any;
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
	userId : number;
	// ***** Methods *****
	//Excluded- delete : number;
	//Excluded- exists : boolean;
	//Excluded- fetch : any[];
	//Excluded- first : any;
	//Excluded- firstOrDefault : any;
	//Excluded- insert : any;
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
	//Excluded- page : IPollenCount;
	//Excluded- query : IPollenCount;
	//Excluded- single : IPollenCount;
	//Excluded- singleOrDefault : IPollenCount;
	//Excluded- skipTake : IPollenCount[];
	//Excluded- update : number;
}

interface ISeedCrossBrief {
	crossDate : any;
	crossDateDisp : string;
	crossId : number;
	crossNumber : number;
	crossNumberYear : number;
	genusId : number;
	isFailed : boolean;
	pollenPlantId : number;
	pollenPlantName : string;
	pollenPlantStatusId : number;
	pollenPlantStatusName : string;
	//Excluded- repo : any;
	seedPlantId : number;
	seedPlantName : string;
	seedPlantStatusId : number;
	seedPlantStatusName : string;
	threadColor : string;
	userId : number;
	// ***** Methods *****
	//Excluded- delete : number;
	//Excluded- exists : boolean;
	//Excluded- fetch : ISeedCrossBrief[];
	//Excluded- first : ISeedCrossBrief;
	//Excluded- firstOrDefault : ISeedCrossBrief;
	//Excluded- insert : any;
	//Excluded- page : ISeedCrossBrief;
	//Excluded- query : ISeedCrossBrief;
	//Excluded- single : ISeedCrossBrief;
	//Excluded- singleOrDefault : ISeedCrossBrief;
	//Excluded- skipTake : ISeedCrossBrief[];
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
	userId : number;
	// ***** Methods *****
	//Excluded- delete : number;
	//Excluded- exists : boolean;
	//Excluded- fetch : ISeedCrossSummary[];
	//Excluded- first : ISeedCrossSummary;
	//Excluded- firstOrDefault : ISeedCrossSummary;
	//Excluded- insert : any;
	//Excluded- page : ISeedCrossSummary;
	//Excluded- query : ISeedCrossSummary;
	//Excluded- single : ISeedCrossSummary;
	//Excluded- singleOrDefault : ISeedCrossSummary;
	//Excluded- skipTake : ISeedCrossSummary[];
	//Excluded- update : number;
}

interface ISeedListSummary {
	crossSummaries : ICrossSummary[];
	genusId : number;
	pictureIds : string;
	pictureIdsArray : number[];
	plantId : number;
	plantName : string;
	plantStatusId : number;
	pollenCount : number;
	//Excluded- repo : any;
	viewMode : string;
	// ***** Methods *****
	//Excluded- delete : number;
	//Excluded- exists : boolean;
	//Excluded- fetch : ISeedListSummary[];
	//Excluded- first : ISeedListSummary;
	//Excluded- firstOrDefault : ISeedListSummary;
	//Excluded- insert : any;
	//Excluded- page : ISeedListSummary;
	//Excluded- query : ISeedListSummary;
	//Excluded- single : ISeedListSummary;
	//Excluded- singleOrDefault : ISeedListSummary;
	//Excluded- skipTake : ISeedListSummary[];
	//Excluded- update : number;
}

interface ISeedPlantStat {
	dead : number;
	deadPics : number;
	genus : string;
	genusId : number;
	live : number;
	livePics : number;
	//Excluded- repo : any;
	sold : number;
	soldPics : number;
	userId : number;
	// ***** Methods *****
	//Excluded- delete : number;
	//Excluded- exists : boolean;
	//Excluded- fetch : ISeedPlantStat[];
	//Excluded- first : ISeedPlantStat;
	//Excluded- firstOrDefault : ISeedPlantStat;
	//Excluded- insert : any;
	//Excluded- page : ISeedPlantStat;
	//Excluded- query : ISeedPlantStat;
	//Excluded- single : ISeedPlantStat;
	//Excluded- singleOrDefault : ISeedPlantStat;
	//Excluded- skipTake : ISeedPlantStat[];
	//Excluded- update : number;
}

interface ISeedPlantSummary {
	createDate : any;
	createDateDisp : string;
	crossSummaries : ICrossSummary[];
	genusId : number;
	modifiedDate : any;
	modifiedDateDisp : string;
	pictureIds : string;
	pictureIdsArray : number[];
	plantId : number;
	plantName : string;
	plantStatusId : number;
	pollenCount : number;
	//Excluded- repo : any;
	viewMode : string;
	// ***** Methods *****
	//Excluded- delete : number;
	//Excluded- exists : boolean;
	//Excluded- fetch : ISeedPlantSummary[];
	//Excluded- first : ISeedPlantSummary;
	//Excluded- firstOrDefault : ISeedPlantSummary;
	//Excluded- insert : any;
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

interface IPicAuditItem {
	genusId : number;
	genusName : string;
	hasPicDb : boolean;
	hasPicFile : boolean;
	hasThumbFile : boolean;
	isDbDeleted : boolean;
	isDeletedPlant : boolean;
	pictureId : number;
	plantId : number;
	plantName : string;
	status : string;
	userDisplayName : string;
	userId : number;
}

interface IPlantListFilter {
	genusId : number;
	includeFailed : boolean;
	plantNameLike : string;
	status : number;
}


// NAMESPACE -- Crosserator.Models.ViewModels ********

interface IAccountChangeValueViewModel {
	confirmNewValue : string;
	newValue : string;
	oldValue : string;
	userId : number;
}

interface ICrossBriefListVM {
	crossNumberYear : number;
	crossYearSL : INameValueItem[];
	mode : string;
	seedCrossList : ISeedCrossBrief[];
	showCrossList : boolean;
}

interface ICrossEditVM {
	cross : ICross;
	crossPlantSL : INameValueItem[];
	crossYearSL : INameValueItem[];
	errors : string[];
	mode : string;
	nextCrossNumberForYear : number;
	seedPlantName : string;
	showCrossList : boolean;
}

interface IPicAuditVM {
	genusSL : INameValueItem[];
	items : IPicAuditItem[];
	plantSL : INameValueItem[];
}

interface IPlantDisplayEditVM {
	allIdsNames : INameValueItem[];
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

interface IResultVM {
	errors : string[];
	isSuccess : boolean;
	value : any;
}

interface ISeedPollenListVM {
	isRowLimited : boolean;
	seedSummaries : ISeedListSummary[];
}

