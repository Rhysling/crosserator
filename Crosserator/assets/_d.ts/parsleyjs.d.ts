/// <reference path="../../scripts/typings/jquery/jquery.d.ts" />


// Rough start by RPK

interface IParsleyValidatorFunction {
 (value: any, requirement?: any): boolean;
}

interface IParsleyValidator {
	addValidator(name: string, validator: IParsleyValidatorFunction, priority: number): IParsleyValidator;
	addMessage(lang: string, name: string, message: string): IParsleyValidator;
}

declare var ParsleyValidator: IParsleyValidator;

interface JQuery {
	parsley: any;
}
