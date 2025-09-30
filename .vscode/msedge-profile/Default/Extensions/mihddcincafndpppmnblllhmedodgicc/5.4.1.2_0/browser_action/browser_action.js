
function sendClickEvent(event) {
  chrome.runtime.sendMessage({ source: 'click', id: event.srcElement.id });
  if (event.srcElement.id === 'clear') {
    window.close();
  }
}

document.getElementById('help').onclick = sendClickEvent;
document.getElementById('login').onclick = sendClickEvent;
document.getElementById('clear').onclick = sendClickEvent;

chrome.tabs.query({ active: true, windowId: chrome.windows.WINDOW_ID_CURRENT }, (tabs) => {
  if (tabs.length > 0) {
    chrome.runtime.sendMessage({ source: 'get', id: 'canFilter', url: tabs[0].url }, (response) => {
      if (response.value) {
        document.getElementById('current').onclick = sendClickEvent;
        document.getElementById('block').onclick = sendClickEvent;
        document.getElementById('change').onclick = sendClickEvent;
      } else {
        document.getElementById('current').classList.add("not-active");
        document.getElementById('block').classList.add("not-active");
        document.getElementById('change').classList.add("not-active");
      }
    });
  }
});

