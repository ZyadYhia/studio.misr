export type SearchResult = App.DataTransferObjects.Output.SearchResultData;

export type Filters = App.DataTransferObjects.Output.SearchFiltersData;

/** The query string of the search; what is left out has its default. */
export type SearchQuery = {
    photo_number: string | undefined;
    name: string | undefined;
    mobile: string | undefined;
    status: App.Enums.SearchStatus | undefined;
    period: App.Enums.SearchPeriod | undefined;
    from: string | undefined;
    to: string | undefined;
    older: boolean;
    sort: App.Enums.SortOrder;
    /** How many times 50 results are shown. */
    page: number;
};
