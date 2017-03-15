interface Iap {
	// DWB-PubSub
	events: {
		publish: (topic: string, info: any) => void
		subscribe: (topic: string, listener: (info: any) => void) => { remove: () => void }
	};
}