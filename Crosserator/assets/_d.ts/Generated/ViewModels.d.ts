interface IRegisterVM {
	FullName: string;
	Company: string;
	Email: string;
	Password: string;
	ConfirmPassword: string;
	Errors: string[];
}

interface ILoginVM {
	Email: string;
	Password: string;
	RememberMe: boolean;
	ShowRecoverPassword: boolean;
	Errors: string[];
}

interface IForgotPasswordVM {
	Email: string;
	IsSuccess?: boolean;
}

interface ISubscriptionVM {
	Email: string;
	FirstName: string;
	LastName: string;
	Company: string;
	Comment: string;
	Errors: string[];
	Status?: string;
}