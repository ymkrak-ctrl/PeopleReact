export function Handlers(bgContext) {
    this.bgContext = bgContext;
    this.lastFocusedWindowId = null;

    //  browserData:              { [tabId:number] : tabData }
    //  tabData:                { [frameId:number] : frameData }
    //  frameData:              { images: imageDataCollection } 
    //  imageDataCollection:    { [imageUrl] : imageData }
    //  imageData:              { xCacheHeader: string, refererHeader: string }
    this.browserData = {};

    this.handleContextItemClick = (action, itemInfo, tabInfo) => {
        switch (action) {
            case 'current':
            case 'block':
            case 'change':
                const mapping = this.bgContext.config.actionMapping;
                if (typeof mapping[action] != undefined) {
                    openFilterPage(mapping[action], this);
                } else {
                    throw new Error(`No mapping is defined for context option with action:${action}`);
                }
                break;

            case 'report':
                reportImage(itemInfo, tabInfo, this.browserData, this);
                break;

            default:
                throw new Error(`No actions is defined for click with id:${message.id}`);
        }
    }

    this.handleMessage = (message, sender, response) => {
        if (message.source === 'click') {

            switch (message.id) {
                case 'current':
                case 'block':
                case 'change':
                case 'login':
                    const mapping = this.bgContext.config.actionMapping;
                    if (typeof mapping[message.id] != undefined) {
                        openFilterPage(mapping[message.id], this);
                    } else {
                        throw new Error(`No mapping is defined for click with id:${message.id}`);
                    }
                    break;

                case 'help':
                    openCustomerPortal(this.bgContext.config.contactHelpRoute, this);
                    break;
                case 'clear':
                    clearCacheAndReload(this.lastFocusedWindowId, this.browserData);
                    break;


                default:
                    throw new Error(`No actions is defined for click with id:${message.id}`);
            }
        } else if (message.source === 'get') {
            switch (message.id) {
                case 'canFilter':
                    const value = this.bgContext.config.notFilteredUrlPatterns.every(pattern => message.url.match(pattern) == null);
                    response({ value });
                    break;
                default:
                    throw new Error(`No resource is defined for get with id:${message.id}`);
            }
        }
    }

    this.windowsFocusChanged = (windowId) => {
        if (windowId !== chrome.windows.WINDOW_ID_NONE) {
            this.lastFocusedWindowId = windowId;
            chrome.tabs.query({ active: true, windowId: windowId, status: 'complete' }, (tabs) => {
                if (tabs.length > 0) {
                    setActiveUrl(tabs[0].url, this);
                }
            });
        }
    }

    this.tabActivated = (activeInfo) => {
        chrome.tabs.query({ active: true, windowId: activeInfo.windowId }, (tabs) => {
            if (tabs.length > 0) {
                setActiveUrl(tabs[0].url, this);
            }
        });
    }

    this.tabUpdated = (tabId, changeInfo, tab) => {
        if (tab.active) {
            setActiveUrl(tab.url, this);
        }
    }

    this.tabRemoved = (tabId, changeInfo, tab) => {
        delete this.browserData[tabId];
    }

    this.onBeforeNavigate = (details) => {
        if (details.frameId == -1) {
            this.browserData[details.tabId] = {};
        } else if (this.browserData[details.tabId]) {
            delete this.browserData[details.tabId][details.frameId];
        }
    }

    this.onBeforeRequest = (details) => {
        if (details.tabId < 0) {
            // skip extension request
            return;
        }
        // fill browserData    
        if (details.type === 'image') {
            let tabData = this.browserData[details.tabId];
            if (tabData == null) {
                tabData = {};
                this.browserData[details.tabId] = tabData;
            }

            let frameData = tabData[details.frameId];
            if (frameData == null) {
                frameData = {};
                tabData[details.frameId] = frameData;
            }

            let imageData = frameData[details.url];
            if (imageData == null) {
                imageData = { xCacheHeader: null, refererHeader: null };
                frameData[details.url] = imageData;
            }
        }
        // end fill browserData
    }

    this.onBeforeSendHeaders = (details) => {
        if (details.type === 'image') {
            const imageData = getImageData(this.browserData, details.tabId, details.frameId, details.url);

            if (imageData) {
                const refererHeader = details.requestHeaders.find(v => v.name == 'Referer');
                if (refererHeader) {
                    imageData.refererHeader = refererHeader.value;
                }
            }
        }

        return { requestHeaders: details.requestHeaders };
    }

    this.onHeadersReceived = (details) => {
        if (details.type === 'image') {
            const imageData = getImageData(this.browserData, details.tabId, details.frameId, details.url);

            if (imageData) {
                const xCacheHeader = details.responseHeaders.find(v => v.name == 'X-Cache');
                if (xCacheHeader) {
                    imageData.xCacheHeader = xCacheHeader.value;
                }
            }
        }
    }

    function openFilterPage (action, _this) {
        chrome.tabs.query({ active: true, windowId: chrome.windows.WINDOW_ID_CURRENT }, (tabs) => {
            if (tabs.length > 0) {
                let tab = tabs[0];
                const canFilter = _this.bgContext.config.notFilteredUrlPatterns.every(pattern => tab.url.match(pattern) == null);
                if (canFilter) {
                    chrome.tabs.create({
                        url: _this.bgContext.config.filterPortal + "?action=" + action + "&url=" + encodeURIComponent(tab.url),
                    });
                } else {
                    chrome.tabs.create({
                        url: _this.bgContext.config.filterPortal + "?action=" + action,
                    });
                }
            }
        });
    }

    function openCustomerPortal(route, _this) {
        chrome.tabs.create({
            url: _this.bgContext.config.customerPortal + route,
        });
    }

    function setActiveUrl(url, _this) {
        if (_this.activeUrl !== url) {
            _this.activeUrl = url;
            const isMenyEnabled = _this.bgContext.config.notFilteredUrlPatterns.every(pattern => _this.activeUrl.match(pattern) == null);
            _this.bgContext.ctxMenu.create(isMenyEnabled);
        }
    }

    function reportImage(itemInfo, tabInfo, browserData, _this) {
        function catchCallback(err) {
            handleHttpError(err);
            showNotification(false, 'Sorry, the extension failed to submit the report.');
        }

        let imageData = getImageData(browserData, tabInfo.id, itemInfo.frameId, itemInfo.srcUrl);
        if (!imageData) {
            // send fake data in case the image is cached
            imageData = { xCacheHeader: 'cached', refererHeader: 'https://cached' }
        }

        _this.bgContext.api.getUserInfo().then(userInfo => {
            _this.bgContext.api.getImageBase64(itemInfo.srcUrl).then(result => {
                const imageInfo = {
                    url: itemInfo.srcUrl,
                    content: result,
                    daemonUrl: imageData.xCacheHeader,
                    referrer: imageData.refererHeader
                };
                _this.bgContext.api.sendReport(userInfo.accountDisplayId, imageInfo).then(() => {
                    showNotification(true, 'The report has been submitted. Thank you.');
                }).catch(catchCallback);
            }).catch(catchCallback);
        }).catch(catchCallback);
    }

    function handleHttpError(err) {
        switch (err.status) {
            case 403:
                console.warn('Access to ' + err.url + ' is denied by API.');
                break;
            default:
                console.warn('Unexpected error during request ' + err.url);
                break;
        }
    }

    function showNotification(isSuccess, message) {
        const iconUrl = isSuccess ? '../images/success.png' : '../images/error.png';
        chrome.notifications.create(null, {
            type: 'basic',
            iconUrl,
            title: '',
            message,
        }, function () { });
    }

    function getImageData(browserData, tabId, frameId, url) {
        let tabData = browserData[tabId];

        if (tabData == null) {
            return null;
        }

        let frameData = tabData[frameId];
        if (frameData == null) {
            return null;
        }

        return frameData[url];
    }

    function clearCacheAndReload(windowId, browserData) {
        if (windowId) {
            chrome.windows.get(windowId, { populate: true, windowTypes: ['normal'] }, (window) => {
                clearCacheAndReloadForWindow(window, browserData);
            });
        } else {
            chrome.windows.getLastFocused({ populate: true, windowTypes: ['normal'] }, (window) => {
                clearCacheAndReloadForWindow(window, browserData);
            });
        }
    }

    function clearCacheAndReloadForWindow(window, browserData) {
        const activeTab = window.tabs.find(t => t.active);
        const origins = [new URL(activeTab.url).origin];
        const tabData = browserData[activeTab.id];

        if (tabData) {
            // collect all unique origins for images of tab
            Object.keys(tabData).forEach(key => {
                if (tabData.hasOwnProperty(key)) {
                    Object.keys(tabData[key]).forEach(url => {
                        let origin = new URL(url).origin;
                        if (!origins.includes(origin)) {
                            origins.push(origin);
                        }
                    });
                }
            });
        }

        chrome.browsingData.remove(
            { origins: origins },
            { cache: true, cacheStorage: true, fileSystems: true, serviceWorkers: true, indexedDB: true },
            function () { chrome.tabs.reload(activeTab.id, { bypassCache: true }); });
    }
}