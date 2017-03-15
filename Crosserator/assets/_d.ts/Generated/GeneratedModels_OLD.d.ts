/**********  TypeScript Interfaces Generated from Models  **********/

interface ICross {
	crossId : number;
	seedPlantId : number;
	pollenPlantId : number;
	crossNumberYear : number;
	crossNumber : number;
	crossDate : any;
	threadColor? : string;
	crossNotes? : string;
	outcomeNotes? : string;
	isFailed : boolean;
	isDeleted : boolean;
}

interface ICrossCount {
	plantId : number;
	_CrossCount? : number;
}

interface IGenera {
	genusId : number;
	genusName : string;
}

interface IKey {
	keyId : string;
	value : string;
}

interface IPlant {
	plantId : number;
	plantName : string;
	genusId : number;
	photo? : string;
	origin? : string;
	sepals? : string;
	reverse? : string;
	nectaries? : string;
	other? : string;
	form? : string;
	formNote? : string;
	foliage? : string;
	notes? : string;
	acquiredFrom? : string;
	acquiredDate : any;
	createDate : any;
	modifiedDate : any;
	plantStatusId : number;
	isDeleted : boolean;
}

interface IPlantPicture {
	id : number;
	plantId : number;
	isDeleted : boolean;
}

interface IPlantStatusEnumPoco {
	id : number;
	name : string;
	description? : string;
}

interface IPollenCount {
	plantId : number;
	_PollenCount? : number;
}

interface ISeedPollenSummary {
	seedPlantId : number;
	seedPlantName : string;
	sepals? : string;
	nectaries? : string;
	seedPlantPollenCount? : number;
	crossId? : number;
	pollenPlantId? : number;
	pollenPlantName? : string;
	crossNumberYear? : number;
	crossNumber? : number;
	crossDate? : any;
	threadColor? : string;
	isFailed? : boolean;
}

