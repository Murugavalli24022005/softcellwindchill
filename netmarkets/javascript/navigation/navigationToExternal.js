/**
 * This file contains JavaScript functions for handling external navigation.
 */

/* Building PTC.navigation namespace for cases where it doesn't exists. For example core-ui apps. */
PTC = (typeof PTC === "undefined") ? {} : PTC;
PTC.navigation = PTC.navigation || {};
PTC.navigation.redirecturl = PTC.navigation.redirecturl || {};

/**
 * Wrapper function for jasmine test purposes.
 * @returns window
 */
PTC.navigation.getWindow = function () {
    return window;
}

/**
 * Wrapper function for jasmine test purposes.
 * @returns window.location
 */
PTC.navigation.getLocation = function () {
    return PTC.navigation.getWindow().location;
}

/**
 * Because we are reusing this file in ExtJS and core-ui apps , for core-ui apps only wne need to initialize logger as
 * late as possible. Reason for that is log4javascript is defined after execution of this file.
 * @param loggerName i.e. PTC.navigation
 */
PTC.navigation.initializeLogger = function (loggerName) {
    if (typeof PTC.navigation.log === "undefined") {
        if (typeof log4javascript !== "undefined") {
            PTC.navigation.log = log4javascript.getLogger(loggerName);
            PTC.navigation.log.setLevel(log4javascript.Level.ERROR);
            log4javascript.logLog.setQuietMode(true); // suppresses alert popups for some errors
        } else {
            throw new Error("Can not initialize PTC.navigation.log");
        }
    }
};

/**
 * Wrapper needed to hide internal functions.
 */
(function () {
    /**
     * Reusable function
     * @param givenUrlHostName url host name to check for external navigation
     * @param logKey caller function name used for logging
     */
    var commonCheckFn = function (givenUrlHostName, logKey) {
        try {
            var retVal = true;
            if (givenUrlHostName
                && PTC.navigation.getWindow()
                && PTC.navigation.getLocation()
                && PTC.navigation.getLocation().hostname
                && givenUrlHostName !== PTC.navigation.getLocation().hostname) {
                var hostname = PTC.navigation.getLocation().hostname;
                // we will get hostnames for absolute URLs only. For relative urls, hostname would be an empty String
                var linkDomain = PTC.navigation.getDomainName(givenUrlHostName);
                var currentWindowDomain = PTC.navigation.getDomainName(hostname);
                PTC.navigation.log.debug(logKey + " domain name of current windchill: ",
                    currentWindowDomain);
                PTC.navigation.log.debug(logKey + " domain name of clicked link: ",
                    linkDomain);
                if (linkDomain && currentWindowDomain && linkDomain !== currentWindowDomain) {
                    PTC.navigation.log
                        .debug(logKey + " Trying to navigate to external site->"
                            + givenUrlHostName);
                    retVal = confirm(PTC.navigation.CONFIRM_EXTERNAL_SITE_MSG);
                } else {
                    PTC.navigation.log
                        .debug(logKey + " clicked URL's or current window URL's "
                            + "domain name is either undefined or not same. Clicked URL domain name: "
                            + linkDomain + " current window domain name: " + currentWindowDomain);
                }
            } else {
                PTC.navigation.log.debug(logKey + " link: "
                + givenUrlHostName + "current window: "
                + PTC.navigation.getWindow() + " currentWindow location:"
                + PTC.navigation.getWindow() ? PTC.navigation.getLocation() : "undefined");
            }
        } catch (e) {
            PTC.navigation.log.debug(logKey + " Exception caught", e);
        } finally {
            return retVal;
        }
    };

    /**
     * Checks if the link clicked is an external link. If yes, displays dialog to confirm if user wants to navigate to the
     * external site.
     *
     * @param {MouseEvent} evt the Ext.EventObject to handle
     * @return Returns false if User clicks Cancel on Confirm box. Returns true otherwise.
     */
    PTC.navigation.externalNavigationCheck = function (evt) {

        /**
         * Internal function for searching parent anchor tag.
         * @param eventTarget  event target
         * @param limit max number of parent tags to check
         * @param iteration current iteration number, if empty iteration = 1
         * @returns {null|*}
         */
        function getUrlHostName(eventTarget, limit, iteration) {
            if (!iteration) {
                iteration = 1;
            } else if (iteration >= limit) {
                PTC.navigation.log.debug("urlHostName iteration limit  reached: " + limit);
                return null;
            }
            if (eventTarget && eventTarget.tagName && eventTarget.tagName.toLowerCase() === 'a') {
                PTC.navigation.log.debug("urlHostName found: " + eventTarget.hostname);
                return eventTarget.hostname;
            } else if (eventTarget && eventTarget.tagName
                && eventTarget.parentElement && eventTarget.parentElement.tagName) {
                return getUrlHostName(eventTarget.parentElement, limit, iteration + 1);
            } else {
                PTC.navigation.log.debug("urlHostName not found");
                return null;
            }
        }

        /* Delayed initialization of logger */
        PTC.navigation.initializeLogger("PTC.navigation");

        var retVal = true;
        if (evt) {
            /*
             * Limit is a number of parent elements that will be traversed in order to verify if event occurred on nested
             * element inside anchor tag, because we want to return url hostname for anchor tag if it is present.
             * This is needed because when user clicks on some element that is nested in anchor tag,
             * we are catching event on this nested element, not on anchor tag itself, therefore we need to traverse
             * parent elements in order to check if event was fired on such nested element.
             * By setting the limit we are making sure that for every click event, only a part of upper DOM structure will be traversed.
             * We do not want to check entire upper DOM tree for every click event for performance reasons.
             * Current limit value is an arbitrary number, that may change if needed.
             */
            var limit = 16;
            var urlHostName = getUrlHostName(evt.target, limit)
            retVal = commonCheckFn(urlHostName, 'PTC.navigation.externalNavigationCheck');
            if (!retVal) {
                if (typeof evt.cancelable !== "boolean" || evt.cancelable) {
                    // The event can be canceled, so we do so.
                    evt.preventDefault();
                }
            }
        } else {
            PTC.navigation.log.debug("PTC.navigation.externalNavigationCheck event not found");
        }
        return retVal;
    };

    /**
     * Checks if the link clicked is an external link. If yes, displays dialog to confirm if user wants to navigate to the
     * external site.
     *
     * @return Returns false if User clicks Cancel on Confirm box. Returns true otherwise.
     */
    PTC.navigation.redirecturl.externalNavigationCheck = function (urlHostName, fn) {

        /* Delayed initialization of logger */
        PTC.navigation.initializeLogger("PTC.navigation");

        var retVal =  commonCheckFn(urlHostName, 'PTC.navigation.redirecturl.externalNavigationCheck');
        if (retVal) {
            fn();
        }

        return retVal;
    };
})();

/**
 * Retrieves domain name from hostname.
 *
 * @param {String} [hostname] Hostname of the url
 * @return Retrieved domain name when hostname is defined. Throws error otherwise
 */
PTC.navigation.getDomainName = function (hostname) {
    if (hostname) {
        var domain = hostname.split(".").slice(-2).join(".");
        return domain;
    } else {
        PTC.navigation.log.error("PTC.navigation.getDomainName Hostname undefined");
    }
};

/**
 * Checks if the page is getting loaded for first time in the respective window. If yes, calls PTC.navigation.externalNavigationCheck
 * on mouse/keyboard/touch click event, to check if the click is made to an external URL
 */
PTC.navigation.attachExternalNavListener = function () {
    if (PTC.navigation.getWindow().initialized !== true) {
        PTC.navigation.getWindow().initialized = true;
        PTC.navigation.getWindow().document.addEventListener("click", PTC.navigation.externalNavigationCheck);
    }
};

/**
 * Async function that initializes i18n messages for PTC.navigation.externalNavigationCheck
 */
PTC.navigation.initializeI18n = function () {

    /*
     * Internal function. Not accessible outside scope of PTC.navigation.initializeI18n.
     * Returns base URL basing on base tag, or if base tag is not available then returns base URL created from
     * window.location.
     */
    var getBaseURL = function () {
        var baseURL;
        var baseTag = document.getElementsByTagName("base")[0];
        if (baseTag !== undefined && baseTag !== null && baseTag.href !== undefined && baseTag.href !== null) {
            baseURL = baseTag.href;
        } else {
            var location = PTC.navigation.getLocation();
            baseURL = location.protocol + "//" + location.host + "/" + location.pathname.split("/")[1];
        }
        if(baseURL.substring(baseURL.length - 1) !== "/") {
            baseURL += "/";
        }
        return baseURL;
    }

    /*
     * Internal function. Not accessible outside scope of PTC.navigation.initializeI18n.
     * Vanilla JavaScript async function for obtaining ResourceBundle value for given key.
     * Function sets value in valueHolderReference[valueKey].
     * @param key - ResourceBundle key e.g. com.ptc.netmarkets.util.utilResource.CONFIRM_EXTERNAL_SITE
     * @param valueHolderReference - existing JavaScript object which will be storing retrieved value
     * @param valueKey - name for key in valueHolderReference to hold retrieved value
     */
    var getResourceBundleKeyValue = function (key, valueHolderReference, valueKey) {
        var xhr = new XMLHttpRequest();
        xhr.open("GET", getBaseURL()
            + "netmarkets/jsp/util/getBundleKey.jsp?key=" + key, true);
        xhr.onload = function (e) {
            if (xhr.readyState === 4) {
                if (xhr.status === 200) {
                    valueHolderReference[valueKey] = xhr.responseText;
                } else {
                    PTC.navigation.log.debug("Error during obtaining translation for "
                        + key + ": " + xhr.statusText);
                }
            }
        };
        xhr.onerror = function (e) {
            PTC.navigation.log.debug("Error during obtaining translation for "
                + key + ": " + xhr.statusText);
        };
        xhr.send(null);
    }

    return getResourceBundleKeyValue("com.ptc.netmarkets.util.utilResource.CONFIRM_EXTERNAL_SITE", PTC.navigation,
        "CONFIRM_EXTERNAL_SITE_MSG");
};

/* We are setting default value for translation in case if obtaining it from server will be not possible */
PTC.navigation.CONFIRM_EXTERNAL_SITE_MSG = "You are navigating to an external site. Click OK to continue.";

/**
 * Attaches listener for click event
 */
PTC.navigation.attachExternalNavListener();

/**
 * Runs initialization of i18n for PTC.navigation.externalNavigationCheck
 */
PTC.navigation.initializeI18n();
