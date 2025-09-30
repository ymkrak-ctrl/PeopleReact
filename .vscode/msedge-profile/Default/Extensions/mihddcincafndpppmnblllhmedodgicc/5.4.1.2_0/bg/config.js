export function Config() {
    const url = chrome.runtime.getURL('config.json');

    fetch(url)
        .then((response) => response.json())
        .then((obj) => {
            this.filterPortal = obj.filterPortal;
            this.filterApi = obj.filterApi;
            this.customerPortal = obj.customerPortal;
            this.reportUrl = obj.reportUrl;
            this.actionMapping = obj.actionMapping;
            this.contactHelpRoute = obj.contactHelpRoute;
            this.notFilteredUrlPatterns = obj.notFilteredUrlPatterns;
        });

}