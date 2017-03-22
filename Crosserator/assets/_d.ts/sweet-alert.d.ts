//SweetAlert

interface ISweetAlertOptions {
	title: string;
	text?: string;
	"type"?: string;
	customClass?: string;
	showCancelButton?: boolean;
	cancelButtonText?: string;
	confirmButtonColor?:  string;
	confirmButtonText?: string;
	allowOutsideClick?: boolean;
	closeOnConfirm?: boolean;
	closeOnCancel?: boolean;
	timer?: number;
	imageUrl?: string;
	imageSize?: string; // eg "80x80" or "autoxauto"
}

interface ISweetAlert {
	(title: string): void;
	(title: string, text: string): void;
	(title: string, text: string, typeName: string): void;
	(options: ISweetAlertOptions): void;
	(options: ISweetAlertOptions, callback: (isConfirmed?: boolean) => void): void;
}

//}, function (isConfirm) {
//if (isConfirm) { swal("Deleted!", "Your imaginary file has been deleted.", "success"); }
//else { swal("Cancelled", "Your imaginary file is safe :)", "error"); } });

declare var swal: ISweetAlert;
