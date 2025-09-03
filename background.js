let currentTabId;
let currentWinId;
let webpageTabId;
let webpageWinId;
let previousTab;
let previousWin;
let webpageUrlStored;
let webpageUrlSanitized;

function onError(e) {
    console.log("***Error: " + e);
};

function setButtonIcon(imageURL) {
    try {
        browser.browserAction.setIcon({ path: imageURL });
    } catch (e) {
        onError(e);
    }
};

function createPinnedTab() {
    let urlToOpen = webpageUrlStored;
    // Prepend https:// if not present
    if (!/^https?:\/\//i.test(urlToOpen)) {
        urlToOpen = 'https://' + urlToOpen;
    }
    browser.tabs.create({
        url: urlToOpen,
        pinned: true,
        active: true
    });
};

function handleSearch(webpageTabs) {
    //console.log("currentTabId: " + currentTabId);
    //console.log("currentWinId: " + currentWinId);
    //console.log("Number of webpage tabs: " + webpageTabs.length);
    if (webpageTabs.length > 0) {
        //console.log("there is a webpage tab");
        webpageTabId = webpageTabs[0].id;
        webpageWinId = webpageTabs[0].windowId;
        if (webpageTabId === currentTabId) {
            //console.log("I'm in the webpage tab");
            browser.windows.update(previousWin, { focused: true })
            browser.tabs.update(previousTab, { active: true, });
        } else {
            //console.log("I'm NOT in the webpage tab");
            previousTab = currentTabId;
            previousWin = currentWinId;
            browser.windows.update(webpageWinId, { focused: true, });
            browser.tabs.update(webpageTabId, { active: true, });
        }
        setButtonIcon(webpageTabs[0].favIconUrl);
    } else {
        //console.log("there is NO webpage tab");
        previousTab = currentTabId;
        previousWin = currentWinId;
        createPinnedTab();
    };
};

// Sanitize a URL to extract the domain without protocol or trailing slash
function sanitizeUrl(url) {
    if (!url) return '';
    // Remove protocol
    url = url.replace(/^https?:\/\//, '');
    // Remove trailing slash
    url = url.replace(/\/$/, '');
    return url;
};

function onGot(restoredSettings) {
    if (restoredSettings.webpageUrl != undefined) {
        webpageUrlStored = restoredSettings.webpageUrl;
        sanitizedWebpageUrl = sanitizeUrl(webpageUrlStored);
        let querying = browser.tabs.query({ url: `*://${sanitizedWebpageUrl}/*` });
        querying.then(handleSearch, onError);
    } else {
        browser.runtime.openOptionsPage();
    };
};

function handleClick(tab) {
    //console.log("*********Button clicked*********");
    currentTabId = tab.id;
    currentWinId = tab.windowId;
    var gettingStoredSettings = browser.storage.sync.get();
    gettingStoredSettings.then(onGot, onError);
};

function update(details) {
    if (details.reason === "install" || details.reason === "update") {
        browser.runtime.openOptionsPage();
    }
};

browser.browserAction.onClicked.addListener(handleClick);
browser.runtime.onInstalled.addListener(update);