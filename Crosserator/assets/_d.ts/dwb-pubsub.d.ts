type IEventTopicType = "RefreshList" | "SetUIMode" | "DisplayPlant" | "DisplayPollenList" | "EditPlant" | "EditCross" | "PlantlistFilterBuilt" | "SeedcrosslistBuilt" | "DisplayEditBuilt";

interface Iap {
	// DWB-PubSub
	events: {
		publish: (topic: IEventTopicType, info: any) => void
		subscribe: (topic: IEventTopicType, listener: (info: any) => void) => { remove: () => void }
	};
}