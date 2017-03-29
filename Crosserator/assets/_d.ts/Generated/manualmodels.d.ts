type UIModeType = "display" | "edit" | "cross" | "pollen" | "";

interface IUIMode {
	genusId?: number;
	seedPlantId: number;
	crossId: number;
	mode: UIModeType;  // display, edit, cross (clear)
}

interface ISeedCrossIndexes {
	plantIndex: number;
	crossIndex: number;
	mode?: UIModeType;
}
