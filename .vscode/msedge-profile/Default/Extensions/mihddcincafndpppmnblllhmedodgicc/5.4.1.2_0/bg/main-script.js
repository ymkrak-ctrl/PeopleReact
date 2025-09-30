import { Api } from './api.js';
import { Config } from './config.js';
import { Handlers } from './handlers.js';
import { ContextMenu } from './context-menu.js';

const bgContext = new (function () {
  this.ctxMenu = new ContextMenu();
  this.handlers = new Handlers(this);
  this.config = new Config();
  this.api = new Api(this);

  this.ctxMenu.subscribeOnClick(this.handlers.handleContextItemClick);
  chrome.runtime.onMessage.addListener((message, sender, response) => this.handlers.handleMessage(message, sender, response));

  chrome.windows.onFocusChanged.addListener((windowId) => this.handlers.windowsFocusChanged(windowId));

  chrome.tabs.onActivated.addListener((activeInfo) => this.handlers.tabActivated(activeInfo));

  chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => this.handlers.tabUpdated(tabId, changeInfo, tab));

  chrome.tabs.onRemoved.addListener((tabId, removeInfo) => this.handlers.tabRemoved(tabId, removeInfo));

  chrome.webRequest.onBeforeRequest.addListener((details) => this.handlers.onBeforeRequest(details), { urls: ["<all_urls>"] }, []);

  chrome.webRequest.onBeforeSendHeaders.addListener((details) => this.handlers.onBeforeSendHeaders(details), { urls: ["*://*/*"] }, ["requestHeaders", "extraHeaders"]);

  chrome.webRequest.onHeadersReceived.addListener((details) => this.handlers.onHeadersReceived(details), { urls: ["*://*/*"] }, ["responseHeaders"]);

  chrome.webNavigation.onBeforeNavigate.addListener((details) => this.handlers.onBeforeNavigate(details), { urls: ["*://*/*"] }, []);

})();

chrome.runtime.onUpdateAvailable.addListener(function (details) {
  chrome.runtime.reload();
});
