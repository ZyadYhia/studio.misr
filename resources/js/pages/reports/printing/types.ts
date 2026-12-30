export type Report = App.DataTransferObjects.Output.PrintReportData;

export type Filters = App.DataTransferObjects.Output.PrintReportFiltersData;

export type Period = App.Enums.PrintReportPeriod;

/** The query string of the report; what is left out has its default. */
export type ReportQuery = {
    period: Period;
    day: string | undefined;
    from: string | undefined;
    to: string | undefined;
    sort: App.Enums.SortOrder;
    /** How many times 50 names are shown. */
    page: number;
};

/** The days to count: always chosen together. */
export type ChosenPeriod = Pick<ReportQuery, 'period' | 'day' | 'from' | 'to'>;
