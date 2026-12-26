export type WaitingEntry = App.DataTransferObjects.Output.WaitingEntryData;

export type Filters = App.DataTransferObjects.Output.WaitingFiltersData;

/** The query string of the waiting list. */
export type WaitingQuery = {
    search: string | undefined;
    sort: App.Enums.SortOrder;
};
