

interface IRPK {
	num?: {
		formatComma?: (n: number, decimals: number) => string;
		isNumber: (n: any) => boolean;
	};
	str?: {
		trim?: (s: string) => string;
		ltrim?: (s: string) => string;
		rtrim?: (s: string) => string;
		startsWith?: (s: string, prefix: string) => boolean;
		endsWith?: (s: string, suffix: string) => boolean;
		camelCase?: (s: string) => string;
		pascalCase?: (s: string) => string;
	};
	util?: {
		parseQueryString?: () => any;
	};

}

