export type ActivityRow = App.DataTransferObjects.Output.ActivityRowData;
export type ActivityChange = App.DataTransferObjects.Output.ActivityChangeData;
export type ActivityFilters =
    App.DataTransferObjects.Output.ActivityFiltersData;
export type ActivityUser = App.DataTransferObjects.Output.ActivityUserData;
export type ActivityEntry = App.DataTransferObjects.Output.ActivityEntryData;
export type ActivityPage = App.DataTransferObjects.Output.ActivityPageData;
export type ActivityGroup = App.Enums.ActivityGroup;

/** The query string the screen keeps while filtering and paging. */
export type ActivityQuery = {
    user?: string;
    group?: ActivityGroup;
    from?: string;
    to?: string;
    photo_number?: string;
    entry?: number;
    sort?: App.Enums.SortOrder;
    page?: number;
};
