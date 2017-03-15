
// ***** Bootstrap-multiselect *****

//interface JQuery {
//	multiselect(options?: IMultiselectOptions): JQuery;
//	/**
//	* selectNone, selectAll, selectItems(items: any[]), clear, add(inp: any) */
//	multiselect(method: string): JQuery;
//	placeholder(): JQuery;
//}
//
//interface JQueryStatic {
//	// http://stackoverflow.com/questions/4878887/how-do-you-work-with-an-array-of-jquery-deferreds
//	whenAll<T>(deferreds: JQueryDeferred<T>[]): JQueryPromise<T>;
//	whenAll<T>(deferreds: JQueryPromise<T>[]): JQueryPromise<T>;
//}
//
//interface IMultiselectOptions {
//	button?: string;
//	width?: string;
//	noneText?: string;
//	groupAtItemCount?: number;
//	groupedText?: string;
//	container?: string;
//}


// Other JQuery overloads

interface JQuery {

  data(key: string): string;
}


// ***** JQuery Bootstrap *****

interface JQuery {
	//scrollspy(options: {
	//	target: string;
	//	offset?: number;
	//});

	carousel(action?: any): void;
}