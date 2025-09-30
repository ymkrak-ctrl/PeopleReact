export function ContextMenu() {

    this.itemsIds = {
        block: "com.techloq.filter.block",
        change: "com.techloq.filter.change",
        current: "com.techloq.filter.current",
        report: "com.techloq.filter.report",
    }

    this.create = function (isEnabled) {
        if (this.isEnabled !== isEnabled) {
            this.isEnabled = isEnabled;
            chrome.contextMenus.removeAll();

            chrome.contextMenus.create({
                "id": this.itemsIds.block,
                "title": "Block this site...",
                "contexts": ["page", "image"],
                "enabled": this.isEnabled,
            });

            chrome.contextMenus.create({
                "id": this.itemsIds.change,
                "title": "Change my filter settings...",
                "contexts": ["page", "image"],
                "enabled": this.isEnabled,
            });

            chrome.contextMenus.create({
                "id": this.itemsIds.report,
                "title": "Report incorrect filtering for image",
                "contexts": ["image"],
                "enabled": this.isEnabled,
            });

            chrome.contextMenus.create({
                "id": "com.techloq.separator",
                "type": "separator",
                "contexts": ["page", "image"],
                "enabled": this.isEnabled,
            });

            chrome.contextMenus.create({
                "id": this.itemsIds.current,
                "title": "Check my filter settings",
                "contexts": ["page", "image"],
                "enabled": this.isEnabled,
            });
        }
    }

    this.subscribeOnClick = (handleFn) => {
        chrome.contextMenus.onClicked.addListener((info, tab) => {
            for (const key in this.itemsIds) {
                if (this.itemsIds.hasOwnProperty(key) && this.itemsIds[key] === info.menuItemId) {
                    handleFn(key, info, tab);
                    return;
                }
            }

            throw Error("Not supported menu item with id:" + info.menuItemId);
        });
    }
}