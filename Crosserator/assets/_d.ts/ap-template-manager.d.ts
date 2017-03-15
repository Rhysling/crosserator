/// <reference path="jquery.d.ts" />

interface ITemplateManager {
	init: (settingsIn?: ITemplateManagerSettings) => void;
	gettingTemplate: (templateName: string) => JQueryPromise<string>;
	gettingCompiledTemplate: (templateName: string) => JQueryPromise<string>;
}


interface ITemplateManagerSettings {
	templatePath?: string;
	fileName?: string;
	fileExt?: string;
}
