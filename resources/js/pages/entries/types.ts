export type Props = {
    /** "Add photo number": the form shows the photo number part (PRD 01 D1-17). */
    canAddPhotoNumbers: boolean;
    prefixes: App.DataTransferObjects.Output.PhotoNumberPrefixData[];
    /** Today's full photo numbers, for the duplicate warning (PRD 02 D2-50). */
    photoNumbersToday: string[];
};
