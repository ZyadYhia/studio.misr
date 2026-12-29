export type ReadyEntry = App.DataTransferObjects.Output.ReadyEntryData;

export type Filters = App.DataTransferObjects.Output.ReadyFiltersData;

export type PrintStatusData = App.DataTransferObjects.Output.PrintStatusData;

/** The query string of the list; no day means today. */
export type ReadyQuery = {
    day: string | undefined;
    sort: App.Enums.SortOrder;
};
