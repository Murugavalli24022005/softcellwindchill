window.getTop = typeof window.getTop === "undefined" ? function() {
    function isTopAccessible() {
        try {
            var temp = window.top.location;
            return true
        } catch (err) {
            return false
        }
    }
    if (typeof isExternalRequest !== "undefined" && isExternalRequest === true)
        return window;
    else if (isTopAccessible() && typeof window.top.PTC !== "undefined")
        return window.top;
    else
        return window
}
: window.getTop;
if (typeof getTop().PTC == "undefined")
    getTop().PTC = {};
if (typeof PTC == "undefined")
    PTC = {};
PTC.htmlCompLog = log4javascript.getLogger("PTC.htmlcomp");
if (typeof PTC.htmlcomp == "undefined") {
    PTC.htmlcomp = {
        closeOrRedirectOptions: {},
        glasspaneIframe: null,
        closeOrRedirect: function(specifiedOptions) {
            PTC.htmlCompLog.debug("PTC.htmlcomp.closeOrRedirect specifiedOptions: ", JSON.stringify(specifiedOptions));
            PTC.htmlCompLog.debug("PTC.htmlcomp.closeOrRedirectOptions: ", JSON.stringify(this.closeOrRedirectOptions));
            var options = {
                cancelAction: false,
                reloadParent: true,
                callLBCallback: false,
                callbackResultObject: {
                    successful: true
                }
            };
            Object.extend(options, specifiedOptions);
            Object.extend(options, this.closeOrRedirectOptions);
            this.closeOrRedirectOptions = {};
            PTC.htmlCompLog.debug("PTC.htmlcomp.closeOrRedirect merged options: ", JSON.stringify(options));
            if (!("ref_url"in this)) {
                this.ref_url = null;
                if ("ref_url"in window)
                    this.ref_url = ref_url
            }
            PTC.htmlCompLog.debug("PTC.htmlcomp.ref_url: ", this.ref_url);
            if (options.cancelAction)
                options.reloadParent = false;
            else {
                var _w = PTC.lightbox.getActivatingWindow();
                if (_w && "refreshPageContent"in _w.PTC.util)
                    if (specifiedOptions && specifiedOptions.reloadParent === true)
                        PTC.htmlCompLog.debug("PTC.htmlcomp.closeOrRedirect: Action explicitly indicated to reload action launching window. Skipping dynamic table content load");
                    else {
                        PTC.htmlCompLog.debug("PTC.htmlcomp.closeOrRedirect: Skipping reloading parent, refreshing just page content");
                        options.reloadParent = false;
                        _w.PTC.util.refreshPageContent()
                    }
                else
                    PTC.htmlCompLog.debug("PTC.htmlcomp.closeOrRedirect: PTC.util.refreshPageContent not found. Dynamic page refresh not done.")
            }
            if (PTC.lightbox != "undefined" && PTC.lightbox.isLightbox(window)) {
                PTC.navigation.closeStillOpenSubWindows(window);
                if (options.callLBCallback)
                    if (PTC.lightbox.getActivatingWindow().callback) {
                        PTC.htmlCompLog.debug("Calling specified callback function before lightbox deactivate");
                        PTC.lightbox.getActivatingWindow().callback(options.callbackResultObject)
                    }
                PTC.lightbox.deactivate(options)
            } else if (getTop() != null && getTop().opener && isLaunchedFromSameBase()) {
                if (options.reloadParent)
                    if (options.refreshPageContent === true && "refreshPageContent"in getTop().opener.PTC.util)
                        getTop().opener.PTC.util.refreshPageContent();
                    else
                        refreshOpenerOnly();
                if ("closeStillOpenSubWindows"in PTC.navigation)
                    PTC.navigation.closeStillOpenSubWindows(window);
                else
                    PTC.htmlCompLog.debug("PTC.htmlcomp.closeOrRedirect: PTC.navigation.closeStillOpenSubWindows not defined?");
                wfWindowClose()
            } else if (this.ref_url != null && this.ref_url.length > 0) {
                PTC.htmlCompLog.debug("Forwarding to referer URL: ", this.ref_url);
                getWindow().PTC.navigation.loadContent(this.ref_url)
            } else
                PTC.htmlCompLog.warn("Can't redirect or close window")
        },
        cancelClicked: function() {
            this.closeOrRedirect({
                cancelAction: true
            })
        }
    };
    Ext.apply(PTC.htmlcomp, new Ext.util.Observable);
    PTC.htmlcomp.addEvents("afterAllElementsRendered");
    PTC.htmlcomp.on("afterAllElementsRendered", function() {
        if (typeof unmaskPage == "function") {
            unmaskPage.defer(1);
            PTC.htmlCompLog.debug("afterAllElementsRendered handler called to unmask page")
        }
    });
    function fireCadxAfterRender(incrementalRows) {
        if (PTC.htmlcomp.isCadxUIComponentsReady()) {
            PTC.htmlCompLog.debug("fireCadxAfterRender: Firing afterAllElementsRendered event");
            PTC.onReady(function() {
                PTC.htmlcomp.fireEvent("afterAllElementsRendered", incrementalRows)
            });
            if (PTC.htmlcomp && PTC.htmlcomp.startStatusChecks)
                PTC.onReady(PTC.htmlcomp.startStatusChecks)
        } else
            PTC.htmlCompLog.debug("fireCadxAfterRender: afterAllElementsRendered event not fired as isCadxComponentsReady is false");
        PTC.htmlcomp.FBA.addIFrameListener()
    }
    PTC.htmlcomp.setCloseFunc = function() {
        if (typeof CloseOrRedirect == "undefined")
            CloseOrRedirect = function(options) {
                PTC.htmlcomp.closeOrRedirect(options)
            }
            ;
        else
            PTC.htmlCompLog.warn("This page does not use generic PTC.htmlcomp.closeOrRedirect function from htmlcomp.js . Use it to avoid code duplication.")
    }
    ;
    if (typeof Event != "undefined" && typeof Event.observe != "undefined")
        Event.observe(document, "dom:loaded", PTC.htmlcomp.setCloseFunc);
    PTC.htmlcomp.setCancelFunc = function() {
        if (typeof cancelClicked == "undefined")
            cancelClicked = function(options) {
                PTC.htmlcomp.cancelClicked(options)
            }
            ;
        else
            PTC.htmlCompLog.warn("This page does not use generic cancelClicked() function from htmlcomp.js . Try to use generic cancelClicked() to avoid code duplication.")
    }
    ;
    if (typeof Event != "undefined" && typeof Event.observe != "undefined")
        Event.observe(document, "dom:loaded", PTC.htmlcomp.setCancelFunc)
}
function Map() {
    this.map = new Object;
    if (arguments != null && arguments.length > 0)
        for (var i = 0; i < arguments.length; i = i + 1) {
            var key = arguments[i];
            var value = arguments[i + 1];
            this.put(key, value)
        }
}
Map.prototype = {
    get: function(key) {
        return this.map[key]
    },
    put: function(key, value) {
        this.map[key] = value
    },
    keySet: function() {
        var keys = new Array;
        var k = 0;
        for (var key in this.map)
            if (this.map.hasOwnProperty(key))
                keys[k++] = key;
        return k > 0 ? keys : null
    },
    values: function() {
        var values = new Array;
        var k = 0;
        for (var key in this.map)
            if (this.map.hasOwnProperty(key))
                values[k++] = this.map[key];
        return k > 0 ? values : null
    },
    containsKey: function(key) {
        return this.map.hasOwnProperty(key)
    },
    remove: function(key) {
        if (this.containsKey(key))
            delete this.map[key]
    },
    toString: function() {
        var str = "";
        var notFirst = false;
        for (var key in this.map)
            if (this.map.hasOwnProperty(key)) {
                if (notFirst)
                    str += ",";
                else
                    notFirst = true;
                str += key + "=" + this.map[key]
            }
        return str
    }
};
function Set() {
    this.map = new Object;
    if (arguments != null && arguments.length > 0)
        for (var i = 0; i < arguments.length; i++) {
            var key = arguments[i];
            this.add(key)
        }
}
Set.prototype = {
    add: function(key) {
        this.map[key] = true
    },
    contains: function(key) {
        return this.map[key] != null ? true : false
    },
    keySet: function() {
        var keys = new Array;
        var k = 0;
        for (var key in this.map)
            if (this.map.hasOwnProperty(key))
                keys[k++] = key;
        return k > 0 ? keys : null
    },
    remove: function(key) {
        if (this.contains(key))
            delete this.map[key]
    },
    addAll: function(keys) {
        if (keys != null && keys.length > 0)
            for (var i = 0; i < keys.length; i++) {
                var key = keys[i];
                this.add(key)
            }
    }
};
function HashList() {
    this.list = new Array;
    this.count = 0;
    this.map = new Object
}
HashList.prototype = {
    add: function(item) {
        this.list[this.count++] = item;
        this.map[item] = true
    },
    contains: function(item) {
        return this.map[item] != null ? true : false
    },
    addAll: function(listOfItems) {
        if (listOfItems != null && listOfItems.length > 0)
            for (var i = 0; i < listOfItems.length; i++) {
                var item = listOfItems[i];
                this.add(item)
            }
    },
    remove: function(item) {
        for (var i = this.count - 1; i >= 0; i--)
            if (this.list[i] == item) {
                this.list.splice(i, 1);
                this.count--;
                break
            }
        delete this.map[item]
    }
};
PTC.htmlcomp.showingProgressBarForActionId = new HashList;
PTC.htmlcomp.actionIdProgressBarMap = new Map;
function showProgressBar(actionID) {
    var taskDiv = document.getElementById("TaskProgressDiv");
    if (taskDiv == null)
        taskDiv = parent.document.getElementById("TaskProgressDiv");
    if (taskDiv != null) {
        closeProcessingPopup();
        PTC.htmlcomp.showingProgressBarForActionId.add(actionID);
        var progressbar = new PTC.Progressbar("TaskProgressDiv");
        PTC.htmlcomp.actionIdProgressBarMap.put(actionID, progressbar);
        updateProgressBar(progressbar, actionID)
    }
}
function hideProgressBar(actionID) {
    if (PTC.htmlcomp.showingProgressBarForActionId.contains(actionID)) {
        PTC.htmlcomp.showingProgressBarForActionId.remove(actionID);
        PTC.htmlcomp.actionIdPercentageMap.remove(actionID);
        PTC.htmlcomp.actionIdStepNumberMap.remove(actionID);
        var progressBar = PTC.htmlcomp.actionIdProgressBarMap.get(actionID);
        if (progressBar) {
            progressBar.remove();
            PTC.htmlcomp.actionIdProgressBarMap.remove(actionID)
        }
    }
}
PTC.htmlcomp.progressbar = {};
PTC.htmlcomp.progressbar.timeoutToCheck = 0;
PTC.htmlcomp.progressbar.Initial_Timeout_To_Check = 50;
PTC.htmlcomp.progressbar.Timeout_Cap_To_Check = 800;
function initializeForProgressBar() {
    getTop().actionID = 0;
    PTC.htmlcomp.progressbar.timeoutToCheck = PTC.htmlcomp.progressbar.Initial_Timeout_To_Check;
    PTC.htmlCompLog.debug("initializeForProgressBar() - timeout = " + PTC.htmlcomp.progressbar.timeoutToCheck)
}
function checkAndShowProgessBar() {
    if (!PTC.htmlcomp.progressbar.timeoutToCheck)
        return;
    if (getTop().actionID != 0) {
        if (!isWfTrlReplay()) {
            PTC.htmlCompLog.debug("checkAndShowProgessBar() - call showProgressBar(" + getTop().actionID + ")");
            showProgressBar(getTop().actionID)
        }
    } else {
        PTC.htmlcomp.progressbar.timeoutToCheck = 2 * PTC.htmlcomp.progressbar.timeoutToCheck;
        if (PTC.htmlcomp.progressbar.timeoutToCheck > PTC.htmlcomp.progressbar.Timeout_Cap_To_Check)
            PTC.htmlcomp.progressbar.timeoutToCheck = PTC.htmlcomp.progressbar.Timeout_Cap_To_Check;
        setTimeout("checkAndShowProgessBar()", PTC.htmlcomp.progressbar.timeoutToCheck)
    }
}
function checkAndHideProgessBar() {
    PTC.htmlcomp.progressbar.timeoutToCheck = 0;
    PTC.htmlCompLog.debug("checkAndHideProgessBar() - timeout = " + PTC.htmlcomp.progressbar.timeoutToCheck);
    PTC.htmlCompLog.debug("checkAndHideProgessBar() - call hideProgressBar((" + getTop().actionID + ")");
    hideProgressBar(getTop().actionID)
}
var ProgressObject = function(currentStepLabel, currentStepLabelValue, currentStep, currentStepValue, totalSteps, totalStepsValue, progressPercentage, progressPercentageValue) {
    this.currentStepLabel = currentStepLabelValue;
    this.currentStep = currentStepValue;
    this.totalSteps = totalStepsValue;
    this.progressPercentage = progressPercentageValue
};
PTC.htmlcomp.progressbar.bridgeCall = {};
PTC.htmlcomp.progressbar.bridgeCall.PROGRESS_BRIDGE_CMD = "GetProgressForJSCB";
PTC.htmlcomp.progressbar.bridgeCall.DATA_ATTRIBUTES = ["currentStep", "totalSteps", "currentStepLabel", "progressPercentage"];
PTC.htmlcomp.progressbar.bridgeCall.DATA_DESC_VALUE = ["ActionProgressID"];
PTC.htmlcomp.progressbar.bridgeCall.JS_OBJECT_NAME = "ProgressObject";
var header = {
    cmdName: PTC.htmlcomp.progressbar.bridgeCall.PROGRESS_BRIDGE_CMD,
    isEncoded: false,
    requestType: "gatherData",
    dateCodeValidity: {
        from: 2902010430
    },
    ignoreIfNotImplemented: true,
    isSynchronous: true,
    preBridgeCBHandler: null,
    postBridgeCBHandler: null,
    outputFormat: {
        isInParentContext: true,
        sendOnlyValues: false,
        JSObjectName: PTC.htmlcomp.progressbar.bridgeCall.JS_OBJECT_NAME
    }
};
function getProgressForJSCB(actionID) {
    PTC.htmlCompLog.debug("Call getProgressForJSCB(actionID)");
    var result = null;
    var reqConfig = {
        onSuccess: function(response) {
            PTC.htmlCompLog.debug("JSONB_GetProgressForJSCB call succeeded.");
            if (typeof response.GetProgressForJSCBResult !== "undefined" && response.GetProgressForJSCBResult != null) {
                result = response.GetProgressForJSCBResult;
                PTC.htmlCompLog.info("Return value from JSONB_GetProgressForJSCB call - response.GetWSActivePrimaryStatusResult: ", result);
                if (typeof result.CurrentStep == "undefined" || typeof result.TotalSteps == "undefined" || typeof result.CurrentStepLabel == "undefined" || typeof result.ProgressPercentage == "undefined")
                    PTC.htmlCompLog.error("CurrentStep or TotalSteps or CurrentStepLabel or ProgressPercentage is missing in GetProgressForJSCBResult!")
            } else
                PTC.htmlCompLog.error("JSONB_GetProgressForJSCB call does not return GetProgressForJSCBResult!")
        },
        onFailure: function(resultCode, resultCodeText) {
            PTC.htmlCompLog.error("JSONB_GetProgressForJSCB call failed! resultCode: " + resultCode + ", result text: " + resultCodeText)
        },
        asynchronous: false
    };
    var paramsObj = {
        ActionID: actionID
    };
    PTC.htmlCompLog.debug("JSONB_GetProgressForJSCB call starts");
    new PTC.JSBridge.Request("JSONB_GetProgressForJSCB",paramsObj,reqConfig);
    PTC.htmlCompLog.debug("JSONB_GetProgressForJSCB call exits");
    return result
}
function updateProgressBar(progressbarParam, actionID) {
    if (!PTC.htmlcomp.showingProgressBarForActionId.contains(actionID))
        return;
    var result = getProgressForJSCB(actionID);
    if (result !== null) {
        var currentStep = result.CurrentStep;
        var totalSteps = result.TotalSteps;
        var currentStepLabel = result.CurrentStepLabel;
        var progressPercentage = result.ProgressPercentage;
        PTC.htmlCompLog.info("result.CurrentStep:" + currentStep + "  result.TotalSteps:" + totalSteps + "  result.CurrentStepLabel:" + currentStepLabel + "  result.ProgressPercentage:" + progressPercentage);
        if (!!localizedActionsMap && localizedActionsMap.containsKey(currentStepLabel))
            currentStepLabel = localizedActionsMap.get(currentStepLabel);
        var displayStepLabel = "";
        if (totalSteps == 1) {
            displayStepLabel = bundleHandler.get("com.ptc.core.htmlcomp.htmlcompResource.SINGLE_STEP_LABEL");
            displayStepLabel = displayStepLabel.replace("{0}", currentStepLabel)
        } else {
            displayStepLabel = bundleHandler.get("com.ptc.core.htmlcomp.htmlcompResource.STEP_LABEL");
            displayStepLabel = displayStepLabel.replace("{0}", currentStep);
            displayStepLabel = displayStepLabel.replace("{1}", totalSteps);
            displayStepLabel = displayStepLabel.replace("{2}", currentStepLabel)
        }
        progressbarParam.update(displayStepLabel, progressPercentage)
    }
    var refreshDelay = getRefreshDelay(actionID, progressPercentage, currentStep);
    setTimeout(function() {
        updateProgressBar(progressbarParam, actionID)
    }, refreshDelay)
}
PTC.htmlcomp.MIN_REFRESH_RATE = 125;
PTC.htmlcomp.MAX_REFRESH_RATE = 1E3;
PTC.htmlcomp.DEFAULT_REFRESH_RATE = 250;
PTC.htmlcomp.refreshRate = PTC.htmlcomp.DEFAULT_REFRESH_RATE;
PTC.htmlcomp.actionIdPercentageMap = new Map;
PTC.htmlcomp.actionIdStepNumberMap = new Map;
function getRefreshDelay(actionID, currentProgressPercentage, currentStep) {
    if (PTC.htmlcomp.actionIdStepNumberMap.containsKey(actionID)) {
        var previousStepNumber = PTC.htmlcomp.actionIdStepNumberMap.get(actionID);
        if (previousStepNumber != currentStep) {
            PTC.htmlcomp.actionIdPercentageMap.remove(actionID);
            PTC.htmlcomp.actionIdStepNumberMap.put(actionID, currentStep);
            PTC.htmlcomp.refreshRate = PTC.htmlcomp.DEFAULT_REFRESH_RATE
        }
    } else {
        PTC.htmlcomp.actionIdStepNumberMap.put(actionID, currentStep);
        PTC.htmlcomp.refreshRate = PTC.htmlcomp.DEFAULT_REFRESH_RATE
    }
    if (PTC.htmlcomp.actionIdPercentageMap.containsKey(actionID)) {
        var previousPercentage = PTC.htmlcomp.actionIdPercentageMap.get(actionID);
        var percentage_diff = currentProgressPercentage - previousPercentage;
        if (percentage_diff <= 0) {
            PTC.htmlCompLog.info("no progress, cutting down refresh frequency by double");
            PTC.htmlcomp.refreshRate *= 2
        } else if (percentage_diff > 10) {
            PTC.htmlCompLog.info("too much progress, raising refresh frequency by double");
            PTC.htmlcomp.refreshRate = PTC.htmlcomp.refreshRate / 2
        }
        if (PTC.htmlcomp.refreshRate < PTC.htmlcomp.MIN_REFRESH_RATE) {
            PTC.htmlCompLog.info("refresh rate too small, setting to minimal allowed");
            PTC.htmlcomp.refreshRate = PTC.htmlcomp.MIN_REFRESH_RATE
        } else if (PTC.htmlcomp.refreshRate > PTC.htmlcomp.MAX_REFRESH_RATE) {
            PTC.htmlCompLog.info("refresh delay too big, setting to maximal allowed");
            PTC.htmlcomp.refreshRate = PTC.htmlcomp.MAX_REFRESH_RATE
        }
    }
    PTC.htmlcomp.actionIdPercentageMap.put(actionID, currentProgressPercentage);
    return PTC.htmlcomp.refreshRate
}
function htmlcompSizeToContent() {
    if (parent != self && parent == top) {
        var tpIFrame = parent.document.getElementById("the_tpIFrame");
        if (tpIFrame != null)
            sizeToContent(tpIFrame, 600)
    }
}
function showMainDivPage(visible, displayProcessingPopup) {
    var taskDiv = document.getElementById("TaskProgressDiv");
    if (taskDiv == null)
        taskDiv = parent.document.getElementById("TaskProgressDiv");
    if (taskDiv != null)
        showOverlappingDiv2(taskDiv, !visible, displayProcessingPopup)
}
function hideTopLevelBodyElements() {
    var topels = document.body.childNodes;
    if (topels.length == 1 && topels[0].id == "mainform")
        topels = topels[0].childNodes;
    var elmCurrentDispStyle = null;
    for (var i = 0, l = topels.length; i < l; i++) {
        var elem = topels[i];
        if (elem.nodeType == 1 && (elem.offsetWidth > 0 || typeof elem.isHiddenByFramework != "undefined" && elem.isHiddenByFramework) && elem.tagName != "SCRIPT" && elem.className != "ext-shim") {
            elmCurrentDispStyle = elem.style.display;
            if (typeof elmCurrentDispStyle != "undefined" && elmCurrentDispStyle != "" && elmCurrentDispStyle != "none")
                elem.oldDisplayStyle = elmCurrentDispStyle;
            elem.style.display = "none";
            elem.isHiddenByFramework = true
        }
    }
}
function showTopLevelBodyElements() {
    var topels = document.body.childNodes;
    if (topels.length == 1 && topels[0].id == "mainform")
        topels = topels[0].childNodes;
    var elmOldDisplayStyle = null;
    for (var i = 0, l = topels.length; i < l; i++) {
        var elem = topels[i];
        if (elem.className == "x-shadow" || elem.className == "x-ie-shadow")
            continue;
        if (typeof elem.isHiddenByFramework != "undefined" && elem.isHiddenByFramework) {
            elmOldDisplayStyle = elem.oldDisplayStyle;
            if (typeof elmOldDisplayStyle != "undefined" && elmOldDisplayStyle != "none")
                elem.style.display = elmOldDisplayStyle;
            else
                elem.style.display = "";
            elem.isHiddenByFramework = false
        }
    }
}
function showOverlappingDiv2(odiv, visible, displayProcessingPopup) {
    if (odiv != null)
        if (visible) {
            hideTopLevelBodyElements();
            odiv.style.display = "";
            if (typeof displayProcessingPopup == "undefined" || displayProcessingPopup)
                showProcessingPopup()
        } else {
            odiv.style.display = "none";
            closeProcessingPopup();
            showTopLevelBodyElements()
        }
}
function showOverlappingDiv(odiv, visible) {
    if (odiv != null) {
        var iframe_ie = null;
        if (Ext.isIE)
            iframe_ie = parent.document.getElementById(odiv.id + "IE");
        if (visible) {
            var s = getOverlappingDivSize();
            odiv.style.width = s.ww + "px";
            odiv.style.height = s.wh + "px";
            if (iframe_ie != null) {
                iframe_ie.style.width = s.ww + "px";
                iframe_ie.style.height = s.wh + "px";
                iframe_ie.style.display = ""
            }
            odiv.style.display = ""
        } else {
            if (iframe_ie != null)
                iframe_ie.style.display = "none";
            odiv.style.display = "none"
        }
    }
}
function getOverlappingDivSize() {
    var s = new Object;
    s.ww = document.body.scrollWidth;
    s.wh = document.body.scrollHeight;
    return s
}
function showProcessingPopup() {
    var html = "<div>" + processing_label + "</DIV>";
    if (!isWfTrlReplay())
        html += '<DIV><IMG src="com/ptc/core/htmlcomp/images/animation_progress.gif"></IMG></DIV>';
    var popupDef = new PopupDef("processing_task");
    popupDef.backgroundColor = null;
    popupDef.showClose = false;
    popupDef.showBorder = false;
    popupDef.draggable = false;
    popupDef.alwaysVisible = false;
    var popup = createPopup(popupDef, html);
    showPopupInCenter(popup)
}
function closeProcessingPopup() {
    closeDynPopup("processing_task")
}
function setRetryForm(retryForm) {
    var retryDiv = document.getElementById("RetryTaskDiv");
    if (retryDiv === null) {
        PTC.htmlCompLog.debug("setRetryForm: RetryTaskDiv is not present in action page? Creating it dynamically for retry to work.");
        retryDiv = PTC.htmlcomp.createRetryTaskDiv()
    }
    while (retryDiv.hasChildNodes())
        retryDiv.removeChild(retryDiv.firstChild);
    var newForm = document.createElement("FORM");
    newForm.setAttribute("name", "mainPageRetryForm");
    newForm.setAttribute("method", "POST");
    if (retryForm.elements != null && retryForm.elements.length > 0) {
        var elementLength = retryForm.elements.length;
        for (var i = 0; i < elementLength; i++) {
            var element = retryForm.elements[i];
            appendFormHiddenInput(newForm, element.name, element.value)
        }
    }
    retryDiv.appendChild(newForm);
    return newForm
}
PTC.htmlcomp.createRetryTaskDiv = function() {
    var retryTaskDiv = document.createElement("div");
    retryTaskDiv.id = "RetryTaskDiv";
    retryTaskDiv.style.display = "none";
    retryTaskDiv.style.visibility = "hidden";
    return document.body.appendChild(retryTaskDiv)
}
;
var dom_class_attr = navigator.appName.indexOf("Microsoft") != -1 ? "className" : "class";
function htmlcompEnableButton(id) {
    var b = document.getElementById(id);
    if (b != null) {
        b.setAttribute(dom_class_attr, "enabledBtn");
        b.removeAttribute("disabled")
    }
}
function htmlcompDisableButton(id) {
    var b = document.getElementById(id);
    if (b != null) {
        b.setAttribute("disabled", "true");
        b.setAttribute(dom_class_attr, "disabledBtn")
    }
}
PTC.htmlcomp.message = {
    messages: [],
    renderAllMessagesThenClear: false,
    renderLastMessage: function() {
        if (this.messages.length > 0 && !(this.messages[this.messages.length - 1]instanceof empty_message)) {
            var messageType = getMessageTypeString(this.messages[this.messages.length - 1].type);
            var msg = {
                MessageTitle: bundleHandler.get("com.ptc.core.htmlcomp.htmlcompResource." + messageType),
                MessageType: messageType,
                Messages: [this.messages[this.messages.length - 1].message]
            };
            PTC.messaging.showInlineMessage([msg])
        }
    },
    setRenderAllMessagesThenClear: function(renderAllAndClear) {
        this.renderAllMessagesThenClear = renderAllAndClear
    },
    resetMessages: function() {
        if (this.messages.length > 0)
            this.messages.splice(0, this.messages.length);
        this.setRenderAllMessagesThenClear(false)
    },
    getSeverestMessageType: function(messages) {
        var type = MessageType.info;
        if (messages && messages.length > 0) {
            var l = messages.length;
            for (var i = 0; i < l; i++) {
                var message = messages[i];
                if (message.type == MessageType.fatal)
                    return MessageType.fatal;
                else if (message.type == MessageType.error)
                    type = MessageType.error;
                else if (message.type == MessageType.warning && type == MessageType.info)
                    type = MessageType.warning
            }
        }
        return type
    },
    getMessages: function() {
        return this.messages
    }
};
function addMessage(msg, msgType) {
    addMessageToList(msg, msgType);
    PTC.htmlcomp.message.setRenderAllMessagesThenClear(false);
    renderMessages()
}
function addMessageToList(msg, msgType) {
    var htmlcompMessages = PTC.htmlcomp.message.messages;
    if (htmlcompMessages[htmlcompMessages.length - 1]instanceof empty_message)
        htmlcompMessages.splice(htmlcompMessages.length - 1, 1);
    htmlcompMessages[htmlcompMessages.length] = new message_class(msg,msgType)
}
function renderMessages() {
    var htmlcompMessages = PTC.htmlcomp.message.messages;
    if (htmlcompMessages.length > 0 && !(htmlcompMessages[htmlcompMessages.length - 1]instanceof empty_message))
        if (PTC.htmlcomp.message.renderAllMessagesThenClear) {
            if (htmlcompMessages.length > 1) {
                var length = htmlcompMessages.length;
                var msgs = new Array;
                var messageType;
                for (var i = 0; i < length; i++) {
                    var message = htmlcompMessages[i];
                    messageType = getMessageTypeString(message.type);
                    msgs.push("<BR>" + bundleHandler.get("com.ptc.core.htmlcomp.htmlcompResource." + messageType) + ": " + message.message)
                }
                messageType = getMessageTypeString(PTC.htmlcomp.message.getSeverestMessageType(htmlcompMessages));
                var msg = {
                    MessageTitle: bundleHandler.get("com.ptc.core.htmlcomp.htmlcompResource." + messageType),
                    MessageType: messageType,
                    Messages: [msgs]
                };
                PTC.messaging.showInlineMessage([msg])
            } else
                PTC.htmlcomp.message.renderLastMessage();
            PTC.htmlcomp.message.resetMessages()
        } else
            PTC.htmlcomp.message.renderLastMessage()
}
function hideMessages() {
    var htmlcompMessages = PTC.htmlcomp.message.messages;
    if (htmlcompMessages.length > 0 && htmlcompMessages[htmlcompMessages.length - 1]instanceof empty_message)
        return;
    htmlcompMessages[htmlcompMessages.length] = new empty_message;
    renderMessages()
}
function showMessages() {
    var htmlcompMessages = PTC.htmlcomp.message.messages;
    if (htmlcompMessages.length > 0 && htmlcompMessages[htmlcompMessages.length - 1]instanceof empty_message)
        htmlcompMessages.splice(htmlcompMessages.length - 1, 1);
    renderMessages()
}
function empty_message() {}
function setMessage(msg, msgType) {
    addMessage(msg, msgType)
}
function getMessageTypeString(msgType) {
    var msgImageSrc = msgType;
    if (msgType != null)
        if (msgType == MessageType.fatal)
            msgImageSrc = "FATAL";
        else if (msgType == MessageType.error)
            msgImageSrc = "FAILURE";
        else if (msgType == MessageType.warning)
            msgImageSrc = "WARNING";
        else if (msgType == MessageType.info)
            msgImageSrc = "INFO";
    return msgImageSrc
}
function getMessageTypeInteger(msgTypeString) {
    var msgInt = MessageType.info;
    if (msgTypeString != null)
        if (msgTypeString == "FATAL")
            msgInt = MessageType.fatal;
        else if (msgTypeString == "FAILURE")
            msgInt = MessageType.error;
        else if (msgTypeString == "WARNING")
            msgInt = MessageType.warning;
        else if (msgTypeString == "INFO")
            msgInt = MessageType.info;
    return msgInt
}
function renderMessagesFromJSON(messagesJson) {
    if (messagesJson !== "undefined" && messagesJson !== "") {
        var messageInfos = JSON.parse(messagesJson);
        for (var messageType in messageInfos)
            if (messageInfos.hasOwnProperty(messageType)) {
                var messages = messageInfos[messageType];
                var msgInt = getMessageTypeInteger(messageType);
                if (messages !== "undefined" && messages.length > 0)
                    for (var i = 0; i < messages.length; i++)
                        addMessageToList(messages[i], msgInt)
            }
        PTC.htmlcomp.message.setRenderAllMessagesThenClear(true);
        renderMessages()
    }
}
function showMessageComponent() {
    var messageDiv = document.getElementById("MessageComponent");
    messageDiv.style.display = ""
}
function sizeToPageWidth(elementId) {
    var element = document.getElementById(elementId);
    if (element != null)
        element.style.width = PTC.browser.getWindowWidth() + "px";
    else
        throw "element id passed in does not correspondent to a valid element: " + elementId;
}
function displayMessagesCollectedFromAction(messages) {
    if (messages.length > 0) {
        var strs = messages.split(";$#");
        for (var i = 0; i < strs.length; i++) {
            var lines = strs[i].split("^#@");
            var messWithLineFeeds = "";
            for (var j = 0; j < lines.length; j++)
                messWithLineFeeds = messWithLineFeeds + lines[j] + "\n";
            wfalert(messWithLineFeeds)
        }
    }
}
function isLaunchedFromSameBase() {
    var currentWindowBaseUrl = getBaseUrl(top);
    if (currentWindowBaseUrl == null)
        return true;
    var openerBaseUrl = getBaseUrl(getTop().opener);
    if (openerBaseUrl != null)
        openerBaseUrl = openerBaseUrl.toLowerCase();
    if (currentWindowBaseUrl != null)
        currentWindowBaseUrl = currentWindowBaseUrl.toLowerCase();
    PTC.htmlCompLog.debug("PTC.htmlcomp.isLaunchedFromSameBase currentWindowBaseUrl return: ", JSON.stringify(currentWindowBaseUrl));
    PTC.htmlCompLog.debug("PTC.htmlcomp.isLaunchedFromSameBase openerBaseUrl return ", JSON.stringify(openerBaseUrl));
    return currentWindowBaseUrl === openerBaseUrl
}
function getBaseUrl(windowHandle) {
    try {
        var baseElems = windowHandle.document.getElementsByTagName("base");
        if (typeof baseElems != "undefined" && baseElems != null && baseElems.length > 0) {
            PTC.htmlCompLog.debug("PTC.htmlcomp.getBaseUrl href: ", JSON.stringify(baseElems.item(0).getAttribute("href")));
            return baseElems.item(0).getAttribute("href")
        }
    } catch (e) {}
    return null
}
var skipItemsList = "";
var skipItemsListArray = new Array;
var GLASS_PANE_ID = "glassPaneDivId";
function maskWholePage() {
    if (document) {
        var node = null;
        if (node = Ext.get(GLASS_PANE_ID))
            node.show();
        else {
            node = document.createElement("DIV");
            node.id = GLASS_PANE_ID;
            node.style.width = "100%";
            node.style.height = "100%";
            if (PTC.isOldGecko())
                node.className = "controls-disabled-unix-browser contentloading";
            else
                node.className = "controls-disabled contentloading";
            PTC.htmlCompLog.debug("maskWholePage() : node.classname is ", node.classname);
            document.body.appendChild(node)
        }
    }
}
function unmaskWholePage() {
    Ext.removeNode(Ext.getDom(GLASS_PANE_ID))
}
var maskPage, unmaskPage;
function branchMaskingfunctions() {
    if (!PTC.lightbox.isLightbox(self)) {
        maskPage = maskWholePage;
        unmaskPage = unmaskWholePage;
        maskPage()
    } else {
        maskPage = PTC.lightbox.masklightbox.createDelegate(PTC.lightbox);
        unmaskPage = PTC.lightbox.unmasklightbox.createDelegate(PTC.lightbox)
    }
}
function enableControls() {
    PTC.htmlCompLog.debug("enableControls - Hide glass pane iframe so that controls are enabled");
    if (timerControl) {
        clearInterval(timerControl);
        timerControl = null
    }
    var glasspaneIframe = document.getElementById(GLASS_PANE_ID + "IFRAME");
    if (glasspaneIframe) {
        glasspaneIframe.style.zIndex = -100;
        glasspaneIframe.style.display = "none"
    }
    removeGlassPaneAdjustListeners();
    var arrSkipItemsList = new Array;
    var strSkipItemsList = skipItemsList;
    if (strSkipItemsList != null && strSkipItemsList != "")
        arrSkipItemsList = strSkipItemsList.split(",");
    for (var i = 0; i < arrSkipItemsList.length; i++) {
        var skipItem = $(arrSkipItemsList[i]);
        if (skipItem && typeof skipItem != "undefined") {
            if (skipItem.zIndex_old && typeof skipItem.zIndex_old != "undefined")
                skipItem.style.zIndex = skipItem.zIndex_old;
            else
                skipItem.style.zIndex = 0;
            if (skipItem.position_old && typeof skipItem.position_old != "undefined")
                skipItem.style.position = skipItem.position_old;
            else
                skipItem.style.position = "static"
        }
    }
    skipItemsList = "";
    skipItemsListArray = null
}
function removeGlassPaneAdjustListeners() {
    PTC.htmlCompLog.debug("removeGlassPaneAdjustListeners - Removing glass pane adjusting event listeners");
    Ext.EventManager.removeResizeListener(resetGlassPaneForResize, this);
    Ext.EventManager.un(window, "scroll", resetGlassPaneForScroll, this);
    Ext.EventManager.un(window.document, "mousewheel", resetGlassPaneForScroll, this)
}
function scanSkippedItems() {
    var len = 0;
    if (skipItemsListArray)
        len = skipItemsListArray.length;
    if (len == 0) {
        clearInterval(timerControl);
        timerControl = null;
        return
    }
    var glasspaneDiv = document.getElementById(GLASS_PANE_ID + "IFRAME");
    if (!glasspaneDiv)
        return;
    for (var i = 0; i < len; ++i) {
        var skipItem = document.getElementById(skipItemsListArray[i]);
        if (skipItem && typeof skipItem != "undefined") {
            skipItem.position_old = skipItem.style.position;
            skipItem.zIndex_old = skipItem.style.zindex;
            skipItem.style.zIndex = glasspaneDiv.style.zIndex + 1;
            skipItem.style.position = "relative";
            skipItemsListArray = skipItemsListArray.slice(0, i).concat(skipItemsListArray.slice(i + 1, len));
            i--;
            len--
        }
    }
}
function resetGlassPaneForScroll(e) {
    if (typeof document === "undefined")
        return;
    if (document == null)
        return;
    var glasspaneIframe = getGlasspaneIframe();
    if (!glasspaneIframe)
        return;
    glasspaneIframe.style.left = PTC.browser.getScrollX() + "px";
    glasspaneIframe.style.top = PTC.browser.getScrollY() + "px"
}
function resetGlassPaneForResize(e) {
    if (typeof document === "undefined")
        return;
    if (document == null)
        return;
    var glasspaneIframe = getGlasspaneIframe();
    if (!glasspaneIframe)
        return;
    glasspaneIframe.style.height = PTC.browser.getWindowHeight() + 20 + "px";
    glasspaneIframe.style.width = PTC.browser.getWindowWidth() + 20 + "px"
}
function getGlasspaneIframe() {
    var glasspaneIframe = null;
    if (PTC.htmlcomp.glasspaneIframe)
        glasspaneIframe = PTC.htmlcomp.glasspaneIframe;
    else
        glasspaneIframe = document.getElementById(GLASS_PANE_ID + "IFRAME");
    return glasspaneIframe
}
var timerControl = null;
function disableControls(strSkipItemsList) {
    PTC.htmlCompLog.debug("disableControls: enable glass pane iframe so as to disable controls");
    skipItemsList = strSkipItemsList;
    if (strSkipItemsList && strSkipItemsList != "")
        skipItemsListArray = strSkipItemsList.split(",");
    createGlassPane(GLASS_PANE_ID);
    resetGlassPaneForResize();
    resetGlassPaneForScroll();
    enableGlassPaneAdjustListeners();
    if (!timerControl)
        timerControl = setInterval("scanSkippedItems()", 100)
}
function enableGlassPaneAdjustListeners() {
    PTC.htmlCompLog.debug("enableGlassPaneAdjustListeners - Attaching glass pane adjusting event listeners");
    Ext.EventManager.onWindowResize(resetGlassPaneForResize, this, {
        buffer: 1E3
    });
    Ext.EventManager.on(window, "scroll", resetGlassPaneForScroll, this, {
        buffer: 1E3
    });
    Ext.EventManager.on(window.document, "mousewheel", resetGlassPaneForScroll, this, {
        buffer: 1E3
    })
}
function doNothing() {
    return true
}
function createGlassPane(glassPaneId) {
    var glassPaneIframe = document.getElementById(GLASS_PANE_ID + "IFRAME");
    if (glassPaneIframe) {
        glassPaneIframe.style.display = "block";
        glassPaneIframe.style.zIndex = 90;
        return
    }
    var opacity = 40;
    var glassPaneIframe = document.createElement("IFRAME");
    glassPaneIframe.id = glassPaneId + "IFRAME";
    glassPaneIframe.style.display = "block";
    glassPaneIframe.style.position = "absolute";
    glassPaneIframe.setAttribute("src", "templates/htmlcomp/Empty.html");
    glassPaneIframe.style.background = " url('com/ptc/core/htmlcomp/images/in_progress.gif') rgb(231, 233, 224) fixed no-repeat";
    glassPaneIframe.style.backgroundPosition = "50% 50%";
    glassPaneIframe.style.width = "100%";
    glassPaneIframe.style.height = "100%";
    glassPaneIframe.style.opacity = opacity / 100;
    Ext.isIE ? (glassPaneIframe.style.filter = "alpha(opacity=" + opacity + ")") : (glassPaneIframe.style.MozOpacity = opacity / 100);
    glassPaneIframe.style.zIndex = 90;
    glassPaneIframe.style.left = "0px";
    glassPaneIframe.style.top = "0px";
    PTC.htmlcomp.glassPaneIframe = document.body.appendChild(glassPaneIframe)
}
var iframe_resp_checker = null;
var gIframeId = "";
var gMsg = "";
function startIFrameChecker(iframeId, msg) {
    createIFrameMarker(iframeId);
    msg = msg.replace(/["]/g, '\\"');
    gIframeId = iframeId;
    gMsg = msg;
    iframe_resp_checker = setInterval("iFrameResponseChecker", 1E4)
}
function iFrameResponseChecker() {
    var iframeId = gIframeId;
    var msg = gMsg;
    if (!iframeMarkerExists(iframeId)) {
        showMainDivPage(true, false);
        var pd = new PopupDef("iframe_error");
        pd.width = 352;
        pd.height = 120;
        pd.left = 100;
        pd.top = 100;
        pd.draggable = true;
        var html = new Array;
        html.push("<DIV style='width:450px; margin:10px;'>");
        if (isCannotConnectToServer(iframeId))
            html.push(SERVER_COMMUNICATION_ERROR_MSG);
        else
            html.push(msg);
        html.push("</DIV>");
        html.push("<DIV style='width:450px; margin:10px;'>");
        html.push("<span style='float:right;'>");
        var seeDetails = '<a id="iframe_show_details_link" href="javaScript:toggleIFrameErrorDetails()">' + SHOW_MORE_DETAILS_MSG + "</A>";
        html.push(seeDetails);
        html.push("</span>");
        html.push("<DIV style='clear:both'></DIV>");
        html.push("</DIV>");
        html.push("<DIV id='iframe_errors_details' style='display:none; height:90px; width:450px; margin:10px; overflow: auto; background-color: #ffffff; border: 1px solid black'>");
        html.push(getIFrameHTML(iframeId));
        html.push("</DIV>");
        html.push('<div style="margin:10px;">');
        html.push("<button id='cs_adv_processing_ok' onclick='javascript:closeDynPopup(\"iframe_error\");' class='enabledBtn'>");
        html.push(OK_BUTTON_LABEL);
        html.push("</button>");
        html.push("</div>");
        var pdel = displayWindow(pd, html.join(""), null, SERVER_COMMUNICATION_ERROR);
        centerPopupInWindow(pdel)
    }
}
function toggleIFrameErrorDetails() {
    var div = document.getElementById("iframe_errors_details");
    if (div != null) {
        var display = "";
        var msg = HIDE_DETAILS_MSG;
        if (div.style.display != "none") {
            msg = SHOW_MORE_DETAILS_MSG;
            display = "none"
        }
        div.style.display = display;
        var link = document.getElementById("iframe_show_details_link");
        if (link != null)
            link.innerHTML = msg
    }
}
function createIFrameMarker(iframeId) {
    var iframe = window.frames[iframeId];
    if (iframe != null)
        iframe.document.body.marker = "set";
    else
        throw "Implementation ERROR: Iframe with id <" + iframeId + "> does not exist in page";
}
function getIFrameHTML(iframeId) {
    var iframe = window.frames[iframeId];
    if (iframe != null)
        try {
            return iframe.document.body.innerHTML
        } catch (e) {
            return CANNOT_CONNECT_SERVER_ERROR
        }
    else
        throw "Implementation ERROR: Iframe with id <" + iframeId + "> does not exist in page";
}
function isCannotConnectToServer(iframeId) {
    var iframe = window.frames[iframeId];
    if (iframe != null)
        try {
            if (iframe.document.body.marker == "set")
                return false
        } catch (e) {
            return true
        }
    else
        throw "Implementation ERROR: Iframe with id <" + iframeId + "> does not exist in page";
}
function iframeMarkerExists(iframeId) {
    var iframe = window.frames[iframeId];
    if (iframe != null)
        try {
            if (iframe.document.body.marker == "set")
                return true;
            else
                return false
        } catch (e) {
            return false
        }
    else
        throw "Implementation ERROR: Iframe with id <" + iframeId + "> does not exist in page";
}
function clearIFrameChecker() {
    clearInterval(iframe_resp_checker);
    iframe_resp_checker = null
}
function createCookie(name, value, expiredays) {
    var cookieValue = constructCookie(name, value, expiredays);
    document.cookie = cookieValue
}
function constructCookie(name, value, expiredays) {
    var expireStr = "";
    var path = "";
    if (typeof expiredays != "undefined") {
        var exdate = new Date;
        exdate.setDate(exdate.getDate() + expiredays);
        expireStr = ";expires=" + exdate.toGMTString()
    }
    path = ";path=/";
    return name + "=" + value + expireStr + path
}
function readCookie(name) {
    return getCookie(name)
}
function eraseCookie(name) {
    createCookie(name, "", -1)
}
evalResponseScripts = function(responseScripts) {
    if (!!responseScripts)
        ;
    else {
        PTC.htmlCompLog.warn("evalResponseScripts: responseScripts ", responseScripts, " does not have any valid javascript to evaluate?");
        return
    }
    var scripts = extractScripts(responseScripts);
    if (scripts.length == 0) {
        PTC.htmlCompLog.warn("evalResponseScripts: Specified responseScripts does not have any script tag? Evaluting responseScripts using simple eval().");
        _evalScript(responseScripts);
        return
    }
    PTC.htmlCompLog.info("evalResponseScripts: ", scripts.length, " script tag wrapped script blocks found in responseScripts.");
    var i = 1;
    scripts.each(function(jsScript) {
        PTC.htmlCompLog.debug("evalResponseScripts: Calling _evalScript() for script block: ", i);
        i++;
        _evalScript(jsScript)
    })
}
;
_evalScript = function(jsScript) {
    if (!!jsScript)
        if (window.execScript)
            window.execScript(jsScript, "javascript");
        else
            window.eval(jsScript)
}
;
var stdTimezoneOffset = null;
Date.prototype.getStdTimezoneOffset = function() {
    if (stdTimezoneOffset == null) {
        var jan = new Date(this.getFullYear(),0,1);
        var jul = new Date(this.getFullYear(),6,1);
        stdTimezoneOffset = Math.max(jan.getTimezoneOffset(), jul.getTimezoneOffset())
    }
    return stdTimezoneOffset
}
;
Date.prototype.isDST = function() {
    return this.getTimezoneOffset() < this.getStdTimezoneOffset()
}
;
var isApplyTimeZonePreference = function(applyTimeZonePref) {
    return applyTimeZonePref || isWfTrlReplay() || PTC.automation != "undefined" && PTC.automation.isAutomationTest()
};
var clientTimeZoneDisplayNameInfo = null;
var getClientTimeZoneDisplayNameInfo = function(applyTimeZonePref) {
    if (clientTimeZoneDisplayNameInfo == null) {
        var rawOffset = null;
        var currentDate = new Date;
        if ("getStdTimezoneOffset"in currentDate)
            rawOffset = "" + -currentDate.getStdTimezoneOffset();
        else {
            PTC.htmlCompLog.warn("Augmented function getStdTimezoneOffset not found in JS Date object? Time zone display string will be shown based on current date. This should be investigated and fixed.");
            rawOffset = "" + -currentDate.getTimezoneOffset()
        }
        if (isApplyTimeZonePreference(applyTimeZonePref) && typeof rawOffsetAsPerTimeZonePref !== "undefined" && rawOffsetAsPerTimeZonePref != null) {
            PTC.htmlCompLog.debug("getClientTimeZoneDisplayNameInfo - rawOffsetAsPerTimeZonePref is ", rawOffsetAsPerTimeZonePref);
            rawOffset = "" + rawOffsetAsPerTimeZonePref
        }
        if (typeof timeZoneDisplayNames != "undefined")
            if (timeZoneDisplayNames.hasOwnProperty(rawOffset))
                clientTimeZoneDisplayNameInfo = timeZoneDisplayNames[rawOffset];
            else
                PTC.htmlCompLog.warn("timeZoneDisplayNames JSON has no entry for rawOffset: ", rawOffset, "?");
        else
            PTC.htmlCompLog.warn("timeZoneDisplayNames is undefined?");
        PTC.htmlCompLog.debug("getClientTimeZoneDisplayNameInfo - rawOffset: ", rawOffset);
        PTC.htmlCompLog.debug("getClientTimeZoneDisplayNameInfo - clientTimeZoneDisplayNameInfo: ", Ext.encode(clientTimeZoneDisplayNameInfo))
    }
    return clientTimeZoneDisplayNameInfo
};
function htmlcompDInit() {
    if (typeof htmlcompWzData != "undefined" && htmlcompWzData != null) {
        init_page_layout();
        htmlcompExtInit(htmlcompWzData, optionsWzData)
    }
}
function htmlcompExtInit(htmlcompWzData, optionsWzData) {
    if (Ext.isIE) {
        var isLightBoxContainedPage = PTC.lightbox != "undefined" && PTC.lightbox.isLightbox(window);
        Ext.EventManager.on(window, "unload", PTC.htmlcomp.unloadWizard, this, {
            isLightBoxContainedPage: isLightBoxContainedPage
        })
    }
    htmlcompExtInitI(htmlcompWzData, "MainPageCaptionArea", "MainPageBottomDiv", "Panel");
    if (optionsWzData && optionsWzData.length > 0)
        htmlcompExtInitI(optionsWzData, "MainPageOptionsCaptionArea", "MainPageOptionsBottomDiv", "OptionsPanel")
}
function adjustVerticalSize(contentAreaDiv, divToResize) {
    if (!divToResize)
        divToResize = document.getElementById("newContent");
    if (!divToResize)
        divToResize = Ext.DomQuery.selectNode("*[class='x-box-body']", contentAreaDiv);
    if (!divToResize)
        return;
    divToResize.style.overflow = "auto";
    if (Ext.isIE)
        divToResize.style.position = "relative";
    var windowHeight = getWindowHeight();
    var calculatedHeight = windowHeight;
    var topOffset = PTC.browser.getElementOffsetTop(divToResize);
    calculatedHeight -= topOffset;
    calculatedHeight -= 10;
    var mainPageBottomDiv = $("MainPageBottomDiv");
    if (mainPageBottomDiv) {
        var bottomAreaHeight = mainPageBottomDiv.offsetHeight;
        var paddingHeight = contentAreaDiv.offsetHeight - divToResize.offsetHeight;
        calculatedHeight -= bottomAreaHeight;
        calculatedHeight -= paddingHeight
    }
    if (calculatedHeight > 0)
        divToResize.style.height = calculatedHeight + "px";
    PTC.wizard.StepLinksPanelUtil.fireBodyResizeEvent()
}
function WizardStep(id, bodyAction, label, tooltip, message, onPreLoadCallback, onLoadCallback, onActivateCallback, onInactivateCallback, submissionFormName, isActive, isLoaded, isMandatory, isVisited, isNormal) {
    this.id = id;
    this.stepId = id;
    this.bodyAction = bodyAction;
    this.label = label;
    this.tooltip = tooltip;
    this.message = message;
    this.onPreLoadCallback = onPreLoadCallback;
    this.onLoadCallback = onLoadCallback;
    this.onActivateCallback = onActivateCallback;
    this.onInactivateCallback = onInactivateCallback;
    this.submissionFormName = submissionFormName;
    this.isActive = isActive;
    this.isVisited = isVisited ? isVisited : isActive;
    this.visited = this.isVisited;
    this.isLoaded = isLoaded;
    this.isDirty = !isLoaded;
    this.ignoreOnLoad = !isLoaded;
    this.isDynamicallLoaded = !isLoaded;
    this.isMandatory = isMandatory;
    this.isUnloadingWizard = false;
    this.isNormal = isNormal;
    this.setDirtyFlag = function(dirtyFlag) {
        this.isDirty = dirtyFlag
    }
    ;
    this.setUnloadingWizard = function(unloadFlag) {
        this.isUnloadingWizard = unloadFlag
    }
}
function init_page_layout() {
    Ext.getBody().addClass("wizbodybg");
    Ext.get("wizard_viewport").addClass("wizardPanel-body");
    wizardTypeValue = "wizard"
}
PTC.htmlcomp.wizardClick = function(event, target, options) {
    if (this.isClickable) {
        var stepId = options.stepId;
        if (!wizardSteps[stepId].isActive)
            wizardSteps[stepId].isNormal ? goToWizStep(stepId) : jumpToWizStep(stepId);
        else
            return false
    } else
        return false
}
;
PTC.htmlcomp.wzRegisterClickHandler = function(stepLink, stepId) {
    stepLink.un("click", PTC.htmlcomp.wizardClick, stepLink);
    stepLink.on("click", PTC.htmlcomp.wizardClick, stepLink, {
        stepId: stepId
    })
}
;
function htmlcompExtInitI(data, captionRTo, footerRto, suffix) {
    if (data[6] && suffix != "OptionsPanel")
        resizeLightboxWindow(data[6].width, data[6].height);
    if (data[0]) {
        var titleBarButtons = [{
            xtype: "tbtext",
            text: data[0]
        }, "->"];
        var helpButton = PTC.help.getHelpButtonConfig(data[1]);
        if (helpButton)
            titleBarButtons.push(helpButton);
        var titleBar = new Ext.Toolbar({
            id: "titleBar" + suffix,
            cls: "x-panel-header wizard-title-text",
            items: titleBarButtons
        });
        var wizardPanel = new Ext.Panel({
            layout: "anchor",
            renderTo: captionRTo,
            html: '<div style="height : 0"></div>',
            tbar: titleBar
        })
    }
    if (typeof window.steps !== "undefined") {
        var stepHeader = new PTC.wizard.StepLinksPanel({
            id: "stephdr",
            border: false,
            cls: "stepHeader",
            steps: window.steps,
            attachOnClickHandler: function() {
                this.stepNames.each(function(stepId) {
                    var stepLink = Ext.get(stepId + "_link");
                    if (stepLink !== undefined && stepLink !== null) {
                        PTC.htmlcomp.wzRegisterClickHandler(stepLink, stepId);
                        if (wizardSteps[stepId].isActive)
                            stepLink.addClass("active");
                        if (wizardSteps[stepId].isVisited) {
                            stepLink.isClickable = true;
                            stepLink.addClass("enabled")
                        } else {
                            stepLink.isClickable = false;
                            stepLink.removeClass("enabled")
                        }
                        stepLink = null
                    }
                })
            }
        });
        var stepPanel = new Ext.Panel({
            items: [stepHeader],
            renderTo: "WizardStepsDiv",
            layout: "anchor"
        })
    }
    if (data[4]) {
        var renderToId = "htmlcompContentArea";
        if (data[5])
            renderToId = data[5];
        var content = new PTC.jca.table.TableContainer({
            frame: true,
            renderTo: renderToId,
            baseCls: "x-box",
            items: data[4],
            bufferResize: 100
        })
    } else if (suffix != "OptionsPanel")
        createNewContentAndMove("newContent", "htmlcompContentArea");
    if (data[3]) {
        var footerItems = [{
            xtype: "tbtext",
            id: "requiredfieldDisplay",
            text: data[3].requiredfieldDisplay
        }, "->"];
        data[3].items.each(function(item) {
            footerItems.push(item)
        });
        var footer = new Ext.Panel({
            id: footerRto == "MainPageOptionsBottomDiv" ? "options_footerPanel" : "footerPanel",
            border: false,
            buttonAlign: "left",
            fbar: footerItems,
            renderTo: footerRto
        })
    }
}
function createNewContentAndMove(nodeId, contentAreaId) {
    var elem = document.getElementById(nodeId);
    if (elem)
        return;
    node = document.createElement("DIV");
    node.id = nodeId;
    node.style.overflow = "auto";
    var nodesToAppend = [];
    var firstChildNode = document.getElementById(contentAreaId).firstChild;
    if (firstChildNode) {
        do
            if (firstChildNode.nodeType == 1 && firstChildNode.nodeName != "SCRIPT")
                nodesToAppend[nodesToAppend.length] = firstChildNode;
        while (firstChildNode = firstChildNode.nextSibling);
        for (var i = 0; i < nodesToAppend.length; i++)
            node.appendChild(nodesToAppend[i]);
        var content = new PTC.jca.table.TableContainer({
            baseCls: "x-box",
            frame: true,
            renderTo: contentAreaId,
            contentEl: node,
            bufferResize: 100
        })
    }
}
function resizeLightboxWindow(width, height) {
    if (PTC.lightbox.isLightbox(self))
        PTC.lightbox.resizeLightboxToCompactSize(width, height)
}
function showOptionsPanel(visible) {
    var mainPageOptionsDivEl = null;
    if (mainPageOptionsDivEl == null)
        mainPageOptionsDivEl = document.getElementById("MainPageOptionsDiv");
    showOverlappingDiv2(mainPageOptionsDivEl, visible, false);
    if (visible)
        populateOptionValues()
}
function htmlcompCA(inEl) {
    this.el = inEl
}
htmlcompCA.prototype = {
    getInnerHeight: function() {
        if (this.hasOwnProperty("cHgt"))
            return this["cHgt"];
        return 600
    },
    getHeight: function() {
        return this.getInnerHeight()
    },
    setComputedHeight: function(hgt) {
        this.cHgt = hgt
    }
};
htmlcompCA.prototype.resizeListener = function() {
    var v = htmlcompCAHgtIframe();
    if (v.i) {
        var h = v.cHgt;
        v.i.height = h;
        var tables = tableUtils.getExtTables();
        for (var i = 0, l = tables.length; i < l; i++) {
            var width = parent.PTC.browser.getWindowWidth() - parent.PTC.browser.getElementOffsetLeft(v.i) - 50;
            var tablePanel = Ext.getCmp(PTC.jca.table.getWTablePanelID(tables[i].id));
            var preferredHeight = PTC.jca.table.scroll.calculateTableHeight(tablePanel) + 25;
            var maxHeight = h / tables.length - 50;
            var height = preferredHeight > maxHeight ? maxHeight : preferredHeight;
            tables[i].setHeight(height);
            tables[i].setWidth(width)
        }
    }
}
;
PTC.htmlcomp.unregisterResizeHandler = function() {
    PTC.htmlCompLog.debug("Unregistering resize listener!");
    Ext.fly(parent.window).un("resize", htmlcompCA.prototype.resizeListener)
}
;
PTC.htmlcomp.onHistoryChange = function() {
    PTC.htmlCompLog.debug("historyChange event captured!");
    PTC.htmlcomp.unregisterResizeHandler()
}
;
PTC.htmlcomp.onRemoveIFrame = function() {
    PTC.htmlCompLog.debug("removeIframe event captured!");
    PTC.htmlcomp.unregisterResizeHandler()
}
;
PTC.htmlcomp.onDocumentUnload = function() {
    PTC.htmlCompLog.debug("beforeunload event captured!");
    PTC.htmlcomp.unregisterResizeHandler()
}
;
function htmlcompSizeNavPagetpIFrame() {
    var v = htmlcompCAHgtIframe();
    if (v.i) {
        var h = v.cHgt;
        v.i.height = h;
        Ext.fly(parent.window).on("resize", htmlcompCA.prototype.resizeListener);
        PTC.navigation.on("removeIframe", PTC.htmlcomp.onRemoveIFrame, window);
        PTC.navigation.on("historyChange", PTC.htmlcomp.onHistoryChange, window, {
            single: true
        });
        Ext.EventManager.on(window, "beforeunload", PTC.htmlcomp.onDocumentUnload)
    }
}
var MIN_TP_IFRAME_HGT = 200;
function htmlcompCAHgtIframe() {
    var cp = parent.document.getElementById("contentPanel");
    var v = {};
    if (cp != null) {
        var tpIFrame;
        var iFrames = parent.document.getElementsByTagName("iframe");
        for (var i = 0, l = iFrames.length; i < l; i++)
            if (window.location.href.indexOf(iFrames[i].src) >= 0) {
                tpIFrame = iFrames[i];
                break
            }
        if (tpIFrame != null) {
            v.i = tpIFrame;
            var toff = parent.PTC.browser.getElementOffsetTop(tpIFrame);
            var whgt = parent.PTC.browser.getWindowHeight();
            var netHeight = whgt - toff - 25;
            if (netHeight < MIN_TP_IFRAME_HGT)
                netHeight = MIN_TP_IFRAME_HGT;
            v.cHgt = netHeight
        }
    } else
        v.cHgt = PTC.browser.getWindowHeight();
    return v
}
function htmlcompCAHgtWindow() {
    var v = {};
    var subtract = 0;
    var adj = 20;
    var c = $("MainPageCaptionArea");
    var h = c.clientHeight;
    if (h < 1)
        h = 30;
    subtract = subtract + h;
    c = $("MainPageBottomDiv");
    var h = c.clientHeight;
    if (h < 1)
        h = 42;
    subtract = subtract + h;
    var whgt = PTC.browser.getWindowHeight();
    v.cHgt = whgt - subtract + adj;
    return v
}
function insertUrlParam(currentUrl, key, value) {
    key = escape(key);
    value = escape(value);
    var baseUrl = currentUrl.substring(0, currentUrl.lastIndexOf("?") + 1);
    var params = currentUrl.substring(currentUrl.lastIndexOf("?") + 1);
    var finalUrl = baseUrl;
    var paramsArray = params.split("&");
    var count = paramsArray.length;
    var bFirst = true;
    var pairArray;
    while (count--) {
        pairArray = paramsArray[count].split("=");
        if (pairArray[0] != key)
            if (bFirst == true) {
                bFirst = false;
                finalUrl += paramsArray[count]
            } else
                finalUrl += "&" + paramsArray[count]
    }
    finalUrl += "&" + [key, value].join("=");
    return finalUrl
}
Ext.namespace("PTC.htmlcomp_dialogpage");
Ext.apply(PTC.htmlcomp_dialogpage, new Ext.util.Observable);
PTC.htmlcomp_dialogpage.addEvents("afterDialogPageRender");
PTC.htmlcomp.createIncrementalDataIFrame = function() {
    var iframename = "IncrementalDataIFrame";
    var iframe = document.createElement("iframe");
    iframe.setAttribute("name", iframename);
    iframe.setAttribute("id", iframename);
    iframe.setAttribute("src", "templates/htmlcomp/Empty.html");
    iframe.style.display = "none";
    iframe.style.width = 0 + "px";
    iframe.style.height = 0 + "px";
    var iframeElem = document.body.appendChild(iframe);
    if (self.frames[iframename].name !== iframename)
        self.frames[iframename].name = iframename;
    return iframeElem
}
;
PTC.htmlcomp.isCadxComponentsReady = function() {
    var ready = PTC.JSBridge.RequestManager.getInstance().getTotalRequestsCount() == 0;
    if (ready)
        ready = PTC.htmlcomp.isCadxUIComponentsReady();
    return ready
}
;
PTC.htmlcomp.isCadxUIComponentsReady = function() {
    var ready = PTC.jst.allTablesReady();
    return ready
}
;
PTC.htmlcomp.FBA = {
    registered: false,
    authwin: null,
    isEnabled: function() {
        return true
    },
    isLogin: function(cw) {
        return cw && cw.document && cw.document.forms.length === 1 && cw.document.forms[0].id === PTC.navigation.FORM_BASED_AUTH_FORMID
    },
    reauthLightbox: function() {
        this.openAuthDialog()
    },
    reauthWindow: function() {
        this.openAuthDialog()
    },
    resubmitForm: function() {},
    resumeAction: function() {
        var rerun = false;
        this.closeAuthDialog();
        if (rerun)
            this.resubmitForm();
        else {
            if (closeCollectingPopup)
                closeCollectingPopup();
            else if (unmaskPage)
                unmaskPage();
            PTC.navigation.reloadWholeWindow()
        }
    },
    closeAuthDialog: function() {
        if (this.authwin) {
            this.authwin.close();
            this.authwin = null
        }
    },
    contentDivHTML: "<div style='height: 100%; width: 100%;'id='cadxauthDiv'><div style='height: 100%; width: 100%;'><iframe id='cadxauthIframe' name='cadxauthIframe'  frameborder=0 style='height: 100%; width: 100%; zIndex: 20100;' src='netmarkets/jsp/cadxauth/resume.jsp'</iframe></div></div>",
    openAuthDialog: function(proceed) {
        var jca = false;
        if (jca)
            proceed();
        else
            this.openAuthDialogI()
    },
    fixPageMask: function() {
        if (PTC.wizard.loadMask)
            PTC.wizard.loadMask.hide()
    },
    openAuthDialogI: function() {
        this.fixPageMask();
        var config = {
            width: PTC.navigation.FORM_BASED_WINDOW_SIZE.width,
            height: PTC.navigation.FORM_BASED_WINDOW_SIZE.height,
            positionInCenter: true,
            title: "",
            modal: true,
            layout: "fit",
            autoScroll: true,
            html: this.contentDivHTML,
            closable: true,
            resizable: true
        };
        this.authwin = new Ext.Window(config);
        this.authwin.show()
    },
    addIFrameListener: function() {
        if (!this.registered && this.isEnabled())
            if (Ext.fly("IncrementalDataIFrame")) {
                this.registered = true;
                var incrementalDataIFrameOnloadHandler = function() {
                    var iframeContentWindow = Ext.fly("IncrementalDataIFrame").dom.contentWindow;
                    var lb = false;
                    var pwin = iframeContentWindow.parent;
                    if (pwin && pwin.name && pwin.name === "lbContentIframe")
                        lb = true;
                    var l = pwin.PTC.htmlcomp.FBA.isLogin(iframeContentWindow);
                    if (l)
                        if (lb)
                            this.reauthLightbox();
                        else
                            this.reauthWindow();
                    iframeContentWindow = null
                };
                Ext.fly("IncrementalDataIFrame").on("load", incrementalDataIFrameOnloadHandler, this)
            }
    }
};
function htmlcompRemoveIframe(iframeEl) {
    try {
        var iframeNameOrId = iframeEl.getAttribute("name");
        if (!iframeNameOrId)
            iframeNameOrId = iframeEl.getAttribute("id");
        PTC.htmlCompLog.debug("htmlcompRemoveIframe: purging iframe ", iframeNameOrId, " from dom");
        var iframeWin = iframeEl.contentWindow;
        if (iframeWin && iframeWin.PTC)
            iframeWin.PTC.navigation.removeIframes.call(iframeWin, iframeWin.document, true, true);
        if (iframeWin && iframeWin.document)
            PTC.util.purge(iframeWin.document);
        iframeEl.src = ""
    } catch (e) {}
    Ext.removeNode(iframeEl)
}
function htmlcompRemoveIframes() {
    var iframes = document.getElementsByTagName("iframe");
    var i = iframes.length;
    while (i--) {
        var iframeEl = iframes[i];
        var iframeWin = iframeEl.contentWindow;
        var skip = iframeWin.frameElement.id && iframeWin.frameElement.id === "com.ptc.windchill.wncgwt.WncGWT";
        if (!skip)
            htmlcompRemoveIframe(iframeWin)
    }
}
PTC.htmlcomp.unloadWizard = function(event, scope, additionalParams) {
    PTC.htmlCompLog.trace("Entered PTC.htmlcomp.unloadWizard");
    htmlcompRemoveIframes();
    PTC.wizard.unloadWizard();
    try {
        if (opener) {
            if (opener.folderWindow)
                opener.folderWindow = null;
            if (opener.viewWizardWindow)
                opener.viewWizardWindow = null;
            if (opener.conflictsWindow)
                opener.conflictsWindow = null
        }
    } catch (e) {}
    Ext.EventManager.un(window, "unload", PTC.htmlcomp.unloadWizard);
    PTC.htmlcomp.unloadWizard = null;
    if ("CollectGarbage"in window)
        CollectGarbage()
}
;
PTC.htmlcomp.onResizeWindow = function() {
    var contentAreaDiv = Ext.get("htmlcompContentArea");
    if (!contentAreaDiv)
        return;
    var contentAreaDivDom = contentAreaDiv.dom;
    adjustVerticalSize(contentAreaDivDom);
    var divToResize = Ext.get("newContent");
    if (!divToResize)
        divToResize = contentAreaDiv;
    var divToResizeDom = divToResize.dom;
    var width = divToResize.getWidth() - 45;
    var maxHeight = divToResize.getHeight();
    if (maxHeight === 0)
        return;
    var headerSpacer = Ext.DomQuery.selectNode("div[class*='advHeaderSpacer']", divToResizeDom);
    if (headerSpacer)
        maxHeight -= Ext.get(headerSpacer).getHeight();
    var elementArray = Ext.DomQuery.jsSelect("div[class*='frame_outer']", divToResizeDom);
    if (elementArray && elementArray.length > 0)
        for (var i = 0; i < elementArray.length; i++) {
            var bottomMargin = Ext.get(elementArray[i]).getMargins("b");
            if (bottomMargin)
                maxHeight -= bottomMargin
        }
    var topBufferElementArray = htmlcompWzData[8];
    if (topBufferElementArray && topBufferElementArray.length > 0)
        for (var i = 0; i < topBufferElementArray.length; i++) {
            var topBufferElement = $(topBufferElementArray[i]);
            if (topBufferElement) {
                var topBufferElementHeight = topBufferElement.getHeight();
                if (topBufferElementHeight)
                    maxHeight -= topBufferElementHeight
            }
        }
    var bottomBufferElementArray = htmlcompWzData[9];
    if (bottomBufferElementArray && bottomBufferElementArray.length > 0)
        for (var i = 0; i < bottomBufferElementArray.length; i++) {
            var bottomBufferElement = $(bottomBufferElementArray[i]);
            if (bottomBufferElement) {
                var bottomBufferElementHeight = bottomBufferElement.getHeight();
                if (bottomBufferElementHeight)
                    maxHeight -= bottomBufferElementHeight
            }
        }
    var tables = tableUtils.getExtTables(divToResizeDom);
    if (tables && tables.length > 0)
        for (var i = 0, l = tables.length; i < l; i++) {
            var tbl = tables[i];
            if (tbl.getInnerWidth() > 0) {
                var tablePanel = Ext.getCmp(PTC.jca.table.getWTablePanelID(tbl.id));
                var preferredHeight = PTC.jca.table.scroll.calculateTableHeight(tablePanel) + 25;
                var height = preferredHeight > maxHeight ? maxHeight : preferredHeight;
                if (tbl.tree === true) {
                    var tblAutoWidth = tbl.autoWidth;
                    tbl.autoWidth = false;
                    tbl.setSize(width, height);
                    tbl.autoWidth = tblAutoWidth
                } else
                    tbl.setSize(width, height);
                PTC.jca.ColumnUtils.resizeLastColumn(tablePanel.getGridPanel(), width, height)
            } else
                tbl.setWidth(width)
        }
    PTC.htmlcomp._max_tbl_height_answer = maxHeight;
    PTC.htmlcomp._max_tbl_width_answer = width;
    PTC.htmlcomp._onResizeWindow_executed = true
}
;
PTC.htmlcomp._onResizeWindow_executed = false;
PTC.htmlcomp.doSize = function() {
    if (PTC.htmlcomp.isCadxUIComponentsReady()) {
        if (typeof startRecordPerfTime !== "undefined")
            startRecordPerfTime("htmlcomp.doSize");
        var tables = tableUtils.getExtTables($("htmlcompContentArea"));
        if (tables && tables.length > 0)
            for (var i = 0, l = tables.length; i < l; i++) {
                var tbl = tables[i];
                var cmp = Ext.getCmp(PTC.jca.table.getWTablePanelID(tbl.id));
                if (cmp._updateSizeTask)
                    cmp._updateSizeTask.cancel();
                tbl.autoWidth = false;
                if (PTC.htmlcomp._onResizeWindow_executed === true && PTC.htmlcomp._max_tbl_height_answer)
                    if (tbl.getInnerWidth() > 0) {
                        var preferredHeight = PTC.jca.table.scroll.calculateTableHeight(cmp) + 25;
                        var maxHeight = PTC.htmlcomp._max_tbl_height_answer
                          , width = PTC.htmlcomp._max_tbl_width_answer;
                        var height = preferredHeight > maxHeight ? maxHeight : preferredHeight;
                        tbl.setSize(width, height);
                        PTC.jca.ColumnUtils.resizeLastColumn(cmp.getGridPanel(), width, height)
                    }
            }
        if (!(PTC.htmlcomp._onResizeWindow_executed === true && PTC.htmlcomp._max_tbl_height_answer))
            PTC.htmlcomp.onResizeWindow();
        Event.observe(window, "resize", PTC.htmlcomp.onResizeWindow);
        if (typeof endRecordPerfTime !== "undefined")
            endRecordPerfTime("htmlcomp.doSize")
    } else {
        if (PTC.htmlcomp._onResizeWindow_executed === false)
            PTC.htmlcomp.onResizeWindow();
        setTimeout(PTC.htmlcomp.doSize, 50)
    }
}
;
ScriptFragment = "<script[^>]*>((?:" + "'[^'\\\\]*(?:\\\\.[^'\\\\]*)*'|" + '"[^"\\\\]*(?:\\\\.[^"\\\\]*)*"|' + "[\\S\\s]" + ")*?)<\/script>";
function extractScripts(s) {
    if (typeof startRecordPerfTime != "undefined")
        startRecordPerfTime("extractScripts");
    var matchAll = new RegExp(ScriptFragment,"img");
    var matchOne = new RegExp(ScriptFragment,"im");
    var ret = (s.match(matchAll) || []).map(function(scriptTag) {
        return (scriptTag.match(matchOne) || ["", ""])[1]
    });
    if (typeof endRecordPerfTime != "undefined")
        endRecordPerfTime("extractScripts", "len=" + s.length + ", nScripts=" + ret.length);
    return ret
}
function advancedCheckinResizeLightBox() {
    PTC.lightbox.resizeOptions.resizingParentWindow = true;
    PTC.lightbox.resizeOptions.resizeHeightWithWindow = true;
    PTC.lightbox.resizeOptions.resizeWidthWithWindow = true;
    return true
}
PTC.htmlcomp.cadxRefreshWS = function(params) {
    var f = document.getElementById("the_tpIFrame");
    if (f && f.contentWindow && typeof f.contentWindow.windowRefreshWS === "function")
        f.contentWindow.windowRefreshWS(params);
    else if (typeof window.windowRefreshWS === "function")
        window.windowRefreshWS(params)
}
;
PTC.htmlcomp.refreshWS = function(params) {
    if (typeof refreshWS === "function")
        if (params) {
            var wsn = params["wsName"];
            if (wsn && wsn !== "")
                if (window.wsName && window.wsName === wsn)
                    refreshWS()
        }
}
;
var trlSupportOn = true;
var jstables = {};
jstables.tables = [];
jstables.defaultBooleanText = ["True", "False"];
jstables.jstc = {
    JSTABLE_VALUE_SEPARATOR: ",",
    JSTABLE_ID_SEPARATOR: "_",
    JSTABLE_ATTR_SEPARATOR: ":",
    MAX_NUM_CHARS_IN_TEXT_STRINGS: 25,
    JSTABLE_ACTION_COL_WIDTH: 20,
    JSTABLE_TRLID_PROP: "UniqueId",
    JSTABLE_TBL_TH: "tblColHdr",
    JSTABLE_TBL_TH_SORTED: "ntblColHdr",
    JSTABLE_TBL_TH_LBL: "tablecolumnheaderfont",
    JSTABLE_TBL_STH: "stblColHdr",
    JSTABLE_TBL_NOT_STH_SORTED: "nstblColHdr",
    JSTABLE_TBL_STH_LBL: "tablecolumnheaderfont stblColHdrLbl",
    JSTABLE_TBL_NOT_STH: "notStblColHdr",
    JSTABLE_TBL_TH_ALL: "tblColHdrAll",
    JST_PLACEHOLDER_DIV_PREFIX: "table_",
    COL_HDR_BGCOLOR: "#F2EBBD",
    SELECT_ALL_PIXEL_WIDTH: "22",
    HEADER_SIZE_THRESHOLD: 23,
    GECKO_VIEWPORT_BUILD: 20040616,
    singleTableId: "ONLY_ONE_TABLE",
    SORT_ORDER_COLUMN_COOKIE_KEY: "##SO_COL",
    SORT_ORDER_ASC_COOKIE_KEY: "##SO_ASC",
    TH_ID_SUFFIX: "__th"
};
var singleTableId = jstables.jstc.singleTableId;
jstables.jstc.tvp_sew = 15;
jstables.jstc.mozScrollable = false;
jstables.jstc.geckoViewportSupport = false;
jstables.jstc.is_gecko = false;
jstables.jst_mwidths = new Map;
function generateAllJSTables() {
    if (typeof startRecordPerfTime !== "undefined")
        startRecordPerfTime("jstable.js - generateAllJSTables");
    generateAllJSTreeTables();
    if (typeof endRecordPerfTime !== "undefined")
        endRecordPerfTime("jstable.js - generateAllJSTables")
}
function generateJSTableFromId(id) {
    var td = PTC.jst.getTableDescriptor(id);
    if (td != null)
        if (PTC.jst.extu.isExtTable(id))
            ;
        else
            td.generate()
}
function generateJSTable(tabledesc, stdRows) {
    if (tabledesc != null)
        tabledesc.generate(stdRows)
}
function updateJSTableDescriptor(tabledesc) {
    tabledesc.updateDescriptor()
}
function refreshJSTDisplayedRowsBackground(id) {
    refreshDRRowClass(PTC.jst.getTableDescriptor(id))
}
function generateJSTableSkipF(tabledesc, stdRows) {
    if (tabledesc != null && tabledesc.rowData != null) {
        tabledesc.updateDescriptor();
        tabledesc.generateI(stdRows)
    }
}
jstables.saveAllJSTables = function() {
    submitTablePrefsIFrame()
}
;
function submitTablePerfsAndReload() {
    submitTablePrefsIFrame(true)
}
function submitTablePrefsIFrame(reload) {
    var l_tables = [];
    var allTables = PTC.jca.table.Utils.getTables();
    var oldTables = null;
    if (jstables !== "undefined" && jstables.tables !== "undefined") {
        oldTables = jstables.tables;
        allTables = allTables.concat(oldTables)
    }
    if (allTables.length > 0)
        for (var j = 0, jl = allTables.length; j < jl; j++) {
            var tbl = allTables[j];
            var jsttd = PTC.jst.extu.u.getTC(allTables[j]);
            if (jsttd)
                l_tables.push(jsttd);
            else if (tbl.tabled)
                l_tables.push(tbl.tabled);
            else if (oldTables)
                l_tables.push(PTC.jst.getTableDescriptor(tbl))
        }
    if (l_tables.length > 0) {
        var formEl = document.forms["JSTablePrefsForm"];
        if (formEl == null)
            alert("Preferences form missing!!!");
        var value = "";
        for (var i = 0, l = l_tables.length; i < l; i++) {
            if (i > 0)
                value += "##";
            var l_tabledesc = l_tables[i];
            value += l_tabledesc.id + "#";
            if (l_tabledesc.active_filter != null)
                value += l_tabledesc.active_filter + "#";
            else
                value += "null#";
            value += "T#"
        }
        var inputItem = document.getElementById("JSTablePrefSaveUnload");
        if (inputItem != null) {
            inputItem.value = value;
            if (reload != null && reload)
                appendFormHiddenInput(formEl, "reloadPage", "T");
            getWindow().submitJSTableFormXMLHTTPRequest(formEl, formEl.action)
        }
    }
}
function jstSaveActiveFilterid(tableid, filterid, url, reload) {
    if (tableid && filterid)
        if (url) {
            var value = "";
            value += tableid + "#";
            value += filterid + "#";
            value += "T#";
            var params = {};
            params["JSTablePrefSaveUnload"] = value;
            var nonce = window.csrf_nonce;
            params["CSRF_NONCE"] = nonce === undefined ? PTC.nonce : nonce;
            if (reload != null && reload)
                appendFormHiddenInput(formEl, "reloadPage", "T");
            submitJSTableFormXMLHTTPRequest(null, url, params)
        }
}
jstables.enumdata = {};
function getEnumDescriptor(propid) {
    var enumlist = null;
    if (propid) {
        if (jstables && jstables.enumdata)
            enumlist = jstables.enumdata[propid];
        if (!enumlist && typeof PTC !== "undefined") {
            enumlist = PTC.jst.enumdata[propid];
            if (!enumlist) {
                var i = propid.indexOf("_dtree");
                if (i > -1)
                    enumlist = PTC.jst.enumdata[propid.replace("_dtree", "")]
            }
        }
    }
    return enumlist
}
function getTableEnumDescriptor(tabledesc, propid) {
    var enumlist = null;
    if (tabledesc != null) {
        if (tabledesc.enumdata != null)
            enumlist = tabledesc.enumdata[propid];
        if (enumlist == null) {
            var tempPropid = tabledesc.id + "_" + propid;
            enumlist = getEnumDescriptor(tempPropid)
        }
    }
    return enumlist
}
function dummyhreffunc() {}
function getTHid(tabldesc, attribute) {
    return tabldesc.id + "_" + attribute + jstables.jstc.TH_ID_SUFFIX
}
function getTrlSupportAttr(id) {
    var retvalue = "";
    if (trlSupportOn)
        retvalue = 'trlId="' + id + '"';
    return retvalue
}
function getSubmitFormId(tableid, propid, objId) {
    var s = jstables.jstc.JSTABLE_ID_SEPARATOR;
    return tableid + s + objId + s + propid
}
function getInputId(td, propid, item, trlpropid) {
    var uid = "objOID";
    if (td.submitPropKey != null)
        uid = td.submitPropKey;
    else if (td.jcaTableConfig && td.jcaTableConfig.jsttd && td.jcaTableConfig.jsttd.submitPropKey)
        uid = td.jcaTableConfig.jsttd.submitPropKey;
    if (trlpropid != null)
        uid = trlpropid;
    return getSubmitFormId(td.id, propid, item[uid])
}
function getCellId(td, propid, item) {
    return getInputId(td, propid, item) + "_td"
}
function getInputIdAttrs(td, propid, item) {
    var id = getInputId(td, propid, item);
    return 'name="' + id + '" id="' + id + '" '
}
function getTrlIdAttrs(td, propid, item, trlpropid) {
    var id = getInputId(td, propid, item, trlpropid);
    if (id.indexOf(".") > -1) {
        var dotRegExp = /\./g;
        id = String(id).replace(dotRegExp, "_")
    }
    return ' trlId="' + id + '" '
}
function isMultiValuedColumn(column) {
    return column.multiValued
}
function isCellModifiable(tabledesc, column, item) {
    return column.modifiable && !item.system_excluded
}
function isNeedCellId(column, item) {
    if (column.needId)
        return true;
    if (item != null)
        return isCellModifiable(null, column, item);
    return column.modifiable
}
function setItemEnumValue(dropDown, propid) {
    var name = dropDown.name;
    var uniqueId = name.substring("SELSTATE".length, name.length);
    var selected_state = dropDown.value;
    var rows = table.rows;
    var count = rows.length;
    for (var i = 0; i < count; i++) {
        var item = rows[i].item;
        if (item.getUniqueId() == uniqueId) {
            item.selected_target_state = selected_state;
            return
        }
    }
}
function getEnumSelectHTML(enumobj, td, propid, item) {
    var html = "<SELECT " + getInputIdAttrs(td, propid, item) + " " + getTrlIdAttrs(td, propid, item, jstables.jstc.JSTABLE_TRLID_PROP) + ' size="1" onChange="javascript:setItemEnumValue(this,\'' + propid + "');\">";
    var current_key = item[propid];
    if (enumobj != null)
        for (var ekey in enumobj)
            if (enumobj.hasOwnProperty(ekey)) {
                var evalue = enumobj[ekey];
                html += '<OPTION id="STATE_' + ekey + "_" + item["UniqueId"] + '" value="' + ekey + '"';
                if (ekey == current_key)
                    html += " SELECTED";
                html += ">" + evalue + "</OPTION>"
            }
    html += "</SELECT>";
    return html
}
function JSTableObject() {
    for (var i = 0, l = arguments.length; i < l; i = i + 2)
        this[arguments[i]] = arguments[i + 1];
    this.tuid = JSTableObject.jstobjcnt++
}
JSTableObject.jstobjcnt = 0;
JSTableObject.prototype = {
    selectableRow: true,
    set: function(a, v) {
        this[a] = v
    },
    get: function(a) {
        return this[a]
    },
    getBValue: function(attr) {
        var is_v = this[attr];
        if (typeof is_v === "string")
            if (is_v == "true")
                is_v = true;
            else
                is_v = false;
        return is_v
    },
    selected: false,
    isSelected: function() {
        return this.getBValue("selected")
    },
    setSelected: function(s) {
        this.selected = s
    },
    hideNotSel: false,
    isHideNotSel: function() {
        return this.hideNotSel
    },
    setHideNotSel: function(inV) {
        this.hideNotSel = inV
    },
    filtered: false,
    isFiltered: function() {
        return this.getBValue("filtered") || this.isHideNotSel()
    },
    setFiltered: function(f) {
        this.filtered = f;
        if (this.isFiltered())
            this.setSelected(false)
    },
    system_excluded: false,
    isSystemExcluded: function() {
        return this.getBValue("system_excluded")
    },
    setSystemExcluded: function(s_ex) {
        this.system_excluded = s_ex
    },
    excluded: false,
    setExcluded: function(ex) {
        if (!this.isSystemExcluded())
            this.excluded = ex
    },
    isExcludedNotSysExcluded: function() {
        return this.getBValue("excluded")
    },
    isExcluded: function() {
        return this.isExcludedNotSysExcluded() || this.isSystemExcluded()
    },
    hidden: false,
    isHidden: function() {
        return this.getBValue("hidden")
    },
    isVisible: function() {
        return !this.isHidden()
    },
    setHidden: function(hidden_state) {
        this.hidden = hidden_state;
        if (this.isHidden())
            this.setSelected(false)
    },
    isHiddenFromUser: function() {
        return this.isFiltered() || this.isHidden()
    },
    isSelectable: function() {
        return !(this.isHidden() || this.isFiltered() || this.isSystemExcluded() || this.nonSelectable === true)
    },
    highlight: false,
    isHighlighted: function() {
        return this.highlight
    },
    setHighlighted: function(highlight_state) {
        this.highlight = highlight_state
    },
    display: true,
    isDisplayed: function() {
        if (this.isHiddenFromUser())
            return false;
        return this.getBValue("display")
    },
    getPID: function() {
        return this.objOID
    },
    inObjectList: true,
    tblrowmap: null,
    getRows: function(tableid) {
        if (tableid != null) {
            var m = this["tblrowmap"];
            if (m != null)
                return m.get(tableid)
        }
        return []
    },
    resetRowRefs: function(tableid) {
        if (tableid != null) {
            var m = this["tblrowmap"];
            if (m == null) {
                m = new Map;
                this["tblrowmap"] = m
            }
            m.put(tableid, [])
        }
    },
    addRowRef: function(tableid, stdrow) {
        if (tableid != null) {
            var m = this["tblrowmap"];
            var r = null;
            if (m == null) {
                m = new Map;
                this["tblrowmap"] = m
            }
            var r = m.get(tableid);
            if (r == null) {
                r = [];
                m.put(tableid, r)
            }
            r.push(stdrow)
        }
    },
    removeRowRef: function(tableid, stdrow) {
        if (tableid != null) {
            var m = this["tblrowmap"];
            if (m != null) {
                var r = m[tableid];
                if (r != null)
                    for (var i = 0, k = r.length; i < k; i++)
                        if (stdrow === r[i])
                            return
            }
        }
    },
    hasAttribute: function(attrName) {
        for (var i = 0, l = arguments.length; i < l; i = i + 2)
            if (arguments[i] == attrName)
                return true;
        return false
    },
    getAttr: function(attrName) {
        return this[attrName]
    },
    setAttr: function(attrName, value) {
        this[attrName] = value
    },
    setJCAIDAttrs: function() {
        PTC.jst.setJCAttrs(this)
    },
    setJCATreeAttrs: function() {
        PTC.jst.setJCATreeAttrs(this)
    }
};
function jstClone(deep, skip) {
    var objectClone = new this.constructor;
    for (var property in this) {
        if (!this.hasOwnProperty(property))
            continue;
        if (skip != null && skip.contains(property))
            continue;
        if (!deep)
            objectClone[property] = this[property];
        else if (typeof this[property] === "object")
            objectClone[property] = this[property].clone(deep);
        else
            objectClone[property] = this[property]
    }
    return objectClone
}
function jstCopyAttrs(s, attrs) {
    if (attrs != null)
        for (var i = 0, l = attrs.length; i < l; i++) {
            var p = attrs[i];
            this[p] = s[p]
        }
}
JSTableObject.prototype.clone = jstClone;
JSTableObject.prototype.copyAttrs = jstCopyAttrs;
function getDefaultUniqueId(item) {
    var epmdoc_prefix = "epmdoc_";
    var nonepmdoc_prefix = "nonepmdoc_";
    var uid = "";
    if (item.objOID != null && item.objOID != "")
        uid = item.objOID;
    else if (item.objCadModelName != null && item.objCadModelName != "")
        uid = epmdoc_prefix + item.objCadModelName;
    else if (item.objNumber != null && item.objNumber != "")
        uid = nonepmdoc_prefix + item.objNumber;
    else if (item.objName != null && item.objName != "")
        uid = nonepmdoc_prefix + item.objName;
    uid = uid.replaceSplCharsInID();
    return uid
}
function getAllRowDataForJSTable(name) {
    if (PTC.jst.extu.isExtTable(name))
        return PTC.jst.extu.getAllRows(name);
    var l_row_data = [];
    if (name != null) {
        var tabledesc = jstables[name];
        if (tabledesc != null)
            l_row_data = jstables[name].rowData
    }
    return l_row_data
}
function getRowDataForJSTable(name) {
    if (PTC.jst.extu.isExtTable(name))
        return PTC.jst.extu.getRowData(name);
    var l_row_data = [];
    if (name != null) {
        var tabledesc = jstables[name];
        if (tabledesc != null) {
            var jsTree = tabledesc.tree;
            if (jsTree != null && !jsTree.listmode) {
                var stdRows = getStdRowsInOrderFromTree(jsTree, null, null, false, null, 0, null);
                for (var i = 0; i < stdRows.length; i++)
                    l_row_data[l_row_data.length] = stdRows[i].item
            } else
                l_row_data = jstables[name].rowData
        }
    }
    return l_row_data
}
function getJSTableItemFromOid(tableId, oid) {
    var item = null;
    var map = getOIDMapForJSTable(tableId);
    if (map != null)
        item = map[oid];
    return item
}
function getOIDMapForJSTable(tableId, inKey) {
    var l_map_data = null;
    var idkey = "objOID";
    if (inKey)
        idkey = inKey;
    if (tableId != null) {
        var td = PTC.jst.getTableDescriptor(tableId);
        if (td != null) {
            l_map_data = td.rowOIDMap;
            if (l_map_data == null) {
                l_map_data = {};
                td.rowOIDMap = l_map_data;
                var rows = getAllRowDataForJSTable(tableId);
                if (rows != null) {
                    var iilength = rows.length;
                    for (var ii = 0; ii < iilength; ii++)
                        l_map_data[rows[ii].getAttr(idkey)] = rows[ii]
                }
            }
        }
    }
    return l_map_data
}
function getJSONOIDMapForJSTable(tableId, inKey) {
    var l_map_data = null;
    var idkey = "objOID";
    if (inKey)
        idkey = inKey;
    if (tableId != null) {
        var td = PTC.jst.getTableDescriptor(tableId);
        if (td != null) {
            l_map_data = td.rowOIDMap;
            if (l_map_data == null) {
                l_map_data = {};
                td.rowOIDMap = l_map_data;
                var rows = getAllRowDataForJSTable(tableId);
                if (rows != null) {
                    var iilength = rows.length;
                    for (var ii = 0; ii < iilength; ii++) {
                        var r = rows[ii];
                        if (r.getJSON)
                            r = r.getJSON();
                        l_map_data[r[idkey]] = r
                    }
                }
            }
        }
    }
    return l_map_data
}
function resetOIDMapForJSTable(name) {
    if (name != null) {
        var td = PTC.jst.getTableDescriptor(name);
        if (td != null)
            td.rowOIDMap = null
    }
}
function mergeAppliedRules(source, target) {
    var arName = "applied_rule";
    if (source != null && target != null)
        if (source.hasOwnProperty(arName))
            if (target.hasOwnProperty(arName)) {
                var targetARs = target[arName];
                var sourceARs = source[arName];
                if (targetARs.length == 0) {
                    if (sourceARs.length > 0)
                        target[arName] = source[arName]
                } else {
                    var targetMap = [];
                    for (var i = 0, l = targetARs.length; i < l; i++) {
                        var targetAR = targetARs[i];
                        targetMap[targetAR.ruleId] = i
                    }
                    for (var j = 0, l = sourceARs.length; j < l; j++) {
                        var sourceAR = sourceARs[j];
                        var targetIndex = targetMap[sourceAR.ruleId];
                        if (targetIndex != null) {
                            var targetAR = targetARs[targetIndex];
                            if (!targetAR.equals(sourceAR)) {
                                if (!includeSelected(source))
                                    sourceAR.value = targetAR.value;
                                targetARs[targetIndex] = sourceAR
                            }
                        } else
                            targetARs[targetARs.length] = sourceAR
                    }
                }
            } else
                target[arName] = source[arName]
}
function mergeIncludedBy(source, target) {
    var ibName = "included_by";
    if (source != null && target != null)
        if (source.hasOwnProperty(ibName))
            if (target.hasOwnProperty(ibName)) {
                var targetIBs = target[ibName];
                var sourceIBs = source[ibName];
                if (targetIBs.length == 0) {
                    if (source.length > 0)
                        target[ibName] = source[ibName]
                } else {
                    var targetMap = [];
                    for (var i = 0, l = targetIBs.length; i < l; i++) {
                        var targetIB = targetIBs[i];
                        targetMap[targetIB.oid + targetIB.includedAs] = i
                    }
                    for (var j = 0, l = sourceIBs.length; j < l; j++) {
                        var sourceIB = sourceIBs[j];
                        var targetIndex = targetMap[sourceIB.oid + sourceIB.includedAs];
                        if (targetIndex != null) {
                            var targetIB = targetIBs[targetIndex];
                            if (!targetIB.equals(sourceIB))
                                if (targetIB.hide == sourceIB.hide)
                                    targetIBs[targetIndex] = sourceIB
                        } else
                            targetIBs[targetIBs.length] = sourceIB
                    }
                }
            } else
                target[ibName] = source[ibName]
}
function mergeJSTableObjects(source, target) {
    if (source != null && target != null)
        for (var name in source)
            if (source.hasOwnProperty(name))
                if (name === "applied_rule")
                    mergeAppliedRules(source, target);
                else if (name === "included_by")
                    mergeIncludedBy(source, target);
                else if (name === "top_generic")
                    if (target[name] == null)
                        target[name] = source[name];
                    else {
                        if (target[name] == "")
                            target[name] = source[name]
                    }
                else
                    target[name] = source[name]
}
function mergeOIDRowToJSTable(tableid, item, onlyMerge) {
    var tabledesc = PTC.jst.getTableDescriptor(tableid);
    if (tabledesc != null) {
        var idkey = tabledesc.submitPropKey;
        if (tabledesc.siframeIdKey)
            idkey = tabledesc.siframeIdKey;
        if (!idkey)
            idkey = "objOID";
        var map = getOIDMapForJSTable(tableid, idkey);
        var oid = item[idkey];
        if (oid != null && oid != "") {
            var j_item = map[oid];
            if (j_item != null)
                mergeJSTableObjects(item, j_item);
            else {
                if (onlyMerge != null && onlyMerge === true)
                    return;
                if (PTC.jst.extu.isExtTable(tableid)) {
                    PTC.jst.saveRowTableAdd(tableid, item);
                    return
                } else {
                    tabledesc.rowData[tabledesc.rowData.length] = item;
                    tabledesc.setDataFresh(false)
                }
                map[oid] = item
            }
        }
    }
}
function jstOnlyMergeToExistingRow(tableid, item) {
    mergeOIDRowToJSTable(tableid, item, true)
}
function mergeOIDRowToJSTableDups(tableid, item, onlyMerge) {
    var tabledesc = jstables[tableid];
    if (tabledesc != null) {
        var idkey = tabledesc.submitPropKey;
        if (tabledesc.siframeIdKey)
            idkey = tabledesc.siframeIdKey;
        if (!idkey)
            idkey = "objOID";
        var map = getOIDMapForJSTableDups(tableid, idkey);
        var oid = item[idkey];
        if (oid != null && oid != "") {
            var j_arr = map[oid];
            if (j_arr != null)
                for (var i = 0; i < j_arr.length; i++)
                    mergeJSTableObjects(item, j_arr[i])
        }
    }
}
function getOIDMapForJSTableDups(name, inKey) {
    var l_map_data = null;
    var idkey = "objOID";
    if (inKey)
        idkey = inKey;
    if (name != null)
        if (jstables[name] != null) {
            l_map_data = jstables[name].rowOIDMapDups;
            if (l_map_data == null) {
                l_map_data = {};
                jstables[name].rowOIDMapDups = l_map_data;
                var rows = jstables[name].rowData;
                var iilength = rows.length;
                for (var ii = 0; ii < iilength; ii++) {
                    var item = rows[ii];
                    var ikey = item[idkey];
                    if (l_map_data.hasOwnProperty(ikey))
                        l_map_data[ikey].push(item);
                    else
                        l_map_data[ikey] = [item]
                }
            }
        }
    return l_map_data
}
function JSTableIDA(i_t_tid, i_s_tid, i_rt, i_isd, i_or, i_newo, i_rinv, i_mf, i_pf) {
    this.t_tid = i_t_tid;
    this.s_tid = i_s_tid;
    if (i_rt != null)
        this.resetTable = i_rt;
    if (i_isd != null)
        this.isDependent = i_isd;
    if (i_or != null)
        this.objectsReused = i_or;
    if (i_newo != null)
        this.newObjects = i_newo;
    if (i_rinv != null)
        this.removeInvalid = i_rinv;
    if (i_mf != null)
        this.mergeFunction = i_mf;
    if (i_pf != null)
        this.postFunction = i_pf
}
JSTableIDA.prototype.resetTable = false;
JSTableIDA.prototype.isDependent = true;
JSTableIDA.prototype.objectsReused = true;
JSTableIDA.prototype.newObjects = false;
JSTableIDA.prototype.removeInvalid = false;
JSTableIDA.prototype.mergeFunction = "mergeOIDRowToJSTable";
JSTableIDA.prototype.postFunction = "updateJSTableDHTML";
JSTableIDA.prototype.neededDA = null;
JSTableIDA.prototype.alt_table_processor = null;
JSTableIDA.prototype.xml = false;
function computeJST_DA(set1, set2) {
    var na = [];
    var naf = null;
    var s1 = new Set;
    s1.addAll(set1.split(":"));
    var s2 = set2.split(":");
    for (var i = 0, l = s2.length; i < l; i++) {
        var k = s2[i];
        if (!s1.contains(k)) {
            na.push(k);
            s1.add(k)
        }
    }
    if (na.length > 0) {
        na.push("objOID");
        naf = na.join(":")
    }
    return naf
}
function getObjOIDSet(td, rowsToSubmit) {
    var idkey = td.siframeIdKey;
    if (!idkey)
        idkey = td.submitPropKey;
    var csel = new Set;
    var rd = td.rowData;
    for (var i = 0, l = rd.length; i < l; i++) {
        var item = rd[i];
        if (rowsToSubmit(item)) {
            var idtmp = item[idkey];
            if (idtmp != null)
                csel.add(idtmp)
        }
    }
    return csel
}
function removePrevRowsBeforeDA(p, s_td, t_td, csel) {
    var idkey = "objOID";
    var nRowData = [];
    var rd = t_td.rowData;
    for (var i = 0, l = rd.length; i < l; i++) {
        var item = rd[i];
        if (csel.contains(item[idkey]))
            nRowData.push(item)
    }
    t_td.resetRowData(nRowData)
}
function updateRowsBeforeDA(p, s_td, t_td, csel, skip) {
    var idkey = "objOID";
    var tRowData = t_td.rowData;
    if (tRowData == null) {
        tRowData = [];
        t_td.rowData = tRowData
    }
    var rd = csel.keySet();
    var ti = t_td.id;
    var si = s_td.id;
    var fa = s_td["formDataAttributes"];
    var f_attrs = null;
    if (fa != null && fa.length > 0)
        f_attrs = fa.split(":");
    var map = getOIDMapForJSTable(ti);
    for (var i = 0, l = rd.length; i < l; i++) {
        var oid = rd[i];
        var t_item = getJSTableItemFromOid(ti, oid);
        var s_item = getJSTableItemFromOid(si, oid);
        if (t_item != null) {
            if (f_attrs != null)
                t_item.copyAttrs(s_item, f_attrs)
        } else {
            var ni = s_item.clone(false, skip);
            tRowData.push(ni);
            map[oid] = ni
        }
    }
}
function loadJSTableDataFromTable(p, f, rowsToSubmit, extraFormData) {
    if (p.t_tid == null) {
        alert("Target table MUST be specified");
        return
    }
    var sametable = false;
    if (p.s_tid != null && p.s_tid == p.t_tid)
        sametable = true;
    var td = PTC.jst.getTableDescriptor(p.t_tid);
    var objsru = null;
    if (!p.siframeIdKey) {
        p.siframeIdKey = td.submitPropKey;
        if (td.jsca)
            p.siframeIdKey = "oid"
    }
    td.siframeIdKey = p.siframeIdKey;
    if (td.rowData == null || p.resetTable)
        PTC.jst.removeAllRows(p.t_tid);
    var skip = new Set;
    skip.addAll(["selected", "filtered", "hidden", "excluded", "system_excluded", "highlight", "display", "inObjectList"]);
    var neededDA = td.tableDataAttributes;
    if (p.neededDA != null)
        neededDA = p.neededDA;
    if (p.isDependent) {
        if (p.s_tid != null && !sametable) {
            var s_td = PTC.jst.getTableDescriptor(p.s_tid);
            if (s_td != null)
                neededDA = computeJST_DA(s_td.tableDataAttributes, neededDA)
        }
        if (!p.resetTable)
            if (p.objectsReused || p.removeInvalid) {
                var s_td = PTC.jst.getTableDescriptor(p.s_tid);
                var csel = getObjOIDSet(s_td, rowsToSubmit);
                if (p.objectsReused) {
                    var okeys = csel.keySet();
                    if (okeys)
                        objsru = okeys.join(",")
                }
                if (p.removeInvalid)
                    removePrevRowsBeforeDA(p, s_td, td, csel);
                if (p.objectsReused && !sametable)
                    updateRowsBeforeDA(p, s_td, td, csel, skip)
            }
    }
    if (!sametable && p.isDependent && neededDA == null && !p.newObjects) {
        var n_rows = [];
        var rows = jstables[p.s_tid].rowData;
        for (var ii = 0, iilength = rows.length; ii < iilength; ii++) {
            var item = rows[ii];
            if (rowsToSubmit(item))
                n_rows.push(item.clone(true, skip))
        }
        td.rowData = n_rows;
        var pfc = eval(p.postFunction);
        if (pfc != null)
            pfc(t_tid);
        return
    }
    if (f == null) {
        f = document.forms["tableIframeDataForm"];
        if (f == null) {
            f = document.createElement("FORM");
            f.setAttribute("style", "display: none;");
            f.setAttribute("name", "tableIframeDataForm");
            f.setAttribute("method", "POST");
            document.body.appendChild(f)
        }
    }
    if (neededDA != null)
        appendFormHiddenInput(f, "neededDataAttributes", neededDA);
    if (p.objectsReused && objsru != null)
        appendFormHiddenInput(f, "objectsReused", objsru);
    if (p.alt_table_processor != null)
        appendFormHiddenInput(f, "tableID", p.alt_table_processor);
    else
        appendFormHiddenInput(f, "tableID", p.t_tid);
    appendFormHiddenInput(f, "JSTO_suppress", "true");
    appendFormHiddenInput(f, "justDataForJSTable", "T");
    appendFormHiddenInput(f, "IncrementalDataTable", "T");
    appendFormHiddenInput(f, "iFrameShowMainDivPage", "true");
    if (p.mergeFunction != null)
        appendFormHiddenInput(f, "mergeTableObject", p.mergeFunction);
    if (p.postFunction != null)
        appendFormHiddenInput(f, "iframePostProcessFunc", p.postFunction);
    if (p.siframeIdKey != null)
        appendFormHiddenInput(f, "siframeIdKey", p.siframeIdKey);
    var url = jstables.iurl;
    var badkey = url.indexOf("oid=null");
    if (badkey > -1) {
        if (url.charAt(badkey - 1) == "&")
            badkey--;
        url = url.slice(0, badkey) + url.slice(badkey + 9)
    }
    submitTableFromForm(f, p.s_tid, rowsToSubmit, url, extraFormData, true, p.xml)
}
function loadJSTableData(p, extraFormData) {
    p.isDependent = false;
    loadJSTableDataFromTable(p, null, null, extraFormData)
}
function getJSTMABeforeAllTableGen() {
    var id = getJSTMABeforeAllTableGen.tableid;
    getJSTMABeforeAllTableGen.tableid = null;
    if (id != null)
        getJSTMissingAttrs(id, "startDeferGenerateAllJSTreeTable")
}
getJSTMABeforeAllTableGen.tableid = null;
function startGetJSTMABeforeAllTableGen(tableid) {
    if (tableid != null) {
        getJSTMABeforeAllTableGen.tableid = tableid;
        var t = setTimeout("getJSTMABeforeAllTableGen()", 20)
    }
}
function deferredJSTGenerate() {
    var id = deferredJSTGenerate.tableid;
    deferredJSTGenerate.tableid = null;
    if (id != null)
        updateJSTableDHTML(id)
}
deferredJSTGenerate.tableid = null;
function getJSTMABeforeTableGen() {
    var id = getJSTMABeforeTableGen.tableid;
    getJSTMABeforeTableGen.tableid = null;
    if (id != null) {
        deferredJSTGenerate.tableid = id;
        getJSTMissingAttrs(id, "deferredJSTGenerate")
    }
}
getJSTMABeforeTableGen.tableid = null;
function startGetJSTMABeforeTableGen(tableid) {
    if (tableid != null) {
        getJSTMABeforeTableGen.tableid = tableid;
        var t = setTimeout("getJSTMABeforeTableGen()", 20)
    }
}
PTC.htmlcomp.loadingMsgLbl = {
    xtype: "label",
    text: "Loading",
    id: "da_loading_msg",
    style: "text-align:right;color:#636363;background: url(netmarkets/javascript/ext/ux/statusbar/images/loading.gif)  no-repeat;padding-left:20px;"
};
PTC.htmlcomp.DELAYED_ATTRS_ID = "oids";
PTC.htmlcomp.getInputIdsFromRecords = function(records) {
    var oids = null;
    if (!!records) {
        oids = [];
        for (var i = 0, len = records.length; i < len; i++)
            oids.push(records[i].get("objOID"))
    }
    var result = {};
    result[PTC.htmlcomp.DELAYED_ATTRS_ID] = oids;
    return result
}
;
PTC.htmlcomp.defaultDelayedAttributesInputHandler = function(tableid, records) {
    return PTC.htmlcomp.getInputIdsFromRecords(records)
}
;
PTC.htmlcomp.defaultDelayedAttributesOutputHandler = function(tableid, da, out) {
    return !!out ? out[da] : null
}
;
function startGetJSDA(tableConfig, store, records, options) {
    var tableid = tableConfig.tableID
      , jsttd = tableConfig.jsttd;
    var delayedAttributes = jsttd.delayedAttributesDescriptor.delayedAttributes;
    var supportingData = jsttd.delayedAttributesDescriptor.supportData;
    if (delayedAttributes.length > 0) {
        var _inputProviderFunc = jsttd.delayedAttributesDescriptor.ajaxRequestInputProvider;
        if (!!_inputProviderFunc) {
            var inputProviderFunc = PTC.util.convertStringToFunc(_inputProviderFunc);
            var input = inputProviderFunc(tableid, records, supportingData);
            var handler = jsttd.delayedAttributesDescriptor.delayedAttributesHandlerBeanId;
            if (!!delayedAttributes && !!input)
                if (input[PTC.htmlcomp.DELAYED_ATTRS_ID].length > 0) {
                    var url = getBaseHref() + PTC.jca.requestPath + "/delayedAttributes";
                    var loadingMsg = Ext.getCmp(tableid).getBottomToolbar().findById("da_loading_msg");
                    if (!loadingMsg) {
                        var loadingMsgLbl = PTC.htmlcomp.loadingMsgLbl;
                        loadingMsgLbl.text = jsttd.delayedAttributesDescriptor.loadingMessage;
                        Ext.getCmp(tableid).getBottomToolbar().add(loadingMsgLbl)
                    }
                    Ext.getCmp(tableid).getBottomToolbar().doLayout();
                    var _options = {
                        asynchronous: true,
                        onSuccess: function(transport) {
                            postDAComputeCallback(transport.responseText, tableid, delayedAttributes, input, jsttd.delayedAttributesDescriptor.ajaxResponseOutputHandler)
                        },
                        parameters: {
                            input: Ext.util.JSON.encode(input),
                            delayedAttributes: delayedAttributes,
                            handler: handler
                        },
                        method: "post"
                    };
                    requestHandler.doRequest(url, _options)
                } else
                    jsca.log("input[PTC.htmlcomp.DELAYED_ATTRS_ID].length = 0, so not making request to the server");
            else
                throw "Invalid input or delayed Attributes found";
        } else
            throw "Invalid input provider Function for computing delayed Attributes";
    } else
        jsca.log("No valid delayed attributes found. So not not making request to the server")
}
function postDAComputeCallback(_out, tableid, delayedAttributes, _in, ajaxResponseOutputHandler) {
    if (!!ajaxResponseOutputHandler) {
        var output = Ext.util.JSON.decode(_out);
        var input = _in[PTC.htmlcomp.DELAYED_ATTRS_ID];
        var inputLen = input.length;
        var delayedAttrLen = delayedAttributes.length;
        var outputHandlerFunc = PTC.util.convertStringToFunc(ajaxResponseOutputHandler);
        var setAttrCalls = inputLen * delayedAttrLen;
        var eventsSuspended = PTC.jst.suspendDataStoreEvents(tableid, setAttrCalls);
        var refreshNeeded = false;
        for (var k = 0; k < delayedAttrLen; k++) {
            var da = delayedAttributes[k];
            for (var i = 0; i < inputLen; i++)
                if (!!output[input[i]]) {
                    var row = PTC.jst.extu.getRowFromId(tableid, input[i]);
                    if (!!row) {
                        var refreshflag = callOutputHandlerFunc(outputHandlerFunc, row, tableid, da, output[input[i]]);
                        if (!refreshNeeded)
                            refreshNeeded = refreshflag
                    }
                }
        }
        if (eventsSuspended)
            PTC.jst.resumeDataStoreEvents(tableid, refreshNeeded);
        var loadingMsg = Ext.getCmp(tableid).getBottomToolbar().findById("da_loading_msg");
        loadingMsg.setVisible(false);
        if (refreshNeeded) {
            var table = PTC.jca.table.Utils.getTable(tableid);
            PTC.jca.table.Utils.handleColumnDataChange(table, delayedAttributes)
        }
    } else
        throw "Invalid output handler Function for computing delayed Attributes";
}
function callOutputHandlerFunc(outputHandlerFunc, row, tableid, da, output) {
    var refreshNeeded = false;
    var out = outputHandlerFunc(tableid, da, output);
    if (!!out) {
        row.setAttrStore(da, out);
        refreshNeeded = true
    }
    return refreshNeeded
}
function getJSTMAonSortClick(tableid) {
    getJSTMissingAttrs(tableid, "startJSTableSortTimer")
}
function sortOrderEFormData(td, form) {
    if (sortOrderEFormData.targetTableid.length > 0)
        appendFormHiddenInput(form, "targetTableId", sortOrderEFormData.targetTableid)
}
sortOrderEFormData.targetTableid = "";
function getJSTMissingAttrs(tableid, postProcessF) {
    var td = jstables[tableid];
    if (td != null) {
        td.setDataFresh(true);
        var p = new JSTableIDA(tableid,tableid);
        p.resetTable = false;
        p.isDependent = true;
        p.objectsReused = true;
        p.siframeIdKey = td.submitPropKey;
        if (td.jsca)
            p.siframeIdKey = "oid";
        p.neededDA = p.siframeIdKey + ":version_so:revision_so";
        p.postFunction = postProcessF;
        p.alt_table_processor = "JSSortOrderProcessor";
        p.mergeFunction = "mergeOIDRowToJSTableDups";
        p.xml = true;
        sortOrderEFormData.targetTableid = tableid;
        loadJSTableDataFromTable(p, null, includeAll, sortOrderEFormData)
    }
}
function map_class(a_key, a_value) {
    this.key = a_key;
    this.value = a_value
}
function action_icon_class(a_key, a_tooltip, an_image, a_href, a_label, a_frequent, a_order) {
    this.key = a_key;
    this.tooltip = a_tooltip;
    this.image = an_image;
    this.href = a_href;
    this.label = a_label;
    if (a_frequent != null)
        this.frequent = a_frequent;
    if (a_order != null)
        this.order = a_order
}
action_icon_class.prototype = {
    frequent: false,
    getActionIconKey: function() {
        return this.key
    },
    toString: function() {
        return this.getActionIconKey()
    }
};
function cmpIconStatus(a, b, item1, item2, attrId) {
    var a_is_null = a == null || a === "";
    if (b == null || b === "") {
        if (a_is_null)
            return 0;
        return -1
    }
    if (a_is_null)
        return 1;
    var aprop = attrId + a
      , bprop = attrId + b;
    var order1 = cmpIconStatus.cache[aprop]
      , order2 = cmpIconStatus.cache[bprop];
    if (!order1 || !order2) {
        var enumvalues = getTableEnumDescriptor(item1.store.jsca_table, attrId);
        if (enumvalues != null) {
            var item1eV = enumvalues[a]
              , item2eV = enumvalues[b];
            if (!item1eV.hasOwnProperty("order") || !item2eV.hasOwnProperty("order"))
                throw "Sort cannot be executed as the order value is not available";
            cmpIconStatus.cache[aprop] = order1 = item1eV.order;
            cmpIconStatus.cache[bprop] = order2 = item2eV.order
        } else
            throw "Sort cannot be executed as the order value is not available";
    }
    if (order1 > order2)
        return 1;
    else if (order1 < order2)
        return -1;
    else
        return 0
}
cmpIconStatus.cache = {};
function action_class(a_key, a_href, a_enabled, a_onClick, a_target) {
    this.key = a_key;
    this.href = a_href;
    this.enabled = a_enabled;
    if (a_onClick)
        this.onClick = a_onClick;
    if (a_target)
        this.target = a_target;
    else if (a_href != null && a_href.search(/JavaScript/i) == -1)
        this.target = "_parent"
}
function updateTableColumn(tableid, columnid, rowsToUseFunc, setterFunc, setterArgObj) {
    var tabledesc = jstables[tableid];
    var table = OLD_getTableById(tableid);
    var isExtTable = PTC.jst.extu.isExtTable(tableid);
    if (table == null)
        return;
    var tableRows = table.rows;
    var columndesc = getColumnDescriptor(tabledesc, columnid);
    var l = tableRows.length;
    var eventsSuspended = PTC.jst.suspendDataStoreEvents(tableid, l);
    for (var i = 0; i < l; i++) {
        var row = tableRows[i];
        var item = row.item;
        if (rowsToUseFunc(item)) {
            if (tabledesc.jsca === true && typeof item[columnid] !== "undefined" && typeof item[columnid].alreadycloned === "undefined") {
                item[columnid] = JCAClone(item[columnid]);
                item[columnid].alreadycloned = true
            }
            setterFunc(item, columnid, setterArgObj);
            if (!isExtTable) {
                var cell = document.getElementById(getCellId(tabledesc, columnid, item));
                if (cell != null)
                    cell.innerHTML = columndesc.attrRenderer(tabledesc, columndesc, row)
            }
        }
    }
    if (eventsSuspended)
        PTC.jst.resumeDataStoreEvents(tableid, true)
}
function updateTreeOrTableRowColumn(tableid, columnid, rowsToUseFunc, setterFunc, setterArgObj) {
    var tabledesc = PTC.jst.getTableDescriptor(tableid);
    var dataRows = PTC.jst.getRowData(tableid);
    var i, il = dataRows.length;
    var validRows;
    var validRows = null;
    if (rowsToUseFunc == null)
        validRows = dataRows;
    else {
        validRows = [];
        for (i = 0; i < il; i++) {
            var tmpItem = dataRows[i];
            if (rowsToUseFunc(tmpItem))
                validRows.push(tmpItem)
        }
    }
    var il = validRows.length;
    if (il > 0) {
        var eventsSuspended = PTC.jst.suspendDataStoreEvents(tableid, il);
        for (i = 0; i < il; i++)
            setterFunc(validRows[i], columnid, setterArgObj, tabledesc);
        if (eventsSuspended)
            PTC.jst.resumeDataStoreEvents(tableid, true)
    }
}
function updateNewLocationForSelectedRows(tableId, contextValues) {
    var tabledesc = PTC.jst.getTableDescriptor(tableId);
    var dataRows = getRowDataForJSTable(tableId);
    var dataRowsLength = dataRows.length;
    var eventsSuspended = PTC.jst.suspendDataStoreEvents(tableId);
    for (var i = 0; i < dataRowsLength; i++) {
        var item = dataRows[i];
        if (item.isSelected() && !item.isExcluded()) {
            item.beginEdit();
            item.setAttr(newFolderOidStr, contextValues.folderOID);
            item.setAttr(newLocationColumnID, contextValues.displayLocation);
            item.endEdit()
        }
    }
    if (eventsSuspended)
        PTC.jst.resumeDataStoreEvents(tableId, true)
}
function updateItemNewLocation(tableId, item, contextValues) {
    item.setAttr(newFolderOidStr, contextValues.folderOID);
    item.setAttr(newLocationColumnID, contextValues.displayLocation);
    var tabledesc = PTC.jst.getTableDescriptor(tableId);
    var div = document.getElementById(getInputId(tabledesc, newLocationColumnID, item));
    if (div) {
        div.innerHTML = contextValues.displayLocation;
        div.title = contextValues.displayLocation
    }
}
function isCheckboxChecked(checkbox_name) {
    var checkbox = document.getElementById(checkbox_name);
    if (checkbox) {
        if (checkbox.checked)
            return true
    } else
        alert("Implementation ERROR: checkbox being refered <" + checkbox_name + "> doesn't exist in page");
    return false
}
function reloadPage() {
    parent.location.reload(true)
}
function toggleBoolean(item, attr) {
    item[attr] = !item[attr]
}
function setJSAttributeValue(input, columnId, tableid, rowUniqueId, rowIndex) {
    if (typeof rowIndex != "undefined") {
        var currentTable = getTableById(tableid);
        var stdrow = currentTable.rows[rowIndex];
        stdrow.setAttr(columnId, input.value, getTableDescFromId(tableid))
    } else {
        var dataRows = getRowDataForJSTable(tableid);
        for (var i = 0, l = dataRows.length; i < l; i++) {
            var item = dataRows[i];
            if (item.getAttr("UniqueId") == rowUniqueId)
                item.setAttr(columnId, input.value)
        }
    }
}
function jstClearBeforeTableviewChg(tableid) {
    var jstcase = false;
    if (tableid) {
        var tabled = jstables[tableid];
        if (tabled) {
            tabled.clearTableCookies();
            if (!tabled.jsca)
                jstcase = true
        }
    }
    return jstcase
}
function JSTableDescriptor() {
    for (var i = 0, l = arguments.length; i < l; i = i + 2)
        this[arguments[i]] = arguments[i + 1]
}
JSTableDescriptor.prototype = {
    scrollRememberingTable: false,
    scrollableTableUniqueIdentifier: "",
    pageScrollPositions: "",
    paging: false,
    assignW: false,
    supports_freeze: false,
    FROZEN_COLS_LIMIT: 10,
    FROZEN_ENOUGH_COLS: 2,
    showTreeLine: "true",
    supportsSelection: function() {
        return this.columns[0].id === "selection"
    },
    getFCIndexLimit: function() {
        var il = {
            iadj: 0,
            limit: this.FROZEN_COLS_LIMIT
        };
        if (this.columns != null && this.columns.length > 0 && this.supportsSelection()) {
            il.iadj = 1;
            il.limit = this.FROZEN_COLS_LIMIT + 1
        }
        return il
    },
    frozen_cols: 0,
    getFColumnCnt: function() {
        return this.frozen_cols
    },
    haveEnoughCols: function() {
        var cnt = 0;
        if (this.columns != null && this.columns.length > 0) {
            cnt = this.columns.length;
            if (this.supportsSelection())
                cnt--
        }
        if (cnt < this.FROZEN_ENOUGH_COLS)
            return false;
        return true
    },
    getSessionFCAdHoc: function() {
        return jstables.userprefstorage.getFrozenColumnCnt(this.id)
    },
    writeSessionAdHocFC: function() {
        if (this.supports_freeze)
            jstables.userprefstorage.setFrozenColumnCnt(this.id, this.getFColumnCnt())
    },
    clearSessionAdHocFC: function() {
        if (this.supports_freeze)
            jstables.userprefstorage.clearFrozenColumnCnt(this.id)
    },
    clearTableCookies: function() {
        this.clearSortCookies();
        this.clearSessionAdHocFC()
    },
    getColumnDescriptorI: function(columns, columnid) {
        if (columns != null)
            for (var i = 0, l = columns.length; i < l; i++) {
                var column = columns[i];
                if (column.id == columnid)
                    return column
            }
        return null
    },
    getDataRows: function() {
        return this.rowData
    },
    getStdTable: function() {
        return OLD_getTableById(this.id)
    },
    setDefaultResizeBehavior: function(col) {
        if (!col.hasOwnProperty("resizable")) {
            col["resizable"] = true;
            col["width"] = "40";
            if (!col.hasOwnProperty("rt"))
                col["rt"] = "s"
        }
    },
    getColumnToAdjust: function(cell_index) {
        var col_index = new Array;
        var l_columns = this.columns;
        var l = l_columns.length;
        for (var i = 0; i < l; i++) {
            var column = l_columns[i]
              , kl = 1;
            if (column.hasOwnProperty("multipleCells") && column.multipleCells > 1)
                kl = column.multipleCells;
            for (var k = 0; k < kl; k++)
                col_index.push(i)
        }
        var c_col_index = col_index[cell_index];
        for (i = col_index.length - 1; i > -1; i--) {
            column = l_columns[col_index[i]];
            if (column.resizable && col_index[i] != c_col_index)
                return {
                    col_i: col_index[i],
                    cell_i: i
                }
        }
        return null
    },
    expandClientSideColumnGroups: function(in_columns) {
        var clen = in_columns.length - 1;
        for (var jj = clen; jj > -1; jj--) {
            var column = in_columns[jj];
            if (column.hasOwnProperty("jsfunc")) {
                var jsfunc = column["jsfunc"];
                var newcols = null;
                var evalstr = "newcols = " + jsfunc + "(column)";
                try {
                    eval(evalstr)
                } catch (e) {
                    newcols = null
                }
                if (newcols != null && newcols.length > 0) {
                    if (newcols instanceof Array && newcols.length > 0) {
                        this.setDefaultResizeBehavior(newcols[0]);
                        in_columns.splice(jj, 1, newcols[0]);
                        for (var kk = 1, l = newcols.length; kk < l; kk++) {
                            this.setDefaultResizeBehavior(newcols[kk]);
                            in_columns.splice(jj + kk, 0, newcols[kk])
                        }
                    }
                } else
                    in_columns.splice(jj, 1)
            }
        }
    },
    updateDescriptor: function() {
        this.expandClientSideColumnGroups(this.columns);
        var altcols = this.altcolumns;
        if (altcols != null)
            for (var name in altcols) {
                var c = altcols[name];
                if (c instanceof Array)
                    this.expandClientSideColumnGroups(c)
            }
    },
    postGenerateI: function() {
        if (this.scrollRememberingTable) {
            var currentRowScrolledPosition = jstables.userprefstorage.getScrollPosition(this.scrollableTableUniqueIdentifier);
            if (currentRowScrolledPosition != null) {
                var intCRSP = parseInt(currentRowScrolledPosition);
                var sa = jstables.srchfuncs.createJSTSrchObjArray(this);
                jstables.srchvars.stext = "";
                jstables.srchvars.mc = false;
                jstables.srchvars.on = false;
                jstables.srchvars.td = this;
                jstables.srchvars.row = intCRSP;
                jstables.srchvars.col = 1;
                jstables.srchvars.sa = sa;
                jstables.srchvars.update = false;
                var stdt = this.getStdTable();
                if (stdt.viewport)
                    swapInRowImagesP2(stdt);
                jstables.srchvars.jumpid = this.id + "_sd_image" + "r" + currentRowScrolledPosition;
                this.visibleTop = intCRSP;
                jumpToRowLocationReset(this.id, currentRowScrolledPosition);
                var xscroll = 0;
                var yscroll = PTC.browser.getScrollY();
                setTimeout("window.scrollTo(" + xscroll + "," + yscroll + ");", 0);
                jstables.userprefstorage.clearScrollPosition(this.scrollableTableUniqueIdentifier)
            }
            if (this.pageScrollPositions && this.pageScrollPositions.length > 1) {
                var pageScrollPosition = jstables.userprefstorage.getPageScrollPositions(this.pageScrollPositions);
                if (pageScrollPosition != null) {
                    if (pageScrollPosition.indexOf("$")) {
                        var positions = pageScrollPosition.split("$");
                        var YPos = positions[0];
                        var XPos = positions[1];
                        if (YPos && XPos)
                            setTimeout("window.scrollTo(" + XPos + "," + YPos + ");", 0)
                    }
                    jstables.userprefstorage.clearPageScrollPositions(this.pageScrollPositions)
                }
            }
        }
        defineResizeFunction(this);
        setTimeout("postProcessingForResize('" + this.id + "')", 50)
    },
    resetSubmitPropIdForJSCA: function() {
        if (this.jsca && this.submitPropKey == "objOID")
            this.submitPropKey = "oid"
    },
    generateI: function(stdRows) {
        this.resetSubmitPropIdForJSCA();
        var columndesc = getColumnDescriptor(this, "selection");
        if (typeof renderTreeTDSelection !== "undefined" && columndesc != null && columndesc.attrRenderer == renderTreeTDSelection)
            columndesc.attrRenderer = null;
        this.toggleViewSelectedMenu();
        if (this.tree != null)
            generateJsTreeTable(this);
        else
            this._generate(stdRows);
        this.postGenerateI()
    },
    selectedActiveFilterHTML: function() {
        var afilter = this.active_filter;
        var filter_select = document.getElementById(this.id + "filterSelect");
        if (filter_select != null)
            for (var i = 0, l = filter_select.options.length; i < l; i++) {
                var v = filter_select.options[i].value;
                if (afilter === v) {
                    filter_select.selectedIndex = i;
                    break
                }
            }
    },
    generate: function(stdRows) {
        this.selectedActiveFilterHTML();
        jstables.tablepref.initTablePrefsStorage();
        if (this.rowData != null) {
            this.updateDescriptor();
            if (!this.hasOwnProperty("filteredAtDataSource"))
                filterJSTable(this, this.getActiveFilterFromHtml())
        }
        this.initSortBeforeDisplay();
        this.generateI(stdRows)
    },
    generateJSTable1: function(divid, stdRows) {
        if (this.tree)
            ;this.resetWidthsFromResizedValues();
        var columns = this.columns;
        var widths = columns.columnWidths;
        var column;
        this.createFormEl = new Object;
        for (var i = 0, l = columns.length; i < l; i++) {
            column = columns[i];
            var attrname = column.id;
            var rfunc = getAttrRendererI(this, column, attrname);
            column.attrRenderer = rfunc;
            var elemFlag = rfunc.createFormEl;
            if (elemFlag != null)
                this.createFormEl[attrname] = elemFlag;
            rfunc = js_renderers.td.cell[attrname];
            if (typeof rfunc === "string")
                rfunc = null;
            if (column.cellRenderer != null)
                rfunc = column.cellRenderer;
            if (rfunc == null || typeof rfunc === "string")
                rfunc = renderTDCell;
            column.cellRenderer = rfunc;
            column.multipleCells = this.getColumnCellCount(column)
        }
        this.getAttrInfos();
        this.generateStdtable(divid, stdRows)
    },
    getAttrInfos: function() {
        if (typeof AttributeInformationBuilder !== "undefined") {
            var attributeInformationBuilder = new AttributeInformationBuilder;
            attributeInformationBuilder.retriveAttributeInformationsForNonExtTable(this)
        }
    },
    _generate: function(stdRows) {
        if (typeof startRecordPerfTime !== "undefined")
            startRecordPerfTime("jstable.js - generateJSTable");
        this.updateFreezeMenu();
        var div = getJSTableDiv(this.id);
        var divid = this.id;
        if (div != null) {
            if (typeof startRecordPerfTime !== "undefined")
                startRecordPerfTime("jstable.js - generateJSTable - runPreGenTableLogic");
            this.runPreGenTableLogic();
            if (typeof endRecordPerfTime !== "undefined")
                endRecordPerfTime("jstable.js - generateJSTable - runPreGenTableLogic");
            if (typeof startRecordPerfTime !== "undefined")
                startRecordPerfTime("jstable.js - generateJSTable - generateJSTable1");
            this.generateJSTable1(divid, stdRows);
            if (typeof endRecordPerfTime !== "undefined")
                endRecordPerfTime("jstable.js - generateJSTable - generateJSTable1");
            synchronizeStdRowHtmlRowRelation(this);
            if (typeof startRecordPerfTime !== "undefined")
                startRecordPerfTime("jstable.js - generateJSTable - sumNonHiddenRows");
            this.sumNonHiddenRows();
            if (typeof endRecordPerfTime !== "undefined")
                endRecordPerfTime("jstable.js - generateJSTable - sumNonHiddenRows");
            if (typeof startRecordPerfTime !== "undefined")
                startRecordPerfTime("jstable.js - generateJSTable - runPostGenTableLogic");
            this.runPostGenTableLogic();
            if (typeof endRecordPerfTime !== "undefined")
                endRecordPerfTime("jstable.js - generateJSTable - runPostGenTableLogic");
            if (typeof startRecordPerfTime !== "undefined")
                startRecordPerfTime("jstable.js - generateJSTable - setJSTableFilterStatus");
            setJSTableFilterStatus(this);
            if (typeof endRecordPerfTime !== "undefined")
                endRecordPerfTime("jstable.js - generateJSTable - setJSTableFilterStatus");
            if (typeof startRecordPerfTime !== "undefined")
                startRecordPerfTime("jstable.js - generateJSTable - checkAllRowsSelectedForTable");
            OLD_getTableById(this.id).computeInitialSelectedCount(this.computedSelectAll);
            if (typeof endRecordPerfTime !== "undefined")
                endRecordPerfTime("jstable.js - generateJSTable - checkAllRowsSelectedForTable")
        } else
            jsca.log("div not found: " + divid);
        if (typeof endRecordPerfTime !== "undefined")
            endRecordPerfTime("jstable.js - generateJSTable")
    },
    generateStdtable: function(divid, stdRows) {
        if (typeof startRecordPerfTime !== "undefined")
            startRecordPerfTime("jstable.js - table constructor");
        var newTable = new stdTable(this,divid,stdRows);
        if (typeof endRecordPerfTime !== "undefined")
            endRecordPerfTime("jstable.js - table constructor");
        var existingTableIndex = getTableIndexById(newTable.id);
        if (existingTableIndex < 0)
            tableArray[tableArray.length] = newTable;
        else
            tableArray[existingTableIndex] = newTable;
        if (typeof startRecordPerfTime !== "undefined")
            startRecordPerfTime("jstable.js - table rendering");
        newTable.render();
        if (typeof endRecordPerfTime !== "undefined")
            endRecordPerfTime("jstable.js - table rendering")
    },
    runPreGenTableLogic: function() {
        if (!this.multiSelect && this.selectedItemRequired)
            if (this.rowData.length > 0) {
                var dataRows = this.rowData;
                if (this.jsca)
                    jsca.unSelectHiddenCheckboxes(this.id, null);
                for (var i = 0, l = dataRows.length; i < l; i++)
                    if (dataRows[i].isSelected()) {
                        callRowSelectionOnClickHandlers(this.id, null, dataRows[i], true);
                        return
                    }
                if (this.rowData.length === 1) {
                    this.rowData[0].setSelected(true);
                    callRowSelectionOnClickHandlers(this.id, null, this.rowData[0], true)
                }
            }
    },
    runPostGenTableLogic: function() {
        var currentTable = this.getStdTable();
        currentTable.multiSelect = this.multiSelect;
        currentTable.selectedItemRequired = this.selectedItemRequired;
        currentTable.runPostHtmlFunction()
    },
    getSortFunction: function(column) {
        return column.sortfunc
    },
    initSortBeforeDisplay: function() {
        issortingreqired = true;
        var currentSoa = new Array;
        var s_col = null;
        var sortingAttributes = jstables.userprefstorage.getSortColumns(this.id);
        var validCookie = sortingAttributes && typeof sortingAttributes === "string" && sortingAttributes.length > 1;
        if (!validCookie)
            if (this.soa && this.soa[this.active_filter])
                sortingAttributes = this.soa[this.active_filter].toString();
            else if (this.jsca && this.so)
                sortingAttributes = this.so.toString();
            else if (this.sortBeforeDisplay)
                if (this.sortColumn)
                    sortingAttributes = this.sortColumn + "," + this.sortAsc;
                else if (this.defaultSortColumn)
                    sortingAttributes = this.defaultSortColumn + "," + this.defaultSortAsc;
        if (typeof sortingAttributes === "string")
            sortingAttributes = sortingAttributes.replace(/\s$/, "");
        if (sortingAttributes != null && sortingAttributes.length > 1) {
            currentSoa = new Array;
            var arrSortingAttributes = sortingAttributes.split(",");
            shiftClicks = -1;
            var v_col = 0;
            for (var i = 0, len = arrSortingAttributes.length; i < len && shiftClicks < 2; i += 2) {
                var c_attr = arrSortingAttributes[i];
                var c_col = this.getColumnDescriptorI(this.columns, c_attr);
                if (c_col != null) {
                    currentSoa[v_col] = new CurrentSortingAttributes(c_attr,arrSortingAttributes[i + 1] == "true" ? true : false,this.getSortFunction(c_col),c_col.sortprop);
                    v_col++;
                    shiftClicks++
                }
            }
        } else if (this.sortColumn) {
            var s_col = this.getColumnDescriptorI(this.columns, this.sortColumn);
            if (s_col != null) {
                currentSoa.push(new CurrentSortingAttributes(this.sortColumn,this.sortAsc,this.getSortFunction(s_col),s_col.sortprop));
                shiftClicks = 0
            } else
                for (var i = 0, l = this.columns.length; i < l; i++) {
                    s_col = this.columns[i];
                    if (s_col.sortable) {
                        currentSoa.push(new CurrentSortingAttributes(this.sortColumn,this.sortAsc,this.getSortFunction(s_col),s_col.sortprop));
                        shiftClicks = 0
                    }
                }
        }
        this["currentSoa"] = currentSoa;
        if (jstables[this.id] != null && jstables[this.id].so != null)
            this.saveTableSortValues()
    },
    server_soprops: ["iteration", false, "version_so", "objVersion", false, "revision_so"],
    datafresh: false,
    isDataStale: function() {
        if (this.rowData == null || this.rowData.length == 0)
            return false;
        return !this.datafresh
    },
    setDataFresh: function(flag) {
        this.datafresh = flag
    },
    isMissingNeededAttrs: function() {
        if (this.isDataStale()) {
            var sp = null;
            if (this.hasOwnProperty("sortColumn") && this.sortColumn != null)
                sp = this.sortColumn;
            return !checkJSTableSortAttrs(this.id, sp)
        }
        return false
    },
    isMissingNeededAttrsOnInitialDisplay: function() {
        if (this.hasOwnProperty("sortBeforeDisplay") && !this.sortBeforeDisplay)
            return false;
        return this.isMissingNeededAttrs()
    },
    resetRowData: function(nRowData) {
        var rowsToSet = nRowData;
        if (nRowData == null)
            rowsToSet = new Array;
        if (PTC.jst.extu.isExtTable(this.id))
            PTC.jst.extu.setInitialItems(this, rowsToSet);
        else
            this.rowData = rowsToSet;
        this.rowOIDMap = null
    },
    getSortableColumnDescriptor: function(columnid) {
        var ret_column = null;
        var lcolumns = this.columns;
        for (var i = 0, l = lcolumns.length; i < l; i++) {
            var column = lcolumns[i];
            if (column.id == columnid)
                return column;
            if (ret_column == null && column.sortable)
                ret_column = column
        }
        return ret_column
    },
    getColumnCellCount: function(column) {
        var cell_count = -1;
        var cnt_func = column.cellRenderer.getCellCount;
        if (cnt_func != null)
            cell_count = cnt_func(this, column);
        return cell_count
    },
    scrollToJSTable: function() {
        if (this.hasOwnProperty("autoScrollToTable") && this["autoScrollToTable"]) {
            var valueToScroll = getTableScrollToValue(this.id);
            var scry = 0;
            if (!Ext.isIE)
                scry = window.scrollY;
            valueToScroll = valueToScroll - scry - 10;
            if (valueToScroll > 0) {
                if (!Ext.isIE) {
                    var divEl = document.getElementById("MainPageDiv");
                    if (divEl != null)
                        if (divEl.clientHeight < window.innerHeight)
                            return
                }
                window.scrollBy(0, valueToScroll)
            }
        }
    },
    getActiveFilterFromHtml: function() {
        var afilter = this.active_filter;
        var filter_select = document.getElementById(this.id + "filterSelect");
        if (filter_select != null)
            afilter = filter_select.options[filter_select.selectedIndex].value;
        return afilter
    },
    sumNonHiddenRows: function() {
        var non_hidden_count = 0;
        var visible_count = 0;
        var listmode = true;
        var needTotal = true;
        var lmode = true;
        var tree = this.tree != null;
        var dataRows = null;
        var uV = null;
        if (tree) {
            lmode = this.tree.listmode;
            if (lmode) {
                uV = new Set;
                var trows = getRowDataForJSTable(this.id);
                for (var t = 0, tl = trows.length; t < tl; t++)
                    if (!trows[t].isHidden())
                        non_hidden_count++;
                needTotal = false
            } else
                visible_count = this.tree.nDisplayedNodes;
            var dataRows = getStdRowsInOrderFromTree(this.tree, null, null, false, null, 0, null)
        }
        if (dataRows == null)
            dataRows = getRowDataForJSTable(this.id);
        var l = dataRows.length;
        for (var i = 0; i < l; i++) {
            var item = dataRows[i];
            if (!item.isHidden()) {
                if (needTotal)
                    non_hidden_count++;
                if (lmode && !item.isFiltered())
                    if (uV != null) {
                        var pid = item.getPID();
                        if (pid != null && !uV.contains(pid)) {
                            uV.add(pid);
                            visible_count++
                        }
                    } else
                        visible_count++
            }
        }
        this.filteredCount = visible_count;
        this.nonHiddenCount = non_hidden_count
    },
    clearSortCookies: function() {
        jstables.userprefstorage.clearSortColumns(this.id);
        jstables.userprefstorage.clearServerSortInfo(this.id)
    },
    updateTableCurrentSortValues: function() {
        var filterId = this.getActiveFilterFromHtml();
        var secondarySort = null;
        var sortOrderColumn = null;
        var sortOrderAsc = true;
        shiftClicks = -1;
        if (filterId != null) {
            var filterSortOrder = null;
            var sortingAttributes = jstables.userprefstorage.getSortColumns(this.id);
            var arrSortingAttributes = null;
            if (sortingAttributes != null && sortingAttributes.length > 1)
                arrSortingAttributes = sortingAttributes.split(",");
            else
                arrSortingAttributes = this.soa[filterId];
            if (typeof arrSortingAttributes == "undefined" || arrSortingAttributes.length === 0) {
                arrSortingAttributes = new Array;
                if (this.sortColumn) {
                    arrSortingAttributes[0] = this.sortColumn;
                    arrSortingAttributes[1] = this.sortAsc ? "true" : "false"
                } else if (this.defaultSortColumn) {
                    arrSortingAttributes[0] = this.defaultSortColumn;
                    arrSortingAttributes[1] = this.defaultSortAsc ? "true" : "false"
                }
            }
            var filterSortOrder = new Array;
            for (var i = 0, len = arrSortingAttributes.length; i < len; i += 2) {
                filterSortOrder[i / 2] = new CurrentSortingAttributes(arrSortingAttributes[i],arrSortingAttributes[i + 1] == "true" ? true : false);
                shiftClicks++
            }
            this["currentSoa"] = filterSortOrder;
            if (filterSortOrder != null && filterSortOrder.length > 0) {
                sortOrderColumn = filterSortOrder[0].columnId;
                sortOrderAsc = filterSortOrder[0].isASC
            }
        }
        if (sortOrderColumn == null) {
            sortOrderColumn = this.defaultSortColumn;
            sortOrderAsc = this.defaultSortAsc
        }
        this.sortColumn = sortOrderColumn;
        this.sortAsc = sortOrderAsc
    },
    saveTableSortValues: function() {
        var currentSoa = this.currentSoa;
        var tabledesc = jstables[this.id];
        var columndescs = tabledesc.columns.length;
        if (currentSoa)
            jstables.userprefstorage.setSortColumns(this.id, currentSoa.toString());
        if (!tabledesc.columnIndexMappingArray)
            return;
        var colIndx = -1;
        var colStr = "";
        var str = "";
        var colIndxStart = 0;
        if (columndescs[0] && columndescs[0].id !== "selection")
            colIndxStart = 1;
        for (var j = 0; j < currentSoa.length; j++)
            if (tabledesc.columnIndexMappingArray[currentSoa[j].columnId]) {
                var counter = tabledesc.columnIndexMappingArray[currentSoa[j].columnId];
                colIndx = parseInt(counter) + colIndxStart;
                if (currentSoa[j].isASC)
                    str = "u";
                else
                    str = "d";
                colStr = colStr + colIndx + "$" + str + "$"
            }
        jstables.userprefstorage.setServerSortInfo(this.id, colStr)
    },
    resetWidthsFromResizedValues: function() {
        var strResizedValues = jstables.userprefstorage.getColumnSizes(this.id);
        var resizedValues = null;
        var resizedValuesLen = 0;
        var r_widths = new Map;
        var th_suffix = jstables.jstc.TH_ID_SUFFIX;
        if (this.columns != null && strResizedValues) {
            resizedValues = strResizedValues.split(",");
            resizedValuesLen = resizedValues.length;
            for (var j = 0; j < resizedValuesLen; j++)
                if (resizedValues[j]) {
                    cellidWidthArr = resizedValues[j].split("=");
                    r_widths.put(cellidWidthArr[0], cellidWidthArr[1])
                }
            var l_columns = this.columns;
            var tableId = this.id;
            for (var i = 0, l = l_columns.length; i < l; i++) {
                var column = l_columns[i];
                var cellId = tableId + "_" + column.id + th_suffix;
                if (r_widths.containsKey(cellId))
                    column.width = r_widths.get(cellId)
            }
            this["resizedMap"] = r_widths
        }
    },
    serverSortDelegate: function(evnt) {
        sort_target = Ext.isIE ? evnt.srcElement : evnt.target;
        if (this.id)
            sort_tableId = this.id;
        else
            sort_tableId = singleTableId;
        var currentTable = OLD_getTableById(sort_tableId);
        var currid = getParent(sort_target, "TH").getAttribute("id");
        var th_suffix_l = jstables.jstc.TH_ID_SUFFIX.length + 1;
        if (CurrentSortIdForTable[sort_tableId] == -1) {
            var tempid = colIdsForDefaultSorting[sort_tableId];
            setSortState(currentTable, currid, tempid, sort_tableId)
        } else
            setSortState(currentTable, currid, CurrentSortIdForTable[sort_tableId], sort_tableId);
        var sortColumnId = currid.substr(sort_tableId.length + 1, currid.length - sort_tableId.length - th_suffix_l);
        var sortDirection = CurrentSortStateForTable[sort_tableId] == 1 ? true : false;
        currentTable.tabled.saveTableSortValues();
        currentTable.tabled.saveTableSortValues();
        sort_tid = null;
        sort_compare = null;
        sort_target = null;
        sort_tableId = null;
        var colIndx = -1;
        for (var counter = 0; counter < this.columns.length; counter++)
            if (this.columns[counter].id == sortColumnId) {
                colIndx = counter;
                break
            }
        eval(this.pagingSortListener + this.columns[colIndx].pagingSortArgs);
        return false
    },
    getHeaderCells: function() {
        var ths = null;
        var tbl = OLD_getTableById(this.id);
        if (tbl != null)
            ths = tbl.getHeaderCells();
        return ths
    },
    toggleViewSelectedMenu: function() {
        var menuid = this.id + "showselrows";
        var vsom = getMenuItem(menuid);
        if (vsom) {
            var enableit = !this.tree;
            if (vsom.enabled != enableit)
                vsom.enabled = enableit
        }
    },
    updateFreezeMenu: function() {
        if (!this.supports_freeze)
            return;
        var fcnt = this.getSessionFCAdHoc();
        if (fcnt > 0)
            this.frozen_cols = fcnt;
        this.freeze_menu = null;
        var tid = this.id;
        var atid = tableUtils.fixStrForTrail(tid);
        var new_menu = new Array;
        var idprefix = atid;
        if (this.jsca)
            idprefix = "object_" + idprefix;
        var fsubm_id = idprefix + "freezesubm";
        var l_columns = this.columns;
        var fmi = getMenuItem(fsubm_id);
        if (fmi != null) {
            var fcnt = this.getFColumnCnt();
            var active = fcnt > 0 ? true : false;
            if (!this.haveEnoughCols()) {
                fmi.enabled = false;
                var ufmi = getMenuItem(idprefix + "unfreeze");
                if (ufmi != null)
                    ufmi.checked = true;
                return
            }
            var il = this.getFCIndexLimit();
            var l = l_columns.length;
            if (l > il.limit)
                l = il.limit;
            for (var i = il.iadj, j = 0, k = 1; i < l; i++,
            j++,
            k++) {
                var column = l_columns[i];
                var tcid = tid + column.id;
                tcid = tableUtils.fixStrForTrail(tcid);
                var label = column.label;
                if (label != null) {
                    var slabel = label.replace(/&nbsp;| /g, "");
                    if (slabel.length == 0)
                        label = null
                }
                if (label == null || label.length == 0)
                    label = parseInt(k);
                new_menu[j] = new menuItem(label,"","javascript:jstFreezeCols('" + tid + "', " + k + ", '" + tcid + "')",tcid,"",true,tcid);
                new_menu[j].setParentMenuId(fsubm_id);
                if (active && k == fcnt)
                    new_menu[j].checked = true
            }
            new_menu.itemToFocusOnOpen = new_menu[0];
            this.freeze_menu = new_menu;
            this.setUnfreezeMenuItem(!active);
            var evalstr = fsubm_id + "= new_menu;";
            eval(evalstr);
            fmi.initMenuItems(new_menu);
            fmi.enabled = true
        }
    },
    setUnfreezeMenuItem: function(value) {
        var tid = this.id;
        var unfmi_id = tableUtils.fixStrForTrail(tid) + "unfreeze";
        var unfrmi = getMenuItem(unfmi_id);
        if (unfrmi != null) {
            unfrmi.checked = value;
            unfrmi.enabled = value ? false : true
        }
    },
    clearFreezeMenu: function() {
        var me = this.freeze_menu;
        for (var i = 0, l = me.length; i < l; i++)
            me[i].checked = false
    },
    updateFreezeMenuItem: function(menuid) {
        if (menuid != null) {
            var mi = getMenuItem(menuid);
            if (mi != null)
                mi.toggleRadioChecked();
            this.setUnfreezeMenuItem(false)
        }
    },
    updateAfterFreeze: function() {
        var stdtbl = OLD_getTableById(this.id);
        stdtbl.updateAfterFreezeChange();
        this.postGenerateI()
    },
    unFreezeCols: function(menuid) {
        if (this.getFColumnCnt() == 0)
            return;
        this.freezeCols(0);
        this.clearFreezeMenu();
        this.setUnfreezeMenuItem(true)
    },
    freezeCols: function(inNumcols, menuid) {
        if (!this.supports_freeze)
            return;
        var fc = this.getFColumnCnt();
        this.frozen_cols = inNumcols;
        this.writeSessionAdHocFC();
        this.updateFreezeMenuItem(menuid);
        if (fc != inNumcols)
            this.updateAfterFreeze()
    },
    setDisplaySelectedOnly: function(hideflag) {
        if (this.rowData) {
            var dataRows = this.rowData;
            for (var i = 0, l = dataRows.length; i < l; i++)
                if (!dataRows[i].isSelected())
                    dataRows[i].setHideNotSel(hideflag);
            return true
        }
        return false
    },
    displaySelectedOnly: function(showflag) {
        if (this.jsca)
            displayAllSelectedObjects(this.id);
        else if (this.setDisplaySelectedOnly(showflag))
            this.generateI()
    },
    clearDisplaySelectedOnly: function() {
        this.setDisplaySelectedOnly(false)
    },
    showSelRows: function() {
        var tableID = this.id + "showselrows";
        var mi = getMenuItem(tableID);
        var tableDesc = OLD_getTableById(this.id);
        var returnValue = false;
        if (mi != null)
            if (mi.isChecked() == null) {
                this.displaySelectedOnly(true);
                mi.checked = true;
                returnValue = false
            } else if (mi.isChecked().toString() === "true") {
                if (tableDesc != null)
                    tableDesc.retainSelection = true;
                mi.checked = false;
                if (this.jsca)
                    returnValue = true;
                else {
                    this.displaySelectedOnly(false);
                    returnValue = false
                }
            } else if (mi.isChecked().toString() == "false") {
                this.displaySelectedOnly(true);
                mi.checked = true;
                returnValue = false
            }
        return returnValue
    }
};
function jstFreezeCols(tableid, numcols, menuid) {
    var tabledesc = jstables[tableid];
    if (tabledesc != null)
        tabledesc.freezeCols(numcols, menuid)
}
function jstUnfreezeCols(tableid) {
    var tabledesc = jstables[tableid];
    if (tabledesc != null)
        tabledesc.unFreezeCols();
    if (tableUtils.isJSCA())
        return false
}
function jstShowSelRows(tableid) {
    var tabledesc = jstables[tableid];
    if (tabledesc != null)
        return tabledesc.showSelRows(tableid)
}
function getJSTableDiv(id) {
    var divid = "table_" + id;
    var div = document.getElementById(divid);
    if (div == null) {
        divid = "table__" + id;
        div = document.getElementById(divid)
    }
    return div
}
function getColumnDescriptor(tabledesc, columnid) {
    if (tabledesc != null && typeof tabledesc.getColumnDescriptorI != "undefined")
        return tabledesc.getColumnDescriptorI(tabledesc.columns, columnid);
    return null
}
function getAttrRendererI(tabledesc, column, attrname) {
    var rfunc = null;
    var s = tabledesc.secureAttributesSet;
    if (s != null && s.contains(attrname)) {
        rfunc = renderTDSI;
        return rfunc
    }
    if (tabledesc.tree != null)
        if (attrname === "selection")
            rfunc = renderTreeTDSelection;
    rfunc = js_renderers.td[attrname];
    if (column.attrRenderer != null)
        rfunc = column.attrRenderer;
    if (rfunc == null || typeof rfunc === "string")
        rfunc = js_renderers.td.defaultRenderer;
    return rfunc
}
function getColumnRLogic(tabledesc, columnid) {
    var rlogicobjs = null;
    if (tabledesc.hasOwnProperty("rlogicobjs"))
        rlogicobjs = tabledesc.rlogicobjs;
    else {
        rlogicobjs = new Object;
        tabledesc.rlogicobjs = rlogicobjs
    }
    if (rlogicobjs.hasOwnProperty(columnid))
        return rlogicobjs[columnid];
    var rlogic = null;
    var column = getColumnDescriptor(tabledesc, columnid);
    if (column == null) {
        var ac = tabledesc.altcolumns;
        if (ac != null)
            for (var key in ac)
                if (ac.hasOwnProperty(key)) {
                    var cols = ac[key];
                    if (typeof cols !== "function") {
                        column = tabledesc.getColumnDescriptorI(cols, columnid);
                        if (column != null)
                            break
                    }
                }
    }
    if (column != null) {
        rlogic = new Object;
        rlogic.cd = column;
        rlogic.rf = getAttrRendererI(tabledesc, column, columnid)
    } else {
        rlogic = new Object;
        rlogic.cd = new JSTableObject("id",columnid,"modifiable",false,"needId",false,"cellwrap",false,"sortable",false,"resizable",false);
        rlogic.rf = getAttrRendererI(tabledesc, rlogic.cd, columnid)
    }
    rlogicobjs[columnid] = rlogic;
    return rlogic
}
function addRowSelectionOnClickHandler(tableId, handler) {
    if (PTC.jst.extu.isExtTable(tableId))
        PTC.jst.addSelectionListeners(tableId, handler);
    else {
        var tabledesc = jstables[tableId];
        tabledesc.rowSelectionOnClickHandlers[tabledesc.rowSelectionOnClickHandlers.length] = handler
    }
}
function callRowSelectionOnClickHandlers(tableId, allClickedRows, rowClicked, isSelected) {
    if (PTC.jst.extu.isExtTable(tableId))
        PTC.jst.callSelectionHandlers(tableId, rowClicked, isSelected, allClickedRows);
    else {
        var tabledesc = jstables[tableId];
        for (var i = 0; i < tabledesc.rowSelectionOnClickHandlers.length; i++)
            tabledesc.rowSelectionOnClickHandlers[i](tableId, allClickedRows, rowClicked, isSelected)
    }
}
function updateJSTableDHTML(tableId) {
    if (tableId == null)
        throw "Implementation ERROR: trying to update a table that does not exist: <" + "null" + ">";
    if (PTC.jst.extu.isExtTable(tableId)) {
        PTC.jst.addRows(tableId, PTC.jst.getSavedRows(tableId));
        PTC.jst.clearSavedRows(tableId);
        return
    }
    var tabledesc = jstables[tableId];
    if (tabledesc == null)
        throw "Implementation ERROR: trying to update a table that does not exist: <" + tableId + ">";
    if (tabledesc.isMissingNeededAttrs()) {
        startGetJSTMABeforeTableGen(tableId);
        return
    }
    if (tabledesc.tree != null) {
        var colComp = getCollectionComponentByTableId(tableId);
        tabledesc.tree = buildDisplayTree(colComp.currentDisplay, colComp)
    }
    generateJSTableFromId(tableId)
}
function defineResizeFunction(td) {
    var ro = js_renderers.ro;
    var rot = js_renderers.rotypes;
    var columns = td.columns;
    for (var i = 0, l = columns.length; i < l; i++) {
        var column = columns[i];
        var colid = column.id;
        var r = null;
        var s = td.secureAttributesSet;
        if (s != null && s.contains(colid))
            r = ro["secure"];
        else if (column.rt != null)
            r = rot[column.rt];
        else
            r = ro[colid];
        if (r != null && r.resizef != null)
            column["resizef"] = r.resizef
    }
}
var MIN_HEADER_WIDTH = 5;
var DEFAULT_WIDTH = 60;
var HEADER = "_header";
function showResizedCellText(id) {
    var stdtbl = OLD_getTableById(id);
    if (stdtbl != null) {
        var columns = stdtbl.tabled.columns;
        var tb_els = new Array;
        var tbl = null;
        if (stdtbl.locked) {
            tbl = stdtbl.getLockedColsTbl();
            tb_els.push(tbl.tBodies[tbl.tBodies.length - 1])
        }
        tbl = stdtbl.getDOMTblElemForStdTbl();
        tb_els.push(tbl.tBodies[tbl.tBodies.length - 1]);
        if (tbl.tBodies[tbl.tBodies.length - 1] != null) {
            var clmStart = 0;
            for (t = 0,
            tl = tb_els.length; t < tl; t++) {
                var t_rows = tb_els[t].rows;
                if (t_rows)
                    for (var j = 0, l = t_rows.length; j < l; j++) {
                        var cells = t_rows[j].cells;
                        var clmCount = clmStart;
                        var multipleCells = 0;
                        var k = 0
                          , kl = cells.length;
                        while (k < kl) {
                            var isMultipleCellsFinished = false;
                            if (multipleCells > 0) {
                                clmCount--;
                                multipleCells--;
                                isMultipleCellsFinished = true
                            }
                            var column = columns[clmCount];
                            if (!stdtbl.skipColumn(column)) {
                                if (column.resizable && column.resizef != null) {
                                    column.resizef(cells[k], column);
                                    column["resizedCellWidth"] = cells[k].clientWidth
                                }
                                if (column.multipleCells > -1 && multipleCells == 0 && !isMultipleCellsFinished)
                                    multipleCells = column.multipleCells - 1;
                                ++k
                            }
                            ++clmCount
                        }
                    }
                clmStart = clmCount
            }
        }
        var scrlId = id + "_sd";
        var scrl = $(scrlId);
        if (scrl != null) {
            var tblHeight = tbl.clientHeight - 26;
            if (tblHeight > 0)
                scrl.style.height = tblHeight + "px"
        }
    }
}
function showResizedCellTextE(id) {
    showResizedCellText(id);
    var stdt = OLD_getTableById(id);
    stdt.syncTableAndDivs()
}
var isTableLoaded = false;
function postProcessingForResize(table_id) {
    var stdt = OLD_getTableById(table_id);
    if (stdt == null)
        return;
    if (stdt.isTrlReplay())
        return;
    isTableLoaded = true;
    if (isTableLoaded) {
        if (!$("resize_vline_div")) {
            var verticalRedlineDiv = document.createElement("DIV");
            verticalRedlineDiv.id = "resize_vline_div";
            verticalRedlineDiv.className = "resizeline";
            verticalRedlineDiv.style.display = "none";
            verticalRedlineDiv.style.height = stdt.getRDivHeight() + "px";
            document.body.appendChild(verticalRedlineDiv)
        }
        showResizedCellText(table_id);
        stdt.syncTableAndDivs();
        registerResizeL(stdt.tabled, adjustCellWidths)
    } else
        setTimeout("postProcessingForResize('" + table_id + "')", 50)
}
function jstSetNewWidthColumn(id, cell_index, new_w) {
    var cols = jstables[id].columns;
    if (cell_index < cols.length)
        cols[cell_index].width = new_w
}
function adjustCellWidths(id, cell_index, new_w, saveValues) {
    if (new_w < MIN_HEADER_WIDTH)
        new_w = MIN_HEADER_WIDTH;
    var stdtbl = OLD_getTableById(id);
    if (stdtbl != null) {
        var cells = stdtbl.getHeaderCells();
        if (cells != null && cell_index < cells.length) {
            var e_cell_index = -1;
            var cell = cells[cell_index];
            var e_new_w = 0;
            var w_chg = new_w - cell.offsetWidth;
            var t_width = getJSTableDiv(stdtbl.id).offsetWidth;
            if (t_width > 0) {
                var n_t_width = t_width + w_chg;
                var m_width = stdtbl.getJSTMTW();
                if (n_t_width < m_width) {
                    var c_indexes = stdtbl.tabled.getColumnToAdjust(cell_index);
                    if (c_indexes) {
                        e_cell_index = c_indexes.cell_i;
                        var e_col = stdtbl.tabled.columns[c_indexes.col_i];
                        e_new_w = parseInt(e_col.width) + (m_width - n_t_width)
                    } else
                        new_w = new_w + (m_width - n_t_width)
                }
            }
            cell.style.width = new_w + "px";
            jst_thr.adjustTHWhenResized(cell, new_w);
            jstSetNewWidthColumn(id, cell_index, new_w);
            if (saveValues !== false)
                storeResizedValues(id, cell.id, new_w);
            stdtbl.adjustDataCellsonResize(cell_index, new_w);
            if (e_cell_index > 0) {
                cell = cells[e_cell_index];
                cell.style.width = e_new_w + "px";
                jst_thr.adjustTHWhenResized(cell, e_new_w);
                jstSetNewWidthColumn(id, e_cell_index, e_new_w);
                if (saveValues !== false)
                    storeResizedValues(id, cell.id, e_new_w);
                stdtbl.adjustDataCellsonResize(e_cell_index, e_new_w)
            }
            stdtbl.updateFreezeAfterResizeChange();
            setTimeout("showResizedCellTextE('" + id + "');", 20)
        }
    }
}
var resize_columns = new Array;
function registerResizeL(tabled, tfunc) {
    var table_id = tabled.id;
    var c = tabled.getHeaderCells();
    if (c != null) {
        var cols = new Array;
        var th_suffix_l = jstables.jstc.TH_ID_SUFFIX.length + 1;
        var th_o = jst_thr;
        var c = tabled.getHeaderCells();
        var l = c.length;
        if (l > 0) {
            var tr_hgt = c[0].parentNode.clientHeight;
            for (var i = 0; i < l; i++) {
                var cell = c[i];
                var s = getElementsByClassNameAndTag(th_o.getResizeElClass(), cell, "SPAN");
                if (s != null && s.length == 1) {
                    var r = new JSTResize;
                    var cell_id = cell.id;
                    var c_id = cell_id.substr(table_id.length + 1, cell_id.length - table_id.length - th_suffix_l);
                    var col_d = getColumnDescriptor(tabled, c_id);
                    r.init(table_id, s[0], cell, col_d.resize_min_width);
                    r.cell_index = i;
                    r.fixt = tfunc;
                    cols.push(r);
                    jst_thr.adjustTH(tr_hgt, s[0])
                }
            }
        }
    }
}
function JSTResize() {}
JSTResize.prototype = {
    resizeTH: null,
    id: null,
    minWidth: MIN_HEADER_WIDTH,
    init: function(inId, inRspan, inTh, inMinWidth) {
        this.id = inId;
        this.rspan = inRspan;
        this.resizeTH = inTh;
        if (inMinWidth != null && inMinWidth > MIN_HEADER_WIDTH)
            this.minWidth = inMinWidth;
        this.body = document.getElementsByTagName("body")[0];
        this.mouseDownH = this.mouseDown.bindAsEventListener(this);
        this.mouseMoveH = this.mouseMove.bindAsEventListener(this);
        this.mouseUpH = this.mouseUp.bindAsEventListener(this);
        Event.observe(this.rspan, "mousedown", this.mouseDownH, false)
    },
    getResizeVerticalLineDiv: function() {
        return $("resize_vline_div")
    },
    startResizeD: function(e) {
        var t = $(this.id);
        var scrollL = 0;
        if (t.className === "gtunlockedtable")
            scrollL = t.parentNode.scrollLeft;
        var el = this.vline;
        this.oWidth = this.resizeTH.clientWidth;
        this.startP = PTC.browser.getElementOffsetLeft(this.resizeTH) + this.resizeTH.offsetWidth + 1 - scrollL;
        el.style.left = this.startP + "px";
        el.style.top = PTC.browser.getElementOffsetTop(this.resizeTH) + 3 + "px";
        var h_adj = 0;
        var stdt = OLD_getTableById(this.id);
        el.style.height = stdt.getRDivHeight() + "px";
        el.style.display = "";
        this.startPm = Event.pointerX(e)
    },
    stopResizeD: function() {
        var el = this.getResizeVerticalLineDiv();
        el.style.display = "none"
    },
    registerME: function() {
        if (JSTResize.resizeRunning)
            return;
        Event.observe(this.body, "mousemove", this.mouseMoveH, false);
        Event.observe(this.body, "mouseup", this.mouseUpH, false);
        JSTResize.resizeRunning = true
    },
    unRegisterME: function() {
        Event.stopObserving(this.body, "mousemove", this.mouseMoveH, false);
        Event.stopObserving(this.body, "mouseup", this.mouseUpH, false);
        JSTResize.resizeRunning = false;
        this.vline = null
    },
    mouseDown: function(e) {
        if (JSTResize.resizeRunning)
            return;
        this.vline = this.getResizeVerticalLineDiv();
        this.startResizeD(e);
        this.registerME();
        this.bodycursor = this.body.style.cursor;
        this.body.style.cursor = "e-resize";
        Event.stop(e)
    },
    mouseMove: function(e) {
        var new_w = this.resizeTH.clientWidth + (Event.pointerX(e) - this.startPm);
        if (new_w <= this.minWidth) {
            this.body.style.cursor = "default";
            Event.stop(e);
            return
        }
        this.body.style.cursor = "e-resize";
        this.vline.style.left = this.startP + (Event.pointerX(e) - this.startPm) + "px";
        Event.stop(e)
    },
    mouseUp: function(e) {
        var new_w = this.resizeTH.clientWidth + (Event.pointerX(e) - this.startPm);
        if (new_w < this.minWidth)
            new_w = this.minWidth;
        this.unRegisterME();
        this.stopResizeD();
        this.body.style.cursor = this.bodycursor;
        Event.stop(e);
        this.fixt(this.id, this.cell_index, new_w)
    },
    mouseOut: function(e) {
        var ee = Event.element(e);
        if (ee == this.body)
            this.mouseUpH(e);
        return true
    }
};
JSTResize.resizeRunning = false;
function CellWidthMap(cell, width) {
    this.cell = cell;
    this.width = width
}
function ColumnWidths(iColumnId, iWidth) {
    this.columnId = iColumnId;
    this.width = iWidth;
    this.toString = function() {
        return this.columnId + "=" + this.width
    }
}
function storeResizedValues(tableId, cellId, nWidth) {
    var tbl = jstables[tableId];
    var resizedMap = tbl.resizedMap;
    if (typeof resizedMap === "undefined")
        resizedMap = tbl["resizedMap"] = new Map;
    resizedMap.put(cellId, nWidth);
    tbl.resizedMap = resizedMap;
    jstables.userprefstorage.setColumnSizes(tableId, resizedMap.toString())
}
function Querystring(qs) {
    this.params = new Object;
    this.get = Querystring_get;
    if (qs == null)
        qs = location.search.substring(1, location.search.length);
    if (qs.length == 0)
        return;
    qs = qs.replace(/\+/g, " ");
    var args = qs.split("&");
    for (var i = 0; i < args.length; i++) {
        var value;
        var pair = args[i].split("=");
        var name = unescape(pair[0]);
        if (pair.length == 2)
            value = unescape(pair[1]);
        else
            value = name;
        this.params[name] = value
    }
}
function Querystring_get(key, default_) {
    if (default_ == null)
        default_ = null;
    var value = this.params[key];
    if (value == null)
        value = default_;
    return value
}
function getSelectedRows(tableId) {
    return getSelectedRowData(tableId)
}
function getSelectedRowData(tableId, filterExcluded) {
    var selected_rows = [];
    var rows = null;
    if (PTC.jst.extu.isExtTable(tableId))
        rows = PTC.jst.extu.getRowData(tableId);
    else {
        var table = OLD_getTableById(tableId);
        rows = table.rows
    }
    var count = rows.length;
    filterExcluded = filterExcluded === true;
    for (var i = 0; i < count; i++) {
        var item = rows[i];
        var isExcluded = filterExcluded ? item.isExcluded() : false;
        if (item.isSelected() && !isExcluded)
            selected_rows[selected_rows.length] = item
    }
    return selected_rows
}
function compare(a, b) {
    var a_is_null = a == null || a === "";
    if (b == null || b === "") {
        if (a_is_null)
            return 0;
        return -1
    }
    if (a_is_null)
        return 1;
    if (typeof a === "string" || a instanceof String)
        return a.localeCompare(b);
    if (a > b)
        return 1;
    else if (a < b)
        return -1;
    return 0
}
function compareIgnoreNull(a, b) {
    if (a > b)
        return 1;
    else if (a < b)
        return -1;
    return 0
}
function newDefaultCompareItemA(a, b, attr) {
    return compare(a.getAttr(attr), b.getAttr(attr))
}
function newDefaultCompareItem(a, b) {
    var attr = newDefaultCompareItem.sortattr;
    return compare(a.getAttr(attr), b.getAttr(attr))
}
newDefaultCompareItem.doOwnDscSort = false;
function newDefaultCompareNumberA(a, b, attr) {
    return compareIgnoreNull(a.getAttr(attr), b.getAttr(attr))
}
function newDefaultCompareNumber(a, b) {
    var attr = newDefaultCompareNumber.sortattr;
    return compareIgnoreNull(a.getAttr(attr), b.getAttr(attr))
}
newDefaultCompareNumber.doOwnDscSort = false;
function dscDefaultCompareItem(a, b) {
    var s = dscDefaultCompareItem.sortfunc(a, b);
    if (s == 0)
        return s;
    return -s
}
dscDefaultCompareItem.sortfunc = newDefaultCompareItem;
function newUniqueCompareItem(a, b) {
    return newUniqueCompareItemI(a, b, newUniqueCompareItem.csoa)
}
function newUniqueCompareItemI(a, b, soa) {
    var attrs = soa;
    if (attrs != null)
        for (var x = 0, xl = attrs.length; x < xl; x++) {
            var cs = attrs[x];
            var r = cs.compareFunc(a, b);
            if (r != 0)
                return cs.isASC ? r : -r
        }
    attrs = null;
    var t;
    attrs = newUniqueCompareItem.soattrs;
    for (var i = 0, l = attrs.length; i < l; i = i + 2) {
        t = compare(a.getAttr(attrs[i]), b.getAttr(attrs[i]));
        if (t != 0)
            return attrs[i + 1] ? t : -t
    }
    return 0
}
newUniqueCompareItem.csoa = null;
newUniqueCompareItem.sortfunc = newDefaultCompareItem;
newUniqueCompareItem.sortAsc = true;
function sortObjType(rowa, rowb) {
    var ta = getItemTypeTooltip(rowa);
    var tb = getItemTypeTooltip(rowb);
    var result = compare(ta, tb);
    if (result == 0) {
        var item1PType = rowa.getAttr("objPDMType");
        var item2PType = rowb.getAttr("objPDMType");
        var image1, image2;
        if (item1PType == null || item2PType == null) {
            image1 = rowa.getAttr("typeicon");
            image2 = rowb.getAttr("typeicon");
            if (image1 == image2)
                return 0;
            else if (image1 > image2)
                return 1;
            else
                return -1
        } else if (item1PType.indexOf("EPMDocument") != -1 && item2PType.indexOf("EPMDocument") != -1)
            if (item1PType == item2PType) {
                image1 = rowa.getAttr("typeicon");
                image2 = rowb.getAttr("typeicon");
                if (image1 == image2)
                    return 0;
                else if (image1 > image2)
                    return 1;
                else
                    return -1
            } else
                return item1PType > item2PType ? 1 : -1;
        else if (item1PType.indexOf("EPMDocument") != -1 && item2PType.indexOf("EPMDocument") == -1)
            return 1;
        else if (item1PType.indexOf("EPMDocument") == -1 && item2PType.indexOf("EPMDocument") != -1)
            return -1;
        else {
            var enumvalues = getTableEnumDescriptor(rowa.store.jsca_table, "objType");
            var item1OType = rowa.getAttr("objType");
            var item2OType = rowb.getAttr("objType");
            if (item1OType != null && item2OType != null && item1OType != item2OType) {
                var tooltip1 = enumvalues[item1OType];
                var tooltip2 = enumvalues[item2OType];
                if (tooltip1 != null && tooltip2 != null)
                    return tooltip1 > tooltip2 ? 1 : -1;
                else
                    return item1OType > item2OType ? 1 : -1
            } else
                return 0
        }
    }
    return result
}
function getItemTypeTooltip(row) {
    var enumvalues = getTableEnumDescriptor(row.store.jsca_table, "objType");
    if (enumvalues != null) {
        var obj_type_value = row.get("objType");
        var icon_obj = enumvalues[obj_type_value];
        if (icon_obj != null) {
            row.data["objTypeTT"] = icon_obj.tooltip;
            return icon_obj.tooltip
        }
    }
    var pdmType = row.get("objPDMType");
    if (pdmType != null) {
        var tt = GetObjTypeTooltip(pdmType);
        row.data["objTypeTT"] = tt;
        return tt
    }
    row.data["objTypeTT"] = null;
    return null
}
function getSoftTypeValue(row) {
    var value = null;
    if (row) {
        value = row.get("objType");
        if (!value)
            value = row.get("soft_type")
    }
    return value
}
function toggleSelectionExclude(tableid) {
    var tabledesc = jstables[tableid];
    if (tabledesc.tree == null) {
        var dataRows = getRowDataForJSTable(tableid);
        for (var i = 0; i < dataRows.length; i++) {
            var item = dataRows[i];
            if (item.isSelected() && !item.isSystemExcluded())
                item.excluded = !item.excluded
        }
        generateJSTable(tabledesc)
    } else {
        var currentTable = OLD_getTableById(tabledesc.id);
        var stdRows = currentTable.rows;
        var rows = currentTable.rows;
        for (var i = 0; i < rows.length; i++) {
            var stdRow = rows[i];
            if (stdRow.isSelected() && !stdRow.isSystemExcluded())
                stdRow.item.excluded = !stdRow.item.excluded
        }
        generateJsTreeTable(tabledesc)
    }
}
function getRowStyle(row) {
    var rowClass = row.evenrow ? "e" : "o";
    if (row.isExcluded())
        if (row.isSelected())
            rowClass = "srx";
        else
            rowClass = rowClass + "x";
    else if (row.isSelected())
        rowClass = "sr";
    else if (row.highlight)
        rowClass = "tablehighlightrowbg";
    if (row.highlightClass)
        rowClass = row.highlightClass;
    return rowClass
}
function WrappedItem(item) {
    this.item = item
}
WrappedItem.prototype.getAttr = function(attrName) {
    return this.item[attrName]
}
;
WrappedItem.prototype.setAttr = function(attrName, value) {
    this.item[attrName] = value
}
;
function createWrapperItem(inItem) {
    return typeof inItem["getAttr"] == "function" ? inItem : new WrappedItem(inItem)
}
Ext.ns("PTC.cadx.util");
PTC.cadx.util.log = log4javascript.getLogger("PTC.cadx.util");
PTC.cadx.util.StringSet = function(setItems) {
    var items = {};
    function constructor() {
        return {
            add: function(item) {
                if (!!item)
                    items[item] = true;
                else
                    throw "Adding null object to the StringSet";
            },
            addAll: function(_items) {
                if (!!_items)
                    if (Object.prototype.toString.apply(_items) === "[object Array]")
                        for (var i in _items)
                            if (_items[i] != null)
                                items[_items[i]] = true;
                            else
                                throw "Adding null object to the StringSet";
                    else
                        this.add(_items)
            },
            contains: function(item) {
                return !!item && items[item] === true
            },
            remove: function(item) {
                if (!!item)
                    delete items[item]
            }
        }
    }
    var _stringSet = constructor();
    _stringSet.addAll(setItems);
    return _stringSet
}
;
PTC.cadx.util.RemoveDescriptorsFromCollection = function(items, matchFunc) {
    if (!items)
        return;
    var length = items.length;
    if (length === undefined || length <= 0)
        return;
    var shiftWidth = 0;
    for (var i = 0; i < length; i++) {
        var item = items[i];
        if (item && matchFunc(item))
            shiftWidth++;
        else if (shiftWidth > 0)
            items[i - shiftWidth] = item
    }
    items.length = length - shiftWidth
}
;
PTC.cadx.util.GetMatchingDescriptorsFromCollection = function(items, matchFunc) {
    var matches = new Array;
    if (!items)
        return matches;
    var length = items.length;
    if (length <= 0)
        return matches;
    var i;
    for (i = 0; i < length; i++) {
        var item = items[i];
        if (item && matchFunc(item))
            matches.push(item)
    }
    return matches
}
;
PTC.cadx.util.RemoveColumnFromTableConfig = function(tableConfig, columnId) {
    var currentColumnModel = tableConfig.currentColumnModel;
    PTC.cadx.util.RemoveDescriptorsFromCollection(currentColumnModel.gridColumnModel, function(item) {
        return item.id == columnId
    });
    PTC.cadx.util.RemoveDescriptorsFromCollection(currentColumnModel.storeFields, function(item) {
        return item.name == columnId
    });
    var jsttd = tableConfig.jsttd, attribs;
    attribs = jsttd.formDataAttributes.split(":");
    PTC.cadx.util.RemoveDescriptorsFromCollection(attribs, function(item) {
        return item == columnId
    });
    jsttd.formDataAttributes = attribs.join(":");
    attribs = jsttd.tableDataAttributes.split(":");
    PTC.cadx.util.RemoveDescriptorsFromCollection(attribs, function(item) {
        return item == columnId
    });
    jsttd.tableDataAttributes = attribs.join(":");
    var altColumns = jsttd.altcolumns;
    var viewIds = tableConfig.pickView.items;
    var length = viewIds.length;
    for (var i = 0; i < length; i++) {
        var viewId = viewIds[i].fid;
        if (viewId !== undefined) {
            var viewDef = altColumns[viewId];
            if (viewDef !== undefined) {
                var viewCols = viewDef.columns;
                PTC.cadx.util.RemoveDescriptorsFromCollection(viewCols, function(item) {
                    return item.origId == columnId
                })
            }
        }
    }
}
;
PTC.cadx.util.getActiveWorkspaceName = function() {
    var wsCookie = PTC.cadx.util.getCookies()["WF-Workspace"];
    if (wsCookie === undefined)
        wsCookie = null;
    return wsCookie
}
;
PTC.cadx.util.getCurrentWorkspaceName = function() {
    var queryStr = document.location.search;
    if (queryStr == null || queryStr.length == 0)
        return null;
    if (queryStr[0] == "?")
        queryStr = queryStr.substring(1);
    queryStr = queryStr.replace(/\+/g, "%20");
    var queryParams = Ext.urlDecode(queryStr);
    var wsName = queryParams["wsName"];
    if (wsName === null || wsName === undefined)
        wsName = queryParams["ws"];
    return wsName === null || wsName === undefined ? null : wsName
}
;
PTC.cadx.util._safeDecode = function(encodedVal, decoderFunc) {
    var decodedVal = encodedVal;
    try {
        decodedVal = decoderFunc(encodedVal.replace(/\+/g, "%20"))
    } catch (exc) {
        PTC.cadx.util.log.warn(exc)
    }
    return decodedVal
}
;
PTC.cadx.util.getCookies = function(decoderFunc) {
    var cookies = {};
    var cookieStr = document.cookie;
    if (cookieStr == null || cookieStr.length == 0)
        return cookies;
    if (decoderFunc === undefined)
        decoderFunc = decodeURIComponent;
    var cookieParts = cookieStr.split("; ");
    var partsLen = cookieParts.length;
    for (var i = 0; i < partsLen; i++) {
        var name, value = "";
        var part = cookieParts[i];
        var equalIndx = part.indexOf("=");
        if (equalIndx == -1)
            name = PTC.cadx.util._safeDecode(part, decoderFunc);
        else {
            name = PTC.cadx.util._safeDecode(part.substring(0, equalIndx), decoderFunc);
            value = PTC.cadx.util._safeDecode(part.substring(equalIndx + 1), decoderFunc)
        }
        cookies[name] = value
    }
    return cookies
}
;
PTC.cadx.util.submitFormToNewPJLWindow = function(event, newURL, winName, props) {
    var form = getMainForm();
    var tableId = tableUtils.findTableID(event);
    var selections = tableUtils.getTable(tableId).getSelectionModel().selections.items;
    var oidArr = [];
    for (var i = 0, l = selections.length; i < l; i++)
        oidArr[i] = selections[i].get("oid");
    appendFormHiddenInput(form, "selected_oids", oidArr.join(","));
    submitFormToNewPJLWindow(newURL, winName, props, form);
    var selectedOidField = document.getElementById("selected_oids");
    if (selectedOidField)
        selectedOidField.parentNode.removeChild(selectedOidField)
}
;
var distanceFromleft = parseInt(screen.availWidth - 950) / 2;
var distanceFromTop = parseInt(screen.availHeight - 520) / 2;
var windowPositionForCustomize = "resizable=yes,scrollbars=yes,menubar=no,toolbar=no,location=no,status=no,width=950,height=520,left=" + distanceFromleft + ",top=" + distanceFromTop;
function dateEqual(d1, d2) {
    if (d1 != null && d1.getDate() == d2.getDate() && d1.getMonth() == d2.getMonth() && d1.getFullYear() == d2.getFullYear())
        return true;
    return false
}
function dateBetween(d1, d2, d3) {
    if (d1 == null)
        return false;
    var y1 = d1.getFullYear();
    var yc = d2.getFullYear();
    var m1 = d1.getMonth();
    var mc = null;
    var day1 = d1.getDate();
    var dc = null;
    if (yc > y1)
        return false;
    if (yc == y1) {
        mc = d2.getMonth();
        if (mc > m1)
            return false;
        if (mc == m1) {
            dc = d2.getDate();
            if (dc >= day1)
                return false
        }
    }
    yc = d3.getFullYear();
    if (yc < y1)
        return false;
    if (yc == y1) {
        mc = d3.getMonth();
        if (mc < m1)
            return false;
        if (mc == m1) {
            dc = d3.getDate();
            return dc > day1
        }
    }
    return true
}
function isAttributeFilterNull(v1) {
    if (v1 == null)
        return true;
    else if (typeof v1 === "string")
        if (v1.length == 0)
            return true;
    return false
}
function filterEqual(v1, v2) {
    if (v1 == null)
        return false;
    if (v1 instanceof Date) {
        var date2 = new Date(parseInt(v2));
        return dateEqual(v1, date2)
    }
    if (typeof v1 === "boolean") {
        var value2 = eval(v2);
        return v1 == value2
    }
    if (typeof v1 === "string")
        return v1.toUpperCase() == v2.toUpperCase();
    return v1 == v2
}
function filterBetween(v1, v2, v3) {
    if (v1 == null)
        return false;
    if (v1 instanceof Date) {
        var date2 = new Date(parseInt(v2));
        var date3 = new Date(parseInt(v3));
        return dateBetween(v1, date2, date3)
    }
    return v1 > v2 && v1 < v3
}
function filterLess(v1, v2) {
    if (v1 == null)
        return false;
    return v1 < v2
}
function filterLessOrEqual(v1, v2) {
    if (v1 == null)
        return false;
    return v1 < v2 || v1 == v2
}
function filterGreater(v1, v2) {
    if (v1 == null)
        return false;
    return v1 > v2
}
function filterGreaterOrEqual(v1, v2) {
    if (v1 == null)
        return false;
    return v1 > v2 || v1 == v2
}
function doFilterSelect(callback, selectId, tableId, url) {
    var select = document.getElementById(selectId);
    if (select != null) {
        var value = select.options[select.selectedIndex].value;
        if (value === "separator" || value == "___select_view____")
            return;
        if (value === "customize") {
            wfWindowOpen(url, "TableViewManager", windowPositionForCustomize);
            var tabledesc = jstables[tableId];
            if (tabledesc != null && tabledesc.active_filter != null)
                for (var i = 0, l = select.options.length; i < l; i++) {
                    var option = select.options[i];
                    if (option.value == tabledesc.active_filter) {
                        select.selectedIndex = i;
                        if (select.className && select.className.match("accessibleChange")) {
                            select.value = option.value;
                            select.initValue = option.value
                        }
                        break
                    }
                }
        } else {
            var tabledesc = jstables[tableId];
            tabledesc["NoModifiableIBA"] = false;
            callback(tableId, value, select)
        }
    } else
        throw "Can't find select element for table views with Id: " + selectId;
}
function doFilterSelect(callback, selectId, tableId, url) {
    var select = document.getElementById(selectId);
    if (select != null) {
        var value = select.options[select.selectedIndex].value;
        if (value === "separator" || value == "___select_view____")
            return;
        if (value === "customize") {
            wfWindowOpen(url, "TableViewManager", windowPositionForCustomize);
            var tabledesc = jstables[tableId];
            if (tabledesc != null && tabledesc.active_filter != null)
                for (var i = 0, l = select.options.length; i < l; i++) {
                    var option = select.options[i];
                    if (option.value == tabledesc.active_filter) {
                        select.selectedIndex = i;
                        if (select.className && select.className.match("accessibleChange")) {
                            select.value = option.value;
                            select.initValue = option.value
                        }
                        break
                    }
                }
        } else {
            var tabledesc = jstables[tableId];
            tabledesc["NoModifiableIBA"] = false;
            callback(tableId, value, select)
        }
    } else
        throw "Can't find select element for table views with Id: " + selectId;
}
function doFilterSelectExt(callback, filterid, tableId, url) {
    var select = null;
    if (filterid === "customize")
        wfWindowOpen(url, "TableViewManager", windowPositionForCustomize);
    else
        callback(tableId, filterid, select)
}
function JSTableFilter(id, changeColumns, jsexpr, frozenColumns) {
    this.id = id;
    this.changeColumns = changeColumns;
    this.jsexpr = jsexpr;
    if (frozenColumns)
        this.frozenColumns = frozenColumns
}
function changeJSTableFilter(tableid, filterid, selectel) {
    var tabledesc = PTC.jst.getTableDescriptor(tableid);
    if (tabledesc != null && filterid != null) {
        if (tabledesc.reloadTVChange) {
            reloadJSTableFilter(tableid, filterid, selectel);
            return
        }
        if (!PTC.jst.extu.isExtTable(tableid)) {
            jstChangeJSTableFilterOld(tabledesc, filterid, selectel);
            var formEl = document.forms["JSTablePrefsForm"];
            if (formEl != null)
                jstSaveActiveFilterid(tableid, filterid, formEl.action, false)
        } else {
            jstChangeJSTableFilterNew(tabledesc, filterid, selectel);
            jstSaveActiveFilterid(tableid, filterid, tabledesc.prefurl, false)
        }
    }
}
function jstChangeJSTableFilterOld(tabledesc, filterid, selectel) {
    var filter = tabledesc.filters[filterid];
    if (filter != null && filter.frozenColumns)
        tabledesc.frozen_cols = filter.frozenColumns;
    else
        tabledesc.frozen_cols = 0;
    filterJSTable(tabledesc, filterid);
    if (filterid != null)
        tabledesc.active_filter = filterid;
    tabledesc.clearTableCookies();
    tabledesc.updateTableCurrentSortValues();
    if (tabledesc.tree != null)
        resetCollapsedNodesOnFilter(tabledesc.tree.getRootNode().childLinks);
    tabledesc.generateI()
}
function jstChangeJSTableFilterNew(tabledesc, filterid, selectel) {
    if (filterid != null) {
        var desc = tabledesc;
        var filter = desc.filters[filterid];
        var newcolumns = desc.altcolumns[filterid];
        var f = function() {
            t.jcaTableConfig.LockColIndex = newcolumns.LockColIndex;
            PTC.jst.extu.swapColumns(t, newcolumns.columns);
            var sortInfo = {
                changeColumns: true
            };
            sortInfo["serverSortInfo"] = filter["serverSortInfo"];
            PTC.jst.syncSortInfo(t, sortInfo);
            jstExecJSTableFilter(desc, filter, true);
            desc.active_filter = filterid;
            delete t.wtableRef._defaultHeight;
            PTC.jst.extu.clearCachedColWidths(t)
        };
        var t = tableUtils.getTable(desc.id);
        f();
        if (t.jstdisplays) {
            var trid = PTC.jst.tree.c.getTreeId(desc.id);
            t = tableUtils.getTable(trid);
            desc = t.jcaTableConfig.jsttd;
            newcolumns = desc.altcolumns[filterid];
            f();
            PTC.jst.tree.c.resetTVId(tabledesc.id)
        }
    }
}
function reloadJSTableFilter(tableid, filterid, selectel) {
    var tabledesc = PTC.jst.getTableDescriptor(tableid);
    if (tabledesc != null && filterid != null) {
        if (!PTC.jst.extu.isExtTable(tableid)) {
            var sc = 0;
            var stdtbl = OLD_getTableById(tableid);
            if (stdtbl)
                sc = stdtbl.selcnt;
            var runf = true;
            if (sc > 0)
                runf = JCAConfirm("com.ptc.netmarkets.util.utilResource.CONFIRM_VIEW_CHANGE");
            if (runf)
                tabledesc.clearTableCookies();
            else {
                if (selectel)
                    selectel.value = tabledesc.active_filter;
                return
            }
        }
        tabledesc.active_filter = filterid;
        submitTablePerfsAndReload()
    }
}
function filterJSTable(tabledesc, filterid) {
    if (typeof startRecordPerfTime != "undefined")
        startRecordPerfTime("jstable.js - filterJSTable");
    if (filterid != null) {
        var filter = tabledesc.filters[filterid];
        if (filter != null) {
            var newcolumns = tabledesc.altcolumns[filterid];
            if (newcolumns != null)
                tabledesc.columns = newcolumns;
            execJSTableFilter(tabledesc, filter);
            setJSTableFilterStatus(tabledesc)
        }
    }
    if (typeof endRecordPerfTime != "undefined")
        endRecordPerfTime("jstable.js - filterJSTable")
}
function execJSTableFilter(tabledesc, filter) {
    var jsexpr = filter.jsexpr;
    var dataRows = getRowDataForJSTable(tabledesc.id);
    var dl = 0;
    if (dataRows != null)
        dl = dataRows.length;
    var visible_count = 0;
    var non_hidden_count = 0;
    if (tabledesc.reloadTVChange && jsexpr == null) {
        tabledesc.filteredCount = dl;
        tabledesc.nonHiddenCount = dl
    } else {
        eval("var filterFn = function flfn(item) { return " + jsexpr + "; }");
        for (var i = 0; i < dl; i++) {
            var item = dataRows[i];
            if (item != null)
                if (!item.isHidden()) {
                    non_hidden_count++;
                    if (jsexpr != null) {
                        item.setFiltered(!filterFn(item));
                        if (!item.isFiltered())
                            visible_count++
                    } else {
                        item.filtered = false;
                        visible_count++
                    }
                }
        }
        tabledesc.filteredCount = visible_count;
        tabledesc.nonHiddenCount = non_hidden_count
    }
}
function jstExecJSTableFilter(tabledesc, filter, tvchg, wtPanel) {
    if (typeof startRecordPerfTime !== "undefined")
        startRecordPerfTime("jstExecJSTableFilter");
    var jsexpr = filter.jsexpr;
    var tableId = tabledesc.id;
    var jst = PTC.jst;
    var wtpanel = wtPanel || jst.getExtCmp(tableId);
    var tree = wtpanel.tree;
    var grid = wtpanel.getGridPanel();
    var isDTree = tree && grid.jstdisplays;
    var isNotDTree = !isDTree;
    var gridStore = grid.store;
    var alreadyF = gridStore.isFiltered();
    var dataRows = null
      , i = 0
      , dl = 0;
    var tScroll = PTC.jca.table.scroll;
    var getDRows = function(tid) {
        if (isDTree)
            dataRows = PTC.jst.extu.getAllTreeRows(tid);
        else
            dataRows = getAllRowDataForJSTable(tid)
    };
    if (!alreadyF && jsexpr == null) {
        if (tvchg) {
            gridStore.suspendEvents();
            getDRows(tableId);
            dl = dataRows ? dataRows.length : 0;
            for (i = 0; i < dl; i++) {
                if (isNotDTree)
                    dataRows[i].setFiltered(false);
                if (tree)
                    dataRows[i].setAttrStore("pfiltered", false)
            }
            gridStore.resumeEvents();
            gridStore.fireEvent("datachanged", gridStore);
            tScroll.updateTableSize.defer(50, tScroll, [tableId])
        }
        if (typeof endRecordPerfTime !== "undefined")
            endRecordPerfTime("jstExecJSTableFilter");
        return
    }
    if (alreadyF) {
        gridStore.clearFilter(true);
        var c_id = tableId + "_WTablePanel.selectedOnlyViewItem";
        var c = Ext.getCmp(c_id);
        if (c && c.checked)
            c.setChecked(false, false)
    }
    getDRows(tableId);
    dl = dataRows ? dataRows.length : 0;
    if (dl > 0) {
        var eventsSuspended = jst.suspendDataStoreEvents(tableId);
        if (typeof startRecordPerfTime !== "undefined")
            startRecordPerfTime("jstExecJSTableFilter - filter loop");
        var fexpr = jsexpr != null;
        if (tree) {
            var m = new Map;
            var isPF = function(r) {
                var p = r.get("_parent");
                if (p) {
                    if (!r.get("_is_leaf"))
                        m.put(r.get("id"), r);
                    if (p == "-1")
                        return false;
                    var pn = m.get(p);
                    if (pn)
                        return pn.get("filtered") || pn.get("pfiltered")
                }
                return false
            }
        }
        if (dl > 0)
            var jstr = dataRows[0]instanceof JSTRec || dataRows[0]instanceof JSTRecDisp;
        eval("var filterFn = function flfn(item) { return " + jsexpr + "; }");
        for (i = 0; i < dl; i++) {
            var itemr = dataRows[i];
            if (itemr != null)
                if (!itemr.isHidden())
                    if (fexpr) {
                        var item = jstr ? itemr.r.data : itemr;
                        if (isNotDTree)
                            itemr.setFiltered(!filterFn(item));
                        if (tree)
                            itemr.setAttrStore("pfiltered", isPF(itemr))
                    } else {
                        if (isNotDTree)
                            itemr.setFiltered(false);
                        if (tree)
                            itemr.setAttrStore("pfiltered", false)
                    }
        }
        if (typeof endRecordPerfTime !== "undefined")
            endRecordPerfTime("jstExecJSTableFilter - filter loop");
        if (typeof startRecordPerfTime !== "undefined")
            startRecordPerfTime("jstExecJSTableFilter - resumeDataStoreEvents");
        if (eventsSuspended)
            jst.resumeDataStoreEvents(tableId, wtpanel.tree);
        if (typeof endRecordPerfTime !== "undefined")
            endRecordPerfTime("jstExecJSTableFilter - resumeDataStoreEvents");
        if (typeof startRecordPerfTime !== "undefined")
            startRecordPerfTime("jstExecJSTableFilter - filterBy");
        if (wtpanel.tree)
            PTC.jst.updateStoreFilterByTree(gridStore, wtpanel.gridPanel);
        else
            PTC.jst.updateStoreFilterBy(gridStore);
        tScroll.updateTableSize.defer(50, tScroll, [tableId]);
        if (typeof endRecordPerfTime !== "undefined")
            endRecordPerfTime("jstExecJSTableFilter - filterBy")
    }
    if (typeof endRecordPerfTime !== "undefined")
        endRecordPerfTime("jstExecJSTableFilter")
}
function setJSTFSExpCol(tabledesc) {
    if (tabledesc.tree != null) {
        tabledesc.filteredCount = tabledesc.tree.nDisplayedNodes;
        setJSTableFilterStatus(tabledesc)
    }
}
function setJSTableFilterStatus(tabledesc) {
    var filterStatusEl = document.getElementById(tabledesc.id + "_FilterStatus");
    if (filterStatusEl != null) {
        var size;
        if (tabledesc.rowData != null)
            size = tabledesc.rowData.length;
        if (!tabledesc.hasOwnProperty("nonHiddenCount"))
            tabledesc.sumNonHiddenRows();
        size = tabledesc.nonHiddenCount;
        if (tabledesc.hasOwnProperty("totalCount"))
            size = tabledesc.totalCount;
        var filtered = size;
        if (tabledesc.hasOwnProperty("filteredCount"))
            filtered = tabledesc.filteredCount;
        var message = "";
        if (tabledesc.hasOwnProperty("filter_status_message"))
            message = tabledesc.filter_status_message;
        if (filtered > size)
            filtered = size;
        message = message.replace("{1}", String(filtered));
        message = message.replace("{0}", String(size));
        filterStatusEl.innerHTML = " " + message
    }
}
function std_row(n, nodeData, jsNode, jsLink, lastNodeRowOfParent) {
    this.index = n;
    this.id = "STDROW" + n;
    this.item = nodeData;
    this.jsNode = jsNode;
    this.jsLink = jsLink;
    this.linkItem = jsLink != null ? jsLink.getLinkData() : new JSTableObject;
    this.lastNodeRowOfParent = lastNodeRowOfParent
}
std_row.prototype = {
    selected: false,
    displayed: true,
    excluded: false,
    highlight: false,
    firstChildOfRoot: false,
    nonSelectable: false,
    allInstanceSelectionMode: true,
    renderedRow: null,
    columnCellsToUpdateDisplay: null,
    needRowClassUpdate: false,
    imageWidth: 0,
    htmlRow: null,
    select: function(id, value) {
        var el = document.getElementById(id);
        if (el != null) {
            el.checked = value;
            el.defaultChecked = value
        }
    },
    getAttr: function(attrName) {
        var nodeAttr = this.item[attrName];
        if (nodeAttr != null)
            return nodeAttr;
        if (this.linkItem != null) {
            var linkAttr = this.linkItem[attrName];
            if (linkAttr != null)
                return linkAttr
        }
        return null
    },
    setAttr: function(attrName, value, tabledesc) {
        if (this.item.hasAttribute(attrName))
            this.item[attrName] = value;
        else if (this.linkItem.hasAttribute(attrName))
            this.linkItem[attrName] = value;
        else {
            alert("ERROR : std_row setAttr " + attrName + " not found");
            return
        }
        synchronizeAllTreeNodeInstancesDisplayForColumn(this, attrName, tabledesc)
    },
    sameAs: function(otherStdRow) {
        if (this.jsNode == null) {
            alert("ERROR : std_row.sameAs method cannot be called- jsNode is null");
            return
        }
        return this.jsNode.id == otherStdRow.jsNode.id
    },
    setSelected: function(value, cb_item, ct) {
        var primary_o = this;
        if (this.allInstanceSelectionMode)
            primary_o = this.item;
        if (cb_item != null && ct != null)
            cb_item(primary_o, value, ct);
        else
            primary_o.selected = value;
        this.setColumnDirty("selection")
    },
    getPID: function() {
        return this.item.getPID()
    },
    isFiltered: function() {
        if (this.anyParentHidden)
            return true;
        return this.item.isFiltered()
    },
    isHidden: function() {
        return this.item.isHidden()
    },
    isHiddenFromUser: function() {
        if (this.anyParentHidden)
            return true;
        return this.item.isHiddenFromUser()
    },
    anyParentHidden: false,
    isHiddenFromUser: function() {
        if (this.anyParentHidden)
            return true;
        return this.item.isHiddenFromUser()
    },
    setNonSelectable: function(selectable) {
        this.nonSelectable = selectable;
        this.setColumnDirty("selection")
    },
    isSelected: function() {
        if (this.nonSelectable)
            return false;
        if (this.allInstanceSelectionMode)
            return this.item.isSelected();
        return this.selected
    },
    isSelectable: function() {
        if (this.hasOwnProperty("nonSelectable") && this.nonSelectable)
            return false;
        return this.item.isSelectable()
    },
    isSystemExcluded: function() {
        return this.item.isSystemExcluded()
    },
    isExcluded: function() {
        if (this.allInstanceSelectionMode)
            return this.item.isExcluded();
        return this.excluded || this.isSystemExcluded()
    },
    setSystemExcluded: function(exclude) {
        this.item.setSystemExcluded(exclude);
        this.needRowClassUpdate = true
    },
    setExcluded: function(excluded, setExcludeAllInstances) {
        var primary_o = this;
        if (this.allInstanceSelectionMode)
            primary_o = this.item;
        primary_o.excluded = excluded;
        this.needRowClassUpdate = true;
        if (this.allInstanceSelectionMode && setExcludeAllInstances != false)
            if (this.jsNode != null) {
                var allInstances = this.jsNode.getAllInstances();
                for (var i = 0; i < allInstances.length; i++) {
                    var otherJsNodeInst = allInstances[i];
                    otherJsNodeInst.stdRow.setExcluded(excluded, false)
                }
            }
    },
    isDisplayed: function() {
        return true;
        if (this.isHiddenFromUser())
            return false;
        var is_displayed = this.item.display;
        if (typeof is_displayed === "string")
            if (is_displayed == "true")
                is_displayed = true;
            else
                is_displayed = false;
        return is_displayed
    },
    needTreeNodeImageUpdate: function() {
        this.setColumnDirty("treeNodeImage")
    },
    setColumnDirty: function(columnId, tabledesc, validate) {
        if (this.columnCellsToUpdateDisplay == null)
            this.columnCellsToUpdateDisplay = new Array;
        if (tabledesc != null && validate) {
            var column = getColumnDescriptor(tabledesc, columnId);
            if (!isNeedCellId(column)) {
                alert("Cells in column " + columnId + " doesn't have cellid. Cannot set for updating display");
                return
            }
        }
        if (this.isColumnDirty(columnId))
            return;
        this.columnCellsToUpdateDisplay[this.columnCellsToUpdateDisplay.length] = columnId
    },
    isColumnDirty: function(columnId) {
        for (var i = 0; i < this.columnCellsToUpdateDisplay.length; i++) {
            var dirtyColumn = this.columnCellsToUpdateDisplay[i];
            if (dirtyColumn == columnId)
                return true
        }
        return false
    },
    updateCellDisplay: function(stdtbl, columnId) {
        var tabledesc = stdtbl.tabled;
        if (columnId === "selection") {
            var htmlRow = this.htmlRow;
            if (stdtbl)
                htmlRow = stdtbl.getHtmlRowHoldingSelection(this);
            if (htmlRow == null) {
                this.htmlRow = null;
                return true
            }
            stdtbl.updateRowClassI(this, htmlRow);
            var cell = htmlRow.cells[0];
            if (cell != null)
                if (this.nonSelectable == true || this.item && this.item.nonSelectable === true) {
                    this.setSelected(false);
                    cell.lastChild.checked = this.isSelected();
                    cell.lastChild.disabled = " disabled "
                } else {
                    cell.lastChild.disabled = "";
                    cell.lastChild.checked = this.isSelected();
                    cell.lastChild.defaultChecked = this.isSelected()
                }
            else
                return false;
            return true
        }
        if (columnId === "treeNodeImage") {
            columnId = getColumnToRenderTreeNodes(tabledesc);
            if (columnId == null) {
                alert("ERROR : Cannot update tree node image column. No tabledesc.columnToRenderTreeNode defined");
                return
            }
        }
        var cellId_ps = "";
        if (tabledesc.tree != null)
            cellId_ps = "_" + this.id;
        var columndesc = getColumnDescriptor(tabledesc, columnId);
        if (columndesc == null)
            return true;
        if (!isNeedCellId(columndesc)) {
            alert("ERROR : column has no cellid set. cannot update column. Set column.needId to true");
            return false
        }
        var cellid = getCellId(tabledesc, columnId, this.item) + cellId_ps;
        var cell = document.getElementById(cellid);
        if (cell != null)
            cell.innerHTML = columndesc.attrRenderer(tabledesc, columndesc, this);
        else
            return false;
        return true
    },
    updateDisplay: function(stdtbl) {
        if (stdtbl) {
            if (this.needRowClassUpdate) {
                var rowClass = getRowStyle(this);
                changeRowClass(this.htmlRow, rowClass);
                this.needRowClassUpdate = false
            }
            if (this.columnCellsToUpdateDisplay == null)
                return true;
            for (var i = 0; i < this.columnCellsToUpdateDisplay.length; i++) {
                var columnIdToUpdate = this.columnCellsToUpdateDisplay[i];
                var updated = this.updateCellDisplay(stdtbl, columnIdToUpdate);
                if (!updated) {
                    this.columnCellsToUpdateDisplay = null;
                    return false
                }
            }
            this.columnCellsToUpdateDisplay = null
        }
        return true
    },
    assignDomRowL: function(stdtbl, domRow, domRow2) {
        var updateHTMLValues = stdtbl.getRow(this, domRow);
        var cellsInnerHTML = updateHTMLValues.cellsHTML;
        var cellids = updateHTMLValues.idsofcells;
        var k = 0;
        if (cellsInnerHTML != null && cellsInnerHTML.length) {
            k = domRow.cells.length;
            for (var j = 0; j < k; ++j) {
                var cell = domRow.cells[j];
                cell.innerHTML = cellsInnerHTML[j];
                if (cellids[j] != undefined)
                    cell.setAttribute("id", cellids[j]);
                else
                    cell.setAttribute("id", "")
            }
            if (domRow2)
                for (var j = k, m = 0, l = cellsInnerHTML.length; j < l; ++j,
                m++) {
                    cell = domRow2.cells[m];
                    cell.innerHTML = cellsInnerHTML[j];
                    if (cellids[j] != undefined)
                        cell.setAttribute("id", cellids[j]);
                    else
                        cell.setAttribute("id", "")
                }
        }
    },
    assignDomRow: function(stdtbl, domRow, domRow2) {
        var l_tabledesc = stdtbl.tabled;
        var cells = stdtbl.rendererRowPercentWidthCells(l_tabledesc, this, null);
        var cell_index = 0;
        var l_columns = l_tabledesc.columns;
        var TRPrevChildElement = null;
        for (var i = 0, l = l_columns.length; i < l; i++) {
            var column = l_columns[i];
            if (stdtbl.skipColumn(column))
                continue;
            var cellId_ps = null;
            if (l_tabledesc.tree != null) {
                var appendCellId_ps = false;
                if (getColumnToRenderTreeNodes(l_tabledesc) == column.id) {
                    appendCellId_ps = true;
                    column.needId = true
                } else if (isNeedCellId(column))
                    appendCellId_ps = true;
                if (appendCellId_ps)
                    cellId_ps = "_" + this.id
            }
            var TRElement = TRPrevChildElement == null ? domRow.firstChild : TRPrevChildElement.nextSibling;
            TRPrevChildElement = TRElement;
            if (isNeedCellId(column)) {
                var cellId = getCellId(l_tabledesc, column.id, this.item);
                if (cellId_ps != null)
                    cellId += cellId_ps;
                TRElement.setAttribute("id", cellId)
            } else
                TRElement.setAttribute("id", "");
            var cell_value = cells[cell_index++];
            TRElement.innerHTML = cell_value
        }
        this.htmlRow = domRow
    },
    isStdRowInArray: function(stdRowArray) {
        for (var i = 0; i < stdRowArray.length; i++) {
            var rowInArray = stdRowArray[i];
            if (rowInArray.sameAs(this))
                return true
        }
        return false
    }
};
function tableSizingDimensions(tid) {
    this.id = tid;
    this.footerHeight = 0;
    this.useWindowSize = true;
    this.offsetFromTop = 0;
    var l_win = window;
    var tableInIframe = parent != self && parent == top && typeof parent.$ !== "undefined";
    if (tableInIframe) {
        l_win = parent;
        var i_el = l_win.$("tlnContentArea")
    }
    if (typeof l_win.PTC.browser !== "undefined" && l_win.PTC.browser != null)
        this.windowHeight = l_win.PTC.browser.getWindowHeight();
    this.useWindowHeight = false;
    this.getTableSizingDimensions(i_el)
}
tableSizingDimensions.prototype = {
    getOFT: function(el) {
        var ot = 0;
        var c = el;
        while (c != null) {
            ot += c.offsetTop;
            c = c.offsetParent
        }
        return ot
    },
    getTableSizingDimensions: function(s_el) {
        var el = null;
        this.offsetFromTop = 0;
        if (s_el != null)
            this.offsetFromTop += this.getOFT(s_el);
        var tel = null;
        el = $("table_" + this.id);
        if (el != null) {
            tel = el;
            this.offsetFromTop += this.getOFT(el)
        }
        el = $(this.id + "_footer_sec");
        var isJSCA = false;
        if (el == null) {
            el = $("paging_" + this.id + "_paging");
            isJSCA = true
        }
        if (el != null)
            this.footerHeight = el.offsetHeight;
        var space_below_footer = 0;
        if (isJSCA) {
            var footer = $("footer");
            if (footer) {
                this.footerHeight = this.footerHeight + footer.offsetHeight;
                if (footer.offsetHeight > 0 && $("twoPanes")) {
                    space_below_footer = PTC.browser.getWindowHeight() - (PTC.browser.getElementOffsetTop(footer) + footer.offsetHeight);
                    if (space_below_footer < 0)
                        space_below_footer = 0
                }
            }
            var serverStats = $("servletRequestStats");
            if (serverStats)
                this.footerHeight = this.footerHeight + serverStats.offsetHeight
        }
        var not_body = tel ? true : false;
        var pel = null;
        var pbadj = space_below_footer;
        while (not_body) {
            pel = tel.parentNode;
            if (pel.className === "wizDialogContentArea")
                pbadj += this.windowHeight * 0.3;
            if (pel == null || pel == tel || document.body == pel || pel.className === "dojoSplitPane")
                not_body = false;
            else
                tel = pel
        }
        if (document.defaultView && document.defaultView.getComputedStyle)
            var dv = document.defaultView;
        if (tel != null) {
            tel = tel.nextSibling;
            while (tel) {
                if ("resize_vline_div" == tel.id)
                    pbadj += 10;
                else if (tel.tagName === "HR")
                    pbadj += 18;
                else if (Ext.isIE) {
                    if (tel.clientHeight)
                        if (tel.offsetHeight)
                            pbadj += tel.offsetHeight
                } else if (tel.offsetHeight) {
                    pbadj += tel.offsetHeight;
                    var xstyle = null;
                    if (dv)
                        var xstyle = dv.getComputedStyle(tel, "");
                    if (tel.style.marginTop != null && tel.style.marginTop.length > 0)
                        pbadj += parseInt(tel.style.marginTop);
                    else if (xstyle && xstyle.marginTop != null && xstyle.marginTop.length > 0)
                        pbadj += parseInt(xstyle.marginTop);
                    if (tel.style.marginBottom != null && tel.style.marginBottom.length > 0)
                        pbadj += parseInt(tel.style.marginBottom);
                    else if (xstyle && xstyle.marginBottom != null && xstyle.marginBottom.length > 0)
                        pbadj += parseInt(xstyle.marginBottom)
                }
                tel = tel.nextSibling
            }
        }
        var h_adjustment = 20;
        this.pageBottomAdj = pbadj + h_adjustment
    }
};
var tableArray = new Array;
var isDOMSupported = false;
var lastSelectionIndex = -1;
var lastSelectionValue = true;
var CurrentSortIdForTable = new Array;
var revcompare;
var CurrentSortStateForTable = new Array;
var colIdsForDefaultSorting = new Array;
var issortingreqired = false;
var sort_tid = null;
var sort_compare = null;
var sort_target = null;
var sort_tableId = null;
var headerSpacerHeight = 47;
function getTableById(tableId) {
    for (var i = 0, l = tableArray.length; i < l; i++)
        if (tableArray[i].id == tableId)
            return tableArray[i];
    return null
}
function getTableIndexById(tableId) {
    for (var i = 0, l = tableArray.length; i < l; i++)
        if (tableArray[i].id == tableId)
            return i;
    return -1
}
function stdTable(td, externalDiv, std_rows) {
    isDOMSupported = this.analyzeClient();
    var rowData = td.rowData;
    this.rows = new Array;
    this.tabled = td;
    this.id = td.id;
    this.initRowHeight();
    this.externalDiv = "table_" + td.id;
    if (typeof this.tabled.pageSize != "undefined")
        this.prefPageSize = this.tabled.pageSize;
    this.prefTableHeight = this.MAX_HEIGHT;
    this.sizingDimensions = new tableSizingDimensions(this.id);
    this.calculatePreferedTableHeight();
    this.pageSize = this.isTrlReplay() && this.useViewportImpl() ? 1E4 : this.prefPageSize;
    this.tableHeight = this.prefTableHeight;
    if (std_rows != null)
        this.rows = std_rows;
    else {
        var it, ro;
        for (var i = 0, l = rowData.length; i < l; i++) {
            it = rowData[i];
            it.resetRowRefs(td.id);
            ro = new std_row(i,it);
            it.addRowRef(ro);
            this.rows[i] = ro
        }
    }
    this.determineTableRender(std_rows);
    if (this.rows.length > 0 && std_rows == null)
        this.sortBeforeDisplay();
    this.computeMWAndADJColumns()
}
stdTable.prototype = {
    MIN_PAGESIZE: 10,
    VIEWPORT: "V",
    DOM: "D",
    CORNER_EL_SUFFIX: "_corner_spacer",
    CORNER_EL_IMG_SUFFIX: "_corner_spacer_image",
    pageSize: 10,
    prefPageSize: 10,
    MIN_VIEWPORT_ROW_SIZE: 22,
    MAX_HEIGHT: 350,
    MAX_HEIGHT_with_pagination: 350,
    MAX_HEIGHT_without_pagination: 265,
    tvp_dhse: Ext.isIE,
    DEF_HEADER_ROW_HEIGHT: 24,
    DEF_TREE_ROW_HEIGHT: 29,
    MIN_TABLE_WIDTH: 200,
    domr: null,
    viewport: false,
    tbodyScrollable: false,
    multiSelect: true,
    selectedItemRequired: true,
    CounterForScroll: 0,
    CounterForScroll_tid: null,
    keyCodeForScroll: 0,
    visibleTop: -1,
    visibleCount: 0,
    hideRows: true,
    computeFreezeSettings: function() {
        var column_i = this.tabled.getFColumnCnt();
        if (column_i > 0) {
            var il = this.tabled.getFCIndexLimit();
            column_i += il.iadj;
            if (column_i > il.limit)
                column_i = il.limit;
            if (column_i < this.tabled.columns.length)
                this.locked = true;
            else
                this.locked = false
        } else
            this.locked = false;
        if (this.locked) {
            this.domr = jstvpfimpl;
            this.locked_index = column_i;
            this.locked_e = {
                e: this.locked_index
            };
            this.locked_s = {
                s: this.locked_index
            }
        } else
            this.domr = jstvpimpl
    },
    determineTableRender: function(std_rows) {
        this.locked = false;
        if (isDOMSupported && this.useViewportImpl()) {
            this.computeFreezeSettings();
            this.implModel = "V";
            this.visibleTop = 0;
            this.treemode = std_rows != null;
            this.viewport = true;
            this.mousewheelevent = false;
            if (Ext.isIE && !this.treemode) {
                var rowData = this.tabled.rowData;
                if (rowData != null) {
                    this.sorted = new Array(rowData.length);
                    for (var i = 0, l = rowData.length; i < l; i++)
                        this.sorted[i] = i
                }
            }
            this.getRow.hideRows = false
        } else if (isDOMSupported) {
            this.implModel = "D";
            this.domr = jstdomimpl;
            this.tabled.assignW = true
        } else {
            this.implModel = "O";
            this.domr = oldhtmlimpl
        }
    },
    skipColumn: function(column) {
        return this.tabled.tree != null && column.id === "typeicon" && this.tabled.jsca != true
    },
    getPrefix: function(name, index) {
        var n = index.toString();
        var length = name.length - n.length;
        return name.substring(0, length)
    },
    runPostHtmlFunction: function() {
        this.postHtmlFunction();
        this.onRowsVisibleChange()
    },
    render: function() {
        this.domr.render(this)
    },
    update: function() {},
    render_h: function(lcols) {
        var l_tabledesc = this.tabled;
        var tableRender = "";
        tableRender += '<TR class="tableheader" onselectstart="return false;"  ';
        tableRender += " height=" + this.h_rowheight + " ";
        tableRender += ">";
        var l_columns = l_tabledesc.columns;
        if (l_columns != null) {
            var scol = 0;
            var ecol = l_columns.length;
            if (lcols != null) {
                if (lcols.hasOwnProperty("s"))
                    scol = lcols.s;
                if (lcols.hasOwnProperty("e"))
                    ecol = lcols.e
            }
            for (var i = scol; i < ecol; i++) {
                var attrname = l_columns[i].id;
                if (this.skipColumn(l_columns[i]))
                    continue;
                var rfunc = js_renderers.th[attrname];
                if (rfunc == null || typeof rfunc === "string")
                    rfunc = js_renderers.th.defaultRenderer;
                tableRender += rfunc(l_tabledesc, l_columns[i])
            }
        }
        tableRender += "</TR>";
        return tableRender
    },
    get_header: function() {
        return this.render_h()
    },
    get_l_header: function() {
        return this.render_h(this.locked_e)
    },
    get_unl_header: function() {
        return this.render_h(this.locked_s)
    },
    calculateCellIds: function(l_tabledesc, row, cells) {
        var updateHTML = new Object;
        updateHTML.cellsHTML = cells;
        var cellids = new Array(cells.length);
        var l_columns = l_tabledesc.columns;
        if (l_columns != null) {
            var target_index = 0;
            var cellId_ps = "";
            if (l_tabledesc.tree != null)
                cellId_ps = "_" + this.id;
            for (var i = 0, l = l_columns.length; i < l; i++) {
                var column = l_columns[i];
                var cellcount = column.multipleCells;
                if (cellcount < 0) {
                    if (isNeedCellId(column, row.item))
                        cellids[target_index] = getCellId(l_tabledesc, column.id, row.item) + cellId_ps;
                    cellcount = 1
                }
                target_index += cellcount
            }
        }
        updateHTML.idsofcells = cellids;
        return updateHTML
    },
    changeTHClass: function(node, newclass) {
        var atts = node.attributes;
        for (var j = 0, l = atts.length; j < l; j++) {
            var item = atts.item(j);
            if (item.nodeName === "class") {
                item.nodeValue = newclass;
                return true
            }
        }
        return false
    },
    updateTHSortOff: function(localid, tableid) {
        var target = document.getElementById(localid);
        if (target != null) {
            this.changeTHClass(target, jstables.jstc.JSTABLE_TBL_TH);
            var textTdEl = document.getElementById(localid + "_lbl");
            var size = target.offsetWidth;
            var imageEl = document.getElementById(localid + "_image");
            if (imageEl != null)
                imageEl.setAttribute("src", "com/ptc/core/ui/images/sp.gif");
            if (textTdEl != null)
                this.changeTHClass(textTdEl, jstables.jstc.JSTABLE_TBL_TH_LBL)
        }
    },
    updateTHSortOn: function(currid, tableid) {
        var target = document.getElementById(currid);
        if (target != null) {
            this.changeTHClass(target, jstables.jstc.JSTABLE_TBL_STH);
            var column_id = currid.substr(tableid.length + 1, currid.length - tableid.length - (jstables.jstc.TH_ID_SUFFIX.length + 1));
            var url = getChangedSortImage(tableid, column_id);
            var imageEl = document.getElementById(currid + "_image");
            imageEl.setAttribute("src", url);
            var textTdEl = document.getElementById(currid + "_lbl");
            if (textTdEl != null)
                this.changeTHClass(textTdEl, jstables.jstc.JSTABLE_TBL_STH_LBL)
        }
    },
    rendererRowPercentWidthCells: function(l_tabledesc, row, domrow, lcols) {
        var scol = 0;
        var l_columns = l_tabledesc.columns;
        var cells = null;
        if (l_columns != null) {
            var ecol = l_columns.length;
            if (lcols != null) {
                if (lcols.hasOwnProperty("s"))
                    scol = lcols.s;
                if (lcols.hasOwnProperty("e"))
                    ecol = lcols.e
            }
            cells = new Array;
            for (var i = scol; i < ecol; i++) {
                var column = l_columns[i];
                if (this.skipColumn(column))
                    continue;
                if (column.multipleCells > -1) {
                    if (column.multipleCells > 0)
                        cells = cells.concat(column.attrRenderer(l_tabledesc, column, row))
                } else {
                    var cell = column.attrRenderer(l_tabledesc, column, row);
                    if (typeof column.postRenderer === "function")
                        cell = column.postRenderer(l_tabledesc, column, row, cell);
                    cells[cells.length] = cell
                }
            }
        }
        return cells
    },
    render_r: function(row, domrow, lcols) {
        var l_tabledesc = this.tabled;
        var tableRender = "";
        if (domrow == null) {
            var rowClass = getRowStyle(row);
            tableRender += "<TR ";
            if (this.useViewportImpl())
                tableRender += " height=" + this.rowheight + " ";
            tableRender += 'class="' + rowClass + '"';
            if (this.hideRows && row.item.isHiddenFromUser())
                tableRender += ' style="display: none;" ';
            tableRender += ">"
        }
        var cells = this.rendererRowPercentWidthCells(l_tabledesc, row, domrow, lcols);
        if (domrow != null)
            return this.calculateCellIds(l_tabledesc, row, cells);
        else {
            var cell_index = 0;
            var cell_increment = 1;
            var l_columns = l_tabledesc.columns;
            var srt = 0;
            var end = l_columns.length;
            if (lcols != null) {
                if (lcols.hasOwnProperty("s"))
                    srt = lcols.s;
                if (lcols.hasOwnProperty("e"))
                    end = lcols.e
            }
            var tr_strings = new Array;
            tr_strings.push(tableRender);
            for (var i = srt; i < end; i++) {
                var column = l_columns[i];
                if (this.skipColumn(column))
                    continue;
                var cell_value = cells[cell_index];
                cell_increment = 1;
                if (column.multipleCells > -1) {
                    cell_increment = column.multipleCells;
                    if (cell_increment > 0)
                        cell_value = cells.slice(cell_index, cell_index + cell_increment)
                }
                if (cell_increment > 0) {
                    var cellId_ps = null;
                    if (l_tabledesc.tree != null) {
                        var appendCellId_ps = false;
                        if (getColumnToRenderTreeNodes(l_tabledesc) == column.id) {
                            appendCellId_ps = true;
                            column.needId = true
                        } else if (isNeedCellId(column, row))
                            appendCellId_ps = true;
                        if (appendCellId_ps)
                            cellId_ps = "_" + row.id
                    }
                    tr_strings.push(column.cellRenderer(l_tabledesc, column, row.item, cell_value, cellId_ps));
                    cell_index += cell_increment
                }
            }
            tr_strings.push("</TR>");
            tableRender = tr_strings.join("")
        }
        return tableRender
    },
    getRow: function(row, domrow) {
        return this.render_r(row, domrow)
    },
    get_LRow: function(row, domrow) {
        return this.render_r(row, domrow, this.locked_e)
    },
    get_UNLRow: function(row, domrow) {
        return this.render_r(row, domrow, this.locked_s)
    },
    get_trailer: function() {
        return ""
    },
    selectAllRows: function(value, prefix, cb_item) {
        this.domr.selectAllRows(value, prefix, cb_item, this)
    },
    postHtmlFunction: function() {
        this.domr.postHtmlFunction(this)
    },
    onRowsScrollingChange: function() {
        this.domr.onRowsScrollingChange(this)
    },
    onRowsVisibleChange: function() {
        this.domr.onRowsVisibleChange(this)
    },
    updateForFindInPage: function() {
        this.domr.updateForFindInPage(this)
    },
    getJSTableVisibleRows: function(dataRows) {
        var non_hidden_count = 0;
        if (dataRows != null)
            for (var i = 0, l = dataRows.length; i < l; i++) {
                var item = dataRows[i];
                if (item != null)
                    if (!item.isHiddenFromUser())
                        non_hidden_count++
            }
        return non_hidden_count
    },
    showEmptyTableMessage: function() {
        this.domr.showEmptyTableMessageI(this)
    },
    selcnt: 0,
    updateJSTSelectCount: function() {
        var el = document.getElementById(this.id + "_scount");
        if (el != null)
            el.innerHTML = this.selcnt
    },
    externalDiv: null,
    external_div_elem: null,
    getExternalDIVElemForStdTbl: function() {
        if (this.external_div_elem != null)
            return this.external_div_elem;
        if (this.externalDiv != null)
            this.external_div_elem = document.getElementById(this.externalDiv);
        return this.external_div_elem
    },
    getDomTblRowForStdTblRow: function(row) {
        return this.getDomTblRowForStdTblRowI(row)
    },
    getDomTblRowForStdTblRowI: function(row, getlocked) {
        if (!isDOMSupported) {
            notSupported();
            return null
        }
        var row_index = row.index;
        if (this.viewport == false) {
            var theDOMTbl = this.getDOMTblElemForStdTbl();
            if (this.tbodyScrollable)
                row_index += 1;
            return theDOMTbl.rows[row_index]
        }
        if (row.item.isDisplayed() == false)
            return null;
        var i = 0;
        var found = false;
        if (row.htmlRow != null) {
            i = row.htmlRow.sectionRowIndex;
            found = true
        } else {
            var lower = this.visibleTop;
            var upper = this.visibleTop + this.pageSize - 1;
            for (var j = lower; !found && j <= upper; ++j)
                if (this.visibleRows[j] == row_index)
                    found = true;
                else
                    ++i
        }
        if (!found)
            return null;
        var theDOMTbl = null;
        if (this.locked && getlocked)
            theDOMTbl = this.getLockedColsTbl();
        else
            theDOMTbl = this.getDOMTblElemForStdTbl();
        var theTableBody = theDOMTbl.tBodies[1];
        return theTableBody.rows[i]
    },
    getLDomTblRowForStdTblRow: function(row) {
        return this.getDomTblRowForStdTblRowI(row, true)
    },
    getHtmlRowHoldingSelection: function(row) {
        if (!this.tabled.supportsSelection())
            return null;
        if (this.locked)
            return this.getLDomTblRowForStdTblRow(row);
        return this.getDomTblRowForStdTblRow(row)
    },
    isStdTblRowVisible: function(row) {
        if (row.item.isDisplayed() == false)
            return false;
        if (this.viewport == false)
            return true;
        var row_index = row.index;
        var lower = this.visibleTop;
        var upper = this.visibleTop + this.pageSize - 1;
        for (var j = lower; j <= upper; ++j)
            if (this.visibleRows[j] == row_index)
                return true;
        return false
    },
    getPageScrollFillerElemForStdTbl: function() {
        if (this.pagescroll_filler_elem != null)
            return this.pagescroll_filler_elem;
        this.pagescroll_filler_elem = document.getElementById(this.id + "_filler");
        return this.pagescroll_filler_elem
    },
    getPageScrollDIVElemForStdTbl: function() {
        if (this.pagescroll_div_elem != null)
            return this.pagescroll_div_elem;
        this.pagescroll_div_elem = document.getElementById(this.id + "_sd");
        return this.pagescroll_div_elem
    },
    getPageScrollDIVImageElemForStdTbl: function() {
        if (this.pagescroll_div_image_elem != null)
            return this.pagescroll_div_image_elem;
        this.pagescroll_div_image_elem = document.getElementById(this.id + "_sd_image");
        return this.pagescroll_div_image_elem
    },
    getDOMTblElemForStdTbl: function() {
        if (this.domtbl_elem != null)
            return this.domtbl_elem;
        this.domtbl_elem = document.getElementById(this.id);
        return this.domtbl_elem
    },
    getDOMHeaderTblElemForStdTbl: function() {
        if (this.domheadertbl_elem != null)
            return this.domheadertbl_elem;
        if (this.viewport)
            this.domheadertbl_elem = this.getDOMTblElemForStdTbl();
        else
            this.domheadertbl_elem = document.getElementById(this.id + "_header");
        return this.domheadertbl_elem
    },
    syncTableAndDivs: function() {
        var tholder = null;
        var w = 0;
        var jsca = false;
        if (this.viewport) {
            tholder = document.getElementById(this.id + "_holder");
            if (tholder != null)
                w = tholder.offsetWidth
        } else {
            var dholder = this.getDOMTblElemForStdTbl();
            var tholder = this.getDOMHeaderTblElemForStdTbl();
            w = tholder.offsetWidth + 1;
            if (dholder.offsetWidth > 0) {
                var vscroll = dholder.parentNode.offsetHeight < dholder.parentNode.scrollHeight;
                if (vscroll) {
                    w += 18;
                    if (Ext.isIE)
                        w += 2
                }
                dholder.parentNode.style.width = w + "px"
            }
            tholder.parentNode.style.width = w + "px";
            w += 1
        }
        if (w > 0) {
            var tb = null;
            if (jsca)
                tb = tableUtils.getTable(this.id);
            else {
                tb = document.getElementById(this.id + "_header_sec");
                if (tb != null)
                    tb = tb.parentNode.parentNode
            }
            if (tb != null) {
                if (Ext.isIE) {
                    if (!jsca && document.compatMode != null && document.compatMode === "BackCompat")
                        w += 20;
                    w += 4
                }
                if (tb.style != null)
                    tb.style.width = w + "px"
            }
        }
    },
    getJSTableScrollBarPosition: function() {
        var position = false;
        if (this.hasOwnProperty("viewport") && this.viewport) {
            var tabledesc = jstables[this.id];
            if (tabledesc.hasOwnProperty("scrollbarPlacement"))
                position = tabledesc.scrollbarPlacement
        }
        return position
    },
    analyzeClient: function() {
        var agt = navigator.userAgent.toLowerCase();
        var is_major = parseInt(navigator.appVersion);
        var is_minor = parseFloat(navigator.appVersion);
        var is_nav = agt.indexOf("mozilla") != -1;
        var is_nav6up = is_nav && is_major >= 5;
        var gecko_index = agt.indexOf("gecko");
        if (jstables.jstc.is_gecko = gecko_index != -1) {
            var t_index = agt.indexOf(" ", gecko_index);
            if (t_index == -1)
                t_index = agt.length;
            var gecko_str = agt.substring(gecko_index, t_index);
            var gecko_bstr = gecko_str.substring(gecko_str.indexOf("/") + 1, gecko_str.length);
            if (parseInt(gecko_bstr) < jstables.jstc.GECKO_VIEWPORT_BUILD)
                jstables.jstc.geckoViewportSupport = false;
            else
                jstables.jstc.geckoViewportSupport = true
        }
        if (is_nav6up || jstables.jstc.is_gecko) {
            jstables.jstc.mozScrollable = true;
            return true
        }
        if (Ext.isIE)
            return true;
        return false
    },
    isTrlReplay: function() {
        var isWfTrlReplayDefined = typeof isWfTrlReplay !== "undefined" && isWfTrlReplay != null;
        if (isWfTrlReplayDefined && isWfTrlReplay())
            return true;
        else
            return false
    },
    useViewportImpl: function() {
        var usevw = false;
        var tabledesc = jstables[this.id];
        if (jstables.jstc.is_gecko && !jstables.jstc.geckoViewportSupport)
            usevw = false;
        else if (tabledesc != null && tabledesc.hasOwnProperty("implModel")) {
            var impl = tabledesc["implModel"];
            if (impl == "D")
                usevw = false;
            else if (impl === "V")
                usevw = true;
            else
                usevw = !this.isTrlReplay(this.id)
        } else
            usevw = !this.isTrlReplay(this.id);
        if (tabledesc != null)
            if (usevw)
                tabledesc.useFixedOverride = false;
            else
                tabledesc.useFixedOverride = true;
        return usevw
    },
    getJSTMTW: function() {
        if (!this.hasOwnProperty("jstminwidth"))
            this.computeMWAndADJColumns();
        return this.jstminwidth
    },
    computeMWAndADJColumns: function() {
        this.jstminwidth = this.computeMTW();
        this.adjustCWidths()
    },
    getCellWidth: function(column) {
        return column.width
    },
    adjustCWidths: function() {
        var t_width = 0
          , si = 0;
        var l_columns = this.tabled.columns;
        var resize_i = l_columns.length - 1;
        if (this.tabled.supportsSelection()) {
            si = 1;
            t_width = 22
        }
        for (var i = si, l = l_columns.length; i < l; i++) {
            var l_col = l_columns[i];
            if (l_col == "objActions")
                t_width += getCellWidth(l_col);
            else
                t_width += parseInt(l_columns[i].width);
            if (l_columns[i].resizable)
                resize_i = i
        }
        if (t_width < this.jstminwidth)
            l_columns[resize_i].width = (parseInt(l_columns[resize_i].width) + (this.jstminwidth - t_width)).toString();
        this.jstccw = t_width
    },
    getComputedColWidths: function() {
        if (!this.hasOwnProperty("jstccw"))
            this.computeMWAndADJColumns();
        return this.jstccw
    },
    getHscrWidth: function() {
        var RIGHT_EDGE_SPACING = 76;
        var MIN_HSCR_SEC_WIDTH = 60;
        var toffset = PTC.browser.getElementOffsetLeft(this.getExternalDIVElemForStdTbl());
        var f_width = this.getFrozenSectionWidth();
        var m_width = this.getJSTMTW();
        var win_width = PTC.browser.getWindowWidth();
        var min_h_width = m_width - f_width;
        if (min_h_width < MIN_HSCR_SEC_WIDTH)
            min_h_width = MIN_HSCR_SEC_WIDTH;
        var h_width = win_width - toffset - f_width - RIGHT_EDGE_SPACING;
        if (h_width < min_h_width)
            h_width = min_h_width;
        return h_width
    },
    showHscr: function(hscr_w) {
        return hscr_w > this.getNonFrozenSectionWidth() ? false : true
    },
    getNonFrozenSectionWidth: function() {
        var l_cols = this.tabled.columns;
        var f_cols = this.tabled.getFColumnCnt();
        if (this.tabled.supportsSelection())
            f_cols++;
        var l = l_cols.length;
        var width = 0;
        for (i = f_cols; i < l; i++)
            width += parseInt(l_cols[i].width);
        return width
    },
    getFrozenSectionWidth: function() {
        var l_cols = this.tabled.columns;
        var f_cols = this.tabled.getFColumnCnt();
        var width = 0;
        var si = 0;
        if (l_cols[0].id === "selection") {
            width = 24;
            si = 1;
            f_cols += 1
        }
        if (f_cols > l_cols.length)
            f_cols = l_cols.length;
        for (i = si; i < f_cols; i++)
            width += parseInt(l_cols[i].width);
        width += f_cols * 2 + 4;
        return width
    },
    computeMBarWidth: function(el) {
        return 0
    },
    computeToolbarWidth: function(el) {
        var cw = 0;
        if (el) {
            var els = el.getElementsByTagName("li");
            if (els && els.length > 0)
                for (var j = 0, jl = els.length; j < jl; j++) {
                    var cel = els[j];
                    if (cel != null && cel["offsetWidth"] != null)
                        cw += cel.offsetWidth
                }
        }
        return cw
    },
    computeJSCAMTW: function() {
        var minw = this.MIN_TABLE_WIDTH;
        var mw = minw;
        var id = this.id;
        var ts = $("table__" + id);
        var cw = 0;
        if (ts && ts.offsetWidth !== 0) {
            cw = 80;
            var tb_el = null;
            for (var i = 0, l = ts.childNodes.length; i < l; i++)
                if (ts.childNodes[i].tagName === "TABLE") {
                    tb_el = ts.childNodes[i];
                    break
                }
            if (tb_el) {
                var cells = tb_el.tBodies[0].rows[0].cells;
                if (cells)
                    for (i = 0,
                    l = cells.length; i < l; i++) {
                        var el = cells[i];
                        for (var j = 0, jl = el.childNodes.length; j < jl; j++) {
                            var cel = el.childNodes[j];
                            if (cel != null && cel["offsetWidth"] != null)
                                cw += cel.offsetWidth
                        }
                    }
            } else
                cw = ts.offsetWidth;
            if (cw > mw)
                mw = cw
        }
        var nxel = ts;
        while (nxel && nxel.className !== "actionLists_outer")
            nxel = nxel.nextSibling;
        if (nxel) {
            cw = this.computeToolbarWidth(nxel);
            if (cw > mw)
                mw = cw
        }
        if (mw < minw)
            mw = minw;
        return mw
    },
    computeJSTMTW: function() {
        var minw = this.MIN_TABLE_WIDTH;
        var mw = minw;
        var cw = 0;
        var id = this.id;
        var spancnt = 0;
        var ts = document.getElementById(id + "_header_sec");
        if (ts == null || ts.offsetWidth == 0)
            return;
        cw = 80;
        if (id === "OtherUserWorkspacesTable")
            ts = document.OtherUserInputForm;
        if (ts) {
            for (var i = 0, l = ts.childNodes.length; i < l; i++) {
                var el = ts.childNodes[i];
                if (el.tagName === "SPAN")
                    if (spancnt > 0) {
                        for (var j = 0, jl = el.childNodes.length; j < jl; j++) {
                            var cel = el.childNodes[j];
                            if (cel != null && cel["offsetWidth"] != null)
                                cw += cel.offsetWidth
                        }
                        break
                    } else {
                        spancnt++;
                        cw += el.offsetWidth
                    }
            }
            if (cw > 40)
                mw = cw
        }
        ts = document.getElementById(id + "_toolbar_sec");
        if (ts) {
            cw = this.computeToolbarWidth(ts);
            if (cw > mw)
                mw = cw
        }
        if (mw < minw)
            mw = minw;
        return mw
    },
    computeMTW: function() {
        if (this.tabled.jsca)
            return this.computeJSCAMTW();
        return this.computeJSTMTW()
    },
    calculatePreferedTableHeight: function() {
        var tabledesc = this.tabled;
        if (tabledesc != null && tabledesc.hasOwnProperty("sizeToWindow") && tabledesc["sizeToWindow"]) {
            var sizes = this["sizingDimensions"];
            if (sizes != null) {
                var tmpsize = sizes.windowHeight;
                if (!sizes.useWindowHeight) {
                    tmpsize -= sizes.offsetFromTop;
                    tmpsize -= sizes.pageBottomAdj
                }
                tmpsize -= sizes.footerHeight;
                var h_hgt = 24;
                var el = document.getElementById(this.id);
                if (el != null) {
                    var tmp_h_hgt = el.tBodies[0].offsetHeight;
                    if (tmp_h_hgt > h_hgt)
                        h_hgt = tmp_h_hgt
                }
                tmpsize -= h_hgt;
                var r_hgt = this.rowheight + 1;
                if (el != null && el.tBodies[1] != null) {
                    var t_rows = el.tBodies[1].rows;
                    for (var j = 0, l = t_rows.length; j < l; j++) {
                        var row = t_rows[j];
                        if (row.offsetHeight > 0)
                            r_hgt = row.offsetHeight;
                        break
                    }
                }
                if (tmpsize > this.MIN_PAGESIZE * r_hgt) {
                    this.prefTableHeight = tmpsize;
                    var rows_per_page = Math.floor(tmpsize / r_hgt);
                    this.prefPageSize = rows_per_page;
                    if (tmpsize - r_hgt * rows_per_page < 17 && rows_per_page > this.MIN_PAGESIZE)
                        this.prefPageSize = rows_per_page - 1
                } else
                    this.prefTableHeight = this.MIN_PAGESIZE * r_hgt
            }
        }
    },
    computeInitialSelectedCount: function(select_all_id) {
        checkAllRowsSelectedForTable(this, select_all_id, true)
    },
    sortBeforeDisplay: function() {
        var tabledesc = this.tabled;
        if (tabledesc != null) {
            if (tabledesc.hasOwnProperty("sortBeforeDisplay"))
                if (!tabledesc["sortBeforeDisplay"])
                    return;
            if (tabledesc.currentSoa.length == 0)
                return;
            sort_compare = tabledesc.currentSoa[0].compareFunc;
            sortTablePrivate(tabledesc.id, this, null, false);
            if (typeof endRecordPerfTime !== "undefined")
                endRecordPerfTime("jstable.js - sortBeforeDisplay - sort");
            var std_rows = this.rows;
            for (var k = 0, l = std_rows.length; k < l; k++) {
                std_rows[k].index = k;
                std_rows[k].id = "STDROW" + k
            }
        }
    },
    getLockedColsTbl: function() {
        if (this.ldomtbl_elem != null)
            return this.ldomtbl_elem;
        this.ldomtbl_elem = document.getElementById(this.id + "_locked");
        return this.ldomtbl_elem
    },
    getHeaderCells: function() {
        var th_all = new Array;
        var tbl_e = null;
        if (this.locked) {
            tbl_e = this.getLockedColsTbl();
            if (tbl_e != null && tbl_e.tBodies[0]) {
                var cs = tbl_e.tBodies[0].rows[0].cells;
                for (var i = 0, l = cs.length; i < l; i++)
                    th_all.push(cs[i])
            }
        }
        tbl_e = this.getDOMHeaderTblElemForStdTbl();
        if (tbl_e != null && tbl_e.tBodies[0]) {
            var cs = tbl_e.tBodies[0].rows[0].cells;
            for (var i = 0, l = cs.length; i < l; i++)
                th_all.push(cs[i])
        }
        return th_all
    },
    updateRowClassI: function(stdrow, htmlrow) {
        if (htmlrow != null) {
            var newclass = getRowStyle(stdrow);
            htmlrow.className = newclass;
            if (this.locked) {
                var ts = this.getLockedColsTbl();
                var tr_el = ts.tBodies[1].rows[htmlrow.sectionRowIndex];
                if (tr_el == htmlrow)
                    tr_el = this.getDOMTblElemForStdTbl().tBodies[1].rows[htmlrow.sectionRowIndex];
                tr_el.className = newclass
            }
        }
    },
    clearDomRefs: function() {
        this.domtbl_elem = null;
        this.pagescroll_filler_elem = null;
        this.pagescroll_div_elem = null;
        this.pagescroll_div_image_elem = null;
        this.domheadertbl_elem = null;
        this.ldomtbl_elem = null
    },
    updateAfterFreezeChange: function() {
        this.computeFreezeSettings();
        this.clearDomRefs();
        this.render();
        this.runPostHtmlFunction()
    },
    updateFreezeAfterResizeChange: function() {
        if (typeof this.domr.updateAfterColumnResize === "function")
            this.domr.updateAfterColumnResize(this)
    },
    adjustDataCellsonResize: function(cell_index, new_w) {
        if (typeof this.domr.adjustDataCellsonResize == "function")
            this.domr.adjustDataCellsonResize(this, cell_index, new_w)
    },
    initRowHeight: function() {
        this.h_rowheight = this.MIN_VIEWPORT_ROW_SIZE;
        this.rowheight = this.MIN_VIEWPORT_ROW_SIZE;
        if (this.tabled.tree != null)
            this.rowheight = this.DEF_TREE_ROW_HEIGHT;
        if (this.tabled.hasOwnProperty("overrideRowHgt"))
            this.rowheight = this.tabled.overrideRowHgt
    },
    getRDivHeight: function() {
        var h = 1;
        var tb = this.getDOMHeaderTblElemForStdTbl();
        if (tb && tb.offsetHeight > 0)
            h += tb.offsetHeight;
        if (!this.viewport) {
            tb = this.getDOMTblElemForStdTbl();
            tb = tb.parentNode;
            if (tb === tb && tb.offsetHeight > 0)
                h += tb.offsetHeight
        }
        tb = $(this.id + "_table_empty");
        if (tb && tb.offsetHeight > 0)
            h += tb.offsetHeight;
        return h
    }
};
var jstdomrimpl = {
    render: function(stdtable) {},
    postHtmlFunction: function(stdtable) {},
    onRowsScrollingChange: function(stdtable) {},
    onRowsVisibleChange: function(stdtable) {},
    selectAllRows: function(value, prefix, cb_item, currentTable) {
        var tabledesc = currentTable.tabled;
        if (tabledesc.tree != null) {
            selectAllNodesInTree(tabledesc, value, cb_item);
            return
        }
        var htmlRows = getHtmlRowsForTable(tabledesc.id);
        var theDOMTbl = currentTable.getDOMTblElemForStdTbl();
        var count = currentTable.rows.length;
        for (var i = 0; i < count; i++) {
            var row = currentTable.rows[i];
            var html_row = htmlRows.item(row.index);
            if (!row.item.isSelectable() || !row.item.isDisplayed())
                continue;
            var e = html_row.cells[0].lastChild;
            if (e) {
                e.checked = value;
                e.defaultChecked = value
            } else
                wfalert("Element with Prefix:" + id + "not found index:" + row.index);
            cb_item(row.item, value, currentTable);
            var rowClass = getRowStyle(row);
            changeRowClass(html_row, rowClass)
        }
    },
    update: function(stdtable) {
        this.render(stdtable)
    },
    updateForFindInPage: function(stdtable) {},
    showEmptyTableMessageI: function(stdtable) {
        var vp = stdtable.implModel == stdtable.VIEWPORT;
        var l_tabledesc = stdtable.tabled;
        var tableEl = document.getElementById(stdtable.id);
        var divEl = null;
        if (!vp)
            divEl = tableEl.parentNode;
        var noRowsEl = document.getElementById(stdtable.id + "_table_empty");
        if (l_tabledesc.filteredCount === "undefined")
            l_tabledesc.filteredCount = stdtable.getJSTableVisibleRows(getRowDataForJSTable(stdtable.id));
        if (l_tabledesc.filteredCount < 1) {
            if (noRowsEl != null) {
                if (divEl != null)
                    divEl.style.display = "none";
                noRowsEl.style.display = ""
            }
        } else {
            if (noRowsEl != null) {
                noRowsEl.style.display = "none";
                if (divEl != null)
                    divEl.style.display = ""
            }
            if (!vp) {
                var tcl = tableEl.clientHeight;
                if (tcl < 1)
                    tcl = tableEl.offsetHeight;
                var dcl = divEl.clientHeight;
                var desired_hgt = tcl + 3;
                var max_height = jstables.MAX_HEIGHT;
                if (stdtable.hasOwnProperty("tableHeight"))
                    max_height = stdtable["tableHeight"];
                if (desired_hgt > max_height)
                    desired_hgt = max_height;
                if (dcl < max_height && tcl > dcl || desired_hgt < max_height) {
                    dcl = desired_hgt;
                    divEl.style.height = desired_hgt + "px"
                }
            }
        }
    }
};
function refreshFromKeyDown(event, tableId) {
    var currentTable = OLD_getTableById(tableId);
    var KEY_UP = 38;
    var KEY_DOWN = 40;
    var KEY_PGUP = 33;
    var KEY_PGDN = 34;
    var KEY_HOME = 36;
    var KEY_END = 35;
    var refresh = true;
    var scroll_div = currentTable.getPageScrollDIVElemForStdTbl();
    var lPageSize = this.pageSize;
    var scrollTable = false;
    if (scroll_div != null && event != null) {
        var processEvent = true;
        if (event.srcElement != null)
            if (event.srcElement.tagName === "INPUT")
                processEvent = event.srcElement.disabled;
        if (scroll_div.doScroll)
            if (event.keyCode == KEY_UP) {
                scroll_div.doScroll("scrollbarUp");
                scrollTable = true
            } else if (event.keyCode == KEY_DOWN) {
                scroll_div.doScroll("scrollbarDown");
                scrollTable = true
            } else if (event.keyCode == KEY_PGUP) {
                scroll_div.doScroll("scrollbarPageUp");
                scrollTable = true
            } else if (event.keyCode == KEY_PGDN) {
                scroll_div.doScroll("scrollbarPageDown");
                scrollTable = true
            } else if (event.keyCode == KEY_HOME && processEvent)
                scroll_div.childNodes[0].scrollIntoView(true);
            else if (event.keyCode == KEY_END && processEvent)
                scroll_div.childNodes[0].scrollIntoView(false)
    }
    if (Ext.isIE && scrollTable) {
        event.cancelBubble = true;
        event.returnValue = false
    }
    return
}
function refreshFromMouseWheel(tableId) {
    var currentTable = OLD_getTableById(tableId);
    var scroll_div = currentTable.getPageScrollDIVElemForStdTbl();
    if (scroll_div != null) {
        currentTable.mousewheelevent = true;
        if (event.wheelDelta > 0)
            scroll_div.doScroll("scrollbarPageUp");
        else
            scroll_div.doScroll("scrollbarPageDown");
        if (Ext.isIE) {
            event.cancelBubble = true;
            event.returnValue = false
        }
    }
}
var jstScrollTiming = {
    timers: {},
    getTimerValues: function(id) {
        var v = this.timers[id];
        if (!v) {
            v = new Object;
            this.timers[id] = v
        }
        return v
    },
    clearTimerValues: function(id) {
        clearInterval(this.timers[id].refreshingIntervalTimer);
        this.timers[id] = new Object;
        this.timers[id].refreshingRow = 0
    }
};
function refreshMe(dataDiv, tableId, no_scroll_right, isClientSort, lastSelectedRowNumber) {
    var currentTable = OLD_getTableById(tableId);
    if (currentTable == null)
        return;
    var visibleTop;
    var runTL = true;
    var lPageSize = currentTable.pageSize;
    if (dataDiv == null)
        visibleTop = currentTable.visibleTop;
    else {
        if (typeof dataDiv != "object")
            dataDiv = currentTable.getPageScrollDIVElemForStdTbl();
        var count = currentTable.visibleCount;
        var rowHeight = dataDiv.scrollHeight / count;
        visibleTop = Math.ceil(dataDiv.scrollTop / rowHeight);
        if (visibleTop + lPageSize > count - 1)
            visibleTop = count - lPageSize;
        currentTable.visibleTop = visibleTop;
        var tabledesc = jstables[tableId];
        if (tabledesc.scrollRememberingTable)
            storeCurrentScrollPosition(tabledesc, visibleTop);
        if (tabledesc.tree != null) {
            refreshViewPortTreeDisplay(tabledesc);
            runTL = false
        }
    }
    if (runTL) {
        var theDOMTbl = currentTable.getDOMTblElemForStdTbl();
        var theTableBody = theDOMTbl.tBodies[1];
        var ltable = currentTable.getLockedColsTbl();
        var ltbody = null;
        var lockt = false;
        if (ltable != null) {
            lockt = true;
            ltbody = ltable.tBodies[1]
        }
        var displayLimit = 0;
        if (visibleTop + lPageSize > currentTable.visibleRows.length)
            displayLimit = currentTable.visibleRows.length - visibleTop;
        else
            displayLimit = lPageSize;
        var timerArguments = jstScrollTiming.getTimerValues(tableId);
        if (timerArguments.refreshingIntervalTimer != null)
            clearInterval(timerArguments.refreshingIntervalTimer);
        timerArguments["currentTable"] = currentTable;
        timerArguments["theTableBody"] = theTableBody;
        timerArguments["displayLimit"] = displayLimit;
        timerArguments["visibleTop"] = visibleTop;
        timerArguments["lockt"] = lockt;
        timerArguments["ltbody"] = ltbody;
        timerArguments["refreshingRow"] = 0;
        if (eventNo >= MAX_WAITING_EVENTS) {
            refreshMeRowByRow(tableId);
            eventNo = 0
        } else
            timerArguments.refreshingIntervalTimer = setInterval("refreshMeRowByRow('" + tableId + "');", 5)
    }
    if (jstables[tableId] && isClientSort)
        JSCAmoveToSelectedRow(tableId, lastSelectedRowNumber);
    currentTable.mousewheelevent = false
}
function processPostScrolling(currentTable) {
    if (currentTable.onRowsScrollingChange != null)
        currentTable.onRowsScrollingChange();
    updateSrchCell(currentTable, true);
    setTimeout("showResizedCellText('" + currentTable.id + "');", 20);
    eventNo = 0
}
function refreshMeRowByRow(tableId) {
    var timerArguments = jstScrollTiming.getTimerValues(tableId);
    var currentTable = timerArguments.currentTable;
    var theTableBody = timerArguments.theTableBody;
    var displayLimit = timerArguments.displayLimit;
    var visibleTop = timerArguments.visibleTop;
    var lockt = timerArguments.lockt;
    var ltbody = timerArguments.ltbody;
    if (timerArguments.refreshingRow >= displayLimit && timerArguments.refreshingIntervalTimer != null) {
        jstScrollTiming.clearTimerValues(tableId);
        processPostScrolling(currentTable);
        return
    }
    var i = timerArguments.refreshingRow;
    timerArguments.refreshingRow++;
    if (i == 0) {
        var dr = currentTable.displayedRows;
        if (dr)
            for (var dri = 0, drl = dr.length; dri < drl; dri++)
                if (dr[dri])
                    dr[dri].htmlRow = null
    }
    var cellsInnerHTML = null;
    var theStdTblRow = currentTable.rows[currentTable.visibleRows[visibleTop + i]];
    currentTable.displayedRows[i] = theStdTblRow;
    var theDOMTblRow = theTableBody.rows[i];
    var lrow = null;
    if (lockt)
        lrow = ltbody.rows[i];
    var updateHTMLValues = currentTable.getRow(theStdTblRow, theDOMTblRow);
    cellsInnerHTML = updateHTMLValues.cellsHTML;
    var cellids = updateHTMLValues.idsofcells;
    var k = 0;
    if (cellsInnerHTML != null && cellsInnerHTML.length) {
        if (lockt)
            k = lrow.cells.length;
        currentTable.updateRowClassI(theStdTblRow, theDOMTblRow);
        if (lockt)
            for (var j = 0; j < k; ++j) {
                var cell = lrow.cells[j];
                cell.innerHTML = cellsInnerHTML[j];
                if (cellids[j] != undefined)
                    cell.setAttribute("id", cellids[j]);
                else
                    cell.setAttribute("id", "")
            }
        for (var j = k, m = 0, l = cellsInnerHTML.length; j < l; ++j,
        m++) {
            var cell = theDOMTblRow.cells[m];
            cell.innerHTML = cellsInnerHTML[j];
            if (cellids[j] != undefined)
                cell.setAttribute("id", cellids[j]);
            else
                cell.setAttribute("id", "")
        }
        if (theStdTblRow.item.postRefesh)
            theStdTblRow.item.postRefesh(theStdTblRow, theDOMTblRow);
        theStdTblRow.htmlRow = theDOMTblRow
    }
}
function refreshMeT() {
    refreshMe(refreshMeT.dataDiv, refreshMeT.tid);
    var ct = OLD_getTableById(refreshMeT.tid);
    refreshMeT.tid = null;
    refreshMeT.dataDiv = null;
    ct.t_started = false;
    return
}
refreshMeT.tid = null;
refreshMeT.dataDiv = null;
var jstvpimpl = {
    clearMBWidth: function(id) {
        var tb = document.getElementById(id + "_header_sec");
        if (tb != null) {
            tb = tb.parentNode.parentNode;
            tb.removeAttribute("style")
        }
    },
    getVPSplitImagesHTML: function(imageHeight) {
        var max_image_size = 9996;
        var html = new Array;
        var image_cnt = Math.floor(imageHeight / max_image_size);
        var last_image_hgt = imageHeight % max_image_size;
        for (var j = 0; j < image_cnt; j++)
            html.push("<div><image height=" + max_image_size + ' width=1 src="com/ptc/windchill/cadx/images/sp.gif"></div>');
        if (last_image_hgt > 0)
            html.push("<div><image height=" + last_image_hgt + ' width=1 src="com/ptc/windchill/cadx/images/sp.gif"></div>');
        return html.join("")
    },
    render: function(stdtable) {
        var leftSide = stdtable.getJSTableScrollBarPosition();
        var tid = stdtable.id;
        var quirky = false;
        if (ie)
            quirky = document.compatMode != null && document.compatMode === "BackCompat";
        this.clearMBWidth(tid);
        stdtable.leftSide = leftSide;
        var rows = stdtable.rows;
        var count = rows.length;
        var htmla1 = new Array;
        var mwidth = stdtable.getJSTMTW();
        htmla1.push('<div class="jstablesubdiv">');
        htmla1.push('<table id="' + tid + '_holder" border="0" width="1" cellspacing=0 cellpadding=0>');
        htmla1.push("<tr>");
        var ltable = null;
        var tclass = "generictable";
        var show_hscr = false;
        if (stdtable.locked) {
            tclass = "gtunlockedtable";
            ltable = new Array;
            ltable.push('<td class="gtlholder">');
            ltable.push('<table class=gtlockedtable cellspacing="1" id=' + tid + '_locked onmousewheel=refreshFromMouseWheel("' + tid + '") onkeydown=' + '"refreshFromKeyDown(event,' + "'" + tid + "'" + ')" >');
            ltable.push("<tbody>");
            ltable.push(stdtable.get_l_header());
            ltable.push("</tbody>");
            ltable.push('<tbody class="tablebody jstdtbody">')
        }
        var dtable = new Array;
        dtable.push('<td class="gtunlholder">');
        var show_hscr = false;
        if (ltable != null) {
            var hscr_width = stdtable.getHscrWidth();
            show_hscr = stdtable.showHscr(hscr_width);
            dtable.push("<div ");
            if (show_hscr) {
                dtable.push(' style="width: ' + hscr_width + "px;");
                if (Ext.isIE)
                    dtable.push(' overflow-x: scroll; overflow-y: visible;" ');
                else
                    dtable.push(' overflow: auto;" ')
            }
            dtable.push(' id="columnFreeze_' + tid + '">')
        }
        dtable.push("<table class=" + tclass + ' cellspacing="1" id=' + tid + ' onmousewheel=refreshFromMouseWheel("' + tid + '") onkeydown=' + '"refreshFromKeyDown(event,' + "'" + tid + "'" + ')" >');
        dtable.push("<tbody>");
        if (ltable != null)
            dtable.push(stdtable.get_unl_header());
        else
            dtable.push(stdtable.get_header());
        dtable.push("</tbody>");
        dtable.push('<tbody class="tablebody jstdtbody">');
        var lPageSize = stdtable.pageSize;
        stdtable.visibleCount = 0;
        stdtable.visibleRows = new Array;
        stdtable.displayedRows = new Array;
        var ies = Ext.isIE && !stdtable.treemode;
        var row = null;
        var erow = false;
        for (var i = 0; i < count; i++) {
            row = ies ? stdtable.rows[stdtable.sorted[i]] : stdtable.rows[i];
            if (!row.isHiddenFromUser()) {
                row.evenrow = erow;
                erow = !erow;
                if (stdtable.visibleCount < lPageSize) {
                    if (ltable != null) {
                        ltable.push(stdtable.get_LRow(row), "\n");
                        dtable.push(stdtable.get_UNLRow(row), "\n")
                    } else
                        dtable.push(stdtable.getRow(row), "\n");
                    stdtable.displayedRows[stdtable.displayedRows.length] = row
                }
                stdtable.visibleRows[stdtable.visibleCount++] = ies ? stdtable.sorted[i] : i
            }
        }
        stdtable.visibleTop = 0;
        if (ltable != null) {
            ltable.push("</tbody>");
            ltable.push("</table>");
            var id_lscr_img = "freeze_spacer_" + stdtable.id;
            var li_hgt = 18;
            var hstyle = show_hscr ? "" : ' style="display: none;"';
            ltable.push("<div " + hstyle + '><img id="' + id_lscr_img + '" height=' + li_hgt + ' width=1 src="com/ptc/windchill/cadx/images/sp.gif"></div>');
            ltable.push("</td>")
        }
        dtable.push("</tbody>");
        dtable.push("</table>");
        if (ltable != null && show_hscr)
            dtable.push("</div>");
        dtable.push("</td>");
        var scrollbar = new Array;
        var addScrollBar = stdtable.visibleCount > lPageSize;
        if (addScrollBar) {
            var id_scrollfiller = stdtable.id + "_filler";
            var id_scrolldiv = stdtable.id + "_sd";
            var id_scrolldiv_image = stdtable.id + "_sd_image";
            var scrolldivHeight = getTableHeight(stdtable.id) - 110 - (Ext.isIE ? 2 : 12);
            var scrolldivWidth = Ext.isIE ? 26 : 32;
            var imageHeight = Math.floor(stdtable.visibleCount * scrolldivHeight / lPageSize);
            scrollbar.push('<td valign="top"');
            var scr_c = "jstsbright";
            var scr_c_top = "jstsbtddef";
            var scr_c_mid = "jstsbtddef";
            var scr_c_bot = "jstsbtddef";
            if (leftSide) {
                scr_c = "jstsbleft";
                scr_c_top = "jstsblefttoptd";
                scr_c_mid = "jstsbleftmidtd"
            }
            scrollbar.push(' class="' + scr_c + '">');
            scrollbar.push('<table border="0" width="20" cellspacing="0" cellpadding=0>');
            scrollbar.push('<tr class="' + scr_c_top + '">');
            scrollbar.push('<td valign="top"><image id="' + id_scrollfiller + '" height=47 width=1 src="com/ptc/windchill/cadx/images/sp.gif"></td>');
            scrollbar.push("</tr>");
            scrollbar.push('<tr class="' + scr_c_mid + '">');
            scrollbar.push('<td valign="top">');
            var gecko18 = false;
            var useOverflowXY = ie || gecko18;
            if (useOverflowXY)
                scrolldivWidth = 20;
            scrollbar.push('<div style="width:' + scrolldivWidth + "px; height:" + scrolldivHeight + "px;");
            if (useOverflowXY)
                scrollbar.push('overflow-x:hidden; overflow-y: auto"');
            else
                scrollbar.push('overflow:auto;"');
            scrollbar.push(' id="' + id_scrolldiv + '"');
            if (ie)
                scrollbar.push(' onkeydown=setKeyCodeForScroll("' + tid + '") onkeyup=unsetKeyCodeForScroll("' + tid + '") onscroll=scrollViewportTable(e,"' + tid + '");');
            scrollbar.push(">");
            if (ie)
                scrollbar.push(this.getVPSplitImagesHTML(imageHeight));
            else
                scrollbar.push("<image height=" + imageHeight + ' width=1 src="com/ptc/windchill/cadx/images/sp.gif" id="' + id_scrolldiv_image + '">');
            scrollbar.push("</div>");
            scrollbar.push("</td>");
            scrollbar.push("</tr>");
            scrollbar.push("</table>");
            if (ltable != null) {
                var id_scr_img = "freeze_scr_spacer_" + stdtable.id;
                var sli_hgt = 18;
                var shstyle = "";
                var shstyle = show_hscr ? "" : ' style="display: none;"';
                scrollbar.push("<div " + shstyle + '><img id="' + id_scr_img + '" height=' + sli_hgt + ' width=1 src="com/ptc/windchill/cadx/images/sp.gif"></div>')
            }
            scrollbar.push("</td>")
        }
        if (leftSide) {
            if (addScrollBar)
                htmla1.push(scrollbar.join(""));
            if (ltable != null)
                htmla1.push(ltable.join(""));
            htmla1.push(dtable.join(""))
        } else {
            if (ltable != null)
                htmla1.push(ltable.join(""));
            htmla1.push(dtable.join(""));
            if (addScrollBar)
                htmla1.push(scrollbar.join(""))
        }
        htmla1.push("</tr>");
        if (stdtable.get_trailer != null) {
            htmla1.push("<tr>");
            if (count > 11)
                htmla1.push("<td colspan=2>");
            else
                htmla1.push("<td>");
            htmla1.push('<table border="0" width="100%" cellspacing="0">');
            htmla1.push(stdtable.get_trailer());
            htmla1.push("</table>");
            htmla1.push("</td>");
            htmla1.push("</tr>")
        }
        htmla1.push("</table>");
        htmla1.push("</div>");
        if (jstables.empty_table_message != null) {
            htmla1.push("<div id=" + stdtable.id + '_table_empty class="emptytable" style=" width: 100%; display:none" >');
            htmla1.push('<span style="padding-left: 5px; white-space: nowrap;">' + jstables.empty_table_message + "</span></div>")
        }
        var dv = stdtable.getExternalDIVElemForStdTbl();
        if (dv != null)
            dv.innerHTML = htmla1.join("")
    },
    alignTableScrollbar: function(stdtable) {
        var scroll_div = stdtable.getPageScrollDIVElemForStdTbl();
        if (scroll_div == null)
            return;
        var dom_scrollfiller = stdtable.getPageScrollFillerElemForStdTbl();
        var scroll_div_image = stdtable.getPageScrollDIVImageElemForStdTbl();
        var theDOMTbl = stdtable.getDOMTblElemForStdTbl();
        var theHeaderBody = theDOMTbl.tBodies[0];
        var theTableBody = theDOMTbl.tBodies[1];
        var theHeaderBodyHeight = theHeaderBody.rows[0].offsetHeight;
        var theTableRowHeight = theTableBody.rows[0].offsetHeight;
        var scrolldivHeight = stdtable.pageSize * theTableRowHeight + stdtable.pageSize - 1;
        var vcnt = stdtable.visibleCount;
        if (stdtable.treemode && stdtable.hasOwnProperty("treeVisibleCount"))
            vcnt = stdtable.treeVisibleCount;
        var imageHeight = vcnt * theTableRowHeight + vcnt - 1;
        if (dom_scrollfiller != null)
            dom_scrollfiller.height = theHeaderBodyHeight;
        if (scroll_div_image != null)
            scroll_div_image.height = imageHeight;
        else if (scroll_div != null)
            scroll_div.innerHTML = this.getVPSplitImagesHTML(imageHeight);
        if (scroll_div != null) {
            var adjustment = 3;
            if (stdtable.hasOwnProperty("leftSide") && stdtable.leftSide)
                adjustment = 4;
            scroll_div.style.height = theTableBody.offsetHeight + adjustment + "px";
            if (!Ext.isIE)
                scroll_div.addEventListener("scroll", new Function("e","scrollViewportTable(e,'" + stdtable.id + "');"), false)
        }
    },
    postHtmlFunction: function(stdtable) {
        this.alignTableScrollbar(stdtable)
    },
    selectAllRows: function(value, prefix, cb_item, currentTable) {
        var tabledesc = currentTable.tabled;
        if (tabledesc.tree != null) {
            selectAllNodesInTree(tabledesc, value, cb_item);
            return
        }
        var count = currentTable.rows.length;
        for (var i = 0; i < count; i++) {
            var row = currentTable.rows[i];
            if (row.item.isSelectable() && row.item.isDisplayed())
                cb_item(row.item, value, currentTable)
        }
        var tbl = null;
        var rows_s1 = null
          , rows_s2 = null;
        if (!currentTable.getDOMTblElemForStdTbl() || !currentTable.getDOMTblElemForStdTbl().tBodies[1])
            return;
        rows_s1 = currentTable.getDOMTblElemForStdTbl().tBodies[1].rows;
        if (currentTable.locked)
            rows_s1 = currentTable.getLockedColsTbl().tBodies[1].rows;
        var theStdTblRow = null;
        for (var j = 0, l = rows_s1.length; j < l; j++) {
            var row_s1 = rows_s1[j];
            var l_child = row_s1.cells[0].lastChild;
            if (l_child) {
                var indexValue = l_child.value;
                if (indexValue && !l_child.disabled) {
                    l_child.checked = value;
                    l_child.defaultChecked = value;
                    index = parseInt(indexValue);
                    row = currentTable.rows[index];
                    currentTable.updateRowClassI(row, row_s1);
                    theStdTblRow = currentTable.rows[currentTable.visibleRows[currentTable.visibleTop + j]];
                    if (theStdTblRow.item.postRefesh)
                        theStdTblRow.item.postRefesh(theStdTblRow, theDOMTblRows[j])
                }
            }
        }
    },
    onRowsScrollingChange: function(ct) {},
    onRowsVisibleChange: function(ct) {
        this.updateViewportRowsChanged(ct)
    },
    updateViewportRowsChanged: function(ct) {
        this.onRowsScrollingChange(ct);
        jstdomrimpl.showEmptyTableMessageI(ct)
    },
    fixViewportHeaderWidths: function(ct) {
        var theDOMTbl = ct.getDOMTblElemForStdTbl();
        var table_id = ct.id;
        var columnUpdates = new Array;
        var wu = Ext.isIE;
        var headerRow = theDOMTbl.tBodies[0].rows[0];
        var cells = headerRow.cells;
        var cl = cells.length;
        for (var i = 0; i < cl; i++) {
            var cell = cells[i];
            var clwidth = cell.clientWidth;
            if (clwidth < 1 || wu)
                clwidth = cell.offsetWidth;
            if (clwidth > 0) {
                var swidth = cell.width;
                var width = 0;
                if (swidth != null && swidth != "")
                    if (swidth.charAt(swidth.length - 1) !== "%")
                        width = parseInt(swidth);
                if (width < clwidth) {
                    var th_id = cell.id;
                    if (th_id != null)
                        columnUpdates.push(th_id.substr(table_id.length + 1, th_id.length - table_id.length - 4), clwidth, cell)
                }
            }
        }
        if (columnUpdates.length > 0) {
            for (var k = 0, l = columnUpdates.length; k < l; k = k + 3) {
                var h_cell = columnUpdates[k + 2];
                var n_width = columnUpdates[k + 1];
                h_cell.setAttribute("width", n_width)
            }
            this.setColumnFixedPixelWidth(ct, columnUpdates);
            ct.syncTableAndDivs()
        }
    },
    setColumnFixedPixelWidth: function(ct, updates) {
        var l_columns = ct.tabled.columns;
        var c_index = 0;
        var s_index = 0;
        var update_length = updates.length;
        var l_columns_length = l_columns.length;
        for (var i = 0; i < update_length; i = i + 3) {
            var colid = updates[i];
            var newwidth = updates[i + 1];
            c_index = s_index;
            while (c_index < l_columns_length) {
                var column = l_columns[c_index];
                c_index++;
                var cid = column.id;
                if (cid == colid) {
                    column.fixedWidthSize = newwidth;
                    s_index = c_index;
                    break
                } else {
                    var cells_of_columns = column.multipleCells;
                    if (cells_of_columns > -1) {
                        var s_id = colid.substr(0, cid.length);
                        if (s_id == cid)
                            var cell_index = parseInt(colid)
                    }
                }
            }
        }
    }
};
var scrollingRefreshTimer = null;
var MAX_WAITING_EVENTS = 10;
var eventNo = 0;
function scrollViewportTable(e, tableId) {
    var table = OLD_getTableById(tableId);
    if (scrollingRefreshTimer != null) {
        clearTimeout(scrollingRefreshTimer);
        scrollingRefreshTimer = null
    }
    if (eventNo >= MAX_WAITING_EVENTS)
        refreshMe("", table.id);
    else
        scrollingRefreshTimer = setTimeout("refreshMe('','" + table.id + "')", 50);
    eventNo++
}
var jstvpfimpl = {
    render: function(stdtable) {
        jstvpimpl.render(stdtable)
    },
    postHtmlFunction: function(stdtable) {
        jstvpimpl.postHtmlFunction(stdtable)
    },
    onRowsScrollingChange: function(stdtable) {
        jstvpimpl.onRowsScrollingChange(stdtable)
    },
    onRowsVisibleChange: function(stdtable) {
        jstvpimpl.onRowsVisibleChange(stdtable)
    },
    selectAllRows: function(value, prefix, cb_item, currentTable) {
        jstvpimpl.selectAllRows(value, prefix, cb_item, currentTable)
    },
    update: function(stdtable) {
        this.render(stdtable)
    },
    updateForFindInPage: function(stdtable) {},
    updateAfterColumnResize: function(stdtable) {
        var spacerfi = $("freeze_spacer_" + stdtable.id);
        var spacerf = spacerfi ? spacerfi.parentNode : null;
        var spacersi = $("freeze_scr_spacer_" + stdtable.id);
        var spacers = spacersi ? spacersi.parentNode : null;
        var fdiv = $("columnFreeze_" + stdtable.id);
        if (fdiv != null && spacerf != null && spacers != null) {
            var hscr_width = stdtable.getHscrWidth();
            var show_hscr = stdtable.showHscr(hscr_width);
            if (show_hscr) {
                if (stdtable.tvp_dhse) {
                    if (fdiv.style.overflowX !== "scroll")
                        fdiv.style.overflowX = "scroll"
                } else if (fdiv.style.overflow !== "auto")
                    fdiv.style.overflow = "auto";
                if (spacerf.offsetWidth < 1)
                    spacerf.style.display = "";
                if (spacers.offsetWidth < 1)
                    spacers.style.display = "";
                var sh_width = hscr_width + "px";
                if (fdiv.style.width != sh_width)
                    fdiv.style.width = sh_width
            } else {
                fdiv.style.width = "";
                if (stdtable.tvp_dhse) {
                    if (fdiv.style.overflowX !== "visible")
                        fdiv.style.overflowX = "visible"
                } else if (fdiv.style.overflow !== "visible")
                    fdiv.style.overflow = "visible";
                if (spacerf.offsetWidth > 0)
                    spacerf.style.display = "none";
                if (spacers.offsetWidth > 0)
                    spacers.style.display = "none"
            }
        }
    },
    updateAfterWindowResize: function(stdtable) {}
};
var jstdomimpl = {
    render: function(stdtable) {
        var html = new Array;
        var mwidth = stdtable.getJSTMTW() + "px";
        var twidth = stdtable.getComputedColWidths();
        html.push('<div style="position:relative;' + ' border-top: 1px solid gray; border-right: 1px solid gray;">');
        html.push('<table style=" width:' + mwidth + ';" class=domgenericheader id=' + stdtable.id + '_header cellspacing="1">');
        html.push(stdtable.get_header());
        html.push("</table>");
        html.push("</div>");
        var rows = stdtable.rows;
        var count = rows.length;
        html.push('<div style=" height: ' + stdtable.tableHeight + 'px;" id="data_div" class="jstdomhrowdiv">');
        html.push('<table style=" width:' + mwidth + ';" class="domgenerictable" cellspacing="1" id=' + stdtable.id + " >");
        html.push('<tbody class="tablebody jstdtbody">');
        var temp = new Array;
        var erow = false;
        var row = null;
        var tabled = stdtable.tabled;
        tabled.firstr = true;
        for (var i = 0; i < count; i++) {
            row = rows[i];
            var v = !row.isHiddenFromUser();
            if (v) {
                row.evenrow = erow;
                erow = !erow
            }
            html.push(stdtable.getRow(row) + "\n");
            if (v)
                tabled.firstr = false
        }
        html.push("</tbody>");
        html.push("</table>");
        html.push("</div>");
        if (jstables.empty_table_message != null) {
            html.push("<div id=" + stdtable.id + '_table_empty class="emptytable" style=" width: 100%; display:none" >');
            html.push('<span style="padding-left: 5px; white-space: nowrap;">' + jstables.empty_table_message + "</span></div>")
        }
        if (stdtable.get_trailer != null) {
            html.push('<table border="0" width="100%" cellspacing="0">');
            html.push(stdtable.get_trailer());
            html.push("</table>")
        }
        var dv = stdtable.getExternalDIVElemForStdTbl();
        if (dv != null)
            dv.innerHTML = html.join("")
    },
    postHtmlFunction: function(stdtable) {
        stdtable.syncTableAndDivs()
    },
    onRowsVisibleChange: function(stdtable) {
        this.updateDOMRowsChanged(stdtable)
    },
    updateDOMRowsChanged: function(stdtable) {
        jstdomrimpl.showEmptyTableMessageI(stdtable)
    },
    resizeDOMHeaderCells: function(ct) {
        var dataTbl = document.getElementById(ct.id).tBodies[0];
        if (dataTbl != null) {
            var datadivEl = null;
            var cornerSpacerWidth = 0;
            var adjustment = -3;
            if (dataTbl.rows.length > 0) {
                var drow = null;
                for (var i = 0, l = dataTbl.rows.length; i < l; i++)
                    if (dataTbl.rows[i].offsetWidth > 0) {
                        drow = dataTbl.rows[i];
                        break
                    }
                if (drow == null)
                    return;
                var tableEl = dataTbl.parentNode;
                var datadivEl = tableEl.parentNode;
                var placeholder_div = datadivEl.parentNode;
                var placeholder_width = tableEl.offsetWidth + 18;
                var t_header = document.getElementById(this.id + "_header");
                var hrow = t_header.tBodies[0].rows[0];
                if (drow != null) {
                    var cells = drow.cells;
                    var hcells = hrow.cells;
                    var cl = cells.length;
                    var cell = null;
                    var hcell = null;
                    var newwidths = new Array(cells.length);
                    var data_resize_needed = false;
                    for (var i = 0; i < cl; i++) {
                        newwidths[i] = -1;
                        cell = cells[i];
                        var pwidth = cell.offsetWidth;
                        hcell = hcells[i];
                        var msize = getMinimumJSTableTHSize(hcell);
                        if (msize > pwidth) {
                            newwidths[i] = msize;
                            data_resize_needed = true
                        } else {
                            newwidths[i] = pwidth;
                            data_resize_needed = true
                        }
                    }
                    if (data_resize_needed)
                        if (Ext.isIE)
                            for (var i = 0; i < cl; i++) {
                                var nwidth = newwidths[i];
                                if (nwidth > 0)
                                    cells[i].setAttribute("width", nwidth)
                            }
                        else
                            for (var x = 0, xl = dataTbl.rows.length; x < xl; x++) {
                                var dcells = dataTbl.rows[x].cells;
                                for (var i = 0; i < cl; i++) {
                                    var nwidth = newwidths[i];
                                    if (nwidth > 0)
                                        dcells[i].setAttribute("width", nwidth)
                                }
                            }
                    for (var i = 0; i < cl; i++) {
                        cell = cells[i];
                        var owidth = cell.offsetWidth;
                        hcell = hcells[i];
                        var h_padding = 0;
                        var r_padding = hcell.style.paddingRight;
                        if (r_padding != null && r_padding != "")
                            h_padding += parseInt(r_padding);
                        var l_padding = hcell.style.paddingLeft;
                        if (l_padding != null && l_padding != "")
                            h_padding += parseInt(l_padding);
                        owidth = owidth - h_padding;
                        if (owidth < h_padding + 2)
                            owidth = h_padding + 2;
                        hcells[i].setAttribute("width", owidth)
                    }
                    if (hcells.length > cells.length) {
                        var imageEl = document.getElementById(ct.id + "_corner_spacer_image");
                        if (imageEl != null)
                            if (tableEl.offsetHeight > datadivEl.offsetHeight) {
                                cornerSpacerWidth = 14;
                                if (!Ext.isIE)
                                    cornerSpacerWidth += 4;
                                imageEl.setAttribute("width", cornerSpacerWidth);
                                cornerSpacerWidth += 4;
                                if (!Ext.isIE)
                                    cornerSpacerWidth += 2
                            } else {
                                cornerSpacerWidth = 0;
                                if (!Ext.isIE)
                                    cornerSpacerWidth = 4
                            }
                    }
                }
                var sum = 0;
                var dsum = 0;
                var zl = newwidths.length;
                sum = zl + 1;
                for (var z = 0; z < zl; z++)
                    sum += newwidths[z];
                dsum = sum + cornerSpacerWidth;
                tableEl.style.width = sum + "px";
                datadivEl.style.width = dsum + "px";
                placeholder_div.style.width = dsum + "px";
                var titleb = document.getElementById(ct.id + "_header_sec");
                if (titleb != null) {
                    titleb.style.width = dsum + "px";
                    titleb.parentNode.style.width = dsum + 1 + "px"
                }
            }
        }
    },
    clearJSTDOMPW: function(id) {
        var titleb = document.getElementById(id + "_header_sec");
        if (titleb != null) {
            var placeholder_div = document.getElementById("table_" + id);
            if (placeholder_div != null)
                placeholder_div.removeAttribute("style")
        }
    },
    getMinimumJSTableTHSize: function(hcell) {
        var minwidth = 0;
        var add_padding = false;
        if (hcell.hasChildNodes()) {
            var child = hcell.firstChild;
            if (child.tagName === "TABLE") {
                var cells = child.rows[0].cells;
                var span = cells[0].firstChild;
                minwidth += span.offsetWidth;
                if (span.tagName == "SPAN")
                    minwidth += span.firstChild.length + 3;
                if (cells.length > 1)
                    minwidth += cells[1].offsetWidth;
                add_padding = true
            } else if (child.tagName === "INPUT")
                minwidth += child.offsetWidth + 2;
            else {
                minwidth += child.offsetWidth + 2;
                add_padding = true
            }
            if (add_padding) {
                var r_padding = hcell.style.paddingRight;
                if (r_padding != null && r_padding != "")
                    minwidth += parseInt(r_padding);
                else
                    minwidth += 5;
                var l_padding = hcell.style.paddingLeft;
                if (l_padding != null && l_padding != "")
                    minwidth += parseInt(l_padding);
                else
                    minwidth += 5
            }
        } else
            ;return minwidth
    },
    selectAllRows: function(value, prefix, cb_item, currentTable) {
        jstdomrimpl.selectAllRows(value, prefix, cb_item, currentTable)
    },
    adjustDataCellsonResize: function(stdtbl, cell_index, new_w) {
        var tb = stdtbl.getDOMTblElemForStdTbl();
        var rows = tb.rows;
        var row_found = false;
        var hrow = null;
        if (tb.offsetWidth < 1) {
            var htmlorder = new Array(tb.rows.length);
            for (var j = 0, jl = htmlorder.length, rowi = 0; j < jl; j++) {
                var r_index = htmlorder[j];
                if (r_index == null) {
                    do {
                        var h_index = stdtbl.rows[rowi].index;
                        htmlorder[h_index] = rowi;
                        rowi++
                    } while (h_index != j && rowi < jl);
                    r_index = htmlorder[j]
                }
                if (!stdtbl.rows[r_index].isHiddenFromUser()) {
                    row_found = true;
                    hrow = rows[j];
                    break
                }
            }
        } else
            for (var i = 0, l = rows.length; i < l; i++) {
                hrow = rows[i];
                if (hrow.offsetWidth > 0) {
                    row_found = true;
                    break
                }
            }
        if (row_found && hrow != null) {
            var cells = hrow.cells;
            if (cells != null && cell_index < cells.length)
                cells[cell_index].style.width = new_w + "px"
        }
    }
};
var jstieimpl = {
    render: function(stdtable) {
        var html;
        html = '<div style="overflow:auto; height:200px;">';
        html += '<table cellspacing="0" cellpadding="0" width="100%">';
        html += "<thead>";
        html += '<tr style="position:relative; top:expression(this.offsetParent.scrollTop);">';
        html += stdtable.get_header();
        html += "</tr>";
        html += "</thead>";
        html += '<tbody class="tablebody jstdtbody">';
        var rows = stdtable.rows;
        var count = rows.length;
        var temp = new Array;
        for (var i = 0; i < count; i++)
            temp[i] = stdtable.getRow(rows[i]) + "\n";
        html += temp.join("");
        html += "</tbody>";
        html += "</table>";
        html += "</div>";
        var dv = stdtable.getExternalDIVElemForStdTbl();
        if (dv != null)
            dv.innerHTML = html
    }
};
var jstgeckoimpl = {
    render: function(stdtable) {
        var html = "";
        html += '<table id="' + this.id + '" class="generictable" border="0" width="100%">';
        html += "<thead>";
        html += stdtable.get_header() + "\n";
        html += "</thead>";
        if (this.get_trailer != null) {
            html += "<tfoot>";
            html += stdtable.get_trailer();
            html += "</tfoot>"
        }
        var rows = stdtable.rows;
        var count = rows.length;
        var headerRowHeight = 10;
        if (document.wfjstableCustomHeightSettings != null)
            if (document.wfjstableCustomHeightSettings.headerRowHeight != null)
                headerRowHeight = document.wfjstableCustomHeightSettings.headerRowHeight;
        html += '<tbody class="tablebody jstdtbody" style="height:' + (getTableHeight(this.id) - headerRowHeight) + 'px; overflow: auto;">' + "\n";
        var temp = new Array;
        var erow = false;
        for (var i = 0; i < count; i++) {
            row.evenrow = erow;
            erow = !erow;
            temp[i] = this.getRow(rows[i]) + "\n"
        }
        html += temp.join("");
        html += "</tbody>";
        html += "</table>";
        var dv = stdtable.getExternalDIVElemForStdTbl();
        if (dv != null)
            dv.innerHTML = html
    }
};
var oldhtmlimpl = {
    render: function(stdtable) {
        document.writeln("<table id=" + this.id + ' width="100%" onmousedown=OLD_getTableById("' + this.id + '").onmousedown(event)>');
        document.write(stdtable.get_header());
        var rows = this.rows;
        var count = rows.length;
        for (var i = 0; i < count; i++)
            document.write(stdtable.getRow(rows[i]) + "\n");
        if (this.get_trailer != null) {
            document.write('<table border="0" width="100%" cellspacing="0">');
            document.write(stdtable.get_trailer());
            document.write("</table>")
        }
        document.writeln("</table>");
        var dv = stdtable.getExternalDIVElemForStdTbl();
        if (dv != null)
            dv.innerHTML = htmla1.join("")
    }
};
function getHtmlRowsForTable(tableId) {
    if (!isDOMSupported) {
        notSupported();
        return
    }
    var currentTable = OLD_getTableById(tableId);
    var htmlTable = currentTable.getDOMTblElemForStdTbl();
    if (htmlTable)
        if (currentTable.viewport) {
            var theTableBody = htmlTable.tBodies[1];
            return theTableBody.rows
        } else {
            var theTableBody = htmlTable.tBodies[0];
            var rows = null;
            if (theTableBody != null)
                rows = theTableBody.rows;
            return rows
        }
    return null
}
function selectItem(item, value, ct) {
    if (item.isSelectable()) {
        var pv = item.isSelected();
        item.setSelected(value, null, ct);
        if (ct != null && pv != value)
            if (value)
                ct.selcnt++;
            else
                ct.selcnt--
    }
}
function getTableScrollToValue(tableid) {
    var valuey = 0;
    var table = OLD_getTableById(tableid);
    if (table != null)
        if (table.hasOwnProperty("sizingDimensions")) {
            var sizes = table["sizingDimensions"];
            valuey = sizes.aboveTableHeight
        }
    return valuey
}
function getChangedSortImage(tableid, columnId) {
    var baseurl = getBaseHref();
    var tbl = jstables[tableid];
    if (tbl) {
        var currentSoa = tbl.currentSoa;
        if (currentSoa) {
            var pos = searchInCurrentSoa(columnId, currentSoa);
            if (pos != -1 && pos < 3) {
                var sortingOrder = currentSoa[pos].isASC;
                var sortImage = "com/ptc/core/ui/images/sort_";
                if (sortingOrder)
                    sortImage += "ascending_";
                else
                    sortImage += "descending_";
                sortImage += pos + 1 + ".gif";
                baseurl += sortImage
            } else
                baseurl += "com/ptc/core/ui/images/sort_ascending_1.gif"
        }
    }
    return baseurl
}
function storeCurrentScrollPosition(tableId) {
    if (tableId != null) {
        var tabledesc = jstables[tableId];
        if (tabledesc != null) {
            var table = OLD_getTableById(tableId);
            jstables.userprefstorage.setScrollPosition(tabledesc.scrollableTableUniqueIdentifier, table.visibleTop)
        }
    }
}
function maintainScrollBarPosition(tableId) {
    if (tableId != null)
        var tabledesc = jstables[tableId];
    if (tabledesc) {
        if (tabledesc.scrollRememberingTable != null)
            tabledesc.scrollRememberingTable = true;
        if (tabledesc.scrollableTableUniqueIdentifier != null) {
            tabledesc.scrollableTableUniqueIdentifier = "retainScrollWhileUpdate_" + tableId;
            storeCurrentScrollPosition(tableId)
        }
    }
}
function maintainPageScrollPosition(tableId) {
    if (tableId != null)
        var tabledesc = jstables[tableId];
    if (tabledesc) {
        if (tabledesc.scrollRememberingTable != null)
            tabledesc.scrollRememberingTable = true;
        if (tabledesc.pageScrollPositions != null) {
            tabledesc.pageScrollPositions = "pageScrollPositions_" + tableId;
            jstables.userprefstorage.setPageScrollPositions(tabledesc.pageScrollPositions, document.body.scrollTop + "$" + document.body.scrollLeft)
        }
    }
}
function getParent(el, pTagName) {
    if (el == null)
        return null;
    else if (el.nodeType == 1 && el.tagName.toLowerCase() == pTagName.toLowerCase())
        return el;
    return getParent(el.parentNode, pTagName)
}
function setKeyCodeForScroll(tableId) {
    var currentTable = OLD_getTableById(tableId);
    currentTable.keyCodeForScroll = event.keyCode
}
function unsetKeyCodeForScroll(tableId) {
    var currentTable = OLD_getTableById(tableId);
    currentTable.keyCodeForScroll = 0
}
function resetCounterForScroll(tableId) {
    var currentTable = OLD_getTableById(tableId);
    if (currentTable != null) {
        currentTable.CounterForScroll = 0;
        clearTimeout(currentTable.CounterForScroll_tid);
        currentTable.CounterForScroll_tid = null
    }
}
function updateDisplayForTable(tableId) {
    generateJSTableFromId(tableId)
}
function notSupported() {
    wfalert("Not Supported in " + navigator.userAgent)
}
function getTableHeight(table_id) {
    var table = OLD_getTableById(table_id);
    if (table == null)
        return MAX_HEIGHT;
    var headerRowHeight = 0;
    var rowHeight = 0;
    var maxTableHeight = 0;
    if (table.viewport) {
        headerRowHeight = 50;
        rowHeight = 20;
        maxTableHeight = table.MAX_HEIGHT_with_pagination
    } else {
        headerRowHeight = 10;
        rowHeight = 31;
        maxTableHeight = table.MAX_HEIGHT_without_pagination;
        if (table.hasOwnProperty("tableHeight"))
            maxTableHeight = table["tableHeight"];
        return maxTableHeight
    }
    if (document.wfjstableCustomHeightSettings != null) {
        if (document.wfjstableCustomHeightSettings.headerRowHeight != null)
            headerRowHeight = document.wfjstableCustomHeightSettings.headerRowHeight;
        if (document.wfjstableCustomHeightSettings.rowHeight != null)
            rowHeight = document.wfjstableCustomHeightSettings.rowHeight;
        if (document.wfjstableCustomHeightSettings.maxTableHeight != null)
            maxTableHeight = document.wfjstableCustomHeightSettings.maxTableHeight
    }
    var tabledesc = jstables[table_id];
    if (tabledesc.tree != null) {
        var nDisplayedRows = tabledesc.tree.nDisplayedNodes;
        if (nDisplayedRows * rowHeight > maxTableHeight)
            return maxTableHeight;
        else
            return nDisplayedRows * rowHeight
    }
    var count = table.rows.length;
    var tableHeight = headerRowHeight;
    if (count > 0)
        if (table.rows[0].item.isDisplayed != null)
            for (var i = 0; i < count; i++) {
                if (table.rows[i].item.isDisplayed()) {
                    tableHeight += rowHeight;
                    if (tableHeight > maxTableHeight) {
                        tableHeight = maxTableHeight;
                        break
                    }
                }
            }
        else {
            tableHeight += count * rowHeight;
            if (tableHeight > maxTableHeight)
                tableHeight = maxTableHeight
        }
    return tableHeight
}
function changeRowClass(row, newclass) {
    if (newclass != null)
        if (row != null)
            row.className = newclass
}
function updateRowClass(tableId, el, row, style) {
    var currentTable = OLD_getTableById(tableId);
    var trel = null;
    if (row && row.htmlRow)
        trel = row.htmlRow;
    if (currentTable != null) {
        if (trel == null) {
            var tdel = el;
            if (tdel == null) {
                var s = jstables.jstc.JSTABLE_ID_SEPARATOR;
                tdel = document.getElementById("SEL" + s + row.item.UniqueId + s + tableId);
                if (tdel == null)
                    tdel = document.getElementById(getCellId(currentTable.tabled, currentTable.tabled.columns[0].id, row.item) + "_" + row.id)
            }
            if (tdel != null)
                trel = getParent(tdel, "TR");
            else
                trel = currentTable.getDomTblRowForStdTblRow(row)
        }
        if (trel != null) {
            if (style)
                row.highlightClass = style;
            currentTable.updateRowClassI(row, trel)
        }
    }
}
function refreshDRRowClass(tabledesc) {
    if (PTC.jst.extu.isExtTable(tabledesc.id))
        return;
    var currentTable = OLD_getTableById(tabledesc.id);
    if (tabledesc.initWriteableCells == null) {
        tabledesc.initWriteableCells = new Array;
        var cols = tabledesc.columns;
        var s = 0;
        if (cols[0].id === "selection")
            s = 1;
        for (var m = s, n = cols.length; m < n; m++)
            if (cols[m].modifiable)
                tabledesc.initWriteableCells.push(cols[m].id)
    }
    var displayedRows = currentTable.displayedRows;
    if (displayedRows != null)
        for (var i = 0; i < displayedRows.length; i++) {
            var stdRow = displayedRows[i];
            stdRow.needRowClassUpdate = true;
            stdRow.columnCellsToUpdateDisplay = tabledesc.initWriteableCells;
            var updated = stdRow.updateDisplay(currentTable);
            stdRow.columnCellsToUpdateDisplay = null
        }
}
function selectAllRowsForTable(value, prefix, cb_item, tableId) {
    var currentTable = OLD_getTableById(tableId);
    currentTable.selectAllRows(value, prefix, cb_item, currentTable);
    lastSelectionIndex = -1;
    lastSelectionValue = value;
    currentTable.updateJSTSelectCount();
    callRowSelectionOnClickHandlers(tableId, getSelectedRows(tableId), null, value)
}
function selectRow(event, n, value, input_id, cb_item, select_all_id) {
    if (arguments.length == 6)
        selectRowForTable(event, n, value, input_id, cb_item, singleTableId, select_all_id);
    else
        selectRowForTable(event, n, value, input_id, cb_item, singleTableId)
}
function selectRowForTable(event, n, value, input_id, cb_item, tableId, select_all_id) {
    selectRowForTableI(event, n, value, input_id, cb_item, tableId, select_all_id);
    var currentTable = OLD_getTableById(tableId);
    callRowSelectionOnClickHandlers(tableId, getSelectedRows(tableId), currentTable.rows[n], value)
}
function selectRowForTableI(event, n, value, input_id, cb_item, tableId, select_all_id) {
    var tabledesc = jstables[tableId];
    var currentTable = OLD_getTableById(tableId);
    var row = currentTable.rows[n];
    var multiSelectTable = currentTable.multiSelect;
    if (multiSelectTable && lastSelectionIndex != -1 && event != null && event.shiftKey == true) {
        tabledesc.isShiftSelect = true;
        if (!currentTable.viewport) {
            var count = currentTable.rows.length;
            var lower = Math.min(lastSelectionIndex, row.index);
            var upper = Math.max(lastSelectionIndex, row.index);
            var prefix = currentTable.getPrefix(input_id, row.item.UniqueId);
            for (var i = 0; i < count; i++) {
                var index = currentTable.rows[i].index;
                if (index >= lower && index <= upper) {
                    var id = prefix + currentTable.rows[i].item.UniqueId;
                    selectRowForTableI(null, i, lastSelectionValue, id, cb_item, tableId)
                }
            }
        } else {
            var lastSelVisibleIndex = -1;
            var currRowVisibleIndex = -1;
            for (var i = 0, l = currentTable.visibleRows.length; i < l && (lastSelVisibleIndex == -1 || currRowVisibleIndex == -1); ++i)
                if (currentTable.visibleRows[i] == lastSelectionIndex)
                    lastSelVisibleIndex = i;
                else if (currentTable.visibleRows[i] == row.index)
                    currRowVisibleIndex = i;
            var lower = lastSelVisibleIndex;
            var upper = currRowVisibleIndex;
            if (lower == -1)
                lower = upper;
            if (upper == -1)
                upper = lower;
            var prefix = currentTable.getPrefix(input_id, row.index);
            var upperValue = currentTable.visibleRows[upper];
            var lowerValue = currentTable.visibleRows[lower];
            var isUpperSelected = currentTable.rows[upperValue].item.isSelected();
            var isLowerSelected = currentTable.rows[lowerValue].item.isSelected();
            if (!isUpperSelected && isLowerSelected || !isUpperSelected && !isLowerSelected)
                lastSelectionValue = true;
            else if (isUpperSelected && isLowerSelected || isUpperSelected && !isLowerSelected)
                lastSelectionValue = false;
            if (lower < upper)
                for (var i = lower; i <= upper; i++) {
                    var id = prefix + currentTable.rows[currentTable.visibleRows[i]].index;
                    selectRowForTableI(null, currentTable.visibleRows[i], lastSelectionValue, id, cb_item, tableId)
                }
            else
                for (var i = lower; i >= upper; i--) {
                    var id = prefix + currentTable.rows[currentTable.visibleRows[i]].index;
                    selectRowForTableI(null, currentTable.visibleRows[i], lastSelectionValue, id, cb_item, tableId)
                }
        }
    } else {
        if (currentTable.viewport) {
            var targetObject = null;
            var theDOMTblRow = null;
            if (event != null) {
                targetObject = Ext.isIE ? event.srcElement : event.target;
                theDOMTblRow = targetObject.parentNode.parentNode
            } else {
                theDOMTblRow = currentTable.getHtmlRowHoldingSelection(row);
                if (theDOMTblRow != null) {
                    theDOMTblRow.cells[0].lastChild.checked = value;
                    theDOMTblRow.cells[0].lastChild.defaultChecked = value
                }
            }
            if (tabledesc.tree == null)
                cb_item(row.item, value, currentTable);
            else
                cb_item(row, value, currentTable);
            if (theDOMTblRow != null)
                if (theDOMTblRow.cells)
                    currentTable.updateRowClassI(row, theDOMTblRow)
        } else {
            var htmlRows = getHtmlRowsForTable(tableId);
            var html_row = htmlRows.item(row.index);
            row.select(input_id, value);
            if (tabledesc.tree == null)
                cb_item(row.item, value, currentTable);
            else
                cb_item(row, value, currentTable);
            currentTable.updateRowClassI(row, html_row)
        }
        if (!multiSelectTable)
            deselectPreviousRow(currentTable, row.index);
        lastSelectionIndex = row.index;
        lastSelectionValue = value
    }
    if (event != null)
        if (arguments.length == 7)
            checkAllRowsSelectedForTable(currentTable, select_all_id);
        else
            checkAllRowsSelectedForTable(currentTable);
    currentTable.updateJSTSelectCount()
}
function checkAllRowsSelected() {
    checkAllRowsSelectedForTable(OLD_getTableById(singleTableId))
}
function jstSelectRowFromItem(item, tableId) {
    var t = OLD_getTableById(tableId);
    if (t != null) {
        var r = t.rows;
        var c = r.length;
        for (var i = 0; i < c; i++) {
            var stdrow = r[i];
            if (item == stdrow.item) {
                stdrow.setSelected(true, selectItem, t);
                jstToggleUISelection(t, stdrow, false);
                break
            }
        }
    }
    checkAllRowsSelectedForTable(t, jstables[tableId].computedSelectAll, false);
    t.updateJSTSelectCount();
    return
}
function deselectPreviousRow(currentTable, n) {
    var rows = currentTable.rows;
    var count = rows.length;
    for (var i = 0; i < count; i++) {
        var stdrow = rows[i];
        var item = stdrow.item;
        if (stdrow.index != n)
            if (stdrow.isSelected()) {
                currentTable.selcnt--;
                stdrow.setSelected(false);
                item.selected = false;
                jstToggleUISelection(currentTable, stdrow, currentTable.selectedItemRequired);
                callRowSelectionOnClickHandlers(currentTable.id, null, stdrow, false);
                return
            }
    }
}
function jstToggleUISelection(t, stdrow, skipCheckbox) {
    if (stdrow.isDisplayed()) {
        var theDOMTblRow = t.getDomTblRowForStdTblRow(stdrow);
        if (theDOMTblRow != null) {
            if (!skipCheckbox) {
                theDOMTblRow.cells[0].lastChild.checked = stdrow.isSelected();
                theDOMTblRow.cells[0].lastChild.defaultChecked = stdrow.isSelected()
            }
            t.updateRowClassI(stdrow, theDOMTblRow)
        }
    }
}
function checkAllRowsSelectedForTable(currentTable, select_all_id, inSetSelcnt) {
    var skipSelcnt = true;
    var selcnt = 0;
    var allNotOff = true;
    var uV = null;
    if (inSetSelcnt != null && inSetSelcnt) {
        skipSelcnt = false;
        if (currentTable.treemode) {
            var tabledesc = jstables[currentTable.id];
            var jsTree = tabledesc.tree;
            if (jsTree != null && jsTree.listmode)
                uV = new Set
        }
    }
    var select_all = null;
    if (arguments.length > 1)
        select_all = document.getElementById(select_all_id);
    else
        select_all = document.getElementById("selectall");
    if (select_all == null)
        if (skipSelcnt)
            return;
    var rows = currentTable.rows;
    var count = rows.length;
    var visible_cnt = 0;
    for (var i = 0; i < count; i++) {
        var row = rows[i];
        if (row.isDisplayed()) {
            visible_cnt++;
            var s = row.isSelected();
            if (s)
                if (uV != null) {
                    var p = row.getPID();
                    if (!uV.contains(p)) {
                        uV.add(p);
                        selcnt++
                    }
                } else
                    selcnt++;
            else if (row.isSelectable() && allNotOff) {
                if (select_all != null) {
                    select_all.checked = false;
                    select_all.defaultChecked = false
                }
                if (skipSelcnt)
                    return;
                allNotOff = false
            }
        }
    }
    if (select_all != null)
        if (visible_cnt != 0 && allNotOff) {
            select_all.checked = true;
            select_all.defaultChecked = true
        } else {
            select_all.checked = false;
            select_all.defaultChecked = false
        }
    if (!skipSelcnt) {
        currentTable.selcnt = selcnt;
        currentTable.updateJSTSelectCount()
    }
}
function jstshift(row1, row2, asc) {
    var compare_ret = sort_compare(row1, row2);
    if (compare_ret > 0 && asc)
        return true;
    if (compare_ret < 0 && !asc)
        return true;
    return false
}
function CurrentSortingAttributes(iColumnId, iIsASC, iCompareFunc, iSortattr) {
    this.columnId = iColumnId;
    this.sortattr = this.columnId;
    if (iSortattr != null)
        this.sortattr = iSortattr;
    this.isASC = iIsASC;
    if (iCompareFunc != null) {
        var funcname = "";
        if (typeof iCompareFunc === "function")
            funcname = iCompareFunc.name;
        else
            funcname = iCompareFunc;
        var oThis = this;
        var lfuncname = eval(funcname);
        this.compareFunc = function(a, b) {
            lfuncname.sortattr = oThis.sortattr;
            lfuncname.sortAsc = oThis.isASC;
            return lfuncname(a, b)
        }
        ;
        this.compareFunc.doOwnDscSort = false;
        if (iCompareFunc.hasOwnProperty("doOwnDscSort"))
            this.compareFunc.doOwnDscSort = iCompareFunc.doOwnDscSort
    } else {
        this.compareFunc = new Function("a,b","return newDefaultCompareItemA(a,b,'" + this.sortattr + "');");
        this.compareFunc.doOwnDscSort = false
    }
}
CurrentSortingAttributes.prototype.toString = function() {
    return this.columnId + "," + this.isASC
}
;
var shiftClicks = 0;
function updateCurrentSortingAttributes(tableId, evnt, compare, c_sortattr) {
    var th_suffix = jstables.jstc.TH_ID_SUFFIX;
    var tbl = jstables[tableId];
    if (tbl) {
        var currentSoa = tbl.currentSoa;
        if (currentSoa === "undefined" || currentSoa == null)
            currentSoa = tbl["currentSoa"] = new Array;
        sort_target = Ext.isIE ? evnt.srcElement : evnt.target;
        var currid = getParent(sort_target, "TH").getAttribute("id");
        var columnId = currid.substr(tableId.length + 1);
        columnId = columnId.substr(0, columnId.length - jstables.jstc.TH_ID_SUFFIX.length);
        var pos = searchInCurrentSoa(columnId, currentSoa);
        if (pos == -1)
            currentSoa[currentSoa.length] = new CurrentSortingAttributes(columnId,true,compare,c_sortattr);
        if (evnt.shiftKey == 1) {
            if (pos != -1) {
                currentSoa[pos].isASC = !currentSoa[pos].isASC;
                shiftClicks--
            }
            if (shiftClicks > 1) {
                currentSoa.pop();
                return false
            }
            shiftClicks++;
            tbl.sortColumn = currentSoa[0].columnId;
            tbl.sortAsc = currentSoa[0].isASC
        } else {
            shiftClicks = 0;
            var oldOrder = true;
            if (pos == 0)
                oldOrder = !currentSoa[pos].isASC;
            var currentTable = OLD_getTableById(tableId);
            for (var i = 0, len = currentSoa.length; i < len; i++)
                if (columnId != currentSoa[i].columnId) {
                    var currid_x = tableId + "_" + currentSoa[i].columnId + th_suffix;
                    currentTable.updateTHSortOff(currid_x, tableId)
                }
            currentSoa = new Array;
            currentSoa[0] = new CurrentSortingAttributes(columnId,oldOrder,compare,c_sortattr);
            tbl.sortColumn = columnId;
            tbl.sortAsc = oldOrder;
            pos = 0;
            if (!Ext.isIE)
                evnt.stopPropagation()
        }
        if (pos != shiftClicks && pos > 0)
            ;tbl.currentSoa = currentSoa
    }
    return true
}
function interChangeAttributes(pos, shiftClicks, currentSoa) {
    var temp = currentSoa[pos];
    var array1 = null
      , array2 = null;
    array1 = currentSoa.slice(0, pos);
    if (pos <= currentSoa.length)
        array2 = currentSoa.slice(pos + 1);
    if (shiftClicks < pos)
        if (array1 != null) {
            var tmp = array1[shiftClicks];
            var array3 = array1.slice(0, shiftClicks);
            var array4 = null;
            if (shiftClicks < array1.length)
                array4 = array1.slice(shiftClicks);
            if (array3 != null) {
                array3.push(temp);
                array1 = array3.concat(array4)
            } else {
                array4.unshift(temp);
                array1 = array4
            }
        } else
            array1 = new Array;
    else if (array2 != null) {
        shiftClicks = shiftClicks - pos - 1;
        var tmp = array2[shiftClicks];
        var array3 = array2.slice(0, shiftClicks);
        var array4 = null;
        if (shiftClicks < array2.length)
            array4 = array2.slice(shiftClicks);
        if (array3 != null) {
            array3.push(temp);
            array2 = array3.concat(array4)
        } else {
            array4.unshift(temp);
            array2 = array4
        }
    } else
        array2 = new Array;
    currentSoa = array1.concat(array2);
    return currentSoa
}
function updateSortingAttributes(tbl) {
    var soa = null;
    if (tbl.soa[tbl.active_filter])
        soa = tbl.soa[tbl.active_filter];
    else
        soa = tbl.soa[tbl.active_filter] = new Array;
    var currentSoa = tbl.currentSoa;
    var len = currentSoa.length - 1;
    for (var i = len; i >= 0; i--)
        if (currentSoa[i]) {
            searchAndRemoveFromSoa(currentSoa[i].columnId, soa);
            var temp = new Array(currentSoa[i].columnId,currentSoa[i].isASC);
            soa = temp.concat(soa)
        }
    tbl.soa[tbl.active_filter] = soa
}
function searchInCurrentSoa(columnId, currentSoa) {
    if (currentSoa != null)
        for (var i = 0, len = currentSoa.length; i < len; i++)
            if (columnId == currentSoa[i].columnId)
                return i;
    return -1
}
function searchAndRemoveFromSoa(columnId, soa) {
    for (var i = 0, len = soa.length; i < len; i += 2)
        if (columnId == soa[i]) {
            soa.splice(i, 2);
            return
        }
}
function sortTable(compare, evnt, idOfTableToSort, sortattr) {
    if (sort_tid != null) {
        clearTimeout(sort_tid);
        sort_tid = null
    }
    if (idOfTableToSort)
        sort_tableId = idOfTableToSort;
    else
        sort_tableId = singleTableId;
    if (!updateCurrentSortingAttributes(sort_tableId, evnt, compare, sortattr))
        return false;
    var tabled = jstables[sort_tableId];
    var currentSoa = tabled.currentSoa;
    sort_compare = currentSoa[0].compareFunc;
    if (sort_compare === "undefined" || sort_compare == null)
        sort_compare = newDefaultCompareItem;
    sort_compare.sortAsc = currentSoa[0].isASC;
    sort_target = $(sort_tableId + "_" + currentSoa[0].columnId + jstables.jstc.TH_ID_SUFFIX);
    if (currentSoa[0].columnId)
        sort_compare.sortattr = currentSoa[0].columnId;
    if (isDOMSupported)
        document.body.style.cursor = "wait";
    var is_server_sort_Col = false;
    var iadj = jstables[sort_tableId].columns[0] && jstables[sort_tableId].columns[0].id !== "selection" ? 1 : 0;
    if (tabled.hasOwnProperty("columnIndexMappingArray")) {
        var cima = tabled.columnIndexMappingArray;
        var cimal = cima.length;
        is_server_sort_Col = cima.length > 0 && currentSoa[0] && tabled.columns[cima[currentSoa[0].columnId] - iadj].serverSort || cima.length > 1 && currentSoa[1] && tabled.columns[cima[currentSoa[1].columnId] - iadj].serverSort || cima.length > 2 && currentSoa[2] && tabled.columns[cima[currentSoa[2].columnId] - iadj].serverSort
    }
    if ((tabled.serverSort == "true" && !tabled.selectedOnlyView || is_server_sort_Col) && tabled["serverSortDelegate"] != null) {
        tabled.serverSortDelegate(evnt);
        document.body.style.cursor = "default";
        return false
    }
    if (haveJSTableSortAttrs(sort_tableId, sortattr))
        startJSTableSortTimer();
    else
        getJSTMAonSortClick(sort_tableId)
}
function startJSTableSortTimer() {
    sort_tid = setTimeout("sortTableForTable()", 10)
}
function haveJSTableSortAttrs(tid, sortprop) {
    var jsttd = jstables[tid];
    if (jsttd.isDataStale())
        return checkJSTableSortAttrs(tid, sortprop);
    return true
}
function checkJSTableSortAttrs(tid, sortprop) {
    var jsttd = jstables[tid];
    if (jsttd != null) {
        var sso = jsttd.server_soprops;
        var l = sso.length;
        if (sortprop)
            for (var i = 2; i < l; i = i + 3)
                if (sortprop == sso[i] || sortprop == sso[i - 2])
                    return false;
        var so = jsttd.so;
        if (so != null)
            for (var j = 0, jl = so.length; j < jl; j = j + 2)
                for (var k = 0; k < l; k = k + 3)
                    if (so[j] == sso[k])
                        return false
    }
    return true
}
function sortStatusTH(compare, evnt, idOfTableToSort, sortattr) {
    var sortTableID;
    var statusid = "status";
    if (idOfTableToSort)
        sortTableID = idOfTableToSort;
    else
        sortTableID = singleTableId;
    var currentTable = OLD_getTableById(sortTableID);
    var currentTable_length = currentTable.rows.length;
    for (var i = 0; i < currentTable_length; ++i) {
        var row = currentTable.rows[i];
        if (row.item != null && row.item[statusid] == "" && typeof getStatus !== "undefined")
            row.item[statusid] = getStatus(row.item)
    }
    sortTable(compare, evnt, idOfTableToSort, sortattr)
}
function sortCompareStatusTH(compare, evnt, idOfTableToSort, sortattr) {
    var sortTableID;
    var comparestatusid = "compare_status_col";
    if (idOfTableToSort)
        sortTableID = idOfTableToSort;
    else
        sortTableID = singleTableId;
    var currentTable = OLD_getTableById(sortTableID);
    var currentTable_length = currentTable.rows.length;
    for (var i = 0; i < currentTable_length; ++i) {
        var row = currentTable.rows[i];
        if (row.item != null && row.item[comparestatusid] == "" && (row.item["outofdate_status"] != "" || row.item["compare_status_value"] != "") && typeof buildCompareStatusTooltip !== "undefined")
            row.item[comparestatusid] = buildCompareStatusTooltip(row.item)
    }
    sortTable(compare, evnt, idOfTableToSort, sortattr)
}
function sortTablePrivate(sort_tableId, currentTable, currid, refreshHTML) {
    var sorted_rows;
    var count = 0;
    var tbl = currentTable.tabled;
    var currentSoa = tbl.currentSoa;
    if (tbl.hasOwnProperty("overrideSortFunc"))
        sort_compare = tbl.overrideSortFunc;
    else
        sort_compare = newUniqueCompareItem;
    sort_compare.csoa = currentSoa;
    sort_compare.sortAsc = false;
    if (jstables[sort_tableId] != null && jstables[sort_tableId].so != null)
        if (jstables[sort_tableId].so[tbl.active_filter])
            newUniqueCompareItem.soattrs = jstables[sort_tableId].so[tbl.active_filter];
        else
            newUniqueCompareItem.soattrs = jstables[sort_tableId].so;
    else
        newUniqueCompareItem.soattrs = jst_default_soattrs;
    var vp = currentTable.viewport;
    var srchon = false;
    if (vp && srchon && currentTable.visibleRows)
        var trsrci = currentTable.visibleRows[jstables.srchvars.row];
    var ievp = vp && Ext.isIE;
    if (ievp) {
        var count = currentTable.sorted.length;
        var sorted_rows = new Array(count);
        for (var i = 0; i < count; i++)
            sorted_rows[i] = currentTable.sorted[i]
    } else {
        var htmlRows = null;
        var fwidths = null;
        if (refreshHTML) {
            htmlRows = getHtmlRowsForTable(sort_tableId);
            if (htmlRows && htmlRows[0] && htmlRows[0].cells) {
                var oldfirstrow = htmlRows[0];
                var wcells = oldfirstrow.cells;
                var wil = wcells.length;
                fwidths = new Array(wil);
                for (var wi = 0; wi < wil; wi++)
                    fwidths[wi] = wcells[wi].style.width
            }
        } else {
            currentTable.rows.sort(sort_compare);
            return
        }
        var count = currentTable.rows.length;
        var sorted_rows = new Array(count);
        for (var i = 0; i < count; i++)
            sorted_rows[i] = currentTable.rows[i]
    }
    var sorted = false;
    if (tbl.sortAsc)
        if (ievp) {
            QuickSort(0, sorted_rows.length - 1, sorted_rows, currentTable.rows, jstshift, true);
            for (var i = 0, l = sorted_rows.length; i < l; i++)
                currentTable.sorted[i] = sorted_rows[i]
        } else
            sorted_rows.sort(sort_compare);
    else if (!ievp)
        sorted_rows.sort(sort_compare);
    else {
        QuickSort(0, sorted_rows.length - 1, sorted_rows, currentTable.rows, jstshift, true);
        for (var i = 0, l = sorted_rows.length; i < l; i++)
            currentTable.sorted[i] = sorted_rows[i]
    }
    if (refreshHTML)
        if (vp) {
            currentTable.visibleRows = new Array;
            var vpr = null;
            var erow = false;
            var lastSelectedRowNumber = 0;
            var jst_sel_not_found = true;
            var selectCheckBoxOrder = $("checkboxesFor_" + sort_tableId);
            if (selectCheckBoxOrder && selectCheckBoxOrder.childNodes.length > 0 && selectCheckBoxOrder.childNodes[selectCheckBoxOrder.childNodes.length - 1])
                var lastSelectedRowId = selectCheckBoxOrder.childNodes[selectCheckBoxOrder.childNodes.length - 1].id;
            for (var i = 0, l = currentTable.rows.length; i < l; i++) {
                var j = ievp ? currentTable.sorted[i] : sorted_rows[i].index;
                vpr = currentTable.rows[j];
                if (!tbl.jsca) {
                    if (jst_sel_not_found && vpr.isSelected()) {
                        lastSelectedRowNumber = i;
                        jst_sel_not_found = false
                    }
                } else if (vpr.item.oid == oidUtils.normalize(lastSelectedRowId))
                    lastSelectedRowNumber = i;
                if (vpr.item.isDisplayed()) {
                    currentTable.visibleRows[currentTable.visibleRows.length] = j;
                    if (srchon && j == trsrci)
                        jstables.srchvars.row = currentTable.visibleRows.length - 1;
                    vpr.evenrow = erow;
                    erow = !erow
                }
            }
            refreshMe(null, sort_tableId, false, true, lastSelectedRowNumber)
        } else {
            var sorted_htmlRows = new Array(count);
            var erow = false;
            for (var i = 0; i < count; i++) {
                var row = sorted_rows[i];
                var index = row.index;
                sorted_htmlRows[i] = htmlRows.item(index);
                if (!row.isHiddenFromUser()) {
                    row.evenrow = erow;
                    erow = !erow;
                    currentTable.updateRowClassI(row, sorted_htmlRows[i])
                }
            }
            if (count > 0) {
                var newfirstrow = sorted_htmlRows[0];
                if (oldfirstrow && oldfirstrow !== newfirstrow) {
                    var fcells = newfirstrow.cells;
                    var ocells = oldfirstrow.cells;
                    if (Ext.isIE)
                        for (var wi = 0; wi < wil; wi++) {
                            fcells[wi].style.width = fwidths[wi];
                            if (!Ext.isIE)
                                ocells[wi].style.width = "auto"
                        }
                }
                var parentTBody = htmlRows.item(0).parentNode;
                for (var j = 0; j < count; j++)
                    parentTBody.removeChild(htmlRows.item(0));
                if (!Ext.isIE && fcells && ocells)
                    for (var wi = 0; wi < wil; wi++) {
                        fcells[wi].style.width = fwidths[wi];
                        if (!Ext.isIE)
                            ocells[wi].style.width = "auto"
                    }
                var trailer = htmlRows.item(0);
                if (trailer)
                    for (var i = 0; i < count; i++)
                        parentTBody.insertBefore(sorted_htmlRows[i], trailer);
                else
                    for (var i = 0; i < count; i++)
                        parentTBody.appendChild(sorted_htmlRows[i])
            }
            for (var k = 0; k < count; k++)
                sorted_rows[k].index = k
        }
}
function sortTableForTable() {
    if (!isDOMSupported) {
        notSupported();
        sort_tid = null;
        sort_compare = null;
        sort_target = null;
        sort_tableId = null;
        return
    }
    revcompare = sort_compare;
    var thparent;
    var currid;
    var currentTable = OLD_getTableById(sort_tableId);
    thparent = getParent(sort_target, "TH");
    currid = thparent.getAttribute("id");
    if (currentTable.tabled.tree != null)
        sortTreeTable(currentTable);
    else
        sortTablePrivate(sort_tableId, currentTable, currid, true);
    if (CurrentSortIdForTable[sort_tableId] == -1) {
        var tempid = colIdsForDefaultSorting[sort_tableId];
        setSortState(currentTable, currid, tempid, sort_tableId)
    } else
        setSortState(currentTable, currid, CurrentSortIdForTable[sort_tableId], sort_tableId);
    currentTable.tabled.saveTableSortValues();
    sort_tid = null;
    sort_compare = null;
    sort_target = null;
    sort_tableId = null;
    document.body.style.cursor = "default"
}
function setSortState(currentTable, currid, localid, tableid) {
    var target;
    var sibling;
    var th_suffix = jstables.jstc.TH_ID_SUFFIX;
    if (shiftClicks == 0)
        if (currid == localid)
            CurrentSortStateForTable[tableid] = CurrentSortStateForTable[tableid] == 0 ? "1" : "0";
        else
            CurrentSortStateForTable[tableid] = "1";
    else {
        var tbl = jstables[tableid];
        var currentSoa = tbl.currentSoa;
        CurrentSortStateForTable[tableid] = currentSoa[0].isASC ? "1" : "0"
    }
    if (localid != -1) {
        if (currid != localid)
            currentTable.updateTHSortOff(localid, tableid);
        if (currid != null) {
            var tbl = jstables[tableid];
            var currentSoa = tbl.currentSoa;
            var i = 0
              , len = currentSoa.length;
            for (; i < len && i < 3 && i <= shiftClicks; i++) {
                var currid_x = tableid + "_" + currentSoa[i].columnId + th_suffix;
                currentTable.updateTHSortOn(currid_x, tableid)
            }
            for (; i < len && i < 3; i++) {
                currid_x = tableid + "_" + currentSoa[i].columnId + th_suffix;
                currentTable.updateTHSortOff(currid_x, tableid)
            }
        }
    }
    CurrentSortIdForTable[tableid] = currid
}
function QuickSort(lo0, hi0, sorted, rows, shiftf, asc) {
    var lo = lo0;
    var hi = hi0;
    var mid;
    if (hi0 > lo0) {
        mid = rows[sorted[parseInt((lo0 + hi0) / 2)]];
        while (lo <= hi) {
            while (lo < hi0 && shiftf(mid, rows[sorted[lo]], asc))
                ++lo;
            while (hi > lo0 && shiftf(rows[sorted[hi]], mid, asc))
                --hi;
            if (lo <= hi) {
                var tmp = sorted[lo];
                sorted[lo] = sorted[hi];
                sorted[hi] = tmp;
                ++lo;
                --hi
            }
        }
        if (lo0 < hi)
            QuickSort(lo0, hi, sorted, rows, shiftf, asc);
        if (lo < hi0)
            QuickSort(lo, hi0, sorted, rows, shiftf, asc)
    }
}
function JSCAmoveToSelectedRow(tableId, lastSelectedRowNumber, leftPosition) {
    JSTShiftVerticalScrollPosition(tableId, lastSelectedRowNumber);
    if (leftPosition != null && leftPosition != "")
        JSCAShiftHorizontalScrollPosition(tableId, leftPosition)
}
function JSCAShiftHorizontalScrollPosition(tableId, leftPosition) {
    if (leftPosition != null && leftPosition != "")
        if ($("columnFreeze_" + tableId))
            $("columnFreeze_" + tableId).scrollLeft = leftPosition;
        else
            window.scrollTo(leftPosition, document.body.scrollTop)
}
function JSTShiftVerticalScrollPosition(tableId, lastSelectedRowNumber) {
    var stdt = OLD_getTableById(tableId);
    if (stdt.viewport)
        swapInRowImagesP2(stdt);
    if (stdt.tabled && stdt.tabled.jsca)
        JSCAShiftVerticalScrollPosition(tableId, lastSelectedRowNumber);
    else if (lastSelectedRowNumber > 0)
        jumpToRowLocationReset(tableId, parseInt(lastSelectedRowNumber) - 4 < 4 ? 0 : parseInt(lastSelectedRowNumber) - 4);
    else
        jumpToRowLocationReset(tableId, 0)
}
function JSCAShiftVerticalScrollPosition(tableId, lastSelectedRowNumber) {
    var selectCheckBoxOrder = $("checkboxesFor_" + tableId);
    if (selectCheckBoxOrder && selectCheckBoxOrder.childNodes[0])
        jumpToRowLocationReset(tableId, parseInt(lastSelectedRowNumber) - 4 < 4 ? 0 : parseInt(lastSelectedRowNumber) - 4);
    else
        jumpToRowLocationReset(tableId, 0)
}
function JsTreeTable(treeId) {
    this.id = treeId;
    this.uniqueNodeId = 1;
    this.nodeMap = new JSTableObject;
    this.nodeMasterMap = {};
    this.nDisplayedNodes = 0;
    this.virtualRootNode = new JsNode(new JsNodeMaster(-1,null));
    this.nodeMap[-1] = this.virtualRootNode;
    this.maxDisplayedLevel = -1;
    this.updateDisplayedLevel = true;
    this.regenerateRowIndex = true;
    this.currentTreeSorter = null;
    this.fetchCursor = 0;
    this.fetchNChildren = null;
    this.groupInstanceSelectionMode = true
}
JsTreeTable.prototype.listmode = false;
JsTreeTable.prototype.addNode = function(parentNodeID, nodeID, nodeData, linkData, linkAttr, hasChildrenNotInModel) {
    var addNodeStartId = this.uniqueNodeId;
    this.fetchCursor = 0;
    this.fetchNChildren = null;
    var prevParentJsNode = parentNodeID == -1 ? this.virtualRootNode : this.getJSNodeByMasterId(parentNodeID);
    if (prevParentJsNode == null) {
        jsca.debug("ERROR : Parent node : " + parentNodeID + " doesn't exists as already added JsNode to the tree");
        return
    }
    var prevChildJsNode = this.getJSNodeByMasterId(nodeID);
    if (prevChildJsNode != null && prevParentJsNode.isParentOfNode(nodeID)) {
        var parentNumber = prevParentJsNode.getNodeData() != null ? prevParentJsNode.getNodeData().objNumber : "null";
        jsca.debug("ERROR : " + nodeID + "(" + nodeData.objNumber + ") already added as child to " + parentNodeID + "(" + parentNumber + ")");
        return
    }
    var childJsNode = null;
    if (prevChildJsNode == null) {
        childJsNode = new JsNode(new JsNodeMaster(nodeID,nodeData,hasChildrenNotInModel),this.uniqueNodeId++);
        this.nodeMap[this.uniqueNodeId - 1] = childJsNode;
        this.nodeMasterMap[nodeID] = childJsNode
    } else {
        prevChildJsNode.hasClones = true;
        childJsNode = this.cloneNode(prevParentJsNode.nodeLevel, prevChildJsNode)
    }
    prevParentJsNode.addChild(childJsNode, linkData, linkAttr);
    this.nDisplayedNodes = this.nDisplayedNodes + (this.uniqueNodeId - addNodeStartId)
}
;
JsTreeTable.prototype.updateNode = function(nodeID, nodeData, linkData, linkAttr, hasChildrenNotInModel) {
    var prevChildJsNode = this.getJSNodeByMasterId(nodeID);
    if (prevChildJsNode != null) {
        prevChildJsNode.stdRow.item = nodeData;
        return
    }
}
;
JsTreeTable.prototype.getJSNodeByMasterId = function(nodeId) {
    return this.nodeMasterMap[nodeId]
}
;
JsTreeTable.prototype.getJsNode = function(nodeId) {
    return this.nodeMap[nodeId]
}
;
JsTreeTable.prototype.cloneNode = function(parentNodeLevel, existingJsNode) {
    jstree_clonestate.treeRef = this;
    jstree_clonestate.cloneBaseUniqueId = this.uniqueNodeId;
    this.uniqueNodeId++;
    var clonedJsNode = existingJsNode.clone(parentNodeLevel);
    this.nodeMap[this.uniqueNodeId - 1] = clonedJsNode;
    var clonedChildren = clonedJsNode.getChildren(null, null, false, this.resetCloneId);
    jstree_clonestate.cloneBaseUniqueId = -1;
    jstree_clonestate.treeRef = null;
    return clonedJsNode
}
;
JsTreeTable.prototype.resetCloneId = function(jsnode, jslink, isid) {
    var ctree = jstree_clonestate.treeRef;
    jsnode.id = ctree.uniqueNodeId++;
    jsnode.hasClones = true;
    ctree.nodeMap[ctree.uniqueNodeId - 1] = jsnode
}
;
JsTreeTable.prototype.getRootNode = function() {
    return this.virtualRootNode
}
;
var collapse = null;
var tillLevel = null;
var nDisplayToggledNodes = 0;
function setExpandCollapseStateCbk(jsNode) {
    if (tillLevel != null)
        if (jsNode.nodeLevel <= tillLevel)
            return;
    if (jsNode.nChildLinks > 0) {
        jsNode.collapsed = collapse;
        nDisplayToggledNodes += jsNode.nChildLinks;
        jsNode.stdRow.needTreeNodeImageUpdate()
    }
}
JsTreeTable.prototype.collapseTree = function(level) {
    if (this.nDisplayedNodes == 1)
        return;
    collapse = true;
    tillLevel = level;
    nDisplayToggledNodes = 0;
    this.virtualRootNode.getChildren(null, jstdnf, false, setExpandCollapseStateCbk);
    if (level == -1)
        this.nDisplayedNodes = 1;
    else
        this.nDisplayedNodes -= nDisplayToggledNodes
}
;
JsTreeTable.prototype.expandTree = function(level) {
    collapse = false;
    tillLevel = level;
    nDisplayToggledNodes = 0;
    this.virtualRootNode.getChildren(null, jstdnf, false, setExpandCollapseStateCbk);
    if (level == -1)
        this.nDisplayedNodes = 1 + nDisplayToggledNodes;
    else
        this.nDisplayedNodes += nDisplayToggledNodes
}
;
JsTreeTable.prototype.setTreeSorter = function(inSoa) {
    this.currentTreeSorter = new JsTreeSorter(inSoa);
    return this.currentTreeSorter
}
;
function JsNodeMaster(nodeMasterId, nodeData, hasChildrenNotInModel) {
    this.id = nodeMasterId;
    this.nodeData = nodeData;
    this.instances = new Array;
    this.hasChildrenNotInModel = hasChildrenNotInModel
}
function jstDefNodeFilter(filterFunc) {
    if (filterFunc != null)
        this.filter = null
}
function jstTreeItemFilter(jsnode) {
    var f = true;
    var nm = null;
    if (jsnode != null && (nm = jsnode.nodeMaster) != null && nm.nodeData != null)
        f = !nm.nodeData.isHiddenFromUser();
    return f
}
jstDefNodeFilter.prototype.filter = jstTreeItemFilter;
var jstdnf = new jstDefNodeFilter;
function JsNode(nodeMaster, uniqueNodeId) {
    this.nodeMaster = nodeMaster;
    this.id = uniqueNodeId;
    this.hasChildrenNotInModel = nodeMaster.hasChildrenNotInModel;
    this.parentId = null;
    this.childLinks = new Array;
    this.childLinkMap = {};
    this.nChildLinks = 0;
    this.nVChildLinks = -1;
    this.collapsed = false;
    this.linkFilter = null;
    this.stdRow = null;
    this.nodeLevel = -1;
    this.hasClones = false;
    nodeMaster.instances[nodeMaster.instances.length] = this
}
JsNode.prototype.addChild = function(childNode, linkData, linkUserAttr) {
    if (this.hasClones === false || !this.isParentOfNode(childNode.getId())) {
        var newLink = new JsTreeLink(this,childNode,linkData,linkUserAttr);
        this.childLinks[this.nChildLinks++] = newLink;
        this.childLinkMap[childNode.id] = newLink;
        childNode.parentId = this.id;
        childNode.nodeLevel = this.nodeLevel + 1
    }
}
;
JsNode.prototype.getId = function() {
    return this.nodeMaster.id
}
;
JsNode.prototype.getPID = function() {
    return this.getId()
}
;
JsNode.prototype.getMaster = function() {
    return this.nodeMaster
}
;
JsNode.prototype.getAllInstances = function() {
    return this.nodeMaster.instances
}
;
JsNode.prototype.getNodeData = function() {
    return this.nodeMaster.nodeData
}
;
JsNode.prototype.getAttr = function(attrName) {
    var item = this.getNodeData();
    if (item != null)
        var nodeAttr = item[attrName];
    if (nodeAttr != null)
        return nodeAttr;
    if (this.linkItem != null) {
        nodeAttr = this.linkItem[attrName];
        if (linkAttr != null)
            return nodeAttr
    }
    return null
}
;
var jstree_clonestate = {
    cloneBaseUniqueId: -1,
    treeRef: null
};
JsNode.prototype.clone = function(parentNodeLevel) {
    if (jstree_clonestate.cloneBaseUniqueId == -1) {
        alert("ERROR : Clone base unique id not set");
        return
    }
    var clone = new JsNode(this.nodeMaster,jstree_clonestate.cloneBaseUniqueId++);
    if (parentNodeLevel != null)
        clone.nodeLevel = parentNodeLevel + 1;
    for (var i = 0; i < this.nChildLinks; i++) {
        var childLink = this.childLinks[i];
        var childNode = childLink.childNode;
        var childClone = childNode.clone(clone.nodeLevel);
        clone.addChild(childClone, childLink.linkData, childLink.userAttribute)
    }
    clone.linkFilter = this.linkFilter;
    return clone
}
;
JsNode.prototype.hasChildren = function() {
    if (this.nChildLinks > 0 || this.hasChildrenNotInModel === true)
        return true;
    return false
}
;
JsNode.prototype.hasVChildren = function() {
    if (this.nVChildLinks < 0)
        return this.hasChildren();
    if (this.nVChildLinks > 0)
        return true;
    return false
}
;
var nNodesDisplayToggled = 0;
function toggleDisplayChildrenCbk(jsNode, jsLink) {
    nNodesDisplayToggled++
}
JsNode.prototype.expandCollapseNode = function() {
    var cur_ec = this.collapsed;
    if (cur_ec)
        this.collapsed = !this.collapsed;
    nNodesDisplayToggled = 0;
    this.getChildren(null, jstdnf, true, toggleDisplayChildrenCbk, false);
    if (!cur_ec)
        this.collapsed = !this.collapsed;
    return nNodesDisplayToggled
}
;
JsNode.prototype.getLinkOfChild = function(node) {
    return this.childLinkMap[node.id]
}
;
JsNode.prototype.isParentOfNode = function(nodeID) {
    for (var i = 0, l = this.nChildLinks; i < l; i++) {
        var childLink = this.childLinks[i];
        var childNode = childLink.childNode;
        if (childNode.getId() === nodeID)
            return true
    }
    return false
}
;
JsNode.prototype.getChildren = function(jsTreeSorter, jsNodeFilter, onlyOfExpandedNode, nodeCallback, ignoreExpandCollapseStateOfCurrentNode) {
    var filteredSortedChildren = new Array;
    if (ignoreExpandCollapseStateOfCurrentNode != true)
        if (onlyOfExpandedNode == true)
            if (this.collapsed == true)
                return filteredSortedChildren;
    var filteredChildren = new Array;
    var sortedChildLinks = new Array(this.nChildLinks);
    var nFiltered = 0;
    for (var i = 0, l = this.nChildLinks; i < l; i++) {
        var childLink = this.childLinks[i];
        if (childLink != null) {
            var childNode = childLink.childNode;
            var addChildNode = true;
            if (this.linkFilter != null && !this.linkFilter.filter(childLink))
                addChildNode = false;
            if (addChildNode && jsNodeFilter != null && !jsNodeFilter.filter(childNode))
                addChildNode = false;
            if (addChildNode == true) {
                if (jsTreeSorter != null) {
                    filteredChildren[nFiltered] = childNode;
                    nFiltered++;
                    continue
                }
                filteredSortedChildren[nFiltered] = childNode;
                if (nodeCallback != null) {
                    var interrupt = nodeCallback(childNode, childLink, i == this.nChildLinks - 1);
                    if (interrupt === "break_traversing_interrupt")
                        return interrupt
                }
                nFiltered++;
                if (childNode.hasChildren()) {
                    var childrenOfChildNode = childNode.getChildren(jsTreeSorter, jsNodeFilter, onlyOfExpandedNode, nodeCallback, ignoreExpandCollapseStateOfCurrentNode);
                    if ("break_traversing_interrupt" === childrenOfChildNode)
                        return "break_traversing_interrupt"
                }
            }
        }
    }
    if (nFiltered == 0)
        return filteredSortedChildren;
    if (jsTreeSorter != null) {
        var sortedChildren = jsTreeSorter.sort(filteredChildren);
        var scl = sortedChildren.length;
        for (var i = 0; i < scl; i++) {
            var filteredChildNode = sortedChildren[i];
            filteredSortedChildren[filteredSortedChildren.length] = filteredChildNode;
            if (nodeCallback != null) {
                var jsLink = this.getLinkOfChild(filteredChildNode);
                if (jsLink == null)
                    alert("Error : link for the child not found");
                var interrupt = nodeCallback(filteredChildNode, jsLink, i == scl - 1);
                if (interrupt === "break_traversing_interrupt")
                    return interrupt
            }
            if (filteredChildNode.hasChildren()) {
                var childrenOfChildNode = filteredChildNode.getChildren(jsTreeSorter, jsNodeFilter, onlyOfExpandedNode, nodeCallback, ignoreExpandCollapseStateOfCurrentNode);
                if (childrenOfChildNode === "break_traversing_interrupt")
                    return "break_traversing_interrupt"
            }
        }
    }
    return filteredSortedChildren
}
;
function JsTreeLink(parentNode, childNode, linkData, userAttribute) {
    this.parentNode = parentNode;
    this.childNode = childNode;
    this.linkData = linkData;
    this.userAttribute = userAttribute
}
JsTreeLink.prototype.getChildNode = function() {
    return this.childNode
}
;
JsTreeLink.prototype.getLinkData = function() {
    return this.linkData
}
;
function JsTreeSorter(inSoa) {
    this.soa = inSoa
}
JsTreeSorter.prototype.sort = function(arrayToSort) {
    if (this.sortAttr === "typeicon")
        arrayToSort.sort(compareObjectType);
    if (this.sortAttr === "treeNodeImage")
        arrayToSort.sort(compareNodeCollapseState);
    else {
        jstreeCompareCbk.soa = this.soa;
        arrayToSort.sort(jstreeCompareCbk)
    }
    return arrayToSort
}
;
function jstreeCompareCbk(jsNode1, jsNode2) {
    var n1 = jsNode1.stdRow;
    if (n1 == null)
        n1 = jsNode1;
    var n2 = jsNode2.stdRow;
    if (n2 == null)
        n2 = jsNode2;
    return newUniqueCompareItemI(n1, n2, jstreeCompareCbk.soa)
}
function compareObjectType(jsNode1, jsNode2) {
    if (currentSortState.sortAttr == null) {
        alert("Error : No sort attribute set for sorting");
        return
    }
    if (!currentSortState.revert)
        return sortObjType(jsNode1.stdRow, jsNode2.stdRow);
    else
        return sortObjType(jsNode2.stdRow, jsNode1.stdRow)
}
function sortNodeState(jsNode1, jsNode2) {
    var node1HasChildren = jsNode1.hasChildren();
    var node2HasChildren = jsNode2.hasChildren();
    var node1Collapsed = jsNode1.collapsed;
    var node2Collapsed = jsNode2.collapsed;
    if (node1HasChildren) {
        if (!node2HasChildren)
            return 1;
        if (node1Collapsed == node2Collapsed)
            return 0;
        if (node1Collapsed)
            return 1;
        else
            return -1
    } else {
        if (node2HasChildren)
            return -1;
        return 0
    }
}
function compareNodeCollapseState(jsNode1, jsNode2) {
    if (currentSortState.sortAttr == null) {
        alert("Error : No sort attribute set for sorting");
        return
    }
    if (!currentSortState.revert)
        return sortNodeState(jsNode1, jsNode2);
    else
        return sortNodeState(jsNode2, jsNode1)
}
function renderTreeTDSelection(tabledesc, column, row) {
    var select_name = tabledesc.selectionName;
    var type = "checkbox";
    var cell = "";
    var disabled = "";
    if (!row.isSelectable() || row.nonSelectable == true)
        disabled = " disabled ";
    if (!tabledesc.multiSelect && tabledesc.selectedItemRequired)
        type = "radio";
    var s = jstables.jstc.JSTABLE_ID_SEPARATOR;
    var id = "SEL" + s + (row.item.UniqueId != null && row.item.UniqueId != "" ? row.item.UniqueId : row.index) + s + tabledesc.id;
    var idStr = 'id="' + id + '" ';
    cell = '<input style="font-size: 1pt; font-weight: 100; margin-top: 0px; margin-bottom: 0px; padding-top:0px; padding-bottom:0px; border: 0px" ' + disabled + 'type="' + type + '" name="' + select_name + '" ' + idStr + " value=" + row.index;
    cell += ' onclick="';
    var nodeInstId = row.jsNode.id;
    cell += "selectRowForTreeTable(event," + nodeInstId + ", checked, id, selectItem," + "'" + tabledesc.id + "' ," + "'" + tabledesc.computedSelectAll + "'" + ')"';
    cell += (row.isSelected() ? " checked " : "") + ">";
    return cell
}
var jstr_sel_cbk = null;
var jstr_sel_value = null;
var jstr_pcb = null;
var jstr_ct = null;
var std_Rows = null;
var currentProcessedTree = null;
var firstChildOfRoot = true;
var nVisitedNode = -1;
var userDefinedAddnTravCallback = null;
var jsTrees = new Array;
function generateAllJSTreeTables() {
    if (typeof startRecordPerfTime !== "undefined")
        startRecordPerfTime("jstable.js - generateAllJSTreeTables");
    var alljstables = null;
    var oldJst = true;
    if (jstables != null) {
        alljstables = jstables.tables;
        if (alljstables == null || alljstables.length == 0)
            oldJst = false
    }
    if (oldJst) {
        for (var i = 0, l = alljstables.length; i < l; i++) {
            var tabledesc = jstables[alljstables[i]];
            if (tabledesc != null && tabledesc.rowData != null)
                if (tabledesc.isMissingNeededAttrsOnInitialDisplay()) {
                    startGetJSTMABeforeAllTableGen(tabledesc.id);
                    return
                }
        }
        for (i = 0; i < l; i++) {
            var tabledesc = jstables[alljstables[i]];
            if (tabledesc != null) {
                var t_div = getJSTableDiv(tabledesc.id);
                if (t_div != null) {
                    updateJSTableDescriptor(tabledesc);
                    var tdata = tabledesc.rowData !== "undefined" && tabledesc.rowData != null;
                    var trdata = tabledesc.tree !== "undefined" && tabledesc.tree != null;
                    if (tdata && !tabledesc.hasOwnProperty("filteredAtDataSource"))
                        filterJSTable(tabledesc, tabledesc.getActiveFilterFromHtml());
                    if (tdata || trdata) {
                        tabledesc.generate();
                        if (trdata)
                            addTreeToTreeList(tabledesc.tree, true)
                    }
                }
            }
        }
    }
    PTC.jst.extu.renderAllTables();
    if (typeof endRecordPerfTime !== "undefined")
        endRecordPerfTime("jstables.js - generateAllJSTreeTables");
    return
}
function getTableDesc(jsTree) {
    var alljstables = null;
    if (jstables != null) {
        alljstables = jstables.tables;
        if (alljstables == null || alljstables.length == 0) {
            jsca.error("No tables to render");
            return
        }
    }
    for (var i = 0; i < alljstables.length; i++) {
        var tabledesc = jstables[alljstables[i]];
        if (tabledesc != null) {
            var tree = tabledesc.tree;
            if (tree != null)
                if (tree.id == jsTree.id)
                    return tabledesc
        }
    }
    return null
}
function getTableDescFromId(id) {
    var alljstables = null;
    if (jstables != null) {
        alljstables = jstables.tables;
        if (alljstables == null || alljstables.length == 0) {
            jsca.error("No tables to render");
            return
        }
    }
    for (var i = 0; i < alljstables.length; i++) {
        var tabledesc = jstables[alljstables[i]];
        if (tabledesc != null) {
            var tb_id = tabledesc.id;
            if (tb_id == id)
                return tabledesc
        }
    }
    return null
}
function getColumnToRenderTreeNodes(tabledesc) {
    if (tabledesc.tree == null) {
        alert("ERROR : No tree defined.getColumnToRenderTreeNodes should not be called ");
        return
    }
    var columndesc = tabledesc.tree.columntoRendeerTreeNodes;
    if (columndesc == null)
        columndesc = tabledesc.columntoRendeerTreeNodes;
    if (columndesc == null) {
        columndesc = getColumnDescriptor(tabledesc, "objNumber");
        if (columndesc == null) {
            columndesc = getColumnDescriptor(tabledesc, "objName");
            if (columndesc == null)
                columndesc = getColumnDescriptor(tabledesc, "objCadModelName")
        }
    }
    if (columndesc != null) {
        tabledesc.columnToRenderTreeNode = columndesc.id;
        return columndesc.id
    }
    wfalert("WARNING : Tree cannot be displayed. Atleast one of the following columns should be displayed \n Number, Name or FileName");
    return null
}
function generateJsTreeTable(tabledesc, setDefSorter, displayCollapsedTillLevel) {
    var columnToRenderTreeNode = getColumnToRenderTreeNodes(tabledesc);
    if (columnToRenderTreeNode == null)
        return;
    var jsTree = tabledesc.tree;
    jsTree.regenerateRowIndex = true;
    if (setDefSorter != false && tabledesc.sortBeforeDisplay)
        jsTree.setTreeSorter(tabledesc.currentSoa);
    var stdRows = getStdRowsInOrderFromTree(jsTree, jstdnf, null, false, null, 0, null, computeVCTree);
    jsTree.regenerateRowIndex = false;
    tabledesc._generate(stdRows);
    if (displayCollapsedTillLevel != null) {
        jsTree.collapseTree(displayCollapsedTillLevel);
        refreshViewPortTreeDisplay(tabledesc)
    }
}
function getJsTreeTable(treeId) {
    for (var i = 0; i < jsTrees.length; i++) {
        var jsTree = jsTrees[i];
        if (jsTree == null)
            continue;
        if (jsTree.id == treeId)
            return jsTree
    }
    return null
}
function getTreeIndexInList(treeId) {
    for (var i = 0; i < jsTrees.length; i++) {
        var jsTree = jsTrees[i];
        if (jsTree == null)
            continue;
        if (jsTree.id == treeId)
            return i
    }
    return -1
}
function addTreeToTreeList(tree, removePrevTreeEntry) {
    var insertIndex = jsTrees.length;
    if (removePrevTreeEntry) {
        var tIndex = getTreeIndexInList(tree.id);
        if (tIndex != -1)
            insertIndex = tIndex
    }
    jsTrees[insertIndex] = tree
}
function refreshOnlyDisplayedRows(tabledesc) {
    var currentTable = OLD_getTableById(tabledesc.id);
    var displayedRows = currentTable.displayedRows;
    if (displayedRows == null)
        displayedRows = currentTable.rows;
    if (displayedRows != null)
        for (var i = 0; i < displayedRows.length; i++) {
            var stdRow = displayedRows[i];
            var updated = stdRow.updateDisplay(currentTable);
            if (!updated)
                jsca.warn("tree.refreshOnlyDisplayedRows: Row display update failed for %s", stdRow.item.objNumber)
        }
    else
        jsca.warn("tree.refreshOnlyDisplayedRows: displayedRows is null.")
}
function selectAllTreeNodesForItem(stdRow, value) {
    stdRow.setSelected(value, jstr_pcb, jstr_ct)
}
function updateNodeSelectionCallback(jsNode) {
    var stdRow = jsNode.stdRow;
    jstr_sel_cbk(stdRow, jstr_sel_value)
}
function selectRowForTreeTable(event, nodeInstId, value, input_id, cb_item, tableId, select_all_id) {
    var tabledesc = jstables[tableId];
    var ct = OLD_getTableById(tableId);
    var jsTree = tabledesc.tree;
    var jsNode = jsTree.getJsNode(nodeInstId);
    var nodeId = jsNode.getId();
    var selectAllInstances = jsTree.groupInstanceSelectionMode;
    jsNode.stdRow.setSelected(value, cb_item, ct);
    if (selectAllInstances)
        synchronizeAllTreeNodeInstancesDisplayForColumn(jsNode.stdRow, "selection", tabledesc);
    else if (tabledesc != null)
        refreshOnlyDisplayedRows(tabledesc);
    if (event != null) {
        var currentTable = OLD_getTableById(tableId);
        if (arguments.length == 7)
            checkAllRowsSelectedForTable(currentTable, select_all_id);
        else
            checkAllRowsSelectedForTable(currentTable)
    }
    ct.updateJSTSelectCount();
    callRowSelectionOnClickHandlers(tableId, getSelectedRows(tableId), jsNode.stdRow, value)
}
function selectAllNodesInTree(tabledesc, value, selectionCbk) {
    if (tabledesc.tree == null) {
        alert("DEBUG_ERROR : Tree not defined. selectAllNodesInTree should not be called");
        return
    }
    jstr_sel_value = value;
    jstr_sel_cbk = selectAllTreeNodesForItem;
    jstr_pcb = selectionCbk;
    jstr_ct = OLD_getTableById(tabledesc.id);
    var jsTree = tabledesc.tree;
    var rootNode = jsTree.getRootNode();
    rootNode.getChildren(null, jstdnf, false, updateNodeSelectionCallback);
    refreshOnlyDisplayedRows(tabledesc);
    jstr_pcb = null;
    jstr_ct = null
}
function setAllRowsInitiallySelected(tableId) {
    var tabledesc = jstables[tableId];
    var jsTree = tabledesc.tree;
    var ct = OLD_getTableById(tabledesc.id);
    if (jsTree != null) {
        var stdRows = getStdRowsInOrderFromTree(jsTree, jstdnf, null, false, null, 0, null);
        for (var i = 0; i < stdRows.length; i++)
            if (stdRows[i].getAttr("NodeSelectable") == false)
                stdRows[i].nonSelectable = true;
            else if (stdRows[i].getAttr("SetInitiallySelected") == false)
                stdRows[i].setSelected(false, selectItem, ct);
            else
                stdRows[i].setSelected(true, selectItem, ct)
    }
}
function expandCollapseNodeCbk(jsTreeId, jsNodeId, fetchNewRows) {
    var jsTree = getJsTreeTable(jsTreeId);
    var tabledesc = getTableDesc(jsTree);
    maintainScrollBarPosition(jsTreeId);
    jsTree.updateDisplayedLevel = false;
    var jsNode = jsTree.getJsNode(jsNodeId);
    if (jsNode.hasChildrenNotInModel === true) {
        if (fetchNewRows === false)
            return;
        if (typeof jsTree.expandNode === "function")
            jsTree.expandNode(tabledesc, jsNode);
        jsNode.hasChildrenNotInModel = false;
        return
    }
    var l_nNodesDisplayToggled = jsNode.expandCollapseNode();
    setAnyParentHiddenByCollapse(jsNode.childLinks);
    jsNode.stdRow.needTreeNodeImageUpdate();
    if (jsNode.collapsed) {
        jsTree.nDisplayedNodes = jsTree.nDisplayedNodes - l_nNodesDisplayToggled;
        if (typeof jsTree.collapseNode === "function")
            jsTree.collapseNode(tabledesc, jsNode)
    } else
        jsTree.nDisplayedNodes = jsTree.nDisplayedNodes + l_nNodesDisplayToggled;
    refreshVPTDisplayExpandCollapse(tabledesc)
}
function sortTreeTable(currentTable) {
    var treeSorter = currentTable.tabled.tree.setTreeSorter(currentTable.tabled.currentSoa);
    refreshViewPortTreeDisplay(currentTable.tabled)
}
function updateSortedColumnDisplay(currentTable, sortEvent, tabledesc, jsTree) {
    var sortTarget = isIEUserAgent() ? sortEvent.srcElement : sortEvent.target;
    var thparent = getParent(sortTarget, "TH");
    var currid = thparent.getAttribute("id");
    if (CurrentSortIdForTable[sort_tableId] == -1) {
        var tempid = colIdsForDefaultSorting[tabledesc.id];
        setSortState(currentTable, currid, tempid, tabledesc.id)
    } else
        setSortState(currentTable, currid, CurrentSortIdForTable[tabledesc.id], tabledesc.id);
    tabledesc.saveTableSortValues()
}
function synchronizeStdRowHtmlRowRelation(tabledesc) {
    var currentTable = OLD_getTableById(tabledesc.id);
    var displayed = currentTable.displayedRows;
    if (displayed != null) {
        var htmlRows = getHtmlRowsForTable(tabledesc.id);
        for (var i = 0; i < currentTable.displayedRows.length; i++) {
            var stdRow = currentTable.displayedRows[i];
            stdRow.htmlRow = htmlRows.item(i)
        }
    }
}
function getCursorAndNRowsToFetch(currentTable, jsTree) {
    var treeFetchCursor = currentTable.visibleTop;
    var nRowsToFetch = currentTable.pageSize;
    var origCurPos = treeFetchCursor;
    var nDisplayedNodes = jsTree.nDisplayedNodes == 0 ? jsTree.uniqueNodeId : jsTree.nDisplayedNodes;
    var needToDebug = false;
    if (nDisplayedNodes < nRowsToFetch) {
        nRowsToFetch = null;
        treeFetchCursor = 0
    } else if (nDisplayedNodes - nRowsToFetch < treeFetchCursor) {
        treeFetchCursor = jsTree.nDisplayedNodes - nRowsToFetch;
        nRowsToFetch = null
    }
    var valueArray = new Array(2);
    valueArray[0] = treeFetchCursor;
    valueArray[1] = nRowsToFetch;
    currentTable.visibleTop = treeFetchCursor;
    return valueArray
}
function updateHtmlRowsForTreeDisplay(currentTable, jsTree, tabledesc, regenIndex, expCol) {
    var cursor_array = getCursorAndNRowsToFetch(currentTable, jsTree);
    var treeCursor = cursor_array[0];
    var nRowsToFetch = cursor_array[1];
    var stdRows = getStdRowsInOrderFromTree(jsTree, jstdnf, null, true, regenIndex, treeCursor, nRowsToFetch);
    var stable = currentTable.getDOMTblElemForStdTbl();
    var theTableBody = stable.tBodies[1];
    var ltable = currentTable.getLockedColsTbl();
    var ltbody = null;
    var lockt = false;
    if (ltable != null) {
        lockt = true;
        ltbody = ltable.tBodies[1];
        var lhtmlrows = ltbody.rows
    }
    var htmlRows = theTableBody.rows;
    var currentDisplayedRows = currentTable.displayedRows;
    var notDisplayedRows = new Array;
    var nRows = stdRows.length;
    for (var i = 0, l = htmlRows.length; i < l; i++) {
        var stdRow = stdRows[i];
        if (stdRow == null) {
            htmlRows[i].style.display = "none";
            if (lockt)
                lhtmlrows[i].style.display = "none";
            continue
        } else {
            htmlRows[i].style.display = "";
            if (lockt)
                lhtmlrows[i].style.display = ""
        }
        var currentDisplayedStdRow = currentDisplayedRows[i];
        if (currentDisplayedStdRow != null && currentDisplayedStdRow.sameAs(stdRow)) {
            stdRow.updateDisplay(currentTable);
            continue
        }
        if (lockt)
            stdRow.assignDomRowL(currentTable, lhtmlrows[i], htmlRows[i]);
        else
            stdRow.assignDomRow(currentTable, htmlRows[i]);
        if (currentDisplayedStdRow != null && !currentDisplayedStdRow.isStdRowInArray(stdRows))
            currentDisplayedStdRow.htmlRow = null;
        if (i > 0)
            stdRow.evenrow = !stdRows[i - 1].evenrow;
        currentTable.updateRowClassI(stdRow, htmlRows[i])
    }
    currentTable.displayedRows = stdRows
}
function updateHtmlRowsForTreeDisplayX10(currentTable, jsTree, tabledesc) {
    var cursor_array = getCursorAndNRowsToFetch(currentTable, jsTree);
    var treeCursor = cursor_array[0];
    var nRowsToFetch = cursor_array[1];
    var stdRows = getStdRowsInOrderFromTree(jsTree, jstdnf, null, true, false, treeCursor, nRowsToFetch);
    var htmlRows = getHtmlRowsForTable(tabledesc.id);
    var currentDisplayedRows = currentTable.displayedRows;
    var notDisplayedRows = new Array;
    var nRows = stdRows.length;
    for (var i = 0; i < htmlRows.length; i++) {
        var stdRow = stdRows[i];
        if (stdRow == null) {
            htmlRows[i].style.display = "none";
            continue
        } else
            htmlRows[i].style.display = "";
        var currentDisplayedStdRow = currentDisplayedRows[i];
        if (currentDisplayedStdRow != null && currentDisplayedStdRow.sameAs(stdRow)) {
            stdRow.updateDisplay(currentTable);
            continue
        }
        stdRow.assignDomRow(currentTable, htmlRows[i]);
        if (currentDisplayedStdRow != null && !currentDisplayedStdRow.isStdRowInArray(stdRows))
            currentDisplayedStdRow.htmlRow = null;
        var rowClass = getRowStyle(stdRow);
        changeRowClass(htmlRows[i], rowClass)
    }
    currentTable.displayedRows = stdRows
}
function refreshVPTDisplayExpandCollapse(tabledesc) {
    if (tabledesc != null) {
        var jsTree = tabledesc.tree;
        var currentTable = OLD_getTableById(tabledesc.id);
        currentTable.treeVisibleCount = jsTree.nDisplayedNodes;
        currentTable.visibleCount = currentTable.treeVisibleCount;
        refreshVPTDisplay(tabledesc, true);
        swapInRowImagesP2(currentTable);
        if (currentTable.onRowsVisibleChange != null)
            currentTable.onRowsVisibleChange();
        if (currentTable.postHtmlFunction != null)
            currentTable.postHtmlFunction();
        setJSTFSExpCol(tabledesc)
    }
}
function refreshViewPortTreeDisplay(tabledesc) {
    refreshVPTDisplay(tabledesc, false)
}
function refreshVPTDisplay(tabledesc, expCol) {
    var currentTable = OLD_getTableById(tabledesc.id);
    if (!currentTable.viewport)
        return;
    var jsTree = tabledesc.tree;
    updateHtmlRowsForTreeDisplay(currentTable, jsTree, tabledesc, false, expCol)
}
function synchronizeAllTreeNodeInstancesDisplayForColumn(stdrow, columnId, tabledesc) {
    if (stdrow.jsNode != null) {
        var allInstances = stdrow.jsNode.getAllInstances();
        for (var i = 0; i < allInstances.length; i++) {
            var otherJsNodeInst = allInstances[i];
            if (otherJsNodeInst.stdRow != null)
                otherJsNodeInst.stdRow.setColumnDirty(columnId)
        }
    } else
        stdrow.setColumnDirty(columnId);
    if (tabledesc != null)
        refreshOnlyDisplayedRows(tabledesc)
}
function synchronizeAllTreeNodeInstancesDisplayForColumns(stdrow, columnIdArray, tabledesc) {
    if (stdrow.jsNode != null) {
        var allInstances = stdrow.jsNode.getAllInstances();
        for (var i = 0; i < allInstances.length; i++) {
            var otherJsNodeInst = allInstances[i];
            for (var j = 0; j < columnIdArray.length; j++) {
                var columnId = columnIdArray[j];
                otherJsNodeInst.stdRow.setColumnDirty(columnId)
            }
        }
    } else
        for (var j = 0; j < columnIdArray.length; j++) {
            var columnId = columnIdArray[j];
            stdrow.setColumnDirty(columnId)
        }
    if (tabledesc != null)
        refreshOnlyDisplayedRows(tabledesc)
}
function delinkStdRowHtmlRowRelation(jsNode) {
    if (jsNode.stdRow != null)
        jsNode.stdRow.htmlRow = null
}
function computeVCTree(jsNode) {
    jsNode.nVChildLinks = 0;
    for (var i = 0, cnt = jsNode.nChildLinks; i < cnt; i++) {
        var childLink = jsNode.childLinks[i];
        if (childLink != null) {
            var childNode = childLink.childNode;
            if (childNode != null)
                if (!childNode.nodeMaster.nodeData.isHiddenFromUser())
                    jsNode.nVChildLinks++
        }
    }
    delinkStdRowHtmlRowRelation(jsNode)
}
function setChildrenDirtyCbk(jsNode) {
    jsNode.stdRow.needTreeNodeImageUpdate()
}
function fetchStdRowsCallback(jsNode, jsLink, lastNodeRowOfParent) {
    if (userDefinedAddnTravCallback != null)
        userDefinedAddnTravCallback(jsNode);
    nVisitedNode++;
    if (nVisitedNode < currentProcessedTree.fetchCursor)
        return;
    if (jsNode.stdRow == null) {
        stdRow = new std_row(std_Rows.length,jsNode.getNodeData(),jsNode,jsLink,lastNodeRowOfParent);
        stdRow.allInstanceSelectionMode = currentProcessedTree.groupInstanceSelectionMode;
        jsNode.getNodeData().addRowRef(stdRow);
        jsNode.stdRow = stdRow
    }
    if (currentProcessedTree.regenerateRowIndex) {
        jsNode.stdRow.index = std_Rows.length;
        jsNode.stdRow.id = "STDROW" + jsNode.stdRow.index
    }
    if (lastNodeRowOfParent != jsNode.stdRow.lastNodeRowOfParent) {
        jsNode.getChildren(null, null, false, setChildrenDirtyCbk);
        jsNode.stdRow.lastNodeRowOfParent = lastNodeRowOfParent;
        jsNode.stdRow.needTreeNodeImageUpdate()
    }
    jsNode.stdRow.firstChildOfRoot = firstChildOfRoot;
    firstChildOfRoot = false;
    if (currentProcessedTree.updateDisplayedLevel)
        if (currentProcessedTree.maxDisplayedLevel < jsNode.nodeLevel)
            currentProcessedTree.maxDisplayedLevel = jsNode.nodeLevel;
    std_Rows[std_Rows.length] = jsNode.stdRow;
    if (currentProcessedTree.fetchNChildren != null)
        if (std_Rows.length == currentProcessedTree.fetchNChildren)
            return "break_traversing_interrupt"
}
function getStdRowsInOrderFromTree(jsTree, nodeFilter, linkFilter, onlyOfExpandedNode, regenRowIndex, fCursor, nRowsToFetch, userDefinedTraversalCbk) {
    if (jsTree == null) {
        alert("DEBUG_ERROR : jsTree is null in getStdRowsInOrderFromTree");
        return
    }
    std_Rows = new Array;
    nVisitedNode = -1;
    currentProcessedTree = jsTree;
    firstChildOfRoot = true;
    if (regenRowIndex != null)
        jsTree.regenerateRowIndex = regenRowIndex;
    if (fCursor != null)
        jsTree.fetchCursor = fCursor;
    else
        jsTree.fetchCursor = 0;
    if (nRowsToFetch != null)
        jsTree.fetchNChildren = nRowsToFetch;
    else
        jsTree.fetchNChildren = null;
    if (jsTree.updateDisplayedLevel)
        currentProcessedTree.maxDisplayedLevel = -1;
    userDefinedAddnTravCallback = userDefinedTraversalCbk;
    jsTree.getRootNode().getChildren(jsTree.currentTreeSorter, nodeFilter, onlyOfExpandedNode, fetchStdRowsCallback, false);
    setAnyParentHiddenByCollapse(jsTree.getRootNode().childLinks);
    if (onlyOfExpandedNode && jsTree.fetchCursor == 0 && nRowsToFetch == null)
        jsTree.nDisplayedNodes = std_Rows.length;
    return std_Rows
}
function resetCollapsedNodesOnFilter(cLinks) {
    if (cLinks == null)
        return;
    for (var i = 0, cl = cLinks.length; i < cl; i++) {
        var cLink = cLinks[i];
        if (cLink != null) {
            var c = cLink.childNode;
            if (c != null) {
                c.collapsed = false;
                resetCollapsedNodesOnFilter(c.childLinks)
            }
        }
    }
}
function setAnyParentHiddenByCollapse(cLinks) {
    if (cLinks == null)
        return;
    for (var i = 0, cl = cLinks.length; i < cl; i++) {
        var cLink = cLinks[i];
        if (cLink != null) {
            var p = cLink.parentNode;
            var c = cLink.childNode;
            if (p != null && c != null && c.stdRow != null) {
                var pf = false;
                if (p.stdRow != null)
                    pf = p.stdRow.anyParentHidden;
                c.stdRow.anyParentHidden = p.collapsed || pf;
                setAnyParentHiddenByCollapse(c.childLinks)
            }
        }
    }
}
var deleteKeyCode = 8;
function isEmpty(inputString) {
    return inputString == null || inputString.length == 0
}
var integerExpression = /^((\d)|([1-9]\d*\.\d))$/;
function isInteger(inputString) {
    if (isEmpty(inputString))
        return true;
    return integerExpression.test(inputString)
}
function checkForInteger(inputField) {
    return checkForIntegerInRange(inputField, null, null)
}
function checkForIntegerInRange(inputField, minValue, maxValue) {
    if (isInteger(inputField.value)) {
        if (minValue != null && parseInt(inputField.value) < minValue)
            return showAlert(inputField, "0");
        if (maxValue != null && parseInt(inputField.value) > maxValue)
            return showAlert(inputField, "0");
        return true
    }
}
var signedIntegerExpression = /^-?[0-9]*$/;
function isSignedInteger(inputString) {
    if (isEmpty(inputString))
        return false;
    return signedIntegerExpression.test(inputString)
}
function showAlert(inputField, defaultVal) {
    inputField.focus();
    inputField.select();
    return false
}
function checkForSignedInteger(inputField) {
    return checkForSignedIntegerInRange(inputField, null, null)
}
function checkForSignedIntegerInRange(inputField, minValue, maxValue) {
    var val = parseInt(inputField.value);
    if (isNaN(val))
        return showAlert(inputField, "0");
    var fieldVal = inputField.value;
    if (isSignedInteger(fieldVal)) {
        if (maxValue != null && fieldVal > maxValue)
            return showAlert(inputField, "0");
        if (minValue != null && fieldVal < minValue)
            return showAlert(inputField, "0");
        if (fieldVal.length == 1 && fieldVal === "-")
            return showAlert(inputField, "0");
        return true
    }
    return showAlert(inputField, "0")
}
function checkForSignedIntegerInRangeForValue(fieldVal, minValue, maxValue) {
    if (isSignedInteger(fieldVal)) {
        if (maxValue != null && fieldVal > maxValue)
            return false;
        if (minValue != null && fieldVal < minValue)
            return false;
        return true
    } else
        return false
}
var signedDoubleExpression1 = /^(-|\+)?\d*(\.\d*)?(e)?(-|\+)?\d*$/;
if (typeof decSep !== "undefined")
    var dec_sep = decSep == null ? "." : decSep;
var decimalSep = dec_sep == "." ? "\\." : dec_sep;
var decSepExp = new RegExp(decimalSep);
if (typeof groupSep !== "undefined")
    var group_sep = groupSep == null ? "," : groupSep;
var groupingSep = group_sep == "." ? "\\." : group_sep;
var groupSepExp = new RegExp(groupingSep,"g");
var signedDoubleExpression = new RegExp("^(-|\\+)?\\d*(" + decimalSep + "\\d*)?((e|E)(-|\\+)?)?\\d*$");
var doubleExpression = new RegExp("^(-|\\+)?\\d*(" + decimalSep + "\\d*)?((e|E)(-|\\+)?)?\\d*$");
var DefaultDoubleExpression = new RegExp("^(-|\\+)?\\d*(" + "\\." + "\\d*)?((e|E)(-|\\+)?)?\\d*$");
function isDouble(inputString) {
    if (isEmpty(inputString))
        return false;
    if (doubleExpression.test(inputString))
        return true;
    else
        return DefaultDoubleExpression.test(inputString)
}
function checkForDouble(inputField) {
    return checkForDoubleInRange(inputField, null, null)
}
function checkForDoubleInRange(inputField, minValue, maxValue) {
    if (isDouble(inputField.value)) {
        if (minValue != null && parseFloat(inputField.value) < minValue)
            return showAlert(inputField, "0");
        if (maxValue != null && parseFloat(inputField.value) > maxValue)
            return showAlert(inputField, "0");
        return true
    }
    return showAlert(inputField, "0")
}
function isSignedDouble(inputString) {
    if (isEmpty(inputString))
        return false;
    return signedDoubleExpression.test(inputString)
}
function checkForSignedDouble(inputField) {
    return checkForSignedDoubleInRange(inputField, null, null)
}
function checkForSignedDoubleInRange(inputField, minValue, maxValue) {
    var fieldVal = inputField.value;
    if (isSignedDouble(fieldVal)) {
        var val = parseFloat(fieldVal);
        if (isNaN(val))
            return showAlert(inputField, "");
        fieldVal = fieldVal.replace(decSepExp, ".");
        if (minValue != null && fieldVal < minValue)
            return showAlert(inputField, "");
        if (maxValue != null && fieldVal > maxValue)
            return showAlert(inputField, "");
        return true
    }
    return showAlert(inputField, "")
}
function checkForNonZeroValue(inputField) {
    var inputValue = inputField.value;
    if (parseFloat(inputValue) != 0)
        return true;
    return showAlert(inputField, "")
}
function checkForDate(inputDateId) {
    var dayInputObject = document.getElementById(inputDateId + "_day");
    var monthInputObject = document.getElementById(inputDateId + "_month");
    var yearInputObject = document.getElementById(inputDateId + "_year");
    var intDay = 0;
    var intMonth = 0;
    var intYear = 0;
    if (yearInputObject.value != null && yearInputObject.value != "") {
        intYear = parseInt(yearInputObject.value);
        if (intYear <= 0)
            return false
    }
    if (monthInputObject.value != null && monthInputObject.value != "") {
        intMonth = parseInt(monthInputObject.value);
        if (intMonth < 1 || intMonth > 12) {
            monthInputObject.value = "";
            return false
        }
    }
    if (dayInputObject.value != null && dayInputObject.value != "") {
        intDay = parseInt(dayInputObject.value);
        var maxDaysInMonth = getMaxDaysForMonth(intMonth, intYear);
        if (intDay < 1 || intDay > maxDaysInMonth) {
            dayInputObject.value = "";
            return false
        }
    }
    return true
}
function getMaxDaysForMonth(inputMonth, inputYear) {
    var maxDaysInMonth = 31;
    switch (inputMonth) {
    case 1:
    case 3:
    case 5:
    case 7:
    case 8:
    case 10:
    case 12:
        maxDaysInMonth = 31;
        break;
    case 4:
    case 6:
    case 9:
    case 11:
        maxDaysInMonth = 30;
        break;
    case 2:
        if (inputYear != null)
            maxDaysInMonth = inputYear % 4 == 0 && (!(inputYear % 100 == 0) || inputYear % 400 == 0) ? 29 : 28;
        else
            maxDaysInMonth = 29;
        break;
    default:
    }
    return maxDaysInMonth
}
function _isInteger(val) {
    var digits = "1234567890";
    for (var i = 0; i < val.length; i++)
        if (digits.indexOf(val.charAt(i)) == -1)
            return false;
    return true
}
function _getInt(str, i, minlength, maxlength) {
    for (var x = maxlength; x >= minlength; x--) {
        var token = str.substring(i, i + x);
        if (token.length < minlength)
            return null;
        if (_isInteger(token))
            return token
    }
    return null
}
function getDateFromFormat(val, format) {
    var hashIndex = val.lastIndexOf("#");
    if (hashIndex > -1) {
        val = val.substring(val.indexOf("#") + 1, hashIndex);
        return val
    }
    val = val + "";
    format = format + "";
    var i_val = 0;
    var i_format = 0;
    var c = "";
    var token = "";
    var token2 = "";
    var x, y;
    var now = new Date;
    var year = now.getYear();
    var month = now.getMonth() + 1;
    var date = 1;
    var hh = now.getHours();
    var mm = now.getMinutes();
    var ss = now.getSeconds();
    var ampm = "";
    regexp = new RegExp(String.fromCharCode(160),"g");
    val = val.replace(regexp, " ");
    while (i_format < format.length) {
        c = format.charAt(i_format);
        token = "";
        while (format.charAt(i_format) == c && i_format < format.length)
            token += format.charAt(i_format++);
        if (token == "yyyy" || token == "yy" || token == "y") {
            if (token == "yyyy") {
                x = 4;
                y = 4
            }
            if (token == "yy") {
                x = 2;
                y = 2
            }
            if (token == "y") {
                x = 2;
                y = 4
            }
            year = _getInt(val, i_val, x, y);
            if (year == null)
                return 0;
            i_val += year.length;
            if (year.length == 2)
                if (year > 70)
                    year = 1900 + (year - 0);
                else
                    year = 2E3 + (year - 0)
        } else if (token == "MMM" || token == "NNN") {
            month = 0;
            for (var i = 0; i < MONTH_NAMES.length; i++) {
                var month_name = MONTH_NAMES[i];
                if (val.substring(i_val, i_val + month_name.length).toLowerCase() == month_name.toLowerCase())
                    if (token == "MMM" || token == "NNN" && i > 11) {
                        month = i + 1;
                        if (month > 12)
                            month -= 12;
                        i_val += month_name.length;
                        break
                    }
            }
            if (month < 1 || month > 12)
                return 0
        } else if (token == "EE" || token == "E")
            for (var i = 0; i < DAY_NAMES.length; i++) {
                var day_name = DAY_NAMES[i];
                if (val.substring(i_val, i_val + day_name.length).toLowerCase() == day_name.toLowerCase()) {
                    i_val += day_name.length;
                    break
                }
            }
        else if (token == "MM" || token == "M") {
            month = _getInt(val, i_val, token.length, 2);
            if (month == null || month < 1 || month > 12)
                return 0;
            i_val += month.length
        } else if (token == "dd" || token == "d") {
            date = _getInt(val, i_val, token.length, 2);
            if (date == null || date < 1 || date > 31)
                return 0;
            i_val += date.length
        } else if (token == "hh" || token == "h") {
            hh = _getInt(val, i_val, token.length, 2);
            if (hh == null || hh < 1 || hh > 12)
                return 0;
            i_val += hh.length
        } else if (token == "HH" || token == "H") {
            hh = _getInt(val, i_val, token.length, 2);
            if (hh == null || hh < 0 || hh > 23)
                return 0;
            i_val += hh.length
        } else if (token == "KK" || token == "K") {
            hh = _getInt(val, i_val, token.length, 2);
            if (hh == null || hh < 0 || hh > 11)
                return 0;
            i_val += hh.length
        } else if (token == "kk" || token == "k") {
            hh = _getInt(val, i_val, token.length, 2);
            if (hh == null || hh < 1 || hh > 24)
                return 0;
            i_val += hh.length;
            hh--
        } else if (token == "mm" || token == "m") {
            mm = _getInt(val, i_val, token.length, 2);
            if (mm == null || mm < 0 || mm > 59)
                return 0;
            i_val += mm.length
        } else if (token == "ss" || token == "s") {
            ss = _getInt(val, i_val, token.length, 2);
            if (ss == null || ss < 0 || ss > 59)
                return 0;
            i_val += ss.length
        } else if (token == "a") {
            if (val.substring(i_val, i_val + 2).toLowerCase() == "am")
                ampm = "AM";
            else if (val.substring(i_val, i_val + 2).toLowerCase() == "pm")
                ampm = "PM";
            else
                return 0;
            i_val += 2
        } else if (token == "z") {
            var valRemStr = val.substring(i_val, val.length);
            valRemStr = Trim(valRemStr);
            if (valRemStr.length == 0)
                return 0;
            else
                i_val += valRemStr.length
        } else if (val.substring(i_val, i_val + token.length) != token)
            return 0;
        else
            i_val += token.length
    }
    if (i_val != val.length)
        return 0;
    if (month == 2)
        if (year % 4 == 0 && year % 100 != 0 || year % 400 == 0) {
            if (date > 29)
                return 0
        } else if (date > 28)
            return 0;
    if (month == 4 || month == 6 || month == 9 || month == 11)
        if (date > 30)
            return 0;
    if (hh < 12 && ampm == "PM")
        hh = hh - 0 + 12;
    else if (hh > 11 && ampm == "AM")
        hh -= 12;
    var newdate = new Date(year,month - 1,date,hh,mm,ss);
    return newdate.getTime()
}
var dateMap = new Object;
function getDateFromServer(date_Value, date_Format) {
    var url = getBaseHref() + "netmarkets/jsp/util/GetDateInMsFormat.jsp";
    var options = {
        method: "POST",
        asynchronous: false,
        parameters: {
            date: date_Value,
            format: date_Format
        }
    };
    var response = requestHandler.doRequest(url, options);
    var responseText = response.responseText;
    eval(responseText)
}
function checkInputValue(tableId, isCurWsActive, isModelAttributeValidationRequired, isAttributeEditingDisabled) {
    var errorInInputValue = false;
    var ibaViewArr = getIBAsListforActiveView(tableId, false);
    var ibaViewArrCount = ibaViewArr.length;
    var dataRows = getRowDataForJSTable(tableId);
    var dataRowsLength = dataRows.length;
    var modifiedDateArry = new Array;
    var eventsSuspended = PTC.jst.suspendDataStoreEvents(tableId, dataRowsLength);
    for (var i = 0; i < dataRowsLength; i++) {
        var item = dataRows[i];
        item.setAttr("message_status", null);
        var objType = item.getAttr("objType");
        var objPDMType = item.getAttr("objPDMType");
        for (var zz = 0; zz < ibaViewArrCount; zz++) {
            var required = false;
            var ibaID = ibaViewArr[zz];
            var jsAttrInf = jsAttributeInformationArray[getAttrInfoKey(objType, ibaID)];
            if (!(jsAttrInf && jsAttrInf.getIsApplicable()))
                continue;
            var attrValue = item.getAttr(ibaID);
            var attrDefVal = getBackupValue(item, ibaID);
            isMBA = isModelAttribute(ibaID);
            if (isMBA || isIBAConstraintValidationRequired(attrValue, attrDefVal, tableId)) {
                if (jsAttrInf.getDataType() == JSAttrInfoConstants.dateType)
                    modifiedDateArry.push(attrValue);
                if (!item.isExcluded() && !isValidActionStatusToValidate(item.getAttr("action_status")) && isConstraintValidationRequired(isMBA, isModelAttributeValidationRequired, ibaID, item))
                    if (checkConstraintsAndThrowMsg(tableId, ibaID, item, jsAttrInf, objPDMType, isAttributeEditingDisabled))
                        errorInInputValue = true
            }
        }
    }
    if (errorInInputValue)
        addMessage(CONSTRAINT_VIOLATION_MSG, MessageType.warning);
    if (eventsSuspended)
        PTC.jst.resumeDataStoreEvents(tableId, true);
    if (isCurWsActive == "true" && modifiedDateArry.length > 0 && !errorInInputValue)
        getDateFromServer(modifiedDateArry.uniq().toString(), dateAndTimeFormat);
    return errorInInputValue
}
function isValidActionStatusToValidate(actionStatus) {
    return actionStatus == "reuseView" || actionStatus == "replaceView" || actionStatus == "Prune"
}
function isConstraintValidationRequired(isMBA, isModelAttributeValidationRequired, ibaID, item) {
    return !isMBA || isMBA && isModelAttributeValidationRequired && isModelAttributeValidationRequired(ibaID, item)
}
function isIBAConstraintValidationRequired(attrValue, attrDefVal, tableId) {
    var tableConfig = tableUtils.getTable(tableId).jsTableConfig;
    if (tableConfig)
        if (tableConfig.validateRequiredConstraint)
            return true;
        else
            return attrValue !== "undefined" && !(attrDefVal == null && attrValue == "") && attrValue !== attrDefVal;
    return true
}
function isModelAttribute(attrId) {
    return typeof modelAttributesList !== "undefined" && mbas.indexOf(attrId) != -1
}
function getIBAsListforActiveView(tableid, removePrefix) {
    var ibaViewArr = new Array;
    var tabledesc = PTC.jst.extu.getTableDescriptor(tableid);
    var active_filter_id = tabledesc.active_filter;
    var filter = tabledesc.filters[active_filter_id];
    if (filter != null) {
        var eaTableConfig = tableUtils.getTable(tableid).jcaTableConfig;
        var newcolumns = null;
        if (eaTableConfig.hasOwnProperty("currentColumnModel"))
            newcolumns = eaTableConfig.currentColumnModel.gridColumnModel;
        if (newcolumns != null) {
            var colLength = newcolumns.length;
            for (var ii = 0; ii < colLength; ii++) {
                var colId = newcolumns[ii].id;
                if (colId.indexOf(JSAttrInfoConstants.IBA_PREFIX) != -1 || colId.indexOf(JSAttrInfoConstants.MIBA_PREFIX) != -1 || colId.indexOf(JSAttrInfoConstants.LBA_PREFIX) != -1)
                    if (removePrefix)
                        ibaViewArr[ibaViewArr.length] = getAttrFromIBAStr(colId);
                    else
                        ibaViewArr[ibaViewArr.length] = colId
            }
        }
    }
    if (typeof modelAttributesList !== "undefined" && typeof mbas !== "undefined")
        ibaViewArr = mbas.concat(ibaViewArr);
    return ibaViewArr
}
var isAttributeDisabled = function(item, id_iba, jsAttributeInfos, isAttributeEditingDisabled) {
    var disabledIBAs = item.getAttr("disabled_ibas");
    if (typeof isAttributeEditingDisabled != "undefined") {
        var isAttrEditingDisabled = isAttributeEditingDisabled(item, id_iba, jsAttributeInfos);
        if (isAttrEditingDisabled)
            if (disabledIBAs) {
                if (disabledIBAs.indexOf(id_iba) < 0) {
                    disabledIBAs[disabledIBAs.length] = id_iba;
                    item.setAttrStore("disabled_ibas", disabledIBAs)
                }
            } else {
                disabledIBAs = [id_iba];
                item.setAttrStore("disabled_ibas", disabledIBAs)
            }
    }
    if (disabledIBAs && disabledIBAs.length > 0)
        if (disabledIBAs.indexOf(id_iba) > -1)
            return true;
    return false
};
var isValueSetToBlank = function(value, attrDetailsObj, tableId, item, isMBA, value_backup, objPDMType) {
    var objPDMTypes = ["EPMDocument", "EPMDocument_Generic", "EPMDocument_Instance"];
    if (value == null || value === "")
        if (attrDetailsObj.required === true) {
            var regExp1 = /\{0\}/g;
            var regExp3 = /\"/g;
            var removeNotPermittedMsg = REQUIRED_ATTRIBUTE.replace(regExp1, attrDetailsObj.getAttributeDisplayName());
            return {
                status: true,
                warningMessage: removeNotPermittedMsg
            }
        } else if (value_backup != null && value_backup !== "" && objPDMTypes.indexOf(objPDMType) != -1) {
            var regExp1 = /\{0\}/g;
            var removeNotPermittedMsg = REMOVE_NOT_PERMITTED.replace(regExp1, attrDetailsObj.getAttributeDisplayName());
            return {
                status: true,
                warningMessage: removeNotPermittedMsg
            }
        }
    return {
        status: false
    }
};
function getIndexOfCaseConstraint(constraintsArr) {
    for (var i = 0; i < constraintsArr.length; i++)
        if (constraintsArr[i] == JSAttrInfoConstants.upperCase || constraintsArr[i] == JSAttrInfoConstants.lowerCase)
            return i
}
function moveCaseConstraintToTop(array, index) {
    var tempVal = array[0];
    array[0] = array[index];
    array[index] = tempVal;
    return array
}
function getDateRangeObj(value) {
    var indexOfHash = -1;
    if (typeof value != undefined && value != null)
        indexOfHash = value.lastIndexOf("#");
    var range = "";
    var displayText = "";
    if (indexOfHash > -1) {
        displayText = value.substring(0, indexOfHash);
        range = value.substring(indexOfHash + 1)
    }
    return {
        range: range,
        displayText: displayText
    }
}
function validateDateRange(value, lowerVal, upperVal, attrDetailsObj) {
    var regExp1 = /\{0\}/g;
    var regExp2 = /\{1\}/g;
    var regExp3 = /\"/g;
    var inputDate = getDateFromFormat(value, dateAndTimeFormat);
    lowerDateRangeObj = getDateRangeObj(lowerVal);
    upperDateRangeObj = getDateRangeObj(upperVal);
    if (lowerDateRangeObj.range != "" && inputDate < lowerDateRangeObj.range) {
        var warningMessage = LOWER_LIMIT.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, lowerDateRangeObj.displayText).replace(regExp3, "");
        return {
            status: true,
            warningMessage: warningMessage
        };
        return true
    } else if (upperDateRangeObj.range != "" && inputDate > upperDateRangeObj.range) {
        var warningMessage = UPPER_LIMIT.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, upperDateRangeObj.displayText).replace(regExp3, "");
        return {
            status: true,
            warningMessage: warningMessage
        }
    }
    return {
        status: false
    }
}
function validateWildCardConstraints(constraintString, constraint, value, attrDetailsObj) {
    var regExp1 = /\{0\}/g;
    var regExp2 = /\{1\}/g;
    if (constraint == JSAttrInfoConstants.wildcardContainsConst) {
        if (value.indexOf(constraintString) == -1) {
            var warningMessage = WILDCARD_CONTAINS_CONSTRAINT.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, constraintString);
            return {
                status: true,
                warningMessage: warningMessage
            }
        }
    } else if (constraint == JSAttrInfoConstants.wildcardContainsConstNegated) {
        if (value.indexOf(constraintString) != -1) {
            var warningMessage = WILDCARD_CONTAINS_CONSTRAINT_NEGATED.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, constraintString);
            return {
                status: true,
                warningMessage: warningMessage
            }
        }
    } else if (constraint == JSAttrInfoConstants.wildcardStartWithConst) {
        if (value.indexOf(constraintString) != 0) {
            var warningMessage = WILDCARD_STARTS_WITH_CONSTRAINT.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, constraintString);
            return {
                status: true,
                warningMessage: warningMessage
            }
        }
    } else if (constraint == JSAttrInfoConstants.wildcardStartWithConstNegated) {
        if (value.indexOf(constraintString) == 0) {
            var warningMessage = WILDCARD_STARTS_WITH_CONSTRAINT_NEGATED.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, constraintString);
            return {
                status: true,
                warningMessage: warningMessage
            }
        }
    } else if (constraint == JSAttrInfoConstants.wildcardEndsWithConst) {
        var isValid = false;
        var valeLength = value.length;
        var constraintLength = constraintString.length;
        if (valeLength >= constraintLength) {
            var subStr = value.substr(valeLength - constraintLength);
            if (subStr == constraintString)
                isValid = true
        }
        if (!isValid) {
            var warningMessage = WILDCARD_ENDS_WITH_CONSTRAINT.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, constraintString);
            return {
                status: true,
                warningMessage: warningMessage
            }
        }
    } else if (constraint == JSAttrInfoConstants.wildcardEndsWithConstNegated) {
        var index = value.indexOf(constraintString);
        if (index + constraintString.length == value.length) {
            var warningMessage = WILDCARD_ENDS_WITH_CONSTRAINT_NEGATED.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, constraintString);
            return {
                status: true,
                warningMessage: warningMessage
            }
        }
    } else if (constraint == JSAttrInfoConstants.wildcardEqualsConst != -1) {
        if (value != constraintString) {
            var warningMessage = WILDCARD_EQUALS_CONSTRAINT.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, constraintString);
            return {
                status: true,
                warningMessage: warningMessage
            }
        }
    } else if (constraint == JSAttrInfoConstants.wildcardEqualsConstNegated)
        if (value == constraintString) {
            var warningMessage = WILDCARD_EQUALS_CONSTRAINT_NEGATED.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, constraintString);
            return {
                status: true,
                warningMessage: warningMessage
            }
        }
    return {
        status: false
    }
}
function validateDateFormat(value, attrDetailsObj) {
    var retResult = getDateFromFormat(value, dateAndTimeFormat);
    if (retResult == 0) {
        var regExp1 = /\{0\}/g;
        var dateNotValidMsg = attrDetailsObj.getAttributeDisplayName() + " " + TIMESTAMP_TOOL_TIP.replace(regExp1, dateAndTimeFormat);
        return {
            status: true,
            warningMessage: dateNotValidMsg
        }
    }
    return {
        status: false
    }
}
function validateStringForRange(value, lowerVal, upperVal, attrDetailsObj, enumArray) {
    var regExp1 = /\{0\}/g;
    var regExp2 = /\{1\}/g;
    var regExp3 = /\"/g;
    if (value && Trim(value) != "") {
        value = Trim(value);
        if (lowerVal && compare(value, lowerVal) === -1) {
            var warningMessage = LOWER_LIMIT.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, enumArray[0]).replace(regExp3, "");
            return {
                status: true,
                warningMessage: warningMessage
            }
        } else if (upperVal && compare(value, upperVal) === 1) {
            var warningMessage = UPPER_LIMIT.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, enumArray[1]).replace(regExp3, "");
            return {
                status: true,
                warningMessage: warningMessage
            }
        }
    }
    return {
        status: false
    }
}
function validateStringLength(value, stringMinLength, stringMaxLength, attrDetailsObj) {
    var regExp1 = /\{0\}/g;
    var regExp2 = /\{1\}/g;
    var regExp3 = /\{2\}/g;
    var valueLength = value.length;
    if (valueLength < stringMinLength || valueLength > stringMaxLength) {
        var warningMessage = STRING_LENGTH_CONSTRAINT.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, stringMinLength).replace(regExp3, stringMaxLength);
        return {
            status: true,
            warningMessage: warningMessage
        }
    }
    return {
        status: false
    }
}
function validateNumbersForRange(lowerVal, upperVal, value, dataType, attrDetailsObj) {
    var isValid = false;
    var lowerLimit;
    var upperLimit;
    var valueToValidate = value;
    if (dataType == JSAttrInfoConstants.unitType) {
        lowerLimit = convertValueForUnit(lowerVal, attrDetailsObj, currentUnitSystem);
        upperLimit = convertValueForUnit(upperVal, attrDetailsObj, currentUnitSystem)
    } else {
        lowerLimit = lowerVal;
        upperLimit = upperVal
    }
    if (dataType == JSAttrInfoConstants.floatType || dataType == JSAttrInfoConstants.unitType) {
        isValid = isDouble(value);
        lowerVal = lowerVal.replace(decSep, ".");
        upperVal = upperVal.replace(decSep, ".");
        valueToValidate = valueToValidate.replace(decSep, ".")
    } else if (dataType == JSAttrInfoConstants.integerType) {
        lowerVal = parseInt(lowerVal);
        upperVal = parseInt(upperVal);
        isValid = isSignedInteger(parseInt(value))
    }
    var regExp1 = /\{0\}/g;
    var regExp2 = /\{1\}/g;
    var regExp3 = /\"/g;
    if (!isValid) {
        var warningMessage = LOWER_LIMIT.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, lowerLimit).replace(regExp3, "");
        return {
            status: true,
            warningMessage: warningMessage
        }
    } else if (parseFloat(valueToValidate) < parseFloat(lowerVal)) {
        var warningMessage = LOWER_LIMIT.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, lowerLimit).replace(regExp3, "");
        return {
            status: true,
            warningMessage: warningMessage
        }
    } else if (parseFloat(valueToValidate) > parseFloat(upperVal)) {
        var warningMessage = UPPER_LIMIT.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, upperLimit).replace(regExp3, "");
        return {
            status: true,
            warningMessage: warningMessage
        }
    }
    return {
        status: false
    }
}
function checkConstraintsAndThrowMsg(tableId, ibaID, item, attrDetailsObj, objPDMType, isAttributeEditingDisabled) {
    var retVal = false;
    var id_iba = ibaID;
    var value = item.getAttr(id_iba);
    var value_backup = getBackupValue(item, id_iba);
    if (isAttributeDisabled(item, id_iba, attrDetailsObj, isAttributeEditingDisabled))
        return retVal;
    ibaID = getAttrFromIBAStr(ibaID);
    var isMBA = isModelAttribute(ibaID);
    var statusObj = isValueSetToBlank(value, attrDetailsObj, tableId, item, isMBA, value_backup, objPDMType);
    if (statusObj.status) {
        addItemMessage(tableId, item, statusObj.warningMessage, MessageType.warning);
        retVal = true
    }
    var isEnumLen = 0;
    isEnumLen = attrDetailsObj.getConstraintsValue().length;
    var required = attrDetailsObj.isRequired();
    var dataType = attrDetailsObj.getDataType();
    var stringMaxLength = null;
    var stringMinLength = 0;
    if (dataType == JSAttrInfoConstants.integerType && value != null && value != "") {
        var dec = /\./;
        var regExp1 = /\{0\}/g;
        var regExp2 = /\{1\}/g;
        var regExp3 = /\"/g;
        if (typeof value === "string")
            value = value.replace(groupSep, "");
        if (!isSignedInteger(value)) {
            var reqdAttrMod = INPUT_CONTAINS_DECIMAL.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp3, "");
            addItemMessage(tableId, item, reqdAttrMod, MessageType.warning);
            retVal = true
        }
        if (!checkForSignedIntegerInRangeForValue(parseInt(value), parseInt(JSAttrInfoConstants.MININTEGER), parseInt(JSAttrInfoConstants.MAXINTEGER))) {
            var minMaxViolation = INPUT_MIN_MAX_VIOLATION.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp3, "");
            addItemMessage(tableId, item, minMaxViolation, MessageType.warning);
            retVal = true
        }
    }
    if (dataType == JSAttrInfoConstants.floatType && value != null && value != "") {
        var regExp1 = /\{0\}/g;
        var regExp2 = /\{1\}/g;
        var ePos1 = value.indexOf("e");
        var ePos2 = value.indexOf("E");
        if (value.charAt(0) === "e" || value.charAt(0) === "E" || value.charAt(ePos1 + 1) == "" || value.charAt(ePos2 + 1) == "") {
            var regExp3 = /\"/g;
            var reqdAttrMod = FIRSTCHAR_INPUT_EXP.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp3, "");
            addItemMessage(tableId, item, reqdAttrMod, MessageType.warning);
            retVal = true
        }
    }
    if (dataType == JSAttrInfoConstants.dateType && value != null && value != "") {
        if (typeof formatDateData != "undefined" && typeof value != "string")
            value = formatDateData(value);
        var statusObj = validateDateFormat(value, attrDetailsObj);
        if (statusObj.status) {
            addItemMessage(tableId, item, statusObj.warningMessage, MessageType.warning);
            retVal = true
        }
    }
    if (dataType == JSAttrInfoConstants.stringType) {
        var authApp = getAuthApp(item);
        if (typeof authApp != "undefined")
            stringMaxLength = JSAttrInfoConstants.strLimitArray[authApp];
        if (typeof stringMaxLength == "undefined" || stringMaxLength == null)
            stringMaxLength = JSAttrInfoConstants.STRING_MAX_LENGTH
    }
    var constraintsValueArr = attrDetailsObj.getConstraintsValue();
    var constraintsArr = attrDetailsObj.getConstraint();
    if (constraintsArr) {
        var indexOfCaseConstraint = getIndexOfCaseConstraint(constraintsArr);
        if (indexOfCaseConstraint) {
            constraintsArr = moveCaseConstraintToTop(constraintsArr, indexOfCaseConstraint);
            constraintsValueArr = moveCaseConstraintToTop(constraintsValueArr, indexOfCaseConstraint)
        }
    }
    for (var loc_ct = 0; loc_ct < isEnumLen; loc_ct++) {
        var enumArray = constraintsValueArr[loc_ct];
        var constraint = constraintsArr[loc_ct];
        var lowerVal = null;
        var upperVal = null;
        if (constraint == JSAttrInfoConstants.rangeConst)
            if (enumArray != null) {
                lowerVal = enumArray[0];
                upperVal = enumArray[1];
                if (dataType == JSAttrInfoConstants.unitType) {
                    value = getUnitValue(value, attrDetailsObj.getUnitName());
                    lowerVal = getUnitValue(lowerVal, attrDetailsObj.getUnitName());
                    upperVal = getUnitValue(upperVal, attrDetailsObj.getUnitName())
                }
            }
        if (dataType == JSAttrInfoConstants.stringType)
            if (required && constraint == JSAttrInfoConstants.stringLength && parseInt(enumArray[0]) == 0)
                required = false;
        var regExp1 = /\{0\}/g;
        var regExp2 = /\{1\}/g;
        if (constraint == JSAttrInfoConstants.rangeConst)
            if (dataType == JSAttrInfoConstants.integerType || dataType == JSAttrInfoConstants.floatType || dataType == JSAttrInfoConstants.unitType) {
                if (value != null && value != "" && lowerVal && upperVal) {
                    var statusObj = validateNumbersForRange(lowerVal, upperVal, value, dataType, attrDetailsObj, tableId, item);
                    if (statusObj.status) {
                        addItemMessage(tableId, item, statusObj.warningMessage, MessageType.warning);
                        retVal = true
                    }
                }
            } else if (dataType == JSAttrInfoConstants.stringType) {
                var statusObj = validateStringForRange(value, lowerVal, upperVal, attrDetailsObj, enumArray, tableId, item);
                if (statusObj.status) {
                    addItemMessage(tableId, item, statusObj.warningMessage, MessageType.warning);
                    retVal = true
                }
            } else {
                if (dataType == JSAttrInfoConstants.dateType)
                    if (value != null && value != "") {
                        if (typeof formatDateData != "undefined" && typeof value != "string")
                            value = formatDateData(value);
                        var statusObj = validateDateRange(value, lowerVal, upperVal, attrDetailsObj);
                        if (statusObj.status) {
                            addItemMessage(tableId, item, statusObj.warningMessage, MessageType.warning);
                            retVal = true
                        }
                    }
            }
        else if (constraint.indexOf("Wild") != -1 && value != null && value != "") {
            var constraintString = enumArray[0];
            var statusObj = validateWildCardConstraints(constraintString, constraint, value, attrDetailsObj);
            if (statusObj.status) {
                addItemMessage(tableId, item, statusObj.warningMessage, MessageType.warning);
                retVal = true
            }
        } else if (constraint == JSAttrInfoConstants.stringLength) {
            stringMinLength = parseInt(enumArray[0]);
            var upperLength = parseInt(enumArray[1]);
            if (typeof stringMaxLength == "undefined" || stringMaxLength == null)
                stringMaxLength = upperLength;
            else if (upperLength < stringMaxLength)
                stringMaxLength = upperLength
        } else if (constraint == JSAttrInfoConstants.stringFormat && value != null && value != "") {
            var matched = false;
            for (var k = 0; k < enumArray.length && matched == false; k++) {
                var format = enumArray[k];
                var formatLength = 0;
                if (typeof format != "undefined" && format != "")
                    formatLength = format.length;
                if (formatLength == 0)
                    matched = true;
                else if (formatLength == value.length) {
                    var regExp4 = format;
                    regExp4 = regExp4.replace(/\(/g, "\\(").replace(/\)/g, "\\)");
                    regExp4 = regExp4.replace(/L/g, "[A-Z,a-z]");
                    regExp4 = regExp4.replace(/D/g, "[0-9]");
                    regExp4 = regExp4.replace(/C/g, "[A-Z,a-z,0-9]");
                    var newRegExp = new RegExp(regExp4,"g");
                    if (value.match(newRegExp) != null)
                        matched = true
                }
            }
            if (!matched) {
                var formats = enumArray.join(" " + OR_SEPARATOR + " ");
                var reqdAttrMod = STRING_FORMAT_CONSTRAINT.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, formats);
                addItemMessage(tableId, item, reqdAttrMod, MessageType.warning);
                retVal = true
            }
        } else if (constraint == JSAttrInfoConstants.regularExpression && value != null && value != "" && typeof REGULAR_EXPRESSION_VIOLATION !== "undefined") {
            var matched = false;
            var format = enumArray[0];
            var formatLength = 0;
            if (typeof format != "undefined" && format != "")
                formatLength = format.length;
            if (formatLength == 0)
                matched = true;
            else {
                var newRegExp = new RegExp(format,"g");
                var matches = value.match(newRegExp);
                if (matches && matches.length > 0 && matches[0] == value)
                    matched = true
            }
            if (!matched) {
                var reqdAttrMod = REGULAR_EXPRESSION_VIOLATION.replace(regExp1, attrDetailsObj.getAttributeDisplayName()).replace(regExp2, format);
                addItemMessage(tableId, item, reqdAttrMod, MessageType.warning);
                retVal = true
            }
        } else if (constraint == JSAttrInfoConstants.upperCase && value != null && value != "") {
            item.setAttr(id_iba, value.toUpperCase());
            value = value.toUpperCase()
        } else if (constraint == JSAttrInfoConstants.lowerCase && value != null && value != "") {
            item.setAttr(id_iba, value.toLowerCase());
            value = value.toLowerCase()
        }
    }
    if (dataType == JSAttrInfoConstants.stringType && value != null && value != "") {
        var statusObj = validateStringLength(value, stringMinLength, stringMaxLength, attrDetailsObj, tableId, item);
        if (statusObj.status) {
            addItemMessage(tableId, item, statusObj.warningMessage, MessageType.warning);
            retVal = true
        }
    }
    return retVal
}
function checkInputOnChange(input, id_iba, objType, tab_id, rowUniqueId, required, rowId) {
    var newVal = input.value;
    if (newVal != input.defaultValue) {
        var stdrow = PTC.jst.extu.getRowFromId(tab_id, rowId);
        var jsAttrInf = jsAttributeInformationArray[getAttrInfoKey(objType, id_iba)];
        backupAttributeValue(stdrow, id_iba, {
            attrValue: newVal
        });
        if (jsAttrInf.getDataType() == JSAttrInfoConstants.unitType)
            newVal = updateValueForUnit(newVal, jsAttrInf, currentUnitSystem, JSAttrInfoConstants.SIMeasurementSystem);
        stdrow.setAttr(id_iba, newVal)
    }
}
var getBackUpVal = function(backupValue, value) {
    if (backupValue == null || typeof backupValue == "undefined")
        backupValue = "";
    else
        backupValue = backupValue.toString();
    return backupValue
};
function backupAttributeValue(stdrow, attributeId, newVal) {
    var backupId = attributeId + JSAttrInfoConstants.DEF_LABEL;
    var backupValue = stdrow.getAttr(backupId);
    var value = stdrow.getAttr(attributeId);
    var attrValue = newVal.attrValue;
    var isAttrUnset = newVal.isAttrUnset;
    if (typeof isAttrUnset == "undefined" || isAttrUnset == null)
        isAttrUnset = false;
    if (typeof backupValue == "undefined") {
        if (value == null || typeof value == "undefined")
            value = "";
        stdrow.setAttrStore(backupId, value)
    }
    backupValue = getBackUpVal(backupValue, value);
    if (attrValue == null || typeof attrValue == "undefined")
        attrValue = "";
    else
        attrValue = attrValue.toString();
    stdrow.setAttrStore(attributeId + JSAttrInfoConstants.MODIFIED_LABEL, backupValue != attrValue);
    stdrow.setAttrStore(attributeId + JSAttrInfoConstants.UNSET_LABEL, isAttrUnset)
}
function getBackupValue(item, attributeId) {
    var backupId = attributeId + JSAttrInfoConstants.DEF_LABEL;
    if (typeof item.getAttr(backupId) == "undefined")
        return item.getAttr(attributeId);
    else
        return item.getAttr(backupId)
}
if (!("PTC"in window))
    PTC = {};
if (!("htmlcomp"in PTC))
    PTC.htmlcomp = {};
if (!("keyCodeAttrs"in PTC.htmlcomp))
    PTC.htmlcomp.keyCodeAttrs = {};
PTC.htmlcomp.keyCodeAttrs.ENDKEY = 35;
PTC.htmlcomp.keyCodeAttrs.HOMEKEY = 36;
PTC.htmlcomp.keyCodeAttrs.LEFTARROWKEY = 37;
PTC.htmlcomp.keyCodeAttrs.RIGHTARROWKEY = 38;
PTC.htmlcomp.keyCodeAttrs.isNavKey = function(keyCode) {
    switch (keyCode) {
    case PTC.htmlcomp.keyCodeAttrs.ENDKEY:
    case PTC.htmlcomp.keyCodeAttrs.HOMEKEY:
    case PTC.htmlcomp.keyCodeAttrs.LEFTARROWKEY:
    case PTC.htmlcomp.keyCodeAttrs.RIGHTARROWKEY:
        return true;
    default:
        return false
    }
}
;
PTC.htmlcomp.getValidNumericInput = function(txtBox, event, isReal) {
    if (PTC.htmlcomp.keyCodeAttrs.isNavKey(event.keyCode))
        return;
    if (txtBox.value != undefined && txtBox.value != null) {
        var validNonNumericString = PTC.htmlcomp.filterNonNumericChar(txtBox.value, isReal);
        if (txtBox.value == validNonNumericString)
            return;
        else
            txtBox.value = validNonNumericString
    }
}
;
PTC.htmlcomp.filterNonNumericChar = function(stringToFilter, isReal) {
    var val = stringToFilter.split("");
    var numExpression = new RegExp("[0-9]");
    var nonNumericString = "";
    for (var i = 0, cntPeriod = 0, cntExponential = 0; i < val.length; i++)
        if (isReal && i > 0 && numExpression.test(val[i - 1]) && (val[i] === "e" || val[i] === "E") && cntExponential < 1) {
            nonNumericString = nonNumericString + "" + val[i];
            cntExponential++
        } else if (numExpression.test(val[i]))
            nonNumericString = nonNumericString + "" + val[i];
        else if ("-" === val[i])
            if (i == 0)
                nonNumericString = nonNumericString + "" + val[i];
            else {
                if (i > 0 && isReal) {
                    var lastValidChar = nonNumericString.charAt(nonNumericString.length - 1);
                    if (lastValidChar === "e" || lastValidChar === "E")
                        nonNumericString = nonNumericString + "" + val[i]
                }
            }
        else if (isReal && val[i] == dec_sep && cntPeriod < 1 && cntExponential < 1) {
            nonNumericString = nonNumericString + "" + val[i];
            cntPeriod++
        }
    return nonNumericString
}
;
var htmlcompJSTableRenderersLog = log4javascript.getLogger("PTC.htmlcomp.jstable.renderers");
var js_renderers = {};
var js_colthsortfunc = {};
js_colthsortfunc.status = "sortStatusTH";
var EMPTY_STRING_FUNC = function() {
    return ""
};
var AuthoringApplicationPrefix = "wt.epm.EPMAuthoringAppType.";
var JST_WIDTH_FOR_RESIZE = 5;
var JST_WIDTH_FOR_SORT = 9;
function jstIsActiveSC(tabledesc, column) {
    if (tabledesc.currentSoa === null && tabledesc.sortColumn == column.id || searchInCurrentSoa(column.id, tabledesc.currentSoa) != -1)
        return true;
    return false
}
function jstGetMinResizeCellWidth(th_el) {
    var mw = 1;
    if (th_el !== null) {
        var th_id = th_el.id;
        if (jstables.jst_mwidths.containsKey(th_id))
            mw = jstables.jst_mwidths.get(th_el.id)
    }
    return mw
}
var jst_thr_ie_nodoctype = {
    quirky: document.compatMode !== null && document.compatMode == "BackCompat",
    IE_ADJ: 1,
    renderTH: function(tabledesc, column) {
        var tableid = tabledesc.id;
        var wrap = "nowrap";
        var cellheader = "";
        var label_display_prop = "";
        var image_display_prop = "";
        var sp_img = "com/ptc/core/ui/images/sp.gif";
        var attribute = column.id;
        if (!tabledesc.hasOwnProperty("columnIndexMappingArray"))
            tabledesc.columnIndexMappingArray = [];
        tabledesc.columnIndexMappingArray[column.id] = column.columnOrder;
        var displayLabel = column.displayLabel;
        var label = "";
        var width = column.width;
        var min_width = 1 + this.IE_ADJ;
        if (column.resizable)
            min_width += JST_WIDTH_FOR_RESIZE;
        var sortprop = attribute;
        if (column.sortprop !== null)
            sortprop = column.sortprop;
        var sortFunction = null;
        if (column.sortfunc !== null)
            sortFunction = column.sortfunc;
        if (column.label !== null)
            label = column.label;
        var titlet = jst_thr_doctype_trans.getColumnTooltip(column);
        var tooltip_html = titlet ? ' title="' + titlet + '"' : "";
        var sortimage = sp_img;
        var columnClass = jstables.jstc.JSTABLE_TBL_NOT_STH;
        var labelClass = jstables.jstc.JSTABLE_TBL_TH_LBL;
        var active_sort_column = false;
        var s_id_attr_img = "";
        var s_id_attr_lbl = "";
        if (active_sort_column = jstIsActiveSC(tabledesc, column)) {
            min_width += JST_WIDTH_FOR_SORT;
            columnClass = jstables.jstc.JSTABLE_TBL_TH_SORTED;
            sortimage = getChangedSortImage(tableid, column.id);
            sortImageOn = true;
            columnClass = jstables.jstc.JSTABLE_TBL_STH_SORTED;
            labelClass = jstables.jstc.JSTABLE_TBL_STH_LBL;
            active_sort_column = true
        }
        if (column.sortable) {
            min_width += JST_WIDTH_FOR_SORT;
            columnClass = jstables.jstc.JSTABLE_TBL_TH;
            if (active_sort_column = jstIsActiveSC(tabledesc, column)) {
                columnClass = jstables.jstc.JSTABLE_TBL_STH;
                labelClass = jstables.jstc.JSTABLE_TBL_STH_LBL;
                min_width -= JST_WIDTH_FOR_SORT
            }
            var s_onclick = "";
            var sortTHFuncName = "sortTable";
            if (typeof js_colthsortfunc[attribute] !== "undefined") {
                var colsortTHFuncName = js_colthsortfunc[attribute];
                if (colsortTHFuncName !== null && colsortTHFuncName !== "")
                    sortTHFuncName = colsortTHFuncName
            }
            var sort_ref_id = tableid;
            if (tabledesc.tree !== null)
                sort_ref_id = tabledesc.tree.id;
            s_onclick += ' onclick="' + sortTHFuncName + "(";
            if (sortFunction !== null)
                s_onclick += "'" + sortFunction + "'";
            else
                s_onclick += "null";
            s_onclick += ",event,'" + sort_ref_id + "','" + sortprop + "'" + ');return false;" ';
            s_onclick += " onmouseover=\"this.style.cursor='pointer';\" ";
            var tdecoration = " onmouseover=\"this.style.textDecoration='underline';\" onmouseout=\"this.style.textDecoration='none';\" ";
            s_id_attr_img = tableUtils.fixStrForTrail(tableid + "_" + column.id + "_th");
            var s_id_attr_lbl = s_id_attr_img + "_lbl"
        }
        columnClass = 'class="' + columnClass + '"';
        var prefix = tableid;
        var suffix = "Header";
        var th_id = getTHid(tabledesc, attribute);
        var c_width = width < min_width ? min_width : width;
        if (displayLabel)
            min_width += 4;
        else
            min_width += 1;
        if (!column.resizable)
            min_width += 1;
        column.resize_min_width = min_width;
        jstables.jst_mwidths.put(th_id, min_width);
        cellheader += "<TH  jstresizeminw=" + min_width + ' style="';
        if (displayLabel)
            cellheader += "padding-left: 4px;";
        if (column.resizable)
            cellheader += "padding-right: 0px;";
        cellheader += " width:" + c_width + 'px;" ';
        cellheader += " " + wrap + ' id="' + th_id + '" ' + columnClass + " ";
        cellheader += ">";
        var td_w = width - min_width;
        if (td_w < 1)
            td_w = 1;
        if (displayLabel) {
            cellheader += this.quirky ? "<span " : "<div ";
            cellheader += tooltip_html;
            if (s_onclick)
                cellheader += " id='" + s_id_attr_lbl + "'" + s_onclick;
            cellheader += ' style="  text-align: left; width: ' + (td_w - this.IE_ADJ) + "px;";
            cellheader += this.quirky ? 'vertical-align: middle; overflow: hidden;"> ' : 'overflow-x: hidden;">';
            cellheader += "<span" + tooltip_html + ' id="' + th_id + '_lbl" class="' + labelClass + '" ';
            if (column.sortable)
                cellheader += " onmouseover=\"this.style.cursor='pointer';\" ";
            if (tdecoration)
                cellheader += tdecoration;
            cellheader += 'style=" white-space: nowrap;">';
            cellheader += label;
            cellheader += "</span>";
            cellheader += this.quirky ? "</span>" : "</div>"
        }
        if (column.sortable || active_sort_column) {
            cellheader += '<span style=" width: 9px; ';
            cellheader += this.quirky ? 'vertical-align: middle;"' : '"';
            cellheader += tooltip_html;
            if (s_onclick)
                cellheader += " id='" + s_id_attr_img + "'" + s_onclick;
            cellheader += '><img class="jstsortimg" id="' + th_id + '_image" width=9 height=9 border=0 src="' + sortimage + '">';
            cellheader += "</span>"
        }
        if (column.resizable && !column.statusColumn) {
            cellheader += '<span class="thieresize" style=" width: 5px;';
            cellheader += this.quirky ? 'vertical-align: middle;">' : '">';
            cellheader += '<img  width=5 height=16 border=0 src="' + sp_img + '">';
            cellheader += "</span>"
        }
        if (!column.sortable && !displayLabel && column.statusColumn) {
            cellheader += '<span class="thieresize" ' + 'title = "' + column.tooltip + '" style=" width: 5px;';
            cellheader += this.quirky ? 'vertical-align: middle;">' : '">';
            cellheader += '<img  width=5 height=16 border=0 src="' + sp_img + '">';
            cellheader += "</span>"
        }
        if (!column.sortable && !displayLabel && column.statusColumn) {
            cellheader += '<span class="thieresize" ' + 'title = "' + column.tooltip + '" style=" width: 5px;';
            cellheader += this.quirky ? 'vertical-align: middle;">' : '">';
            cellheader += '<img  width=5 height=16 border=0 src="' + sp_img + '">';
            cellheader += "</span>"
        }
        if (!column.sortable && !displayLabel && !column.statusColumn && !column.resizable) {
            cellheader += "<div ";
            cellheader += tooltip_html;
            if (s_onclick)
                cellheader += " id='" + s_id_attr_lbl + "'" + s_onclick;
            cellheader += ' style="  vertical-align: middle; text-align: left; overflow: hidden; width: ' + td_w + 'px;">';
            if (!column.sortable)
                cellheader += "<span " + tooltip_html + ' id="' + th_id + '_lbl" class="' + labelClass + '" ';
            else
                cellheader += '<span id="' + th_id + '_lbl" class="' + labelClass + '" ';
            if (tdecoration)
                cellheader += tdecoration;
            cellheader += 'style="';
            if (!Ext.isIE)
                " padding-left: 4px;";
            cellheader += ' overflow: hidden; white-space: nowrap;">';
            cellheader += "&nbsp;";
            cellheader += "</span></div>"
        }
        cellheader += "</TH>";
        return cellheader
    },
    adjustTH: function(tr_hgt, rel) {
        var im = rel.getElementsByTagName("img");
        if (im != null && im.length == 1)
            ;
    },
    adjustTHWhenResized: function(th_el, new_w) {
        if (th_el != null && th_el.tagName === "TH") {
            var c = th_el.childNodes;
            var w = new_w - jstGetMinResizeCellWidth(th_el);
            if (w < 0)
                w = 1;
            for (var i = 0, l = c.length; i < l; i++)
                if (c[i].tagName == "SPAN") {
                    c[i].style.width = w + "px";
                    break
                }
        }
    },
    getResizeElClass: function() {
        return "thieresize"
    }
};
var jst_thr_doctype_trans = {
    getColumnTooltip: function(column) {
        var titlet = null;
        var label = column.label;
        if (!label || label === null || label.strip().length <= 0 || label.strip() === "&nbsp;")
            return null;
        var sortby = jstables.sortby;
        if (column.sortable)
            titlet = sortby.replace("{0}", label);
        else if (column.tooltip)
            titlet = column.tooltip;
        else
            titlet = label;
        titlet = titlet.replace(/["]/g, "&quot;");
        return titlet
    },
    renderTH: function(tabledesc, column) {
        var tableid = tabledesc.id;
        var wrap = "nowrap";
        var cellheader = "";
        var label_display_prop = "";
        var image_display_prop = "";
        var sp_img = "com/ptc/core/ui/images/sp.gif";
        var attribute = column.id;
        if (!tabledesc.hasOwnProperty("columnIndexMappingArray"))
            tabledesc.columnIndexMappingArray = new Array;
        tabledesc.columnIndexMappingArray[column.id] = column.columnOrder;
        var displayLabel = column.displayLabel;
        var label = "";
        var width = column.width;
        var min_width = 1;
        if (column.resizable)
            min_width += JST_WIDTH_FOR_RESIZE;
        var sortprop = attribute;
        if (column.sortprop != null)
            sortprop = column.sortprop;
        var sortFunction = null;
        if (column.sortfunc != null)
            sortFunction = column.sortfunc;
        if (column.label != null)
            label = column.label;
        var titlet = jst_thr_doctype_trans.getColumnTooltip(column);
        var tooltip_html = titlet ? ' title="' + titlet + '"' : "";
        var sortimage = sp_img;
        var columnClass = jstables.jstc.JSTABLE_TBL_NOT_STH;
        var labelClass = jstables.jstc.JSTABLE_TBL_TH_LBL;
        var active_sort_column = false;
        var columnClass = jstables.jstc.JSTABLE_TBL_NOT_STH;
        var s_id_attr_img = "";
        var s_id_attr_lbl = "";
        if (active_sort_column = jstIsActiveSC(tabledesc, column)) {
            sortimage = getChangedSortImage(tableid, column.id);
            sortImageOn = true;
            columnClass = jstables.jstc.JSTABLE_TBL_STH;
            labelClass = jstables.jstc.JSTABLE_TBL_STH_LBL;
            active_sort_column = true;
            min_width += JST_WIDTH_FOR_SORT
        }
        if (column.sortable) {
            min_width += JST_WIDTH_FOR_SORT;
            columnClass = jstables.jstc.JSTABLE_TBL_TH;
            if (active_sort_column = jstIsActiveSC(tabledesc, column)) {
                sortimage = getChangedSortImage(tableid, column.id);
                sortImageOn = true;
                columnClass = jstables.jstc.JSTABLE_TBL_STH;
                labelClass = jstables.jstc.JSTABLE_TBL_STH_LBL;
                active_sort_column = true;
                min_width -= JST_WIDTH_FOR_SORT
            }
            var s_onclick = "";
            var sortTHFuncName = "sortTable";
            if (typeof js_colthsortfunc[attribute] !== "undefined") {
                var colsortTHFuncName = js_colthsortfunc[attribute];
                if (colsortTHFuncName != null && colsortTHFuncName != "")
                    sortTHFuncName = colsortTHFuncName
            }
            var sort_ref_id = tableid;
            s_onclick += ' onclick="' + sortTHFuncName + "(";
            if (sortFunction != null)
                s_onclick += "'" + sortFunction + "'";
            else
                s_onclick += "null";
            s_onclick += ",event,'" + sort_ref_id + "','" + sortprop + "'" + ');return false;" ';
            s_onclick += " onmouseover=\"this.style.cursor='pointer';\" ";
            var tdecoration = " onmouseover=\"this.style.textDecoration='underline';\" onmouseout=\"this.style.textDecoration='none';\" ";
            s_id_attr_img = tableUtils.fixStrForTrail(tableid + "_" + column.id + "_th");
            s_id_attr_lbl = s_id_attr_img + "_lbl"
        }
        columnClass = 'class="' + columnClass + '"';
        var prefix = tableid;
        var suffix = "Header";
        var th_id = getTHid(tabledesc, attribute);
        var c_width = width < min_width ? min_width : width;
        if (displayLabel)
            min_width += 4;
        else
            min_width += 1;
        if (!column.resizable)
            min_width += 1;
        column.resize_min_width = min_width;
        jstables.jst_mwidths.put(th_id, min_width);
        cellheader += "<TH  jstresizeminw=" + min_width + ' style="';
        cellheader += " padding-left: 0px; padding-right: 0px;";
        cellheader += " width:" + c_width + 'px;" ';
        cellheader += " " + wrap + ' id="' + th_id + '" ' + columnClass + " ";
        cellheader += ">";
        if (column.resizable) {
            cellheader += '<span class="thresize" style=" width: 5px; vertical-align: middle;">';
            cellheader += '<img width=5 height=16 border=0 src="' + sp_img + '">';
            cellheader += "</span>"
        }
        if (column.sortable || active_sort_column) {
            cellheader += '<span class="jstsortimg" style=" float: right; vertical-align: middle; width: 9px;" ';
            cellheader += tooltip_html;
            if (s_onclick)
                cellheader += " id='" + s_id_attr_img + "'" + s_onclick;
            cellheader += '><img  id="' + th_id + '_image" style="padding-top: 4px; padding-bottom:4px;" width=9 height=9 border=0 src="' + sortimage + '">';
            cellheader += "</span>"
        }
        var td_w = width - min_width;
        if (td_w < 1)
            td_w = 1;
        if (displayLabel) {
            cellheader += "<div ";
            cellheader += tooltip_html;
            if (s_onclick)
                cellheader += " id='" + s_id_attr_lbl + "'" + s_onclick;
            cellheader += ' style="  vertical-align: middle; text-align: left; overflow: hidden; width: ' + td_w + 'px;">';
            cellheader += "<span" + tooltip_html + ' id="' + th_id + '_lbl" class="' + labelClass + '" ';
            if (column.sortable)
                cellheader += " onmouseover=\"this.style.cursor='pointer';\" ";
            if (tdecoration)
                cellheader += tdecoration;
            cellheader += 'style="';
            if (!Ext.isIE)
                " padding-left: 4px;";
            cellheader += ' overflow: hidden; white-space: nowrap;">';
            cellheader += label;
            cellheader += "</span></div>"
        }
        if (!displayLabel && !column.sortable && !column.resizable && !column.statusColumn) {
            cellheader += "<div ";
            cellheader += tooltip_html;
            if (s_onclick)
                cellheader += " id='" + s_id_attr_lbl + "'" + s_onclick;
            cellheader += ' style="  vertical-align: middle; text-align: left; overflow: hidden; width: ' + td_w + 'px;">';
            cellheader += '<span id="' + th_id + '_lbl" class="' + labelClass + '"' + tooltip_html;
            if (tdecoration)
                cellheader += tdecoration;
            cellheader += 'style="';
            if (!Ext.isIE)
                " padding-left: 4px;";
            cellheader += ' overflow: hidden; white-space: nowrap;">';
            cellheader += "&nbsp;";
            cellheader += "</span></div>"
        }
        if (!column.sortable && !displayLabel && column.statusColumn) {
            cellheader += '<span class="jstsortimg" style=" float: none; vertical-align: middle; width: 19px;" ';
            cellheader += '" title= " ' + column.tooltip + '"';
            cellheader += ">";
            cellheader += '<img    width=18 height=9 border=0 src="' + sp_img + '">';
            cellheader += "</span>"
        }
        if (!column.sortable && !displayLabel && column.statusColumn) {
            cellheader += '<span class="jstsortimg" style=" float: none; vertical-align: middle; width: 19px;" ';
            cellheader += '" title= " ' + column.tooltip + '"';
            cellheader += ">";
            cellheader += '<img    width=18 height=9 border=0 src="' + sp_img + '">';
            cellheader += "</span>"
        }
        cellheader += "</TH>";
        return cellheader
    },
    adjustTH: function(tr_hgt, rel) {
        var im = rel.getElementsByTagName("img");
        if (im && im.length == 1)
            ;
    },
    adjustTHWhenResized: function(th_el, new_w) {
        if (th_el && th_el.tagName === "TH") {
            var c = th_el.childNodes;
            var w = new_w - jstGetMinResizeCellWidth(th_el);
            if (w < 0)
                w = 1;
            for (var i = 0, l = c.length; i < l; i++)
                if (c[i].tagName == "DIV") {
                    c[i].style.width = w + "px";
                    break
                }
        }
    },
    getResizeElClass: function() {
        return "thresize"
    }
};
var jst_thr = jst_thr_doctype_trans;
if (Ext.isIE && jst_thr_ie_nodoctype.quirky)
    jst_thr = jst_thr_ie_nodoctype;
function renderTHX12(tabledesc, column) {
    return jst_thr.renderTH(tabledesc, column)
}
function renderAllTHx10(tabledesc, column) {
    var tableRender = "";
    var element_name = tabledesc.selectAll;
    var alignment = "valign=middle align=center ";
    var thClass = "";
    if (tabledesc.multiSelect)
        thClass = 'class="' + jstables.jstc.JSTABLE_TBL_TH_ALL + '"';
    if (typeof tabledesc.selectAllescaped_id === "undefined")
        tabledesc.selectAllescaped_id = tabledesc.id.replace(/[.]/g, "_") + jstables.jstc.JSTABLE_ID_SEPARATOR + element_name;
    var id = tabledesc.selectAllescaped_id;
    tabledesc.computedSelectAll = id;
    tableRender += '<TH id="' + getTHid(tabledesc, column.id) + '" align=center ' + thClass + "width=" + jstables.jstc.SELECT_ALL_PIXEL_WIDTH + " nowrap>";
    if (tabledesc.multiSelect) {
        var title = jstables.select_all_tooltip;
        title = title.replace(/["]/g, "&quot;");
        tableRender += '<input type="checkbox" id="' + id + '" name="' + id + '" ' + getTrlSupportAttr(id) + ' value="SEL" onclick="selectAllRowsForTable(checked, value, selectItem,' + "'" + tabledesc.id + "'" + ');" title="' + title + '"'
    }
    var isDisabled = true;
    if (tabledesc.rowData && tabledesc.rowData.length > 0)
        for (i = 0; i <= tabledesc.rowData.length; i++)
            if (tabledesc.rowData[i] && !tabledesc.rowData[i].isHiddenFromUser()) {
                isDisabled = false;
                break
            }
    if (tabledesc.rowData && isDisabled && tabledesc.multiSelect)
        tableRender += "disabled>";
    else if (tabledesc.multiSelect)
        tableRender += ">";
    tableRender += "</TH>";
    return tableRender
}
function renderLatestVersion(tabledesc, column, row, disabled) {
    var id = column.id;
    var trlpropid = "";
    var value = row.item[id];
    var latest_oid = row.item.lastestVersionOID;
    if (latest_oid == "SecuredInfo")
        return renderTDString(tabledesc, column, row, disabled);
    var url = PTC.infoPage.getURL(latest_oid);
    var target = "";
    return renderAnchorValue(tabledesc, id, row.item, trlpropid, url, value, null, null, null, target, true)
}
function renderTHActions(tabledesc, column) {
    var cellheader = "";
    var renderAllActionsMenu = false;
    var sortedColumnClass = "";
    var actions = getTableEnumDescriptor(tabledesc, column.id);
    if (renderAllActionsMenu)
        ;var max_actions = 0;
    var actionkeys = [];
    if (actions != null) {
        max_actions = actions.max_visible_actions;
        actionkeys = actions.alist
    }
    for (var j = actionkeys.length; j < max_actions; j++)
        actionkeys.push(column.id + "_" + i);
    for (var i = 0; i < max_actions; i++) {
        var coldesc = column.clone();
        coldesc.sortable = column.sortable;
        coldesc.id = actionkeys[i];
        coldesc.displayLabel = false;
        coldesc.resizable = false;
        cellheader += renderTH18pixels(tabledesc, coldesc)
    }
    return cellheader
}
function renderTHAction(width, id, title) {
    var sortedColumnClass = "";
    var cellheader = '<TH valign=middle align=center width="' + width + '%" id="' + id + '" ' + sortedColumnClass + " >";
    cellheader += "&nbsp;&nbsp;";
    cellheader += "</TH>";
    return cellheader
}
renderTHActions.renderAction = renderTHAction;
function renderTHActionx10(width, id, title) {
    var sortedColumnClass = 'class="' + jstables.jstc.JSTABLE_TBL_NOT_STH + '"';
    var cellheader = "<TH valign=middle align=center ";
    if (title && title.length > 0) {
        title = title.replace(/["]/g, "&quot;");
        cellheader += 'title="' + title + '" '
    }
    cellheader += 'width=16 id="' + id + '" ' + sortedColumnClass + " >";
    cellheader += '<img  id="' + id + '_image" width=8 border=0 src="' + "com/ptc/core/ui/images/sp.gif" + '">';
    cellheader += "</TH>";
    return cellheader
}
js_renderers.th = {};
js_renderers.th.defaultRenderer = renderTHX12;
js_renderers.th.selection = renderAllTHx10;
js_renderers.th.objActions = renderTHActions;
function renderTH11pixels(tabledesc, column) {
    column.fixedWidth = true;
    column.width = 11;
    return js_renderers.th.defaultRenderer(tabledesc, column)
}
function renderTH18pixels(tabledesc, column) {
    column.fixedWidth = true;
    column.width = 18;
    return js_renderers.th.defaultRenderer(tabledesc, column)
}
function renderTH27pixels(tabledesc, column) {
    column.fixedWidth = true;
    column.width = 27;
    return js_renderers.th.defaultRenderer(tabledesc, column)
}
js_renderers.th.typeicon = renderTH27pixels;
js_renderers.th.message_status = renderTH11pixels;
js_renderers.th.server_status = renderTH11pixels;
js_renderers.th.sandbox_status = renderTH11pixels;
js_renderers.th.local_status = renderTH11pixels;
js_renderers.th.ws_content_status = renderTH11pixels;
js_renderers.th.action_status = renderTH11pixels;
js_renderers.th.change_status = renderTH11pixels;
renderTHActions.renderAction = renderTHActionx10;
function renderJSTableTDCell(width, nowrap, cellid, value, assignW, justify) {
    var w = "";
    var align = justify ? " text-align:" + justify + ";" : "";
    if (!Ext.isIE)
        w = " width:auto;";
    var elclass = 'class="jsttdt" ';
    if (assignW) {
        w = "width:" + width + "px;";
        elclass = 'class="jsttd" '
    }
    var style = "";
    if (align || w)
        style = 'style="' + align + w + '" ';
    return renderJSTableCellPrivate("", elclass + style, nowrap, cellid, value)
}
function renderJSTableFixedCenterTD(width, nowrap, cellid, value) {
    return renderJSTableCellPrivate("width=" + width, 'class="jsttd" valign=middle align=center style="padding-right: 1px; padding-left: 1px;" ', nowrap, cellid, value)
}
function renderJSTableFixedLeftTD(width, nowrap, cellid, value) {
    return renderJSTableCellPrivate("width=" + width, 'class="jsttd" valign=middle align=left style="padding-right: 1px; padding-left: 1px;" ', nowrap, cellid, value)
}
function renderJSTableFixedTD(width, nowrap, cellid, value) {
    return renderJSTableCellPrivate("width=" + width, 'class="jsttd"', nowrap, cellid, value)
}
function renderJSTableCellPrivate(widthprop, align, nowrap, cellid, value) {
    var cell = "";
    var local_value = "";
    if (value)
        local_value = value;
    var cell_id = "";
    if (cellid)
        cell_id = ' id="' + cellid + '" ';
    cell = "<td " + cell_id + align + " " + widthprop + " ";
    cell += ">";
    if (local_value)
        cell += local_value;
    else
        cell += "&nbsp";
    cell += "</td>";
    return cell
}
function renderTDCell(tabledesc, column, item, value, cellId_ps) {
    var cell_id = null;
    if (isNeedCellId(column, item)) {
        cell_id = getCellId(tabledesc, column.id, item);
        if (cellId_ps)
            cell_id += cellId_ps
    }
    if (column.fixedWidth)
        return renderJSTableFixedCenterTD(column.fixedWidthSize, !column.cellwrap, cell_id, value);
    else if (column.fixedWidthSize && tabledesc.useFixedOverride)
        return renderJSTableFixedTD(column.fixedWidthSize, !column.cellwrap, cell_id, value);
    else
        return renderJSTableTDCell(column.width, !column.cellwrap, cell_id, value, tabledesc.firstr, column.justify)
}
function renderTD18PixelImage(tabledesc, column, item, value, cellId_ps) {
    var cell_id = null;
    if (isNeedCellId(column, item)) {
        cell_id = getCellId(tabledesc, column.id, item);
        if (cellId_ps != null)
            cell_id += cellId_ps
    }
    return renderJSTableFixedCenterTD(18, true, cell_id, value)
}
function renderTD27PixelImage(tabledesc, column, item, value, cellId_ps) {
    var cell_id = null;
    if (isNeedCellId(column, item)) {
        cell_id = getCellId(tabledesc, column.id, item);
        if (cellId_ps != null)
            cell_id += cellId_ps
    }
    return renderJSTableFixedLeftTD(27, true, cell_id, value)
}
function renderTD11PixelImage(tabledesc, column, item, value, cellId_ps) {
    var cell_id = null;
    if (isNeedCellId(column, item)) {
        cell_id = getCellId(tabledesc, column.id, item);
        if (cellId_ps != null)
            cell_id += cellId_ps
    }
    return renderJSTableFixedCenterTD(11, true, cell_id, value)
}
function renderTD26PixelImage(tabledesc, column, item, value, cellId_ps) {
    var cell_id = null;
    if (isNeedCellId(column, item)) {
        cell_id = getCellId(tabledesc, column.id, item);
        if (cellId_ps != null)
            cell_id += cellId_ps
    }
    return renderJSTableFixedCenterTD(26, true, cell_id, value)
}
function renderTDSI(tabledesc, column, row) {
    return jstables.secureIM
}
function renderTDHidden() {
    return jstables.hiddenM || (jstables.hiddenM = getBundleString("com.ptc.core.ui.componentRB.HIDDEN_DISPLAY_STRING"))
}
function renderTDString(tabledesc, column, row, disabled) {
    var isext = tabledesc.hasOwnProperty("jcaTableConfig");
    var id = column.id;
    var value = "";
    if (!isext && tabledesc.tree != null)
        if (id == tabledesc.columnToRenderTreeNode)
            return renderTDTreeNodeImageAndNumber(tabledesc, column, row, disabled);
        else
            value = row.getAttr(id);
    else
        value = row.item[id];
    return renderTDStringInner(tabledesc, column, row, disabled, value)
}
function renderTDStringInner(tabledesc, column, row, disabled, value) {
    var isext = tabledesc.hasOwnProperty("jcaTableConfig");
    var id = column.id;
    var tid = tabledesc.id;
    var begin = js_renderers.truncate.begin;
    var end = js_renderers.truncate.end;
    var truncate = js_renderers.truncate[id];
    if (truncate != null) {
        begin = truncate.begin;
        end = truncate.end
    }
    var isModifiable = isCellModifiable(tabledesc, column, row.item);
    value = replaceCharsForInnerHtml(value, isModifiable);
    if (isModifiable) {
        var disstr = disabled ? "disabled" : "";
        var greyout = disabled ? ' readOnly class="disabledField" ' : '" class="enabledField" ';
        var d_length = "";
        var c_length = begin + end;
        if (c_length > 0)
            d_length = " size=" + c_length + " ";
        var inputStyle = "";
        inputStyle = 'style="width:98%"';
        var onBlurString = "";
        var onChangeString = "";
        var callbackString = "\"setJSAttributeValue(this, '" + id + "', '" + tid + "', '" + row.item["UniqueId"] + "'," + row.index + ')" ';
        if (typeof isWfTrl === "function" && isWfTrl())
            onChangeString = " onchange=" + callbackString;
        else
            onBlurString = " onblur=" + callbackString;
        value = "<input " + inputStyle + " " + d_length + getInputIdAttrs(tabledesc, id, row.item) + " " + getTrlIdAttrs(tabledesc, id, row.item, jstables.jstc.JSTABLE_TRLID_PROP) + onChangeString + onBlurString + '" type="text" value="' + value + '"' + disstr + greyout;
        if (typeof modelAttributesColumnId !== "undefined" && modelAttributesColumnId.indexOf(id) != -1) {
            columnIdMapKey = modelAttributesColumnIdMap[id];
            var attrInfo = jsAttributeInformationArray[row.item.getAttr("objType") + columnIdMapKey];
            if (attrInfo) {
                var tooltip = "";
                if (typeof currentUnitSystem != "undefined")
                    tooltip = getTooltipForAttribute(attrInfo, getAuthApp(row.item), currentUnitSystem);
                else
                    tooltip = getTooltipForAttribute(attrInfo, getAuthApp(row.item));
                if (tooltip) {
                    tooltip = tooltip.replace(/(\r\n|\n|\r)/gm, "<BR>");
                    value = value + '" ext:qtip="' + PTC.util.HTMLEncoder.encodeForHTMLAttribute(tooltip) + '"'
                }
            }
        }
        value += "> </input>"
    }
    if (value == null)
        value = "";
    if (!isext && column.resizable && !isModifiable)
        value = makeTDcontentResizable(value, column.width);
    return value
}
function getAuthApp(item) {
    var authApp = item.getAttr("objAuthApp");
    if (authApp == undefined)
        authApp = item.getAttr("objAuthType");
    if (authApp != null && !authApp.startsWith(AuthoringApplicationPrefix))
        authApp = AuthoringApplicationPrefix + authApp;
    return authApp
}
renderTDString.createFormEl = true;
function getSrchTextString(s) {
    if (s === null || typeof s === "undefined")
        s = "";
    else if (!Ext.isString(s))
        s = s.toString();
    return s
}
renderTDString.searchFunc = function(table, col, row) {
    return getSrchTextString(row.item[col.id])
}
;
renderTDString.exportRenderer = function(table, col, row) {
    var s = renderTDString.searchFunc(table, col, getExportRow(row));
    s = replaceCharsForInnerHtml(s, true);
    return s
}
;
function getSrchTextBoolean(tabledesc, column, row) {
    var id = column.id;
    var value = "";
    var col_value = "";
    var isext = tabledesc.hasOwnProperty("jcaTableConfig");
    if (!isext && tabledesc.tree)
        col_value = row.getAttr(id);
    else
        col_value = row.item[id];
    var textValues = PTC.jst && PTC.jst.defaultBooleanText ? PTC.jst.defaultBooleanText : jstables.defaultBooleanText;
    if (typeof col_value === "boolean")
        if (col_value)
            value = textValues[0];
        else
            value = textValues[1];
    else if (typeof col_value === "string")
        if (col_value != null && col_value != "")
            if (col_value == "true")
                value = textValues[0];
            else if (col_value == "false")
                value = textValues[1];
            else
                value = col_value;
    return value
}
function renderTDBoolean(tabledesc, column, row) {
    var value = getSrchTextBoolean(tabledesc, column, row);
    if (column.resizable && !column.modifiable)
        value = makeTDcontentResizable(value, column.width);
    return value
}
renderTDBoolean.createFormEl = false;
renderTDBoolean.searchFunc = getSrchTextBoolean;
function renderTDwsActions(tabledesc, column, row) {
    var id = column.id;
    var value = "";
    if (row.item)
        value = row.item[id];
    if (typeof value === "object" && typeof buildWsActions !== "undefined") {
        row.item[id] = buildWsActions(row.item);
        return row.item[id]
    }
    return value
}
renderTDwsActions.createFormEl = false;
renderTDwsActions.searchFunc = EMPTY_STRING_FUNC;
function renderTDUser(tabledesc, column, row) {
    var id = column.id;
    var value = "";
    if (row.item && row.item[id])
        value = row.item[id];
    if (column.resizable)
        value = makeTDcontentResizable(value, column.width);
    return value
}
renderTDUser.createFormEl = false;
function renderTDNumber(tabledesc, column, row) {
    return renderTDString(tabledesc, column, row)
}
renderTDNumber.createFormEl = true;
function renderTDNumberUnits(tabledesc, column, row) {
    processTDNumberUnits(tabledesc, column, row);
    return renderTDString(tabledesc, column, row)
}
function processTDNumberUnits(tabledesc, column, row) {
    var displayValue = row.item[column.id];
    var proceesUnitAttributeValue = false;
    var table = tableUtils.getTable(tabledesc.id);
    if (PTC.jst.extu.isExtTable(tabledesc.id)) {
        var jsttd = PTC.jst.extu.u.getTC(table);
        if (typeof jsttd != "undefined" && jsttd != null)
            proceesUnitAttributeValue = jsttd.decorateUnitAttribute
    } else
        proceesUnitAttributeValue = tabledesc["decorateUnitAttribute"];
    if (displayValue != "--" && displayValue != "*" && displayValue != null && displayValue.length > 0 && typeof proceesUnitAttributeValue != "undefined" && proceesUnitAttributeValue == true) {
        var unitMetaData = column["unitMetaData"];
        if (typeof unitMetaData == "undefined" && typeof ibaNameToUnitMetaDataMap != "undefined")
            unitMetaData = ibaNameToUnitMetaDataMap[ibaNameToProeNameMap[column.id]];
        if (typeof unitMetaData != "undefined" && unitMetaData != null) {
            var measurementSystem = tabledesc["displayUnitSystem"];
            if (typeof measurementSystem == "undefined" || measurementSystem == "" || measurementSystem == null)
                measurementSystem = unitMetaData["displayUnitSystem"];
            var unitToConvert = unitMetaData[measurementSystem];
            if (typeof unitToConvert != "undefined" && unitToConvert != null) {
                var unit = unitMetaData["defaultUnitInSI"];
                displayValue = getUnitAttributeDisplayValue(displayValue, unit, unitToConvert)
            }
        }
        row.item[column.id] = displayValue
    }
    return displayValue
}
renderTDNumberUnits.createFormEl = true;
function getSrchTextDate(tabledesc, column, row) {
    var id = column.id;
    var value = "";
    if (row.item != null) {
        var t_value = row.item[id];
        if (t_value != null && t_value != "")
            if (typeof t_value === "string")
                if (t_value.indexOf("new Date") != -1)
                    value = formatDate(eval(t_value));
                else
                    value = t_value;
            else
                value = formatDate(t_value)
    }
    return value
}
function renderTDDate(tabledesc, column, row) {
    var isext = tabledesc.hasOwnProperty("jcaTableConfig");
    var value = getSrchTextDate(tabledesc, column, row);
    if (!isext && column.resizable)
        value = makeTDcontentResizable(value, column.width);
    return value
}
renderTDDate.createFormEl = false;
renderTDDate.searchFunc = getSrchTextDate;
function renderTDLink(tabledesc, column, row) {
    return renderTDString(tabledesc, column, row)
}
renderTDLink.createFormEl = true;
function renderAnchorValue(tabledesc, propid, item, trlpropid, href, text, image, tooltip, onClick, target, encodeText) {
    var value = "";
    if (href != null) {
        value += '<a class="linkfont" href="' + href + '" ';
        value += getTrlIdAttrs(tabledesc, propid, item, trlpropid);
        if (typeof target !== "undefined" && target)
            value += ' target="' + target + '" ';
        if (onClick)
            value += ' onclick="' + onClick + '; return false;"';
        value += " >"
    }
    if (image != null && image.length > 0) {
        value += '<img border=0 vspace=0 hspace=0 src="' + image + '"';
        if (tooltip != null) {
            tooltip = tooltip.replace(/["]/g, "&quot;");
            value += 'alt="' + tooltip + '" title="' + tooltip + '"'
        }
        value += ">"
    }
    if (text != null && text.length > 0) {
        if (typeof encodeText != "undefined" && encodeText === true)
            text = PTC.util.HTMLEncoder.encodeForHTMLContent(text);
        value += text
    }
    if (href != null)
        value += "</a>";
    return value
}
function renderTDStringAndImage(tabledesc, column, row) {
    var imapkey = null
      , tmapkey = null
      , ttmapkey = null;
    if (column.propMap) {
        imapkey = column.propMap.image;
        tmapkey = column.propMap.text;
        ttmapkey = column.propMap.tooltip
    }
    var image = null;
    if (imapkey != null)
        image = row.item[imapkey];
    var text = null;
    if (tmapkey != null)
        text = row.item[tmapkey];
    var tooltip = null;
    if (ttmapkey != null)
        tooltip = row.item[ttmapkey];
    var value = "";
    if (image != null && image.length > 0) {
        value = '<img src="' + image + '"';
        if (tooltip != null) {
            tooltip = tooltip.replace(/["]/g, "&quot;");
            value += 'alt="' + tooltip + '" title="' + tooltip + '"'
        }
        value += ">"
    }
    if (text != null && text.length > 0)
        if (isCellModifiable(tabledesc, column, row.item))
            ;
        else
            value += text;
    return value
}
renderTDStringAndImage.createFormEl = false;
function renderTDContext(tabledesc, column, row) {
    var id = column.id;
    var value = null;
    if (row.item != null)
        value = row.item["contextType"];
    if (value == null)
        return renderTDStringAndImage(tabledesc, column, row);
    if (value.length < 1)
        return renderTDStringAndImage(tabledesc, column, row);
    var enumvalues = getTableEnumDescriptor(tabledesc, "contextType");
    var image = null;
    if (enumvalues != null) {
        image = enumvalues[value];
        if (typeof value === "undefined")
            image = null
    }
    var text = row.item[id];
    var html = "";
    if (image != null && image.length > 0)
        html = '<img src="' + image + '">';
    if (text != null && text.length > 0)
        html += text;
    if (column.resizable)
        html = makeTDcontentResizable(html, column.width);
    return html
}
renderTDContext.createFormEl = false;
function getSrchTextSI(tabledesc, column, row) {
    var tmapkey = column.propMap.text;
    var text = null;
    if (tmapkey != null)
        text = row.item[tmapkey];
    return text
}
function renderTDImage(tabledesc, column, row) {
    return renderTDStringAndImage(tabledesc, column, row)
}
renderTDImage.createFormEl = renderTDStringAndImage.createFormEl;
function authAppVersionSearchFunc(tabledesc, column, row) {
    var id = column.id;
    var value, rawValue;
    if (row.item != null) {
        rawValue = row.item["objAuthApp"];
        if (rawValue != null) {
            var arr = rawValue.split(".");
            if (arr.length > 0)
                rawValue = arr[arr.length - 1];
            enumvalues = getTableEnumDescriptor(tabledesc, id);
            value = rawValue;
            if (enumvalues != null) {
                value = enumvalues[rawValue];
                var authVersionKey = row.item.getAttr(id);
                if (typeof value !== "undefined" && value.hasOwnProperty(authVersionKey))
                    value = value[authVersionKey];
                else
                    value = authVersionKey
            }
        }
    }
    return value
}
function renderTDAuthAppVersion(tabledesc, column, row) {
    var value = authAppVersionSearchFunc(tabledesc, column, row);
    if (column.resizable)
        value = makeTDcontentResizable(value, column.width);
    return replaceCharsForInnerHtml(value, false)
}
renderTDAuthAppVersion.searchFunc = authAppVersionSearchFunc;
function renderTDEnum(tabledesc, column, row, enumv, edef) {
    var value = tdEnumSearchFunc(tabledesc, column, row, enumv, edef);
    if (value === " ")
        return value;
    if (column.resizable)
        value = makeTDcontentResizable(value, column.width);
    return replaceCharsForInnerHtml(value, false)
}
function tdEnumSearchFunc(tabledesc, column, row, enumv, edef) {
    var id = column.id;
    var value = null;
    if (row.item != null)
        value = row.item[id];
    if (value == null || value.length < 1)
        if (edef)
            value = edef;
        else
            return " ";
    var enumvalues = enumv;
    if (!enumvalues)
        enumvalues = getTableEnumDescriptor(tabledesc, id);
    if (enumvalues != null) {
        var enumkey = null;
        if (column.propMap)
            enumkey = column.propMap.enumkey;
        if (enumkey != null)
            enumvalues = enumvalues[row.item[enumkey]]
    }
    if (enumvalues != null) {
        value = getAbsoluteDisplayValueForEnum(column, enumvalues, value);
        if (typeof value === "undefined")
            value = row.item[id]
    }
    return value
}
function getAbsoluteDisplayValueForEnum(column, enumvalues, value) {
    if (!isMultiValuedColumn(column) && Ext.isArray(value))
        value = value.join();
    if (isMultiValuedColumn(column) && Ext.isArray(value)) {
        var displayValues = [];
        for (var i in value) {
            var key = value[i];
            var displayValue = "";
            if (key)
                displayValue = enumvalues[key];
            if (displayValue)
                displayValues.push(displayValue)
        }
        value = displayValues.join(",")
    } else if (enumvalues.hasOwnProperty(value))
        value = enumvalues[value];
    return value
}
renderTDEnum.createFormEl = false;
renderTDEnum.searchFunc = tdEnumSearchFunc;
function getSrchTextEnum(tabledesc, column, row, alt_id) {
    var id = column.id;
    var attr_id = id;
    if (alt_id != null && typeof alt_id === "string")
        attr_id = alt_id;
    var value = null;
    if (row.item != null)
        value = row.item[attr_id];
    if (value == null || value.length < 1)
        return null;
    var enumvalues = getTableEnumDescriptor(tabledesc, id);
    if (enumvalues != null && column.propMap) {
        var enumkey = column.propMap.enumkey;
        if (enumkey != null)
            enumvalues = enumvalues[row.item[enumkey]]
    }
    if (enumvalues != null) {
        value = enumvalues[value];
        if (typeof value === "undefined")
            value = row.item[id]
    }
    return value
}
function getSrchTextSoftType(tabledesc, column, row) {
    return getSrchTextEnum(tabledesc, column, row, "objType")
}
function renderTDEnumImage(tabledesc, column, row) {
    return renderTDString(tabledesc, column, row)
}
renderTDEnumImage.createFormEl = false;
function renderTDSelection(tabledesc, column, row) {
    var select_name = tabledesc.selectionName;
    var type = "checkbox";
    var cell = "";
    var disabled = "";
    if (!row.isSelectable())
        disabled = " disabled ";
    if (!tabledesc.multiSelect && tabledesc.selectedItemRequired)
        type = "radio";
    var s = jstables.jstc.JSTABLE_ID_SEPARATOR;
    var id = "SEL" + s + (row.item.UniqueId != null && row.item.UniqueId != "" ? row.item.UniqueId : row.index) + s + tabledesc.id;
    var idStr = 'id="' + tableUtils.convertIdWhenTrailEnabled(id) + '" ';
    var title = jstables.select_row_tooltip;
    title = title.replace(/["]/g, "&quot;");
    var columndesc = getColumnDescriptor(tabledesc, "objName");
    if (columndesc == null)
        columndesc = getColumnDescriptor(tabledesc, "objNumber");
    if (columndesc != null)
        var data = columndesc.attrRenderer(tabledesc, columndesc, row);
    if (data != null) {
        data = data.replace(/["]/g, "&quot;");
        if (data.search(">") != -1)
            if (data.search("jsttextcell") != -1) {
                var cellData = data.substring(data.indexOf("jsttextcell"));
                title = title + " - " + cellData.substring(cellData.indexOf(">") + 1, cellData.indexOf("<"))
            } else {
                var cellData = data.substring(0, data.length - 1);
                title = title + " - " + cellData.substring(cellData.lastIndexOf(">") + 1, cellData.lastIndexOf("<"))
            }
        else
            title = title + " - " + data
    }
    cell = '<input style="font-size: 1pt; font-weight: 100; margin-top: 0px; margin-bottom: 0px; padding-top:0px; padding-bottom:0px; border: 0px" ' + disabled + 'type="' + type + '" title="' + title + '"name="' + select_name + '" ' + idStr + " value=" + row.index;
    cell += ' onclick="';
    cell += "selectRowForTable(event," + row.index + ", checked, id, selectItem," + "'" + tabledesc.id + "' ," + "'" + tabledesc.computedSelectAll + "'" + ')"';
    cell += (row.isSelected() ? " checked " : "") + ">";
    return cell
}
function renderTDCellSelection(tabledesc, column, item, value) {
    return '<th align=center class="jstcb" scope="row" width=' + jstables.jstc.SELECT_ALL_PIXEL_WIDTH + ">" + value + "</th>"
}
function renderTDStatus(tabledesc, column, row) {
    var id = column.id;
    if (row.item != null)
        if (row.item[id] == "" && typeof getStatus !== "undefined")
            row.item[id] = getStatus(row.item);
    return renderTDString(tabledesc, column, row)
}
renderTDStatus.createFormEl = true;
function renderTDActions(tabledesc, column, row, value) {
    if (tabledesc.implModel === "EXT")
        return " ";
    var cellheader = new Array;
    var renderAllActionsMenu = false;
    var actions = getTableEnumDescriptor(tabledesc, column.id);
    if (actions != null) {
        var actionkeys = actions.alist;
        if (renderAllActionsMenu)
            ;var actions_rendered = 0;
        for (var i = 0, l = actionkeys.length; i < l; i++) {
            var akey = actionkeys[i];
            var actionprops = actions[akey];
            if (actionprops.frequent) {
                var rowprops = row.item[akey];
                if (rowprops != null)
                    if (rowprops.enabled != null)
                        if (rowprops.enabled) {
                            var onClick = null;
                            if (rowprops.hasOwnProperty("onClick"))
                                onClick = rowprops.onClick;
                            cellheader[cellheader.length] = renderAnchorValue(tabledesc, akey, row.item, jstables.jstc.JSTABLE_TRLID_PROP, rowprops.href, null, actionprops.image, actionprops.tooltip, onClick, rowprops.target);
                            actions_rendered++
                        }
            }
        }
        for (var i = actions_rendered; i < actions.max_visible_actions; i++)
            cellheader[cellheader.length] = ""
    }
    return cellheader
}
function renderTDMultiCellColumn(tabledesc, column, item, values, cell_id) {
    var cells = "";
    if (values != null)
        for (var i = 0, l = values.length; i < l; i++)
            cells += renderJSTableFixedCenterTD(18, true, null, values[i]);
    else
        return renderJSTableFixedCenterTD(18, true, null, null);
    return cells
}
function renderTDCellActions(tabledesc, column, item, values, cellId_ps) {
    return renderTDMultiCellColumn(tabledesc, column, item, values, cellId_ps)
}
function getActionsCellCount(tabledesc, column) {
    var cell_count = 0;
    var actions = getTableEnumDescriptor(tabledesc, column.id);
    if (actions != null)
        cell_count = actions.max_visible_actions;
    return cell_count
}
renderTDCellActions.getCellCount = getActionsCellCount;
function renderTDPartView(tabledesc, column, row) {
    var attrVal = row.item[column.id];
    if (attrVal != null)
        return replaceCharsForInnerHtml(attrVal, true);
    return ""
}
renderTDPartView.createFormEl = true;
function renderTDNewNumberColumn(tabledesc, column, row) {
    var id = column.id;
    var value = "";
    if (row.item.isAutoNumber) {
        row.item.objNewNumber = jstables.generated_number_label;
        value = renderTDString(tabledesc, column, row, true)
    } else
        value = renderTDString(tabledesc, column, row, false);
    return value
}
renderTDNewNumberColumn.createFormEl = true;
function renderTDNewOrganizationId(tabledesc, column, row) {
    var id = column.id;
    var value = "";
    value = renderTDString(tabledesc, column, row, true);
    if (isCellModifiable(tabledesc, column, row.item)) {
        value = renderTDString(tabledesc, column, row, true);
        var textBoxId = getInputId(tabledesc, column.id, row.item);
        value += '<a href="javascript:popupRowOrgPicker()" id="' + textBoxId + '_loc_img">';
        value += '<img src="netmarkets/images/org_id.gif" border="0" align=middle ';
        value += 'alt="' + newOrganizationInRowActionLabel + '" title="' + newOrganizationInRowActionLabel + '"></a>'
    }
    return value
}
renderTDNewOrganizationId.createFormEl = true;
function renderNonModifiableLocationCell(tabledesc, column, row, disabled) {
    var isext = tabledesc.hasOwnProperty("jcaTableConfig");
    var tid = tabledesc.id;
    var id = column.id;
    var value = "";
    if (!isext && tabledesc.tree != null)
        if (id == tabledesc.columnToRenderTreeNode)
            return renderTDTreeNodeImageAndNumber(tabledesc, column, row, disabled);
        else
            value = row.getAttr(id);
    else
        value = row.item[id];
    var begin = js_renderers.truncate.begin;
    var end = js_renderers.truncate.end;
    var truncate = js_renderers.truncate[column.id];
    if (truncate != null) {
        begin = truncate.begin;
        end = truncate.end
    }
    var isModifiable = isCellModifiable(tabledesc, column, row.item);
    value = replaceCharsForInnerHtml(value, isModifiable);
    if (isModifiable) {
        var greyout = disabled ? ' readOnly="readonly" class="disabledField" ' : '" class="enabledField" ';
        var d_length = "";
        var c_length = begin + end;
        if (c_length > 0)
            d_length = " size=" + c_length + " ";
        var inputStyle = "";
        inputStyle = 'style="width:98%"';
        value = "<input " + inputStyle + " " + d_length + getInputIdAttrs(tabledesc, id, row.item) + " " + getTrlIdAttrs(tabledesc, id, row.item, jstables.jstc.JSTABLE_TRLID_PROP) + ' type="text" value="' + value + '"' + greyout + ' ext:qtip="' + value + '"> </input>'
    }
    if (value == null)
        value = "";
    if (!isext && column.resizable && !isModifiable)
        value = makeTDcontentResizable(value, column.width);
    return value
}
function renderTDLocation(tabledesc, column, row) {
    var id = column.id;
    var value = "";
    if (renderTDLocation.isCellModifiable(tabledesc, column, row.item)) {
        var c_value = row.item[id];
        if (c_value == null || c_value == "")
            c_value = "&nbsp;";
        else
            c_value = replaceCharsForInnerHtml(c_value, false);
        var textBoxId = getInputId(tabledesc, column.id, row.item);
        var tdcss = renderTDLocation.textDivCSS(column.width);
        value = '<DIV class="jsttextcell"><DIV class="readOnly" id="' + textBoxId + '" style="overflow: hidden; float:left; margin:2px; border: #989898 1px solid; ' + tdcss + '"  alt="' + c_value + ' "ext:qtip="' + c_value + '">' + c_value + "</DIV>";
        value += '<DIV style="float:left;">&nbsp<a href="' + renderTDLocation.getLocationPickerHref(tabledesc, column, row) + '" id="' + renderTDLocation.getLocationPickerAnchorId(tabledesc, column, row) + '">';
        value += '<img src="netmarkets/images/location_set.gif" border="0" align=middle ';
        var encodedLocationLabel = "";
        if (typeof newLocationInRowActionLabel !== "undefined")
            encodedLocationLabel = replaceCharsForInnerHtml(newLocationInRowActionLabel, true);
        value += 'alt="' + encodedLocationLabel + '" title="' + encodedLocationLabel + '"></a></DIV>';
        value += '<DIV style="clear:both"></DIV></DIV>'
    } else
        value = renderNonModifiableLocationCell(tabledesc, column, row, true);
    return value
}
renderTDLocation.createFormEl = true;
renderTDLocation.isCellModifiable = isCellModifiable;
renderTDLocation.getLocationPickerHref = function(tabledesc, column, row) {
    var textBoxId = getInputId(tabledesc, column.id, row.item);
    return "javascript:setInRowNewLocation('" + textBoxId + "', '" + row.item.objOID + "')"
}
;
renderTDLocation.getLocationPickerAnchorId = function(tabledesc, column, row) {
    return getInputId(tabledesc, column.id, row.item, jstables.jstc.JSTABLE_TRLID_PROP) + "_loc_img"
}
;
renderTDLocation.WIDTH = 35;
renderTDLocation.getTextDivWidth = function(cellw) {
    return cellw - renderTDLocation.WIDTH
}
;
renderTDLocation.textDivCSS = function(cellw) {
    var neww = renderTDLocation.getTextDivWidth(cellw);
    if (neww < 4)
        return "display: none;";
    return " width: " + neww + "px;"
}
;
renderTDLocation.adjustContents = function(elem, newcellw) {
    if (elem) {
        var neww = renderTDLocation.getTextDivWidth(newcellw);
        if (neww < 4)
            elem.style.display = "none";
        else {
            elem.style.width = neww + "px";
            if (elem.style.display && elem.style.display === "none")
                elem.style.display = ""
        }
    }
}
;
function getLocationInputStyle(width) {
    inputStyle = 'style="width:80%"';
    return inputStyle
}
function getTruncatedDisplayValue(str, begin_keep, end_keep, replaceSpecialChars) {
    var html = str;
    if (str == null)
        return "";
    var maxLength = begin_keep + end_keep;
    if (maxLength > 0 && str.length > maxLength) {
        html = "";
        if (begin_keep > 0) {
            var prefix = str.substr(0, begin_keep);
            if (replaceSpecialChars)
                html += replaceCharsForInnerHtml(prefix);
            else
                html += prefix
        }
        var title = str;
        html += '<a href="javascript:void(null)" title="' + title.replace(/"/g, "&quot;") + '">...</a>';
        if (end_keep > 0) {
            var suffix = str.substr(str.length - end_keep, end_keep);
            if (replaceSpecialChars)
                html += replaceCharsForInnerHtml(suffix);
            else
                html += suffix
        }
    } else
        html = replaceCharsForInnerHtml(str);
    return html
}
function replaceCharsForInnerHtml(value, ignoreSpace) {
    if (typeof value === "string") {
        var regexp = /[&]/g;
        value = value.replace(regexp, "&#38;");
        regexp = /[<]/g;
        value = value.replace(regexp, "&lt;");
        regexp = /[>]/g;
        value = value.replace(regexp, "&gt;");
        if (ignoreSpace != true) {
            regexp = /[ ]/g;
            value = value.replace(regexp, "&nbsp;")
        }
        regexp = /[\"]/g;
        value = value.replace(regexp, "&quot;");
        regexp = /[\']/g;
        value = value.replace(regexp, "&#039;")
    }
    return value
}
function getShortenedTextString(str, inMaxLength) {
    var maxLength = jstables.jstc.MAX_NUM_CHARS_IN_TEXT_STRINGS;
    if (str == null)
        return "";
    if (inMaxLength != null)
        maxLength = inMaxLength;
    if (str.length > maxLength) {
        var i2 = str.length / 2;
        var numRem2 = (str.length - maxLength - 3) / 2;
        str = str.substr(0, i2 - numRem2) + '<a href="javascript:void(null)" title="' + str + '">...</a>' + str.substr(i2 + numRem2)
    }
    return str
}
function messageComparator(a, b) {
    var a_is_null = a == null;
    if (b == null)
        return a_is_null ? 0 : -1;
    if (a_is_null)
        return 1;
    var aMsgType = a["msgtype"];
    var bMsgType = b["msgtype"];
    if (aMsgType === bMsgType) {
        var aMsg = a["msgtext"];
        var bMsg = b["msgtext"];
        return aMsg.localeCompare(bMsg)
    } else
        return aMsgType - bMsgType
}
function getMessageStatusTooltip(tabledesc, column, row, sortMessages, isAutomationMode) {
    var tooltip = "";
    var messages = row.item[column.id];
    if (messages && messages.length > 0) {
        if (!!sortMessages)
            messages.sort(messageComparator);
        var enumvalues = getTableEnumDescriptor(tabledesc, column.id);
        for (var i = 0, l = messages.length; i < l; i++) {
            var message = messages[i];
            var messageTypeLabel = "";
            if (message["msgtype"] == MessageType.fatal)
                messageTypeLabel = enumvalues["fatal"].tooltip;
            else if (message["msgtype"] == MessageType.error)
                messageTypeLabel = enumvalues["error"].tooltip;
            else if (message["msgtype"] == MessageType.warning)
                messageTypeLabel = enumvalues["warning"].tooltip;
            else if (message["msgtype"] == MessageType.info)
                messageTypeLabel = enumvalues["info"].tooltip;
            tooltip += messageTypeLabel + " " + message["msgtext"];
            if (i < messages.length - 1)
                if (!!isAutomationMode)
                    tooltip += " ";
                else
                    tooltip += "<BR>"
        }
        if (tooltip != null) {
            var regexp = /["]/g;
            tooltip = tooltip.replace(regexp, "&quot;")
        }
    }
    return tooltip
}
function renderTDMessageStatus(tabledesc, column, row) {
    var value = "";
    var messages = row.item[column.id];
    if (messages && messages.length > 0) {
        var iconType = MessageType.info;
        for (var i = 0, l = messages.length; i < l; i++) {
            var message = messages[i];
            if (message["msgtype"] == MessageType.fatal) {
                iconType = MessageType.fatal;
                break
            } else if (message["msgtype"] == MessageType.error)
                iconType = MessageType.error;
            else if (message["msgtype"] == MessageType.warning && iconType == MessageType.info)
                iconType = MessageType.warning
        }
        var enumvalues = getTableEnumDescriptor(tabledesc, column.id);
        var image = "";
        switch (iconType) {
        case MessageType.fatal:
            image = enumvalues["fatal"].image;
            break;
        case MessageType.error:
            image = enumvalues["error"].image;
            break;
        case MessageType.info:
            image = enumvalues["info"].image;
            break;
        case MessageType.warning:
            image = enumvalues["warning"].image;
            break
        }
        var tooltip = getMessageStatusTooltip(tabledesc, column, row);
        if (image != null && image.length > 0) {
            value = '<img src="' + image + '"';
            if (tooltip != null)
                value += ' ext:qtipEncode=true ext:qtip="' + tooltip + '"';
            value += ">"
        }
    }
    return value
}
renderTDMessageStatus.createFormEl = false;
function getStatusTooltip(tabledesc, column, row) {
    var code = row.item[column.id];
    var tooltip = null;
    if (code != null && code != "") {
        var enumvalues = getTableEnumDescriptor(tabledesc, column.id);
        var enumvalue = enumvalues[code];
        if (enumvalue != null) {
            tooltip = enumvalue.tooltip;
            if (tooltip != null)
                tooltip = tooltip.replace(/["]/g, "&quot;")
        }
    }
    return tooltip
}
function getServerStatusTooltip(tabledesc, column, row) {
    var tooltip = getStatusTooltip(tabledesc, column, row);
    var code = row.item[column.id];
    if (tooltip != null && code === "CHECKEDOUT_BY_OTHER" && row.item["co_by"] != null)
        tooltip = tooltip.replace("{0}", row.item["co_by"]);
    return tooltip
}
function renderTDStatusEnum(tabledesc, column, row) {
    var code = row.item[column.id];
    var value = "";
    if (code != null && code != "") {
        var enumvalues = getTableEnumDescriptor(tabledesc, column.id);
        var enumvalue = enumvalues[code];
        if (enumvalue != null) {
            var tooltip = enumvalue.tooltip;
            var image = enumvalue.image;
            if (image != null) {
                value = '<img src="' + image + '"';
                if (tooltip != null) {
                    tooltip = tooltip.replace(/["]/g, "&quot;");
                    value += 'alt="' + tooltip + '" title="' + tooltip + '"'
                }
                value += ">"
            }
        }
    }
    return value
}
renderTDStatusEnum.createFormEl = false;
renderTDStatusEnum.searchFunc = EMPTY_STRING_FUNC;
function getRemoteStatusTooltip(tableId, attribute, code) {
    var tabledesc = PTC.jst.getTableDescriptor(tableId);
    var enumvalues = getTableEnumDescriptor(tabledesc, attribute);
    var enumvalue = enumvalues[code];
    if (enumvalue != null && enumvalue.tooltip != null)
        return enumvalue.tooltip;
    return code
}
function renderTDRemoteStatusEnum(tabledesc, column, row) {
    var code = row.item[column.id];
    var value = "";
    if (code != null && code != "") {
        var enumvalues = getTableEnumDescriptor(tabledesc, column.id);
        var enumvalue = enumvalues[code];
        if (enumvalue != null) {
            var tooltip = enumvalue.tooltip;
            var image = enumvalue.image;
            if (image != null) {
                if (tooltip == null)
                    tooltip = row.item.getAttr("remoteFeedbackCode");
                var errorWarningMessage = row.item.getAttr("errorWarningMessage");
                if (tooltip != null && errorWarningMessage != null && errorWarningMessage != undefined)
                    tooltip = errorWarningMessage;
                else if (tooltip != null && code == PTC.jst.remoteFeedback.PARTIAL_LOAD_CODE) {
                    var regExp1 = /\{0\}/g;
                    var warningTooltip = bundleHandler.get("com.ptc.core.ui.remoteMessagesRB.WARNING_MSG");
                    tooltip = warningTooltip.replace(regExp1, tooltip)
                }
                value = '<img src="' + image + '"';
                if (tooltip != null) {
                    tooltip = tooltip.replace(/["]/g, "&quot;");
                    value += 'alt="' + tooltip + '" title="' + tooltip + '"'
                }
                value += ">"
            }
        }
    }
    return value
}
renderTDRemoteStatusEnum.createFormEl = false;
renderTDRemoteStatusEnum.searchFunc = EMPTY_STRING_FUNC;
function renderTDSoftType(tabledesc, column, row) {
    var id = column.id;
    var value = null;
    if (row.item != null) {
        value = row.item["objType"];
        if (!value)
            value = row.item[id]
    }
    if (value == null)
        return " ";
    if (value.length < 1)
        return " ";
    var enumvalues = getTableEnumDescriptor(tabledesc, id);
    if (enumvalues != null) {
        value = enumvalues[value];
        if (typeof value === "undefined")
            value = row.item[id]
    }
    if (column.resizable)
        value = makeTDcontentResizable(value, column.width);
    value = replaceCharsForInnerHtml(value, false);
    return value
}
renderTDSoftType.createFormEl = false;
renderTDSoftType.searchFunc = getSrchTextSoftType;
function renderTDServerStatusEnum(tabledesc, column, row) {
    var code = row.item[column.id];
    var value = "";
    if (code != null && code != "") {
        var enumvalues = getTableEnumDescriptor(tabledesc, column.id);
        var enumvalue = enumvalues[code];
        if (enumvalue != null) {
            var tooltip = enumvalue.tooltip;
            if (code === "CHECKEDOUT_BY_OTHER" && row.item["co_by"] != null)
                tooltip = tooltip.replace("{0}", row.item["co_by"]);
            var image = enumvalue.image;
            if (image != null) {
                value = '<img src="' + image + '"';
                if (tooltip != null) {
                    tooltip = tooltip.replace(/["]/g, "&quot;");
                    value += 'alt="' + tooltip + '"';
                    if (Ext.isGecko && Creo.isCreoOrUwgm())
                        value += ' ext:qtip="' + tooltip + '"';
                    else
                        value += ' title="' + tooltip + '"'
                }
                value += ">"
            }
        }
    }
    return value
}
renderTDServerStatusEnum.createFormEl = false;
renderTDServerStatusEnum.searchFunc = EMPTY_STRING_FUNC;
function renderTDObjType(tabledesc, column, row) {
    var id = column.id;
    var item_value = row.item[id];
    var enumvalues = getTableEnumDescriptor(tabledesc, "objType");
    var value = "";
    if (enumvalues != null) {
        var obj_type_value = row.item["objType"];
        var icon_obj = enumvalues[obj_type_value];
        if (icon_obj != null) {
            var image = icon_obj.image;
            var tooltip = icon_obj.tooltip;
            var value = "";
            if (image != null && image.length > 0) {
                value = '<img src="' + image + '"';
                if (tooltip != null) {
                    tooltip = tooltip.replace(/["]/g, "&quot;");
                    value += 'alt="' + tooltip + '" title="' + tooltip + '"'
                }
                value += ">"
            }
        } else
            value = oldRenderTDObjType(tabledesc, column, row)
    }
    return value
}
function buildTypeIcon(item) {
    return GetObjBaseIconPath(item.typeicon, item.objPDMType, item.objAuthApp)
}
function renderTDObjTypeAlt(tabledesc, column, row) {
    var id = column.id;
    var item_value = row.item[id];
    var enumvalues = getTableEnumDescriptor(tabledesc, "objType");
    var value = "";
    if (enumvalues != null) {
        var obj_type_value = row.item["objType"];
        var icon_obj = enumvalues[obj_type_value];
        if (icon_obj != null) {
            var image = row.item["typeicon"];
            if (image == null || image == "")
                image = icon_obj.image;
            if (image.indexOf("/") == -1 && typeof GetObjBaseIconPath !== "undefined") {
                image = buildTypeIcon(row.item);
                row.item["typeicon"] = image
            }
            var tooltip = icon_obj.tooltip;
            var value = "";
            if (image != null && image.length > 0) {
                value = '<img src="' + image + '"';
                if (tooltip != null) {
                    tooltip = tooltip.replace(/["]/g, "&quot;");
                    value += 'alt="' + tooltip + '" title="' + tooltip + '"'
                }
                value += ">"
            }
        } else
            value = oldRenderTDObjType(tabledesc, column, row)
    }
    return value
}
renderTDObjTypeAlt.searchFunc = EMPTY_STRING_FUNC;
function oldRenderTDObjType(tabledesc, column, row) {
    var image = row.item[column.id];
    var pdmType = row.item["objPDMType"];
    var tooltip = GetObjTypeTooltip(pdmType);
    var value = "";
    if (image != null && image.length > 0) {
        if (image.indexOf("/") == -1 && typeof buildTypeIcon !== "undefined") {
            image = buildTypeIcon(row.item);
            row.item[column.id] = image
        }
        value = getOldObjectTypeImage(row.item, image, tooltip)
    }
    return value
}
renderTDObjType.createFormEl = false;
function getOldObjectTypeImage(item, image, tooltip) {
    var value = "";
    var pdmType = null;
    if (item != null && typeof item.getAttr === "function")
        pdmType = item.getAttr("objPDMType");
    else
        pdmType = item["objPDMType"];
    var familyIcon = null;
    if (pdmType === "EPMDocument_Generic" || pdmType === "EPMDocument_Generic_Ghost")
        familyIcon = "generic9x9.gif";
    else if (pdmType === "EPMDocument_IGeneric" || pdmType === "EPMDocument_IGeneric_Ghost")
        familyIcon = "intermediate_generic9x9.gif";
    else if (pdmType === "EPMDocument_Instance" || pdmType === "EPMDocument_Instance_Ghost")
        familyIcon = "instance9x9.gif";
    value += '<img src="' + image + '"';
    if (tooltip != null) {
        tooltip = tooltip.replace(/["]/g, "&quot;");
        value += 'alt="' + tooltip + '" title="' + tooltip + '"'
    }
    value += ">";
    if (familyIcon != null) {
        var iconBase = "com/ptc/core/htmlcomp/images/";
        value += '<IMG style="position: relative; left: -8px; bottom: 0;" BORDER=0 src="' + iconBase + familyIcon + '"';
        if (tooltip != null) {
            tooltip = tooltip.replace(/["]/g, "&quot;");
            value += 'alt="' + tooltip + '" title="' + tooltip + '">'
        } else
            value += ">"
    }
    return value
}
function renderTDTree(tabledesc, column, row) {
    var imageRef = buildTreeCellImage(tabledesc, row.item);
    return imageRef
}
js_renderers.td = new Object;
js_renderers.td.defaultRenderer = renderTDString;
js_renderers.td.objtype = renderTDEnumImage;
js_renderers.td.typeicon = renderTDObjTypeAlt;
js_renderers.td.name = renderTDString;
js_renderers.td.objName = renderTDString;
js_renderers.td.number = renderTDString;
js_renderers.td.objNewNumber = renderTDNewNumberColumn;
js_renderers.td.CADName = renderTDString;
js_renderers.td.filename = renderTDString;
js_renderers.td.context = renderTDContext;
js_renderers.td.workspace = renderTDString;
js_renderers.td.created = renderTDDate;
js_renderers.td.modified = renderTDDate;
js_renderers.td.last_updated = renderTDDate;
js_renderers.td.user = renderTDUser;
js_renderers.td.modified_by = renderTDUser;
js_renderers.td.created_by = renderTDUser;
js_renderers.td.filesize = renderTDNumberUnits;
js_renderers.td.description = renderTDString;
js_renderers.td.status = renderTDStatus;
js_renderers.td.state = renderTDEnum;
js_renderers.td.new_state = renderTDEnum;
js_renderers.td.lifecycle = renderTDEnum;
js_renderers.td.authoringAppVersionReference = renderTDAuthAppVersion;
js_renderers.td.version = renderTDString;
js_renderers.td.iteration = renderTDString;
js_renderers.td.association = renderTDString;
js_renderers.td.dependency_type = renderTDEnum;
js_renderers.td.placed = renderTDBoolean;
js_renderers.td.required = renderTDBoolean;
js_renderers.td.suppressed = renderTDBoolean;
js_renderers.td.quantity = renderTDNumber;
js_renderers.td.latest_version = renderTDLink;
js_renderers.td.family_type = renderTDEnum;
js_renderers.td.team = renderTDLink;
js_renderers.td.included_as = renderTDEnum;
js_renderers.td.objAuthType = renderTDEnum;
js_renderers.td.doc_type = renderTDEnum;
js_renderers.td.doc_subtype = renderTDEnum;
js_renderers.td.source = renderTDEnum;
js_renderers.td.partType = renderTDEnum;
js_renderers.td.partView = renderTDPartView;
js_renderers.td.department = renderTDEnum;
js_renderers.td.cell = renderTDCell;
js_renderers.td.cell.selection = renderTDCellSelection;
js_renderers.td.cell.objActions = renderTDCellActions;
js_renderers.td.cell.typeicon = renderTD27PixelImage;
js_renderers.td.cell.smallThumbnail = renderTD26PixelImage;
js_renderers.td.message_status = renderTDMessageStatus;
js_renderers.td.conflictInformation = renderTDMessageStatus;
js_renderers.td.server_status = renderTDServerStatusEnum;
js_renderers.td.sandbox_status = renderTDStatusEnum;
js_renderers.td.local_status = renderTDStatusEnum;
js_renderers.td.ws_content_status = renderTDStatusEnum;
js_renderers.td.action_status = renderTDStatusEnum;
js_renderers.td.change_status = renderTDStatusEnum;
js_renderers.td.cell.message_status = renderTD11PixelImage;
js_renderers.td.cell.conflictInformation = renderTD11PixelImage;
js_renderers.td.cell.server_status = renderTD11PixelImage;
js_renderers.td.cell.sandbox_status = renderTD11PixelImage;
js_renderers.td.cell.local_status = renderTD11PixelImage;
js_renderers.td.cell.ws_content_status = renderTD11PixelImage;
js_renderers.td.cell.action_status = renderTD11PixelImage;
js_renderers.td.cell.change_status = renderTD11PixelImage;
js_renderers.td.selection = renderTDSelection;
js_renderers.td.location = renderTDLocation;
js_renderers.td.newlocation = renderTDLocation;
js_renderers.td.objNewOrganizationId = renderTDNewOrganizationId;
js_renderers.td.status = renderTDStatus;
js_renderers.td.wsobjActions = renderTDwsActions;
js_renderers.th.compare_status_value = renderTH11pixels;
js_renderers.td.compare_status_value = renderTDStatusEnum;
js_renderers.td.cell.compare_status_value = renderTD11PixelImage;
js_renderers.th.outofdate_status = renderTH11pixels;
js_renderers.td.outofdate_status = renderTDStatusEnum;
js_renderers.td.cell.outofdate_status = renderTD11PixelImage;
js_renderers.th.outofdatelatest_status = renderTH11pixels;
js_renderers.td.outofdatelatest_status = renderTDStatusEnum;
js_renderers.td.cell.outofdatelatest_status = renderTD11PixelImage;
js_renderers.th.ws_modified_status = renderTH11pixels;
js_renderers.td.ws_modified_status = renderTDStatusEnum;
js_renderers.td.cell.ws_modified_status = renderTD11PixelImage;
js_renderers.td.treeColumn = renderTDTree;
js_renderers.td.objActions = renderTDActions;
js_renderers.truncate = new Object;
js_renderers.truncate.begin = jstables.jstc.MAX_NUM_CHARS_IN_TEXT_STRINGS;
js_renderers.truncate.end = 0;
js_renderers.truncate.location = new Object;
js_renderers.truncate.location.begin = 12;
js_renderers.truncate.location.end = 13;
js_renderers.truncate.filename = js_renderers.truncate.location;
js_renderers.truncate.objCadModelName = js_renderers.truncate.location;
js_renderers.truncate.CADName = js_renderers.truncate.location;
js_renderers.truncate.objNumber = js_renderers.truncate.location;
js_renderers.truncate.objNewNumber = js_renderers.truncate.location;
js_renderers.truncate.description = new Object;
js_renderers.truncate.description.begin = 30;
js_renderers.truncate.description.end = 0;
local_status_sortweight = new Array;
local_status_sortweight["LOCAL_CONTENT_MODIFIED"] = 10;
local_status_sortweight["WORKING_COPY_MODINWS"] = 20;
local_status_sortweight["NO_LOCAL_CONTENT_STATUS"] = 40;
local_status_sortweight["LOCAL_CONTENT_NOT_MODIFIED"] = 40;
cmpstat_value_sortweight = new Array;
cmpstat_value_sortweight["FILE_NAME_CONFLICT"] = 10;
cmpstat_value_sortweight["FILE_NAME_CHG"] = 20;
cmpstat_value_sortweight["ITERATION_DELETED"] = 30;
cmpstat_value_sortweight["ALL_VERSIONS_DELETED"] = 40;
cmpstat_value_sortweight["REVISION_DELETED"] = 50;
cmpstat_value_sortweight["REMOVED_FROM_WS"] = 60;
outofdate_status_sortweight = new Array;
outofdate_status_sortweight["NONLATEST_WORKINGCOPY"] = 10;
outofdate_status_sortweight["MODIFIED_BY_YOU"] = 20;
outofdate_status_sortweight["MODIFIED_BY_OTHER"] = 30;
outofdatelatest_status_sortweight = new Array;
outofdatelatest_status_sortweight["MODIFIED_BY_YOU"] = 10;
outofdatelatest_status_sortweight["MODIFIED_BY_OTHER"] = 20;
modified_status_sortweight = new Array;
modified_status_sortweight["MODINWS_UPLOADED"] = 10;
modified_status_sortweight["MODINWS"] = 20;
modified_status_sortweight["MODINWS_NEEDS_UPLOAD"] = 30;
modified_status_sortweight["MODINWS_NOT_ELIG_UPLOAD"] = 40;
modified_status_sortweight["UWGM_OUTOFSYNC"] = 50;
function getSrchText(tabledesc, column, row) {
    return row.item[column.id]
}
var TRIPLE_DOT_WIDTH = 20;
function resizeTDString(cell, column, textNodeNum) {
    if (cell) {
        var cn = cell.childNodes;
        var t = null
          , d = null
          , ts = null
          , dot = null;
        var cl = cn.length;
        var dot = true;
        var dotw = TRIPLE_DOT_WIDTH;
        if (cl < 2) {
            if (cl != 1)
                return;
            dot = false;
            dotw = 0
        }
        if (dot) {
            var s = getElementsByClassNameAndTag("jstdotspan", cell, "SPAN");
            if (s == null || s.length == 0)
                s = getElementsByClassNameAndTag("jstdotspan", cell, "A");
            if (s != null && s.length == 1)
                dot = s[0];
            else
                return
        }
        s = getElementsByClassNameAndTag("jsttextcell", cell, "SPAN");
        if (s != null && s.length == 1) {
            ts = s[0];
            d = ts.parentNode
        } else
            return;
        if (ts.offsetWidth > cell.offsetWidth - 4) {
            if (cell.offsetWidth < dotw + 5) {
                if (d.style.width !== "1px")
                    d.style.width = "1px"
            } else {
                var dw = cell.offsetWidth - dotw - 4 + "px";
                if (d.style.width != dw)
                    d.style.width = dw
            }
            if (dot && dot.style.display === "none")
                dot.style.display = "";
            var childNodeNum = 0;
            if (typeof textNodeNum != "undefined")
                childNodeNum = textNodeNum;
            if (column.isTreeColumn === true)
                childNodeNum = 1;
            var node = ts.childNodes.length > childNodeNum ? ts.childNodes[childNodeNum] : ts.childNodes[0];
            if (Ext.isIE)
                cell.title = ts.childNodes.length > 0 && typeof node.tagName != "undefined" ? node.innerText : ts.innerText;
            else
                cell.title = ts.childNodes.length > 0 && typeof node.tagName != "undefined" ? node.textContent : ts.textContent
        } else {
            if (dot && dot.style.display !== "none")
                dot.style.display = "none";
            var dw = cell.offsetWidth - 4 + "px";
            if (d.style.width != dw)
                d.style.width = dw;
            cell.title = ""
        }
    }
}
var SPACING_FOR_MODIFIABLE = 5;
function resizeTDModifiable(cell, column, header_cell, label_width) {
    if (cell) {
        var modifiableElement = cell.childNodes[0];
        if (modifiableElement && modifiableElement.style) {
            var spacer_width = SPACING_FOR_MODIFIABLE;
            if (typeof label_width != "undefined")
                spacer_width += label_width;
            if (cell.clientWidth > spacer_width)
                modifiableElement.style.width = cell.clientWidth - spacer_width + "px"
        }
    }
}
function resizeTDModifiablesAndText(cell, column, header_cell) {
    var width = 0;
    if (cell && cell.childNodes.length > 1)
        width = cell.childNodes[1].offsetWidth + 10;
    resizeTDModifiable(cell, column, header_cell, width)
}
var URL_SPACE = 30;
var URL_LABEL_SPACE = 65;
function resizeTDUrl(cell, column, header_cell) {
    if (cell) {
        var modifiableElement1 = cell.childNodes[1];
        var modifiableElement2 = cell.childNodes[3];
        var modifiableSpace = (cell.clientWidth - (SPACING_FOR_MODIFIABLE * 2 + URL_SPACE + URL_LABEL_SPACE)) / 2;
        if (modifiableElement1)
            if (modifiableSpace > 1)
                modifiableElement1.style.width = modifiableSpace + "px";
            else
                modifiableElement1.style.width = "2px";
        if (modifiableElement2)
            if (modifiableSpace > SPACING_FOR_MODIFIABLE)
                modifiableElement2.style.width = modifiableSpace - SPACING_FOR_MODIFIABLE + "px";
            else
                modifiableElement2.style.width = "2px"
    }
}
var LOCATION_FOLDER_SIZE = 30;
function resizeTDLocation(cell, column, header_cell) {
    if (cell) {
        var modifiableElement = cell.childNodes[0] != null ? cell.childNodes[0].childNodes[0] : null;
        if (modifiableElement && modifiableElement.style)
            if (column.width > LOCATION_FOLDER_SIZE + 2) {
                modifiableElement.style.width = column.width - LOCATION_FOLDER_SIZE + "px";
                modifiableElement.style.visibility = "visible";
                var text = modifiableElement.childNodes[0];
                if (text && text.nodeValue)
                    modifiableElement.title = text.nodeValue
            } else {
                modifiableElement.style.width = "0px";
                modifiableElement.style.visibility = "hidden"
            }
        else
            resizeTDString(cell, column)
    }
}
function resizeTDContext(cell, column) {
    resizeTDString(cell, column, 1)
}
function ColumnRenderer() {}
ColumnRenderer.prototype.th = renderTHX12;
ColumnRenderer.prototype.td = renderTDString;
ColumnRenderer.prototype.cell = renderTDCell;
ColumnRenderer.prototype.resizef = null;
function CRString() {}
CRString.prototype = new ColumnRenderer;
CRString.prototype.sfunc = getSrchText;
CRString.prototype.efunc = getSrchText;
CRString.prototype.resizef = resizeTDString;
function CRStringImage() {}
CRStringImage.prototype = new ColumnRenderer;
CRStringImage.prototype.td = renderTDStringAndImage;
CRStringImage.prototype.sfunc = getSrchTextSI;
CRStringImage.prototype.efunc = getSrchTextSI;
function CRBoolean() {}
CRBoolean.prototype = new ColumnRenderer;
CRBoolean.prototype.td = renderTDBoolean;
CRBoolean.prototype.sfunc = getSrchTextBoolean;
CRBoolean.prototype.efunc = getSrchTextBoolean;
CRBoolean.prototype.resizef = resizeTDString;
function CRDate() {}
CRDate.prototype = new CRString;
CRDate.prototype.td = renderTDDate;
CRDate.prototype.sfunc = getSrchTextDate;
CRDate.prototype.efunc = getSrchTextDate;
function CREnum() {}
CREnum.prototype = new CRString;
CREnum.prototype.td = renderTDEnum;
CREnum.prototype.sfunc = getSrchTextEnum;
CREnum.prototype.efunc = getSrchTextEnum;
function CRNumber() {}
CRNumber.prototype = new CRString;
CRNumber.prototype.sfunc = getSrchText;
CRNumber.prototype.efunc = getSrchText;
function CRNumberUnits() {}
CRNumberUnits.prototype.td = renderTDNumberUnits;
CRNumberUnits.prototype = new ColumnRenderer;
CRNumberUnits.prototype.sfunc = getSrchText;
CRNumberUnits.prototype.efunc = getSrchText;
CRNumberUnits.prototype.resizef = resizeTDString;
function CRNumberUnitsModifiables() {}
CRNumberUnitsModifiables.prototype = new ColumnRenderer;
CRNumberUnitsModifiables.prototype.resizef = resizeTDModifiablesAndText;
function CRStatus() {}
CRStatus.prototype = new ColumnRenderer;
CRStatus.prototype.th = renderTH11pixels;
CRStatus.prototype.cell = renderTD11PixelImage;
function CRStatusEnum() {}
CRStatusEnum.prototype = new CRStatus;
CRStatusEnum.prototype.td = renderTDStatusEnum;
CRStatusEnum.prototype.efunc = getStatusTooltip;
function CRServerStatusEnum() {}
CRServerStatusEnum.prototype = new CRStatus;
CRServerStatusEnum.prototype.td = renderTDServerStatusEnum;
CRServerStatusEnum.prototype.efunc = getServerStatusTooltip;
function CRUser() {}
CRUser.prototype = new ColumnRenderer;
CRUser.prototype.sfunc = getSrchText;
CRUser.prototype.efunc = getSrchText;
CRUser.prototype.resizef = resizeTDString;
function CRActions() {}
ColumnRenderer.prototype.th = renderTHActions;
function CRSelect() {}
CRSelect.prototype = new ColumnRenderer;
CRSelect.prototype.th = renderAllTHx10;
CRSelect.prototype.td = renderTDSelection;
CRSelect.prototype.cell = renderTDCellSelection;
function CRTaskStatus() {}
CRTaskStatus.prototype = new ColumnRenderer;
CRTaskStatus.prototype.td = renderTDStatus;
function CRLocation() {}
CRLocation.prototype = new ColumnRenderer;
CRLocation.prototype.td = renderTDLocation;
CRLocation.prototype.sfunc = getSrchText;
CRLocation.prototype.efunc = getSrchText;
CRLocation.prototype.resizef = resizeTDLocation;
function CRMessageStatus() {}
CRMessageStatus.prototype = new CRStatus;
CRMessageStatus.prototype.td = renderTDMessageStatus;
CRMessageStatus.prototype.efunc = getMessageStatusTooltip;
function CRSoftType() {}
CRSoftType.prototype = new ColumnRenderer;
CRSoftType.prototype.td = renderTDSoftType;
CRSoftType.prototype.sfunc = getSrchTextSoftType;
CRSoftType.prototype.efunc = getSrchTextSoftType;
CRSoftType.prototype.resizef = resizeTDString;
function CRSecure() {}
CRSecure.prototype = new CRString;
CRSecure.prototype.td = renderTDSI;
CRSecure.prototype.sfunc = renderTDSI;
CRSecure.prototype.efunc = renderTDSI;
function CRModifiables() {}
CRModifiables.prototype = new ColumnRenderer;
CRModifiables.prototype.resizef = resizeTDModifiable;
function CRUrl() {}
CRUrl.prototype = new ColumnRenderer;
CRUrl.prototype.resizef = resizeTDUrl;
function CRContext() {}
CRContext.prototype = new CRString;
CRContext.prototype.td = renderTDContext;
CRContext.prototype.resizef = resizeTDContext;
js_renderers.rotypes = new Object;
js_renderers.rotypes.s = new CRString;
js_renderers.rotypes.si = new CRStringImage;
js_renderers.rotypes.d = new CRDate;
js_renderers.rotypes.n = new CRNumber;
js_renderers.rotypes.nu = new CRNumberUnits;
js_renderers.rotypes.num = new CRNumberUnitsModifiables;
js_renderers.rotypes.b = new CRBoolean;
js_renderers.rotypes.e = new CREnum;
js_renderers.rotypes.u = new CRUser;
js_renderers.rotypes.st = new CRStatus;
js_renderers.rotypes.ts = new CRTaskStatus;
js_renderers.rotypes.m = new CRModifiables;
js_renderers.rotypes.loc = new CRLocation;
js_renderers.rotypes.con = new CRContext;
js_renderers.rotypes.ste = new CRStatusEnum;
js_renderers.rotypes.stssenum = new CRServerStatusEnum;
js_renderers.rotypes.stmsg = new CRMessageStatus;
js_renderers.rotypes.url = new CRUrl;
js_renderers.ro = new Object;
function init_ro_references() {
    var ro = js_renderers.ro;
    var rot = js_renderers.rotypes;
    ro.objtype = rot.ei;
    ro.name = rot.s;
    ro.objName = ro.name;
    ro.number = rot.s;
    ro.objNumber = rot.s;
    ro.objNewNumber = rot.m;
    ro.newName = rot.m;
    ro.newFileName = rot.m;
    ro.target_state = rot.m;
    ro.CADName = rot.s;
    ro.objCadModelName = rot.s;
    ro.filename = rot.s;
    ro.context = rot.si;
    ro.workspace = rot.s;
    ro.created = rot.d;
    ro.modified = rot.d;
    ro.last_updated = rot.d;
    ro.user = rot.u;
    ro.modified_by = rot.u;
    ro.created_by = rot.u;
    ro.filesize = rot.nu;
    ro.description = rot.s;
    ro.status = rot.s;
    ro.state = rot.e;
    ro.new_state = rot.e;
    ro.current_lifecycle_state = rot.e;
    ro.lifecycle = rot.e;
    ro.version = rot.s;
    ro.wsIteration = rot.s;
    ro.iteration = rot.s;
    ro.association = rot.s;
    ro.dependency_type = rot.e;
    ro.placed = rot.b;
    ro.required = rot.b;
    ro.suppressed = rot.b;
    ro.quantity = rot.n;
    ro.latest_version = rot.l;
    ro.objVersion = rot.s;
    ro.family_type = rot.e;
    ro.team = rot.l;
    ro.included_as = rot.e;
    ro.objAuthType = rot.e;
    ro.doc_type = rot.e;
    ro.doc_subtype = rot.e;
    ro.source = rot.e;
    ro.partType = rot.e;
    ro.department = rot.e;
    ro.lifecycle_name = rot.s;
    ro.objOrganizationId = rot.s;
    ro.soft_type = new CRSoftType;
    ro.message_status = rot.stmsg;
    ro.server_status = rot.stssenum;
    ro.ws_content_status = rot.wscst;
    ro.action_status = rot.sta;
    ro.sandbox_status = rot.ste;
    ro.local_status = rot.lste;
    ro.selection = rot.sel;
    ro.location = rot.loc;
    ro.newlocation = rot.loc;
    ro.wsobjActions = rot.wsact;
    ro.ws_modified_status = rot.ste;
    ro.treeColumn = rot.s;
    ro.objActions = rot.act;
    ro.secure = new CRSecure;
    ro.start_date = rot.d;
    ro.end_date = rot.d;
    ro.Description = rot.s;
    ro.creator = rot.s;
    ro.NewRevisionColumn = rot.s;
    ro.sbShareOID = rot.e;
    ro.sbSelActionOID = rot.e;
    ro.sorting_order = rot.s;
    ro.context = rot.con;
    ro.sbPdmLocation = rot.loc;
    ro.itemName = rot.s;
    ro.itemFileSize = rot.s;
    ro.itemTimeStamp = rot.d;
    ro.itemStatus = rot.s;
    ro.itemDownLoadPref = rot.s;
    ro.objValue = rot.s;
    ro.objContext = rot.s;
    ro.Type = rot.s;
    ro.impName = rot.s;
    ro.impSize = rot.s;
    ro.impLMod = rot.d;
    ro.impPath = rot.s;
    ro.sbProjectVerOID = rot.s;
    ro.sbUpdatedVerOID = rot.s;
    ro.Number = rot.s;
    ro["File Name"] = rot.s;
    ro.Name = rot.s;
    ro.RenameUser = rot.s;
    ro.ModifiedDate = rot.d;
    ro.OriginalLocation = rot.s;
    ro.LocUser = rot.s
}
init_ro_references();
js_renderers.td.treeNodeImage = renderTDTreeNodeImage;
js_renderers.td.cell.treeNodeImage = renderTDTreeNodeImageCell;
function renderTDTreeNodeImageCell(tabledesc, column, row, value) {
    var cell_id = null;
    if (isNeedCellId(column, row))
        cell_id = getCellId(tabledesc, column.id, row.item);
    var width = 20 * (row.imageWidth + 1);
    return renderJSTableFixedLeftTD(width, true, cell_id, value)
}
function renderTDTreeNodeImage(tabledesc, column, row) {
    var value = "";
    var jsTree = tabledesc.tree;
    if (jsTree == null)
        return value;
    var jsTreeNode = row.jsNode;
    var imageArray = getTreeNodeImage(row, jsTree);
    var arrLen = imageArray.length;
    var value = "";
    for (var i = 0; i < arrLen; i++) {
        var image = imageArray[i];
        if (image == null)
            continue;
        if (i == jsTreeNode.nodeLevel + 1)
            if (jsTreeNode.hasVChildren() || jsTreeNode.hasChildrenNotInModel) {
                var treeId = "'" + jsTree.id + "'";
                var trailId = "";
                if (typeof jsTree.getTrailId === "function") {
                    trailId = jsTree.getTrailId(column, row, image);
                    if (trailId != null && trailId.length > 0 && trailId.indexOf("id=") == -1)
                        trailId = 'id="' + trailId + '"'
                }
                var treeIconTitle = null;
                if (image.indexOf("expand") >= 0)
                    treeIconTitle = getBundleString("com.ptc.netmarkets.util.utilResource.EXPAND");
                else
                    treeIconTitle = getBundleString("com.ptc.netmarkets.util.utilResource.COLLAPSE");
                value += '<img src="' + image + '" title="' + treeIconTitle + '" onClick="expandCollapseNodeCbk(' + treeId + "," + jsTreeNode.id + ');" ' + trailId + " />"
            } else
                value += '<img src="' + image + '" />';
        else
            value += '<img src="' + image + '" >'
    }
    return value
}
function getTreeNodeImage(row, jsTree) {
    var tabledesc = getTableDesc(jsTree);
    var jsNode = row.jsNode;
    var nodeLevel = jsNode.nodeLevel;
    var hasVisibleChildren = jsNode.hasVChildren();
    var hasChildren = hasVisibleChildren || jsNode.hasChildrenNotInModel;
    var isCollapsed = jsNode.collapsed || jsNode.hasChildrenNotInModel && !hasVisibleChildren;
    var lastChildStr = row.lastNodeRowOfParent ? "_lastChildOfParent" : "";
    var width = jsTree.maxDisplayedLevel + 30;
    var imageDir = "com/ptc/core/htmlcomp/images/tree/";
    var imageFileArray = new Array(width);
    var expColStr = null;
    var levelParentNode = null;
    for (var i = width; i >= 0; i--)
        if (i > jsNode.nodeLevel + 1)
            imageFileArray[i] = null;
        else if (i == jsNode.nodeLevel + 1) {
            if (hasChildren) {
                if (tabledesc.showTreeLine == "false")
                    expColStr = isCollapsed ? "expand" : "collapse";
                else if (tabledesc.showTreeLine == "true" && jsNode.stdRow.index == 0)
                    expColStr = isCollapsed ? "expand_root" : "collapse_parents";
                else
                    expColStr = isCollapsed ? "expand3" : "collapse3";
                imageFileArray[i] = imageDir + expColStr + ".gif"
            }
        } else if (i <= jsNode.nodeLevel + 1)
            if (nodeLevel == 0)
                if (row.firstChildOfRoot && !hasChildren && tabledesc.showTreeLine == "true") {
                    imageFileArray[i] = imageDir + "leaf4.gif";
                    var hasSiblings = jsTree.virtualRootNode.nChildLinks > 1 ? true : false;
                    if (!hasSiblings)
                        imageFileArray[i] = imageDir + "blank.gif"
                } else if (row.lastNodeRowOfParent && !hasChildren && tabledesc.showTreeLine == "true")
                    imageFileArray[i] = imageDir + "leaf2.gif";
                else {
                    if (!hasChildren && tabledesc.showTreeLine == "true")
                        imageFileArray[i] = imageDir + "leaf.gif"
                }
            else if (levelParentNode == null) {
                levelParentNode = jsTree.getJsNode(jsNode.parentId);
                if (row.lastNodeRowOfParent && !hasChildren && tabledesc.showTreeLine == "true")
                    imageFileArray[i] = imageDir + "leaf2.gif";
                else if (!hasChildren && tabledesc.showTreeLine == "true")
                    imageFileArray[i] = imageDir + "leaf.gif"
            } else {
                if (levelParentNode.stdRow.lastNodeRowOfParent)
                    imageFileArray[i] = imageDir + "blank.gif";
                else if (tabledesc.showTreeLine == "true")
                    imageFileArray[i] = imageDir + "verticalline.gif";
                else
                    imageFileArray[i] = imageDir + "blank.gif";
                if (levelParentNode.nodeLevel != 0)
                    levelParentNode = jsTree.getJsNode(levelParentNode.parentId)
            }
    row.imageWidth = width;
    return imageFileArray
}
function renderTDTreeNodeImageAndNumber(tabledesc, column, row, disabled) {
    var tid = tabledesc.id;
    var id = column.id;
    column.needId = true;
    var value = row.getAttr(id);
    var renderStr = '<SPAN style="white-space: nowrap">';
    renderStr += renderTDTreeNodeImage(tabledesc, column, row);
    var rlogic = getColumnRLogic(tabledesc, "typeicon");
    if (rlogic != null)
        renderStr += rlogic.rf(tabledesc, rlogic.cd, row);
    var space = "com/ptc/core/htmlcomp/images/tree/" + "half_blank.gif";
    renderStr += '<img src="' + space + '">';
    var begin = js_renderers.truncate.begin;
    var end = js_renderers.truncate.end;
    var truncate = js_renderers.truncate[column.id];
    if (truncate != null) {
        begin = truncate.begin;
        end = truncate.end
    }
    if (isCellModifiable(tabledesc, column, row.item)) {
        var disstr = disabled ? "disabled" : "";
        var d_length = "";
        var c_length = begin + end;
        if (c_length > 0)
            d_length = " size=" + c_length + " ";
        renderStr = "<input " + d_length + getInputIdAttrs(tabledesc, id, row.item) + " " + getTrlIdAttrs(tabledesc, id, row.item, jstables.jstc.JSTABLE_TRLID_PROP) + " onchange=\"setJSAttributeValue(this, '" + id + "', '" + tid + "', '" + row.item["UniqueId"] + "'," + row.index + ')" onblur="setJSAttributeValue(this, \'' + id + "', '" + tid + "', '" + row.item["UniqueId"] + "'," + row.index + ')" type="text" value="' + value + '"' + disstr + "> </input>"
    } else
        renderStr += getTruncatedDisplayValue(value, begin, end);
    renderStr += "</SPAN>";
    return renderStr
}
function makeTDcontentResizable(content, w, url, title) {
    if (content)
        return content;
    return ""
}
function CRJSCA() {}
CRJSCA.prototype = new ColumnRenderer;
CRJSCA.prototype.resizef = resizeTDString;
js_renderers.rotypes.jsca = new CRJSCA;
function renderModifiableColumn(tabledesc, column, row) {
    return renderAttribute(tabledesc.id, column, row.item.objType, row)
}
function getCommonTagAttrbutes(inputId, inputName, disabled) {
    var outputTagString = 'id="';
    if (inputId != null)
        outputTagString += inputId;
    else
        outputTagString += "nullInput";
    outputTagString += '" name="';
    if (inputName != null)
        outputTagString += inputName;
    else
        outputTagString += "";
    if (disabled != null && disabled == true) {
        outputTagString += '" disabled="';
        outputTagString += "true"
    }
    outputTagString += '"';
    return outputTagString
}
function getInputTag(inputType, inputId, inputName, disabled, inputValue, inputSize, inputMaxLength, inputEventHandler, inputToolTipHandler, width, unitCharSize) {
    var outputHTML = '<input type="';
    if (inputType != null)
        outputHTML += inputType;
    else
        outputHTML += "text";
    outputHTML += '" ';
    outputHTML += getCommonTagAttrbutes(inputId, inputName, disabled);
    outputHTML += ' value="';
    if (inputValue != null)
        outputHTML += inputValue;
    else
        outputHTML += "";
    outputHTML += '" size="';
    if (inputSize != null)
        outputHTML += inputSize;
    else
        outputHTML += "";
    outputHTML += '" maxLength="';
    if (inputMaxLength != null)
        outputHTML += inputMaxLength;
    else
        outputHTML += "";
    outputHTML += '" ';
    if (typeof width != "undefined" && width != null) {
        var percentWidth = 98;
        if (typeof unitCharSize != "undefined") {
            unitCharSize = unitCharSize > 4 ? 4 : unitCharSize;
            percentWidth = 98 - 5 * unitCharSize
        }
        outputHTML += ' style="width: ' + percentWidth + '%;"'
    }
    if (inputEventHandler != null)
        outputHTML += inputEventHandler;
    if (inputToolTipHandler != null)
        outputHTML += " " + inputToolTipHandler + " ";
    outputHTML += ">";
    return outputHTML
}
function renderAttribute(tableId, column, objType, row, disabled, displayUnit) {
    var inputField = "";
    var columnId = column.id;
    var jsAttrInf = jsAttributeInformationArray[getAttrInfoKey(objType, columnId)];
    if (!jsAttrInf.getIsApplicable())
        return "";
    if (typeof displayUnit == "undefined")
        displayUnit = false;
    var id = getAttrFromIBAStr(columnId);
    var value = row.item[columnId];
    var dataType = jsAttrInf.getDataType();
    var disabled = disabled ? true : false;
    var authApp = getAuthApp(row.item);
    var tooltip = "";
    if (typeof currentUnitSystem != "undefined")
        tooltip = getTooltipForAttribute(jsAttrInf, authApp, currentUnitSystem);
    else
        tooltip = getTooltipForAttribute(jsAttrInf, authApp);
    if (typeof tooltip != "undefined" && tooltip != null)
        tooltip = tooltip.replace(/["]/g, "&quot;");
    var required = jsAttrInf.isRequired();
    var name = tableId + "_" + row.item.UniqueId + "_" + columnId;
    var width = column.width;
    var addEventhandler = "checkInputOnChange(this, '" + columnId + "',  '" + objType + "','" + tableId + "', '" + row.item["UniqueId"] + "'," + required + ",  '" + row.id + "' )";
    var lowerVal = null;
    var upperVal = null;
    if (dataType == JSAttrInfoConstants.unitType)
        value = convertValueForUnit(value, jsAttrInf, currentUnitSystem);
    var tooltipHandler = "";
    if (typeof displayTooltipInEditAttributeUI == "undefined" || displayTooltipInEditAttributeUI == true) {
        var currentUnitSystemValue = currentUnitSystem;
        if (dataType == JSAttrInfoConstants.unitType)
            currentUnitSystemValue = PTC.util.HTMLEncoder.encodeForHTMLAttribute(currentUnitSystem);
        tooltipHandler = " ext:qtipEncode=false onMouseOver=\"CreateTooltipForAttribute( this, '" + columnId + "',  '" + objType + "', '" + authApp + "', '" + currentUnitSystemValue + "')\" "
    }
    var displayUnitName = null;
    var displayUnitSize = 0;
    if (displayUnit && dataType == JSAttrInfoConstants.unitType) {
        displayUnitName = jsAttrInf.getUnitForMeasurementSystem(currentUnitSystem);
        if (typeof displayUnitName != "undefined" && displayUnitName != null)
            displayUnitSize = displayUnitName.length
    }
    if (jsAttrInf.isEnumeratedType())
        inputField = renderDropDownField(name, name, tooltipHandler, disabled, value, jsAttrInf.getValueSet(), addEventhandler, dataType, width, jsAttrInf, displayUnitSize);
    else if (dataType == JSAttrInfoConstants.integerType)
        inputField = renderIntegerInputField(name, name, tooltipHandler, disabled, value, JSAttrInfoConstants.integerFieldSize, null, addEventhandler, width);
    else if (dataType == JSAttrInfoConstants.floatType) {
        if (value != null)
            value = value.replace(".", decSep);
        inputField = renderFloatInputField(name, name, tooltipHandler, disabled, value, JSAttrInfoConstants.doubleFieldLength, null, addEventhandler, width)
    } else if (dataType == JSAttrInfoConstants.unitType) {
        if (value != null)
            value = value.replace(".", decSep);
        inputField = renderFloatInputField(name, name, tooltipHandler, disabled, value, JSAttrInfoConstants.doubleFieldLength, null, addEventhandler, width, displayUnitSize)
    } else if (dataType == JSAttrInfoConstants.urlType) {
        var inputLinkValue = value;
        var inputLabelValue = "";
        inputField = renderURLInputField(name, name, tooltipHandler, disabled, URL_LINK_LABEL, inputLinkValue, URL_LINK_VALUE, inputLabelValue, width)
    } else
        inputField = renderStringInputField(name, name, tooltipHandler, disabled, value, JSAttrInfoConstants.StringFieldDefSize, null, addEventhandler, width);
    if (displayUnitName != null)
        inputField = inputField + "<span title='" + displayUnitName + "'>" + displayUnitName + "</span>";
    return inputField
}
function CreateTooltipForAttribute(inputField, columnId, objType, authApp, unitSystem) {
    if (inputField.getAttribute("ext:qtip") === null) {
        var jsAttrInf = null;
        if (top.opener != "undefined" && top.opener != null && top.opener.jsAttributeInformationArray != "undefined" && top.opener.jsAttributeInformationArray != null)
            jsAttrInf = top.opener.jsAttributeInformationArray[getAttrInfoKey(objType, columnId)];
        else
            jsAttrInf = jsAttributeInformationArray[getAttrInfoKey(objType, columnId)];
        if (jsAttrInf == null || typeof jsAttrInf == "undefined" || !jsAttrInf.getIsApplicable())
            return;
        if (typeof inputField.title == "undefined" || inputField.title == null || inputField.title == "")
            tooltip = getTooltipForAttribute(jsAttrInf, authApp, unitSystem);
        tooltip = tooltip.replace(/(\r\n|\n|\r)/gm, "<BR>");
        inputField.setAttribute("ext:qtip", tooltip)
    }
}
function getStringAttributeMaxLength(authApp, stringMaxLength) {
    var maxLength = null;
    if (typeof authApp != "undefined")
        maxLength = JSAttrInfoConstants.strLimitArray[authApp];
    if (typeof maxLength == "undefined" || maxLength == null)
        maxLength = JSAttrInfoConstants.STRING_MAX_LENGTH;
    if (stringMaxLength != null && stringMaxLength > maxLength)
        stringMaxLength = maxLength;
    maxLength = stringMaxLength == null ? maxLength : stringMaxLength;
    return maxLength
}
function getTooltipForAttribute(jsAttrInf, authApp, unitSystem) {
    var tooltip = jsAttrInf.getToolTip();
    var dataType = jsAttrInf.getDataType();
    if (dataType == JSAttrInfoConstants.stringType || dataType == JSAttrInfoConstants.unitType) {
        var formattedTooltip = null;
        if (dataType == JSAttrInfoConstants.stringType)
            formattedTooltip = jsAttrInf[authApp + JSAttrInfoConstants.tootltip];
        else if (typeof unitSystem != "undefined")
            formattedTooltip = jsAttrInf[unitSystem + JSAttrInfoConstants.tootltip];
        if (typeof formattedTooltip == "undefined" || formattedTooltip == null) {
            var lowerVal = null;
            var upperVal = null;
            var stringMaxLength = null;
            var stringMinLength = null;
            var suggestedValues = null;
            var multiRangeValues = null;
            var constraints = jsAttrInf.getConstraint();
            var constraintsLength = constraints.length;
            var enumData = jsAttrInf.getConstraintsValue();
            for (var i = 0; i < constraintsLength; i++) {
                var constraint = constraints[i];
                if (constraint == JSAttrInfoConstants.rangeConst) {
                    var enumArray = enumData[i];
                    if (enumArray != null) {
                        lowerVal = enumArray[0];
                        upperVal = enumArray[1]
                    }
                } else if (constraint == JSAttrInfoConstants.stringLength) {
                    var enumArray = enumData[i];
                    if (enumArray != null) {
                        stringMinLength = enumArray[0];
                        stringMaxLength = enumArray[1]
                    }
                    stringMaxLength = getStringAttributeMaxLength(authApp, stringMaxLength)
                } else if (constraint == JSAttrInfoConstants.suggestedValue)
                    suggestedValues = enumData[i];
                else if (constraint == JSAttrInfoConstants.multipleRange)
                    multiRangeValues = enumData[i]
            }
            if (dataType == JSAttrInfoConstants.stringType && tooltip != null && typeof tooltip != "undefined") {
                if (stringMinLength && stringMinLength >= 0)
                    tooltip = tooltip.replace("MIN_STRING_LENGTH", stringMinLength);
                tooltip = tooltip.replace("MAX_STRING_LENGTH", stringMaxLength);
                tooltip = replaceCharsForInnerHtml(tooltip, true);
                jsAttrInf[authApp + JSAttrInfoConstants.tootltip] = tooltip
            }
            if (dataType == JSAttrInfoConstants.unitType && typeof unitSystem != "undefined")
                if (tooltip != null && typeof tooltip != "undefined") {
                    if (lowerVal != null) {
                        lowerVal = convertValueForUnit(lowerVal, jsAttrInf, unitSystem);
                        tooltip = tooltip.replace("{1}", lowerVal)
                    }
                    if (upperVal != null) {
                        upperVal = convertValueForUnit(upperVal, jsAttrInf, unitSystem);
                        tooltip = tooltip.replace("{2}", upperVal)
                    }
                    if (jsAttrInf.isEnumeratedType())
                        tooltip = tooltip.replace("{0}", convertUnitValuesToDisplayString(jsAttrInf.getValueSet(), jsAttrInf, unitSystem));
                    if (suggestedValues != null && suggestedValues.length > 0)
                        tooltip = tooltip.replace("{4}", convertUnitValuesToDisplayString(suggestedValues, jsAttrInf, unitSystem));
                    if (multiRangeValues != null && multiRangeValues.length > 0)
                        tooltip = tooltip.replace("{3}", convertUnitValuesToDisplayString(multiRangeValues, jsAttrInf, unitSystem));
                    tooltip = replaceCharsForInnerHtml(tooltip, true);
                    jsAttrInf[unitSystem + JSAttrInfoConstants.tootltip] = tooltip
                }
        } else
            tooltip = formattedTooltip
    }
    return tooltip
}
function convertUnitValuesToDisplayString(unitValues, jsAttrInf, unitSystem) {
    var unitValuesToDisplayString = "";
    var separator = ", ";
    if (unitValues != null) {
        var uvLength = unitValues.length;
        if (uvLength > 0)
            for (var i = 0; i < uvLength; i++) {
                var convertedValue = convertValueForUnit(unitValues[i], jsAttrInf, unitSystem);
                unitValuesToDisplayString = unitValuesToDisplayString + convertedValue + separator
            }
        if (unitValuesToDisplayString != "")
            unitValuesToDisplayString = unitValuesToDisplayString.substring(0, unitValuesToDisplayString.lastIndexOf(separator))
    }
    return unitValuesToDisplayString
}
function renderDropDownField(inputId, inputName, tooltipHandler, disabled, inputValue, valueSet, eventHandler, dataType, width, jsAttrInf, unitCharSize) {
    var dropDownboxDisplay = "";
    var valueSetLength = valueSet.length;
    var internalValues = jsAttrInf.getKeySet();
    if (dataType == JSAttrInfoConstants.booleanType) {
        if (inputValue === false || inputValue === "false")
            inputValue = "false";
        else if (inputValue === true || inputValue === "true")
            inputValue = "true";
        internalValues[0] = "true";
        internalValues[1] = "false"
    }
    var unitValueSet = new Array;
    for (var i = 0; i < valueSetLength; i++) {
        var value = internalValues[i];
        var displayValue = valueSet[i];
        if (dataType == JSAttrInfoConstants.unitType) {
            value = convertValueForUnit(value, jsAttrInf, currentUnitSystem);
            displayValue = value;
            unitValueSet[i] = value
        }
        var floatVal = value;
        if (dataType == JSAttrInfoConstants.stringType) {
            value = replaceCharsForInnerHtml(value, true);
            displayValue = replaceCharsForInnerHtml(displayValue, true)
        }
        dropDownboxDisplay += "<option id='id_" + value + "' value='" + value + "'";
        if (dataType == JSAttrInfoConstants.floatType || dataType == JSAttrInfoConstants.unitType) {
            if (parseFloat(floatVal))
                floatVal = parseFloat(floatVal);
            value = value.replace(".", decSep)
        }
        if (dataType == JSAttrInfoConstants.dateType) {
            displayValue = value.substring(value.lastIndexOf("#") + 1);
            if (inputValue != null && inputValue.indexOf("#") > -1)
                inputValue = inputValue.substring(inputValue.lastIndexOf("#") + 1);
            floatVal = displayValue
        }
        if (inputValue == floatVal)
            dropDownboxDisplay += " selected";
        dropDownboxDisplay += ">" + displayValue + "</option>"
    }
    var dropDownbox = "";
    dropDownbox += '<select   name="' + inputName + '" id="' + inputId + '"';
    var percentWidth = 98;
    if (typeof unitCharSize != "undefined") {
        unitCharSize = unitCharSize > 4 ? 4 : unitCharSize;
        percentWidth = 98 - 5 * unitCharSize
    }
    dropDownbox += ' style="width: ' + percentWidth + '%;" ';
    if (typeof isWfTrl === "function" && isWfTrl())
        dropDownbox += ' onChange="' + eventHandler + '" ';
    else
        dropDownbox += ' onblur="' + eventHandler + '" ';
    if (disabled)
        dropDownbox += " disabled >";
    else {
        dropDownbox += " " + tooltipHandler + " ";
        dropDownbox += ">"
    }
    dropDownbox = dropDownbox + " " + '<option id="id_null" value=""';
    if (inputValue === "")
        dropDownbox += " selected";
    dropDownbox += ">";
    dropDownbox += dropDownboxDisplay;
    dropDownbox += "</select>";
    return dropDownbox
}
function renderStringInputField(inputId, inputName, tooltipHandler, disabled, inputValue, size, inputMaxLength, eventHandler, width) {
    var style = 'style="width: 98%;"';
    var stringInputField = "<input  " + style + ' size="' + size + '" type="text" id= ' + inputId + " name=" + inputName;
    if (inputValue == null || inputValue === "")
        stringInputField += ' value=""';
    else if (typeof inputValue === "string")
        if (inputValue.indexOf('"') != -1)
            stringInputField += " value='" + replaceCharsForInnerHtml(inputValue, true) + "'";
        else
            stringInputField += ' value="' + replaceCharsForInnerHtml(inputValue, true) + '"';
    else
        stringInputField += ' value="' + replaceCharsForInnerHtml(inputValue, true) + '"';
    if (typeof isWfTrl === "function" && isWfTrl())
        stringInputField += ' onChange="' + eventHandler + '" ';
    else
        stringInputField += ' onblur="' + eventHandler + '" ';
    if (disabled)
        stringInputField += " disabled >";
    else {
        stringInputField += " " + tooltipHandler + " ";
        stringInputField += ">"
    }
    return stringInputField
}
function renderIntegerInputField(inputId, inputName, tooltipHandler, disabled, inputValue, inputSize, inputMaxLength, eventHandler, width) {
    var inputEventHandler = "";
    var integerInputField = "";
    inputEventHandler = 'onblur="' + eventHandler + ';" onkeyup="return PTC.htmlcomp.getValidNumericInput( this, event, false )";';
    integerInputField += getInputTag("text", inputId, inputName, disabled, inputValue, inputSize, inputMaxLength, inputEventHandler, tooltipHandler, width);
    if (typeof isWfTrl === "function" && isWfTrl())
        integerInputField = integerInputField.replace("onblur", "onChange");
    return integerInputField
}
function renderFloatInputField(inputId, inputName, tooltipHandler, disabled, inputValue, inputSize, inputMaxLength, addEventHandler, width, unitCharSize) {
    var inputEventHandler = "";
    var floatInputField = "";
    inputEventHandler = 'onblur="' + addEventHandler + ';" onkeyup="return PTC.htmlcomp.getValidNumericInput( this, event, true )";';
    floatInputField += getInputTag("text", inputId, inputName, disabled, inputValue, inputSize, inputMaxLength, inputEventHandler, tooltipHandler, width, unitCharSize);
    if (typeof isWfTrl === "function" && isWfTrl())
        floatInputField = floatInputField.replace("onblur", "onChange");
    return floatInputField
}
function renderURLInputField(inputId, inputName, tooltipHandler, disabled, inputLinkLabel, inputLinkValue, inputLabelLabel, inputLabelValue) {
    var inputLinkValue = "";
    var inputLabelValue = "";
    var outputHTML = "<span style='overflow:hidden;'>" + inputLinkLabel + "  </span>";
    outputHTML += renderStringInputField(inputId + "_link", inputName, tooltipHandler, disabled, inputLinkValue, null, null, null, null);
    outputHTML += "<span style='overflow:hidden;'>  " + inputLabelLabel + "  </span>";
    outputHTML += renderStringInputField(inputId + "_label", inputName, tooltipHandler, disabled, inputLabelValue, null, null, null, null);
    return outputHTML
}
var missingObjectStatusImage = "netmarkets/images/object_missing.png";
function renderMissingObjectStatus(tabledesc, column, row) {
    var value = "";
    var tooltip = row.item[column.id];
    if (tooltip) {
        value = '<img src="' + missingObjectStatusImage + '"';
        if (tooltip != null)
            value += ' ext:qtipEncode=true ext:qtip="' + tooltip + '"';
        value += ">"
    }
    return value
}
function getExportRow(row) {
    var exportRow = new Object;
    exportRow.item = row.item.data;
    return exportRow
}
renderTDObjTypeAlt.exportRenderer = function(table, column, row) {
    var tooltip = "";
    var enumvalues = getTableEnumDescriptor(table, "objType");
    if (enumvalues != null) {
        var obj_type_value = row.data["objType"];
        var icon_obj = enumvalues[obj_type_value];
        if (icon_obj != null)
            tooltip = icon_obj.tooltip;
        else {
            var pdmType = row.data["objPDMType"];
            tooltip = GetObjTypeTooltip(pdmType)
        }
    }
    if (PTC.automation.isAutomationTest()) {
        htmlcompJSTableRenderersLog.debug("Adding type icon image name to object type indicator");
        var cellValue = jsca.columns.getCellValue(column, row);
        var img_name = processImagePath(cellValue);
        tooltip = tooltip + ", " + img_name
    }
    return tooltip
}
;
function processImagePath(fullPath) {
    var imageName = "";
    if (fullPath && fullPath != null && fullPath != "") {
        var splitArr = fullPath.split("/");
        if (splitArr && splitArr.length > 0)
            imageName = splitArr[splitArr.length - 1]
    }
    return imageName
}
renderTDwsActions.exportRenderer = function(table, column, row) {
    var cellValue = jsca.columns.getCellValue(column, row);
    if (typeof cellValue != "string" && buildWsActions && typeof buildWsActions === "function")
        cellValue = buildWsActions(row.item.data);
    return getImageFromCellValue(cellValue)
}
;
function getImageFromCellValue(cellValue) {
    var result = "";
    if (typeof cellValue === "string") {
        var anchor_tag_split = cellValue.split("<a");
        var anchor_tags = anchor_tag_split.length;
        var imgArr = new Array;
        var count = 0;
        for (var i = 0; i < anchor_tags; i++) {
            var srcIndex = anchor_tag_split[i].indexOf("src");
            if (srcIndex == -1)
                continue;
            var dotIndex = anchor_tag_split[i].indexOf(".", srcIndex);
            var fullImgPath = anchor_tag_split[i].substring(srcIndex, dotIndex + 4);
            var imageNameSplit = fullImgPath.split("/");
            if (imageNameSplit.length > 0) {
                var imageName = imageNameSplit[imageNameSplit.length - 1];
                imgArr[count++] = imageName
            }
        }
        if (imgArr.length > 0)
            result = imgArr.join("|")
    }
    return result
}
renderTDMessageStatus.exportRenderer = function(table, column, row) {
    return getMessageStatusTooltip(table, column, getExportRow(row), true, true)
}
;
renderTDEnum.exportRenderer = function(table, column, row) {
    return renderTDEnum(table, column, getExportRow(row))
}
;
renderTDSoftType.exportRenderer = function(table, column, row) {
    return renderTDSoftType(table, column, getExportRow(row))
}
;
renderTDDate.exportRenderer = function(table, column, row) {
    return renderTDDate(table, column, getExportRow(row))
}
;
renderTDServerStatusEnum.exportRenderer = function(table, column, row) {
    return getServerStatusTooltip(table, column, getExportRow(row))
}
;
renderTDStatusEnum.exportRenderer = function(table, column, row) {
    return getStatusTooltip(table, column, getExportRow(row))
}
;
renderTDBoolean.exportRenderer = function(table, column, row) {
    return getSrchTextBoolean(table, column, getExportRow(row))
}
;
renderTDNumberUnits.exportRenderer = function(table, column, row) {
    return processTDNumberUnits(table, column, getExportRow(row))
}
;
jstformu = {};
jstformuLog = log4javascript.getLogger("PTC.htmlcomp.jstable.form");
function includeAll(item) {
    return true
}
function includeSelected(item) {
    return item.isSelected() && !item.isExcluded()
}
function skipExclude(item) {
    return !item.isExcluded()
}
function skipExcludedOrHidden(item) {
    return !(item.isExcluded() || item.isHidden())
}
function newHiddenInput(name, value) {
    return '<INPUT type="hidden" id ="' + name + '" name="' + name + '" VALUE="' + value + '">'
}
var hiddenInputTemplate = document.createElement("INPUT");
function newHiddenInputElement(name, value) {
    var hiddenInput = hiddenInputTemplate.cloneNode(true);
    hiddenInput.id = name;
    hiddenInput.name = name;
    hiddenInput.type = "hidden";
    hiddenInput.value = value;
    return hiddenInput
}
function appendFormHiddenInput(form, name, value) {
    if (form) {
        var targetel = form[name];
        if (targetel != null)
            if (value != null)
                targetel.setAttribute("value", value);
            else
                targetel.setAttribute("value", "");
        else if (value != null) {
            var hiddenInput = newHiddenInputElement(name, value);
            form.appendChild(hiddenInput)
        }
    } else
        alert("Implementation ERROR: invalid form")
}
function appendFormHiddenInputs(form, names, values) {
    if (form && names) {
        var inputsToAppend = new Array;
        var inputsToAppendLength = 0;
        for (var i = 0, l = names.length; i < l; i++) {
            var targetel = form[names[i]];
            if (targetel != null)
                try {
                    if (values[i] != null)
                        targetel.setAttribute("value", values[i]);
                    else
                        targetel.setAttribute("value", "")
                } catch (e) {}
            else if (values[i] != null) {
                var hiddenInput = newHiddenInputElement(names[i], values[i]);
                inputsToAppend[inputsToAppendLength++] = hiddenInput
            }
        }
        if (inputsToAppendLength > 0)
            for (var i = 0, l = inputsToAppend.length; i < l; i++)
                form.appendChild(inputsToAppend[i])
    } else
        alert("Implementation ERROR: invalid form")
}
function setFormAttributeDataValues(tableid, formDataArray, attrValuesArray, inputNames, inputValues) {
    var inputNamesLength = inputNames.length;
    var inputValuesLength = inputValues.length;
    var id_s = jstables.jstc.JSTABLE_ID_SEPARATOR;
    if (tableid == null)
        tableid = "dummyTable";
    for (var j = 0, l = formDataArray.length; j < l; j++) {
        var values = attrValuesArray[j];
        inputNames[inputNamesLength++] = tableid + id_s + formDataArray[j];
        inputValues[inputValuesLength++] = values.join("&")
    }
}
function appendTaskRequiredInputFields(formEl, tableid, formDataAttributesArray, submitPropKey, objsToSubmit, inputNames, inputValues) {
    if (inputNames == null || inputValues == null) {
        inputNames = new Array;
        inputValues = new Array
    }
    var id_s = jstables.jstc.JSTABLE_ID_SEPARATOR;
    var a_s = jstables.jstc.JSTABLE_ATTR_SEPARATOR;
    var inputNamesLength = inputNames.length;
    var inputValuesLength = inputValues.length;
    if (submitPropKey == null || submitPropKey == "")
        submitPropKey = "objOID";
    if (tableid == null)
        tableid = "dummyTable";
    inputNames[inputNamesLength++] = tableid + id_s + "idkey";
    inputValues[inputValuesLength++] = submitPropKey;
    inputNames[inputNamesLength++] = tableid + id_s + submitPropKey;
    inputValues[inputValuesLength++] = objsToSubmit;
    inputNames[inputNamesLength++] = "JSTableId";
    inputValues[inputValuesLength++] = tableid;
    var formDataAttributes = formDataAttributesArray.join(a_s);
    inputNames[inputNamesLength++] = tableid + id_s + "formDataAttributes";
    inputValues[inputValuesLength++] = formDataAttributes;
    appendFormHiddenInputs(formEl, inputNames, inputValues);
    return objsToSubmit
}
function submitTableFromForm(formEl, tableid, rowsToSubmit, url, extraFormData, useIFrame, xml) {
    var td = PTC.jst.getTableDescriptor(tableid);
    if (xml)
        submitJSTableFormXML(formEl, td, rowsToSubmit, url, extraFormData);
    else
        submitJSTableForm(formEl, td, rowsToSubmit, url, extraFormData, useIFrame)
}
function submitTableForm(tableid, rowsToSubmit, url, extraFormData, useIFrame, xml) {
    var td = PTC.jst.getTableDescriptor(tableid);
    if (td == null) {
        alert("Table " + tableid + " does not exist in the page");
        return
    }
    var formEl = document.forms[td.formElName];
    if (xml)
        submitJSTableFormXML(formEl, td, rowsToSubmit, url, extraFormData);
    else
        submitJSTableForm(formEl, td, rowsToSubmit, url, extraFormData, useIFrame)
}
function submitJSTableForm(formEl, td, rowsToSubmit, url, extraFormData, useIFrame, checkIFrameReturn, checkIFrameReturnErrorMsg) {
    copyJSTableDataToForm(formEl, td, rowsToSubmit);
    if (extraFormData != null)
        extraFormData(td, formEl);
    submitJSTableFormThroughIFrame(formEl, url, useIFrame, checkIFrameReturn, checkIFrameReturnErrorMsg)
}
function jstSuspendEventsTask(config) {
    var suspendEventTbls = new Array;
    var j = 0;
    if (config && config.tables)
        for (var i = 0; i < config.tables.length; i++)
            if (PTC.jst.suspendDataStoreEvents(config.tables[i].tdesc.id))
                suspendEventTbls[j++] = config.tables[i].tdesc.id;
    return suspendEventTbls
}
function jstResumeEventsTask(suspendEventTbls) {
    if (suspendEventTbls)
        for (var j = 0; j < suspendEventTbls.length; j++)
            PTC.jst.resumeDataStoreEvents(suspendEventTbls[j], false)
}
function submitJSTableFormM(config, url, extraFormData, useIFrame, checkIFrameReturn, checkIFrameReturnErrorMsg) {
    var suspendEventTbls = jstSuspendEventsTask(config);
    copyJSTableDataToFormM(config);
    if (extraFormData != null)
        extraFormData(config.tables[0].tdesc, config.f);
    jstResumeEventsTask(suspendEventTbls);
    submitJSTableFormThroughIFrame(config.f, url, useIFrame, checkIFrameReturn, checkIFrameReturnErrorMsg)
}
function submitJSTableFormThroughIFrame(formEl, url, useIFrame, checkIFrameReturn, checkIFrameReturnErrorMsg) {
    if (url != null) {
        jstformuLog.debug("submitJSTableFormThroughIFrame: form post action url: ", url);
        formEl.setAttribute("action", url)
    }
    var tempTarget = formEl.target;
    var iframe = null;
    if (useIFrame) {
        var iframename = "IncrementalDataIFrame";
        iframe = document.getElementById(iframename);
        if (iframe === null) {
            jstformuLog.debug("submitJSTableFormThroughIFrame: IncrementalDataIFrame iframe not found? Creating it dynamically instead.");
            iframe = PTC.htmlcomp.createIncrementalDataIFrame()
        }
        if (iframe != null)
            formEl.setAttribute("target", "IncrementalDataIFrame");
        else
            jstformuLog.error("submitJSTableFormThroughIFrame: IncrementalDataIFrame not present in action page? submitJSTableFormThroughIFrame not completed.")
    } else {
        if (formEl["target"] === "IncrementalDataIFrame")
            formEl.setAttribute("target", "_parent");
        if (PTC.lightbox.isLightbox(self) && PTC.lightbox.isActionRenderedAsLightbox({
            actionURL: url
        })) {
            jstformuLog.debug("submitJSTableFormThroughIFrame: rendering ", url, " as lightbox");
            var formName = $(formEl).readAttribute("name");
            jstformuLog.debug("submitJSTableFormThroughIFrame formName: ", formName);
            var lbResult = PTC.lightbox.renderFormActionAsLightbox({
                form: formEl
            });
            if (lbResult.target)
                formEl.setAttribute("target", lbResult.target);
            else
                jstformuLog.warn("submitJSTableFormThroughIFrame: form target not found in lbResult?")
        }
    }
    if (useIFrame && iframe != null) {
        var showMainDivPageAttr = formEl["iFrameShowMainDivPage"];
        var hideMainDivPage = true;
        if (showMainDivPageAttr != null)
            if (showMainDivPageAttr.value == "true") {
                jstformuLog.debug("Not masking main div page since iFrameShowMainDivPage param is true");
                hideMainDivPage = false
            }
        if (hideMainDivPage)
            showMainDivPage(false);
        if (checkIFrameReturn)
            startIFrameChecker("IncrementalDataIFrame", checkIFrameReturnErrorMsg)
    }
    if (typeof sendLogInfoToServer != "undefined")
        sendLogInfoToServer();
    formEl.submit();
    if (tempTarget)
        formEl.setAttribute("target", tempTarget)
}
function submitJSTableFormXML(formEl, td, rowsToSubmit, url, extraFormData) {
    var suspendEventTbls = jstSuspendEventsTask(config);
    copyJSTableDataToForm(formEl, td, rowsToSubmit);
    if (extraFormData != null)
        extraFormData(td, formEl);
    jstResumeEventsTask(suspendEventTbls);
    submitJSTableFormXMLHTTPRequest(formEl, url)
}
function submitJSTableFormXMLHTTPRequest(formEl, url, params, globalEval) {
    var paramsf = null;
    if (formEl)
        var paramsf = Form.serialize(formEl, {
            hash: true,
            submit: true
        });
    else if (params)
        paramsf = Ext.apply({}, params);
    else
        return;
    paramsf.jstxmlhttpr = "T";
    var options = {
        method: "post",
        parameters: paramsf,
        onSuccess: function(transport) {
            var response = transport.responseText;
            if (response.length > 0)
                if (globalEval === true)
                    if (Ext.isIE)
                        var values = response.extractScripts().map(function(script) {
                            return window.execScript(script)
                        });
                    else
                        var values = response.extractScripts().map(function(script) {
                            return eval.call(this, script)
                        });
                else
                    var values = response.evalScripts();
            var something = 1
        }
    };
    requestHandler.doRequest(url, options)
}
function copyFromTableIdToForm(formEl, tableid, rowsToSubmit) {
    return jstformu.copyFromTableIdToForm(formEl, tableid, rowsToSubmit)
}
jstformu.copyFromTableIdToForm = function(formEl, tableid, rowsToSubmit) {
    var td = null;
    if (PTC.jst.extu.isExtTable(tableid))
        td = PTC.jst.extu.getTableDescriptor(tableid);
    else
        td = jstables[tableid];
    if (td == null) {
        alert("Table " + tableid + " does not exist in the page");
        return
    }
    return copyJSTableDataToForm(formEl, td, rowsToSubmit)
}
;
function copyJSTableDataToForm(formEl, td, rowsToSubmit) {
    var json = {
        f: formEl,
        tsid: null,
        tables: []
    };
    if (td) {
        json.tsid = td.id;
        json.tables[0] = {
            tdesc: td,
            xfunc: rowsToSubmit
        }
    }
    copyJSTableDataToFormM(json)
}
function copyJSTableDataToFormM(config) {
    var getTDesc = function(tbl) {
        if (tbl.hasOwnProperty("tdesc"))
            return tbl.tdesc;
        return null
    };
    if (typeof startRecordPerfTime !== "undefined")
        startRecordPerfTime("jstable.js - copyJSTableDataToForm");
    var id_s = jstables.jstc.JSTABLE_ID_SEPARATOR;
    var v_s = jstables.jstc.JSTABLE_VALUE_SEPARATOR;
    var formEl = config.f;
    var tableid = config.tsid;
    var tables = config.tables;
    if (tables.length == 0)
        return;
    if (tables.length == 1) {
        var td = getTDesc(config.tables[0]);
        var tableform = document[td.formElName];
        var isNotTableFormEl = false;
        var formname = formEl.name;
        if (td.formElName != formname)
            isNotTableFormEl = true
    } else
        isNotTableFormEl = false;
    var foundObjsToSubmit = false;
    var appendFields = new Array;
    var createFields = new Array;
    var copyFields = new Array;
    var attr_values = new Array;
    var minimumFormEls = true;
    var sendExclusionStates = true;
    var excluded_ids = new Array;
    var sys_excluded_ids = new Array;
    var include_sys_ex = true;
    var slSet = null;
    for (var ii = 0; ii < tables.length; ii++) {
        var tbl = tables[ii];
        var td = getTDesc(tbl);
        if (td.hasOwnProperty("include_sys_ex"))
            include_sys_ex = td["include_sys_ex"];
        var slkey = PTC.jst.sl.SL_TABLE_FORM_KEYS;
        if (td[slkey] && td[slkey] !== "") {
            var sla = td[slkey].split(jstables.jstc.JSTABLE_ATTR_SEPARATOR);
            if (sla && sla.length > 0) {
                if (!slSet)
                    slSet = new Set;
                slSet.addAll(sla)
            }
        }
        if (td.formDataAttributes != null) {
            var fields = td.formDataAttributes.split(jstables.jstc.JSTABLE_ATTR_SEPARATOR);
            for (var fi = 0; fi < fields.length; fi++)
                appendFields.push(fields[fi])
        }
    }
    for (var ai = 0; ai < appendFields.length; ai++)
        attr_values[ai] = [];
    var objsToSubmit = "";
    var objsToSubmitArray = new Array;
    var inputNames = new Array;
    var inputValues = new Array;
    var inputNamesLength = 0;
    var inputValuesLength = 0;
    for (var ii = 0; ii < tables.length; ii++) {
        var tbl = tables[ii];
        var td = getTDesc(tbl);
        var rowsToSubmit = tbl.xfunc;
        if (td == null)
            continue;
        var submitPropKey = td.submitPropKey;
        var dataRows;
        if (!PTC.jst.extu.isExtTable(td.id))
            dataRows = getRowDataForJSTable(td.id);
        else {
            var rowsToGet = "s";
            if (config.hasOwnProperty("validRows")) {
                rowsToGet = config["validRows"];
                if (rowsToGet == null)
                    rowsToGet = "s"
            }
            if (rowsToGet === "a")
                dataRows = PTC.jst.extu.getAllRows(td.id);
            else if (rowsToGet === "v")
                dataRows = PTC.jst.extu.getVisibleRows(td.id);
            else
                dataRows = PTC.jst.extu.getRows(td.id)
        }
        for (var i = 0, l = dataRows.length; i < l; i++) {
            var item = dataRows[i];
            var objId = item.getAttr(submitPropKey);
            if (sendExclusionStates)
                if (include_sys_ex && item.isSystemExcluded())
                    sys_excluded_ids.push(objId);
                else if (item.isExcludedNotSysExcluded())
                    excluded_ids.push(objId);
            if (rowsToSubmit(item)) {
                objsToSubmitArray.push(objId);
                if (minimumFormEls)
                    for (var j = 0; j < appendFields.length; j++) {
                        var appendField = appendFields[j];
                        var isSLField = slSet && slSet.contains(appendField);
                        var fieldValue = getFieldSubmitValue(appendField, isSLField, item);
                        var arr = attr_values[j];
                        arr.push(fieldValue)
                    }
                else {
                    for (var j = 0, l1 = createFields.length; j < l1; j++) {
                        var propkey = createFields[j];
                        inputNames[inputNamesLength++] = getSubmitFormId(tableid, propkey, objId);
                        inputValues[inputValuesLength++] = item.getAttr(propkey)
                    }
                    for (var j = 0, l2 = copyFields.length; j < l2; j++) {
                        var propkey = copyFields[j];
                        var elemid = getSubmitFormId(tableid, propkey, objId);
                        var copyelem = tableform[elemid];
                        if (copyelem != null) {
                            if (isNotTableFormEl) {
                                inputNames[inputNamesLength++] = elemid;
                                inputValues[inputValuesLength++] = copyelem.getAttribute("value")
                            }
                        } else {
                            var value = item.getAttr(propkey);
                            if (value != null) {
                                inputNames[inputNamesLength++] = elemid;
                                inputValues[inputValuesLength++] = value
                            }
                        }
                    }
                }
            }
        }
    }
    if (sendExclusionStates) {
        var excludeIds = "JSTable" + id_s + "Wizard" + id_s + "EX_IDS";
        var excludeidsEl = document.getElementById(excludeIds);
        var newvals = new Array;
        newvals.push(tableid);
        if (excludeidsEl != null) {
            var value_excludeidsEl = excludeidsEl.getAttribute("value");
            if (value_excludeidsEl != null && value_excludeidsEl.length > 0) {
                var t_ids = value_excludeidsEl.split(v_s);
                for (var z = 0, zlen = value_excludeidsEl.length; z < zlen; z++) {
                    var z_tableid = t_ids[z];
                    if (z_tableid != tableid) {
                        newvals.push(z_tableid);
                        var zkey = "Wizard" + id_s + z_tableid + id_s + "excluded";
                        var z_el = document.getElementById(zkey);
                        if (z_el != null) {
                            inputNames[inputNamesLength++] = zkey;
                            inputValues[inputValuesLength++] = z_el.getAttribute("value")
                        }
                        zkey = "Wizard" + id_s + z_tableid + id_s + "system_excluded";
                        z_el = document.getElementById(zkey);
                        if (z_el != null) {
                            inputNames[inputNamesLength++] = zkey;
                            inputValues[inputValuesLength++] = z_el.getAttribute("value")
                        }
                    }
                }
            }
        }
        inputNames[inputNamesLength++] = excludeIds;
        inputValues[inputValuesLength++] = newvals.join(v_s);
        if (excluded_ids.length > 0) {
            inputNames[inputNamesLength++] = "Wizard" + id_s + tableid + id_s + "excluded";
            inputValues[inputValuesLength++] = excluded_ids.join(v_s)
        }
        if (sys_excluded_ids.length > 0) {
            inputNames[inputNamesLength++] = "Wizard" + id_s + tableid + id_s + "system_excluded";
            inputValues[inputValuesLength++] = sys_excluded_ids.join(v_s)
        }
    }
    if (minimumFormEls) {
        setFormAttributeDataValues(tableid, appendFields, attr_values, inputNames, inputValues);
        inputNamesLength = inputNames.length;
        inputValuesLength = inputValues.length
    }
    objsToSubmit = objsToSubmitArray.join(v_s);
    if (slSet) {
        var sllist = slSet.keySet();
        if (sllist && sllist.length > 0) {
            inputNames[inputNamesLength++] = tableid + id_s + slkey;
            inputValues[inputValuesLength++] = sllist.join(v_s)
        }
    }
    objsToSubmit = appendTaskRequiredInputFields(formEl, tableid, appendFields, submitPropKey, objsToSubmit, inputNames, inputValues);
    if (typeof endRecordPerfTime !== "undefined")
        endRecordPerfTime("jstable.js - copyJSTableDataToForm");
    return objsToSubmit
}
function getFieldSubmitValue(appendField, isSLField, item) {
    var fieldValue = null;
    var value = null;
    if (isSLField) {
        var valueO = item.getAttrModified(appendField);
        if (valueO && valueO.m)
            value = valueO.v
    } else
        value = item.getAttr(appendField);
    if (typeof value === "string" && value == "")
        if (isSLField)
            fieldValue = "_ptc.com_blank_custom_sl_value_";
        else
            fieldValue = "null";
    else if (typeof value === "number" || typeof value === "boolean")
        fieldValue = value;
    else if (value == null || typeof value === "object" && value.constructor == Array && value.length == 0)
        fieldValue = "null";
    else
        fieldValue = encodeURIComponent(value);
    return fieldValue
}
function submitJSTableTask(tableid, rowsToSubmit, taskid, successFuncName, extraFormDataFunc, taskSubmitHelperId) {
    jstformuLog.trace("Entered submitJSTableTask");
    var td = PTC.jst.getTableDescriptor(tableid);
    if (td == null) {
        jstformuLog.warn("submitJSTableTask - Table with id ", tableid, " does not exist in the page");
        return
    }
    var config = {
        f: document.forms[td.formElName],
        tsid: td.id,
        tables: [{
            tdesc: td,
            xfunc: rowsToSubmit
        }]
    };
    submitJSTableTaskM(config, taskid, successFuncName, extraFormDataFunc, taskSubmitHelperId)
}
function submitJSTableTaskM(config, taskid, successFuncName, extraFormDataFunc, taskSubmitHelperId) {
    var formEl = config.f;
    appendFormHiddenInput(formEl, "taskid", taskid);
    appendFormHiddenInput(formEl, "js_succeed_function", successFuncName);
    if (typeof csrf_nonce !== "undefined" && csrf_nonce)
        appendFormHiddenInput(formEl, "CSRF_NONCE", csrf_nonce);
    if (taskSubmitHelperId != null)
        appendFormHiddenInput(formEl, "task_submit_helper", taskSubmitHelperId);
    var a_start = "";
    var a_end = "";
    if (typeof CONSOLE_URL !== "undefined") {
        a_start = '<A href="' + CONSOLE_URL + '">';
        a_end = "</A>"
    }
    var iframe_rep_error_msg = "ATTENTION: The communication request to the server failed";
    if (typeof TASK_EXECUTION_COMMUNICATION_ERROR !== "undefined") {
        iframe_rep_error_msg = TASK_EXECUTION_COMMUNICATION_ERROR.replace("{0}", a_start);
        iframe_rep_error_msg = iframe_rep_error_msg.replace("{1}", a_end)
    }
    submitJSTableFormM(config, null, extraFormDataFunc, true, true, iframe_rep_error_msg)
}
function JCASubmitItArguments() {}
JCASubmitItArguments.prototype = {
    windowName: "",
    url: "",
    params0: "",
    params1: "",
    params2: "",
    params3: "",
    params4: "",
    params5: "",
    params6: "",
    params7: "",
    params8: "",
    params9: "",
    params10: "",
    params11: "",
    params12: "portlet",
    params13: "poppedup",
    params14: "",
    params15: "",
    params16: "",
    params17: "",
    compContext: "",
    elemAddress: "none",
    actionClass: "",
    actionMethod: "",
    moreInfo: "",
    alertMessage: "",
    noneMessage: "",
    isDCA: false,
    shortCut: "",
    isAjaxEnabled: "page",
    ajaxClass: "",
    isSelectRequired: false,
    tableID: null,
    jstPopupAction: function() {
        popupAction(this.windowName, this.url, this.params0, this.params1, this.params2, this.params3, this.params4, this.params5, this.params6, this.params7, this.params8, this.params9, this.params10, this.params11, this.params12, this.params13, this.params14, this.params15, this.params16, this.params17, this.compContext, this.elemAddress, this.actionClass, this.actionMethod, this.moreInfo, this.alertMessage, this.noneMessage, this.isDCA, this.shortCut, this.isAjaxEnabled, this.ajaxClass, this.isSelectRequired, this.tableID)
    },
    jstSubmitIt: function() {}
};
function jstExportTable(tableId, action, actionClass, actionMethod, url) {
    var p = new JCASubmitItArguments;
    p.tableID = tableId;
    p.windowName = action;
    p.url = url;
    p.moreInfo = "height=300,width=600";
    p.actionClass = actionClass;
    p.actionMethod = actionMethod;
    p.jstPopupAction()
}
Ext.ns("Ext.htmlcomp.plugins");
Ext.htmlcomp.plugins.DelayedAttributesHandler = Ext.extend(Object, {
    constructor: function(config) {
        config = config || {};
        Ext.apply(this, config)
    },
    init: function(grid) {
        var rowStore = grid.store;
        var jcaTableConfig = grid.jcaTableConfig;
        rowStore.on("load", function(store, records, options) {
            if (jcaTableConfig.jsttd.hasOwnProperty("delayedAttributesDescriptor") && jcaTableConfig.jsttd.delayedAttributesDescriptor != null)
                startGetJSDA(jcaTableConfig, store, records, options)
        })
    }
});
Ext.preg("delayedAttributesHandler", Ext.htmlcomp.plugins.DelayedAttributesHandler);
if (typeof PTC.jst === "undefined") {
    PTC.jst = {};
    PTC.jst.log = log4javascript.getLogger("PTC.jst")
}
if (typeof PTC.jst.enumdata === "undefined")
    PTC.jst.enumdata = {};
Ext.apply(PTC.jst, new Ext.util.Observable);
PTC.jst.extu = {
    u: {
        getT: function(tableId) {
            var tmp = false;
            var ext = false;
            var table = null;
            table = tableUtils.getTable(tableId);
            if (table === null) {
                var jcaconfig = PTC.jst.extu.getDeferredConfig(tableId);
                if (jcaconfig === null)
                    if (PTC.ExtJSONTableConfig && PTC.ExtJSONTableConfig.tableID === tableId)
                        jcaconfig = PTC.ExtJSONTableConfig;
                if (jcaconfig) {
                    table = {
                        jcaTableConfig: jcaconfig
                    };
                    tmp = true
                }
            }
            ext = this.isExt(table);
            return {
                istmp: tmp,
                tbl: table,
                isext: ext
            }
        },
        getTPanel: function(tableId) {},
        isExt: function(table) {
            return table !== null && table.jcaTableConfig !== null && table.jcaTableConfig.jsttd !== null
        },
        getTC: function(table) {
            if (table && table.jcaTableConfig && table.jcaTableConfig.jsttd)
                return table.jcaTableConfig.jsttd;
            return null
        },
        getJCATC: function(table) {
            if (table && table.jcaTableConfig)
                return table.jcaTableConfig;
            return null
        },
        getStoreItems: function(table, all) {
            if (all && table.store.snapshot)
                return table.store.snapshot.items;
            return table.store.data.items
        },
        getInitialItems: function(table) {
            return table.jcaTableConfig.initialRows
        },
        setInitialItems: function(table, items) {
            table.jcaTableConfig.initialRows = items
        },
        getInitialRowWrappers: function(table) {
            var l_row_data = [];
            var items = this.getInitialItems(table);
            if (items && items.length > 0)
                for (var i = 0, j = items.length; i < j; i++)
                    l_row_data[i] = new JSTInitData(items[i]);
            return l_row_data
        },
        getRecordWrappersFN: function(table, fn, records, all, tree) {
            var l_row_data = [];
            if (records)
                var items = records;
            else
                items = this.getStoreItems(table, all);
            if (items && items.length > 0) {
                var recdisp = table.jstdisplays;
                if (tree)
                    recdisp = false;
                if (recdisp)
                    var treev = PTC.jst.tree.c.isDisplayVisible(table.id);
                for (var i = 0, j = items.length; i < j; i++) {
                    var item = items[i];
                    var addR = true;
                    if (fn)
                        addR = fn(item, table);
                    if (addR)
                        if (recdisp)
                            l_row_data.push(new JSTRecDisp(item,table,treev));
                        else
                            l_row_data.push(new JSTRec(item,table))
                }
            }
            return l_row_data
        },
        getRecordWrapper: function(table, id) {
            var r = table.store.getById(id);
            if (r) {
                if (table.jstdisplays)
                    return new JSTRecDisp(r,table,PTC.jst.tree.c.isDisplayVisible(r.store.jsca_table.jcaTableConfig.tableID));
                return new JSTRec(r,table)
            }
            return null
        },
        rwc: new Hash,
        clearRWC: function(tid) {
            this.rwc.unset(tid);
            this.rwc.unset(tid + "_xref")
        },
        getRecordWrappers: function(table) {
            var r = this.rwc.get(table.id);
            if (!r) {
                r = this.getRecordWrappersFN(table, null, null, false);
                this.rwc.set(table.id, r)
            }
            return r
        },
        getSelectedRows: function(table) {
            var fn = function(i, t) {
                if (t) {
                    var sm = t.getSelectionModel();
                    if (sm)
                        return sm.isIdSelected(i.id)
                }
                return false
            };
            return this.getRecordWrappersFN(table, fn, null, false)
        },
        getXRefInfoI: function(table) {
            var xrefid = table.id + "_xref";
            var x = this.rwc.get(xrefid);
            if (!x) {
                x = {};
                x.rowData = this.getRecordWrappers(table);
                x.ptoc = createParentToChildMap(x.rowData);
                x.oidmap = getOIDMapForJSTable(table.id);
                this.rwc.set(xrefid, x)
            }
            return x
        }
    },
    swapColumns: function(table, altc) {
        var config = table.jcaTableConfig;
        config.currentColumnModel.gridColumnModel = altc;
        if (!altc.tvupdated) {
            this.updateJCATableConfigurationI(config);
            altc.tvupdated = true
        }
        var tableConfigs = [];
        tableConfigs[config.tableID] = config;
        PTC.jst.extu.getAttrInfos(tableConfigs);
        var swcols = function(table) {
            var config = table.jcaTableConfig;
            PTC.jca.table._initializeColumnHeaderLabels(config.currentColumnModel.gridColumnModel);
            var newColModel = this._createColumnModel(config, table.selModel);
            var oldColModel = this.gridPanel.getColumnModel();
            oldColModel.setConfig(newColModel.config, false)
        };
        var wTable = Ext.getCmp(table.id + "_WTablePanel");
        if (config.tree) {
            var tci = altc.treeColumnI;
            if (config.selectable)
                tci--;
            config.treeColumn = config.currentColumnModel.gridColumnModel[tci].id;
            wTable.gridPanel.master_column_id = config.treeColumn
        }
        if (wTable) {
            swcols = swcols.createDelegate(wTable);
            swcols(table)
        }
    },
    updateCachedColWidths: function(t) {
        if (t) {
            var colModel = t.getColumnModel();
            if (colModel.config)
                for (var i = 0; i < colModel.config.length; i++) {
                    var c = colModel.config[i];
                    if (c.jsca_col)
                        c.jsca_col.width = c.width
                }
        }
    },
    clearCachedColWidths: function(t) {
        if (t) {
            var colModel = t.getColumnModel();
            if (colModel.config)
                for (var i = 0; i < colModel.config.length; i++) {
                    var c = colModel.config[i];
                    if (c.jsca_col)
                        delete c.jsca_col
                }
        }
    },
    getActiveFilter: function(tableId) {
        var twrap = this.u.getT(tableId);
        if (twrap.isext) {
            var jsttd = twrap.tbl.jcaTableConfig.jsttd;
            if (jsttd && jsttd.active_filter && jsttd.filters)
                return jsttd.filters[jsttd.active_filter]
        }
        return null
    },
    getFilterExpr: function(tableId) {
        var twrap = this.u.getT(tableId);
        if (twrap.isext)
            return twrap.tbl.jcaTableConfig.filterExpr;
        return null
    },
    getJSTTDAttr: function(tableId, key) {
        var jsttd = this.u.getTC(tableId);
        return jsttd[key]
    },
    saveForDeferredRender: function(extTableConfig) {
        if (!this.savedConfigs)
            this.savedConfigs = {};
        this.savedConfigs[extTableConfig.tableID] = extTableConfig
    },
    getDeferredConfig: function(tableId) {
        if (this.savedConfigs)
            return this.savedConfigs[tableId];
        return null
    },
    getDeferredConfigs: function() {
        if (this.savedConfigs)
            return this.savedConfigs;
        return {}
    },
    renderTable: function(tableId) {
        if (tableId && this.savedConfigs) {
            var extTableConfig = this.savedConfigs[tableId];
            if (extTableConfig && !extTableConfig.jsttd.hasOwnProperty("alreadyRendering")) {
                extTableConfig.jsttd.alreadyRendering = true;
                this.updateJCATableConfiguration(extTableConfig);
                PTC.jst.sl.repairSLAttrs(extTableConfig.jsttd, extTableConfig.initialRows);
                PTC.jca.renderTable(extTableConfig);
                PTC.onReady(function() {
                    jstExtPostProcessing();
                    PTC.jst.fireEvent("afterrender", tableId)
                })
            }
        }
    },
    renderTableCFG: function(config) {
        PTC.jca.renderTable(config);
        PTC.jst.postTableBehaviorD(tableUtils.getTable(config.tableID));
        PTC.jst.fireEvent("afterrender", config.tableID)
    },
    registerSelectionListeners: function(exttbl) {
        var l = exttbl.jcaTableConfig.jsttd.sellisteners;
        if (l)
            PTC.jst.addSelectionListenerI(exttbl.jcaTableConfig.tableID)
    },
    renderAllTables: function() {
        if (this.savedConfigs) {
            var ids = [];
            this.getAttrInfos(this.savedConfigs);
            for (var tid in this.savedConfigs)
                if (this.savedConfigs.hasOwnProperty(tid))
                    ids.push(tid);
            for (var i = 0, l = ids.length; i < l; i++)
                this.renderTable(ids[i])
        }
    },
    getAttrInfos: function(tablesConfig) {
        if (typeof AttributeInformationBuilder !== "undefined") {
            var attributeInformationBuilder = new AttributeInformationBuilder;
            attributeInformationBuilder.retriveAttributeInformations(tablesConfig)
        }
    },
    setJSTAttrRFuncs: function(extTableConfig) {
        var setAttrR = function(column, isSecure) {
            var rfunc = null;
            var attrname = column.id;
            if (isSecure === true) {
                column.renderer = renderTDHidden;
                return
            }
            if (typeof column.jscaRenderer === "function")
                return;
            rfunc = js_renderers.td[attrname];
            if (typeof rfunc === "function") {
                column.jscaRenderer = rfunc;
                return
            }
            column.jscaRenderer = js_renderers.td.defaultRenderer;
            return
        };
        if (extTableConfig) {
            var jsttd = extTableConfig.jsttd, secureAttribs;
            if (jsttd && jsttd.secureAttributes)
                secureAttribs = jsttd.secureAttributes.split(":");
            var columns = extTableConfig.currentColumnModel.gridColumnModel;
            for (var i = 0; i < columns.length; i++) {
                var col = columns[i];
                var isSecure = secureAttribs && secureAttribs.indexOf(col.id) !== -1 ? true : false;
                setAttrR(col, isSecure)
            }
        }
    },
    replaceObjActionsColumn: function(extTableConfig) {
        var getDefaultAColumn = function(akey, label, tooltip) {
            return {
                id: akey,
                displayHeaderLabel: false,
                hidden: false,
                sortable: true,
                width: 24,
                jscaRenderer: null,
                resizable: false,
                dataIndex: akey,
                origId: akey,
                renderer: PTC.jca.jscaCellRenderer,
                header: label,
                tooltip: tooltip,
                hideable: false
            }
        };
        var setColumnRenderer = function(col) {
            if (!js_renderers.td[col.id])
                col.jscaRenderer = PTC.jst.extu.renderAction
        };
        var columns = extTableConfig.currentColumnModel.gridColumnModel;
        var i, j, location = -1;
        for (i = 0,
        j = columns.length; i < j; i++)
            if (columns[i].id === "objActions") {
                location = i;
                break
            }
        if (location < 0)
            return;
        var actions = getTableEnumDescriptor(extTableConfig.jsttd, "objActions");
        if (actions && actions.max_visible_actions > 0) {
            var actionkeys = actions.alist;
            var actions_rendered = 0;
            var rcolumns = new Array(actions.max_visible_actions);
            for (i = 0,
            l = actionkeys.length; i < l; i++) {
                var akey = actionkeys[i];
                var actionprops = actions[akey];
                var col = getDefaultAColumn(akey, actionprops.label, actionprops.tooltip);
                setColumnRenderer(col);
                if (extTableConfig.jsttd) {
                    if (!extTableConfig.jsttd.actions)
                        extTableConfig.jsttd.actions = {};
                    extTableConfig.jsttd.actions[akey] = actionprops
                }
                col.actionsprops = actionprops;
                rcolumns[i] = col
            }
            columns.splice(location, 1, rcolumns[0]);
            for (i = 1,
            j = rcolumns.length; i < j; i++)
                columns.splice(location + i, 0, rcolumns[i])
        } else
            columns.splice(location, 1)
    },
    renderAction: function(td, col, row) {
        var akey = col.id;
        var actions = td.initialConfig.jcaTableConfig.jsttd.actions;
        var actionprops = actions[akey];
        if (actionprops.frequent) {
            var rowprops = row.item[akey];
            if (rowprops && rowprops.enabled) {
                var onClick = null;
                if (rowprops.hasOwnProperty("onClick"))
                    onClick = rowprops.onClick;
                return renderAnchorValue(td, akey, row.item, jstables.jstc.JSTABLE_TRLID_PROP, rowprops.href, null, actionprops.image, actionprops.tooltip, onClick, rowprops.target)
            }
        }
        return ""
    },
    replaceObjActionsColumnMin: function(extTableConfig) {
        var colid = "objActions";
        var getDefaultAColumn = function(akey, refcol) {
            return {
                id: akey,
                displayHeaderLabel: false,
                hidden: false,
                sortable: refcol.sortable,
                width: 24,
                jscaRenderer: null,
                resizable: false,
                dataIndex: akey,
                origId: akey,
                renderer: PTC.jca.jscaCellRenderer,
                header: refcol.header,
                tooltip: refcol.tooltip,
                hideable: false
            }
        };
        var setColumnRenderer = function(col) {
            if (!js_renderers.td[col.id])
                col.jscaRenderer = PTC.jst.extu.renderActionMin
        };
        var columns = extTableConfig.currentColumnModel.gridColumnModel;
        var sfields = extTableConfig.currentColumnModel.storeFields;
        var location = -1;
        var column = null;
        for (var i = 0, j = columns.length; i < j; i++)
            if (columns[i].id === colid) {
                column = columns[i];
                location = i;
                break
            }
        if (location < 0)
            return;
        var actions = getTableEnumDescriptor(extTableConfig.jsttd, colid);
        var jsttd = extTableConfig.jsttd;
        jsttd.ractions = actions;
        if (actions) {
            columns[location].jscaRenderer = PTC.jst.extu.renderActionMin;
            columns[location].jscaRenderer.exportRenderer = function(table, column, row) {
                var cellValue = PTC.jst.extu.renderActionMin(table, column, getExportRow(row));
                return getImageFromCellValue(cellValue)
            }
        } else
            columns.splice(location, 1)
    },
    renderActionMin: function(td, col, row) {
        var res = "";
        var actions = td.initialConfig.jcaTableConfig.jsttd.ractions;
        if (actions) {
            var actionkeys = actions.alist;
            var l = actionkeys.length;
            for (var i = 0; i < l; i++) {
                var akey = actionkeys[i];
                var actionprops = actions[akey];
                if (actionprops.frequent) {
                    var rowprops = row.item[akey];
                    if (rowprops && rowprops.enabled) {
                        var onClick = null;
                        if (rowprops.hasOwnProperty("onClick"))
                            onClick = rowprops.onClick;
                        res += renderAnchorValue(td, akey, row.item, jstables.jstc.JSTABLE_TRLID_PROP, rowprops.href, null, actionprops.image, actionprops.tooltip, onClick, rowprops.target)
                    }
                }
            }
        }
        return res
    },
    expandClientSideColumnGroups: function(extTableConfig) {
        var createColumn = function(col) {
            var ncol = {
                displayHeaderLabel: true,
                header: "",
                hidden: false,
                modifiable: false,
                resizable: true,
                sortable: true,
                tooltip: "",
                width: 40,
                renderer: PTC.jca.jscaCellRenderer
            };
            if (col.hasOwnProperty("id")) {
                ncol.id = col.id;
                ncol.dataIndex = ncol.id;
                ncol.origId = ncol.id
            }
            if (col.hasOwnProperty("label"))
                ncol.header = col.label;
            if (col.hasOwnProperty("tooltip"))
                ncol.tooltip = col.tooltip;
            else
                ncol.tooltip = ncol.header;
            if (col.hasOwnProperty("attrRenderer"))
                ncol.jscaRenderer = col.attrRenderer;
            if (col.hasOwnProperty("modifiable"))
                ncol.modifiable = col.modifiable;
            if (col.hasOwnProperty("sortable"))
                ncol.sortable = col.sortable;
            if (!col.hasOwnProperty("rt"))
                ncol["rt"] = "s";
            return ncol
        };
        var in_columns = extTableConfig.currentColumnModel.gridColumnModel;
        var clen = in_columns.length - 1;
        for (var jj = clen; jj > -1; jj--) {
            var column = in_columns[jj];
            if (column.hasOwnProperty("jsfunc")) {
                var jsfunc = column["jsfunc"];
                var newcols = null;
                var evalstr = "newcols = " + jsfunc + "(column)";
                try {
                    eval(evalstr)
                } catch (e) {
                    newcols = null
                }
                if (newcols && newcols.length > 0) {
                    if (newcols instanceof Array && newcols.length > 0) {
                        in_columns.splice(jj, 1, createColumn(newcols[0]));
                        for (var kk = 1, l = newcols.length; kk < l; kk++)
                            in_columns.splice(jj + kk, 0, createColumn(newcols[kk]))
                    }
                } else
                    in_columns.splice(jj, 1)
            }
        }
    },
    saveCopy: function(cfg) {
        var displays = false;
        if (cfg.jstfilters)
            displays = "displays" === cfg.jstfilters.actionID;
        if (displays) {
            if (!this.savedCopies)
                this.savedCopies = {};
            var newcfg = CFGJCAClone(cfg);
            if (newcfg.jsttd)
                delete newcfg.jsttd.dataloaded;
            newcfg.tree = true;
            newcfg.findInTableMode = FindInTableMode.CLIENT_ONLY;
            PTC.jst.tree.setTreeColumn(newcfg);
            this.savedCopies[cfg.tableID] = newcfg
        }
    },
    getSavedCopy: function(tid) {
        var tcfg = null;
        if (tid)
            tcfg = this.savedCopies[tid];
        return tcfg
    },
    updateJCATableConfiguration: function(extTableConfig) {
        this.updateJCATableConfigurationI(extTableConfig);
        this.saveCopy(extTableConfig)
    },
    updateJCATableConfigurationI: function(extTableConfig) {
        var useMinActions = true;
        if (useMinActions)
            this.replaceObjActionsColumnMin(extTableConfig);
        else
            this.replaceObjActionsColumn(extTableConfig);
        this.expandClientSideColumnGroups(extTableConfig);
        this.setJSTAttrRFuncs(extTableConfig);
        if (extTableConfig.hasOwnProperty("tree") && extTableConfig.tree)
            PTC.jst.tree.setTreeColumn(extTableConfig)
    },
    getSelectedRowCount: function(tableId) {
        var tablew = this.u.getT(tableId);
        if (tablew.isext) {
            var sm = tablew.tbl.getSelectionModel();
            if (sm)
                return sm.getCount()
        }
        return 0
    },
    getSelectionModel: function(tableId) {
        var tablew = this.u.getT(tableId);
        if (tablew.isext) {
            var sm = tablew.tbl.getSelectionModel();
            if (sm)
                return sm
        }
        return null
    },
    getVisibleCount: function(tableId) {
        var tablew = this.u.getT(tableId);
        if (tablew.isext) {
            var items = this.u.getStoreItems(tablew.tbl, false);
            if (items)
                return items.length;
            return 0
        }
    },
    doExtToolbarAction: function(tableId, href, selectionRequired, itemElem) {
        if (arguments.length == 4 && itemElem && itemElem.disabled) {
            wfalert(itemDisabledMessage);
            return
        }
        if (selectionRequired)
            if (PTC.jst.extu.getSelectedRowCount(tableId) < 1) {
                wfalert(noItemSelectedMessage);
                return
            }
        var temp = href.toUpperCase();
        if (temp.indexOf("JAVASCRIPT:") === -1)
            getWindow().PTC.lightbox.activate({
                activatingWindow: window,
                requestMethod: "get",
                contentHref: href
            });
        else
            eval(href)
    },
    _isExtTable: {},
    isExtTable: function(tableId) {
        var ret = this._isExtTable[tableId];
        if (!ret) {
            var tablew = this.u.getT(tableId);
            this._isExtTable[tableId] = ret = tablew.isext
        }
        return ret
    },
    isExtTableDesc: function(tabled) {
        return this.u.isExt(tabled)
    },
    getTableDescriptor: function(tableId) {
        var tablew = this.u.getT(tableId);
        return this.u.getTC(tablew.tbl)
    },
    getTableConfig: function(tableId) {
        var tablew = this.u.getT(tableId);
        return this.u.getJCATC(tablew.tbl)
    },
    getRowData: function(tableId) {
        return this.getRows(tableId)
    },
    getAllRows: function(tableId) {
        var tablew = this.u.getT(tableId);
        if (tablew.isext)
            if (tablew.istmp)
                return this.u.getInitialRowWrappers(tablew.tbl);
            else
                return this.u.getRecordWrappersFN(tablew.tbl, null, null, true);
        return null
    },
    getAllTreeRows: function(tableId) {
        var tablew = this.u.getT(tableId);
        if (tablew.isext)
            if (tablew.istmp)
                return this.u.getInitialRowWrappers(tablew.tbl);
            else
                return this.u.getRecordWrappersFN(tablew.tbl, null, null, true, true);
        return null
    },
    getRows: function(tableId) {
        var tablew = this.u.getT(tableId);
        if (tablew.isext) {
            var fn = function(i, t) {
                if (i) {
                    if (i.get("rowHidden") && !i.get("filtered"))
                        return false;
                    return true
                }
                return false
            };
            if (tablew.istmp)
                return this.u.getInitialRowWrappers(tablew.tbl);
            else
                return this.u.getRecordWrappersFN(tablew.tbl, fn, null, true)
        }
        return null
    },
    getVisibleRows: function(tableId) {
        var tablew = this.u.getT(tableId);
        if (tablew.isext)
            if (tablew.istmp)
                return this.u.getInitialRowWrappers(tablew.tbl);
            else
                return this.u.getRecordWrappers(tablew.tbl);
        return null
    },
    getInitialRows: function(tableId) {
        var ir = null;
        var tablew = this.u.getT(tableId);
        if (tablew.isext)
            return this.u.getInitialItems(tablew.tbl);
        return ir
    },
    setInitialRows: function(tableId, rows) {
        var tablew = this.u.getT(tableId);
        if (tablew.isext)
            this.u.setInitialItems(tablew.tbl, rows)
    },
    getSelectedRows: function(tableId) {
        var tablew = this.u.getT(tableId);
        if (tablew.isext)
            if (tablew.istmp)
                return this.u.getInitialRowWrappers(tablew.tbl);
            else
                return this.u.getSelectedRows(tablew.tbl);
        return null
    },
    setPreSelectedRows: function(exttbl) {
        var srows = [];
        var rows = this.u.getRecordWrappers(exttbl);
        var sm = exttbl.getSelectionModel();
        for (var i = 0, il = rows.length; i < il; i++) {
            var row = rows[i];
            if (row.getInitBValue("selected")) {
                sm.selectRow(i, true);
                srows.push(row)
            }
        }
        return srows
    },
    getRowFromItem: function(tableId, item) {
        var tablew = this.u.getT(tableId);
        if (tablew.isext) {
            var id = item.getAttr("objOID");
            return this.u.getRecordWrapper(tablew.tbl, id)
        }
        return null
    },
    getRowFromId: function(tableId, oid) {
        var tablew = this.u.getT(tableId);
        if (tablew.isext)
            return this.u.getRecordWrapper(tablew.tbl, oid);
        return null
    },
    getXrefInfo: function(tableId) {
        var tablew = this.u.getT(tableId);
        if (tablew.isext)
            return this.u.getXRefInfoI(tablew.tbl);
        return null
    },
    addTitleAreaComponents: function(exttbl) {},
    deleteRowData: function(tableId) {
        var allRows = PTC.jst.getRowData(tableId);
        var oids = [];
        if (allRows && allRows.length > 0) {
            for (var i = 0; i < allRows.length; i++) {
                var stdRow = allRows[i];
                if (stdRow.isSelected())
                    oids.push(stdRow.getAttr("objOID"))
            }
            if (oids.length > 0)
                PTC.jst.deleteRows(tableId, oids)
        }
    }
};
PTC.jst.saveRowTableAdd = function(tableId, item) {
    if (!this.extu.savedRows)
        this.extu.savedRows = {};
    if (!this.extu.savedRows[tableId])
        this.extu.savedRows[tableId] = [];
    var length = this.extu.savedRows[tableId].length;
    this.extu.savedRows[tableId][length] = item
}
;
PTC.jst.getSavedRows = function(tableId) {
    return this.extu.savedRows && this.extu.savedRows[tableId] ? this.extu.savedRows[tableId] : null
}
;
PTC.jst.clearSavedRows = function(tableid) {
    if (this.extu.savedRows && this.extu.savedRows[tableid])
        this.extu.savedRows[tableid] = null
}
;
PTC.jst.getTableDescriptor = function(tableId) {
    var td = null;
    if (this.extu.isExtTable(tableId))
        td = this.extu.getTableDescriptor(tableId);
    else
        td = jstables[tableId];
    return td
}
;
PTC.jst.getTableConfig = function(tableId) {
    var td = null;
    if (this.extu.isExtTable(tableId))
        td = this.extu.getTableConfig(tableId);
    else
        td = jstables[tableId];
    return td
}
;
PTC.jst.getInitialRowsArray = function(tableId) {
    return this.extu.getInitialRows(tableId)
}
;
PTC.jst.setInitialRowsArray = function(tableId, rows) {
    if (typeof startRecordPerfTime != "undefined")
        startRecordPerfTime("PTC.jst.setInitialRowsArray");
    for (var i = 0, il = rows.length; i < il; i++)
        PTC.jst.setJCAttrs(rows[i]);
    this.extu.setInitialRows(tableId, rows);
    this.setDataLoaded(tableId, true);
    if (typeof endRecordPerfTime != "undefined")
        endRecordPerfTime("PTC.jst.setInitialRowsArray")
}
;
PTC.jst.getRowData = function(tableId) {
    if (this.extu.isExtTable(tableId))
        return this.extu.getRowData(tableId);
    else {
        var oldtable = OLD_getTableById(tableId);
        if (oldtable)
            return oldtable.rows
    }
    return null
}
;
PTC.jst.getRowDataJ = function(tableId) {
    if (this.extu.isExtTable(tableId))
        return this.extu.getRowData(tableId);
    else {
        td = jstables[tableId];
        if (td)
            return td.rowData
    }
    return null
}
;
PTC.jst.addRow = function(tableId, item) {
    this.addRows(tableId, [item])
}
;
PTC.jst.addRows = function(tableId, items, newRowsOnlyFlag, fullRefresh, params) {
    if (typeof startRecordPerfTime != "undefined")
        startRecordPerfTime("PTC.jst.addRows");
    var wTable = this.getExtCmp(tableId);
    params = params || {};
    var execVisibleRowChg = params["visibleRowChange"] !== false;
    if (wTable)
        this.setDataLoaded(tableId, true);
    if (wTable && items && items.length > 0) {
        PTC.jst.sl.repairSLAttrs(wTable.jsttd, items);
        var gridP = wTable.gridPanel;
        this.extu.u.clearRWC(tableId);
        var filter = PTC.jst.extu.getActiveFilter(tableId);
        var jsexpr = filter ? filter.jsexpr : null;
        eval("var filterFn = function flfn(item) { return " + jsexpr + "; }");
        for (var i = 0, il = items.length; i < il; i++) {
            var item = items[i];
            PTC.jst.setJCAttrs(item);
            if (jsexpr)
                item.setFiltered(!filterFn(item))
        }
        var tc = gridP.store.data.length;
        if (gridP.store.snapshot)
            tc = gridP.store.snapshot.length;
        if (typeof startRecordPerfTime != "undefined")
            startRecordPerfTime("extTable.updateData");
        var resizeTbl, fireDataChange = true;
        if (execVisibleRowChg)
            resizeTbl = false;
        else {
            resizeTbl = typeof params["resizeTable"] == "undefined" || params["resizeTable"];
            if (gridP.store.snapshot)
                gridP.store.data = gridP.store.snapshot;
            fireDataChange = false
        }
        wTable.updateData({
            total: items.length,
            rows: items,
            newRowsOnly: typeof newRowsOnlyFlag == "undefined" || newRowsOnlyFlag,
            fullRefresh: typeof fullRefresh == "undefined" || fullRefresh,
            focusAddedRows: typeof params["focusAddedRows"] == "undefined" || params["focusAddedRows"],
            resizeTable: resizeTbl,
            fireDataChange: fireDataChange,
            addSorted: typeof params["addSorted"] == "undefined" || params["addSorted"]
        });
        if (gridP.store.snapshot)
            tc = gridP.store.snapshot.length - tc;
        else
            tc = gridP.store.data.length - tc;
        gridP.jcaTableConfig.totalRows = gridP.jcaTableConfig.totalRows + tc;
        gridP = null;
        if (typeof endRecordPerfTime !== "undefined")
            endRecordPerfTime("extTable.updateData");
        var filterf = function(recordBody, recordId) {
            return !recordBody.data.filtered && !recordBody.data.rowHidden
        };
        if (typeof startRecordPerfTime != "undefined")
            startRecordPerfTime("PTC.jst.addRows.visibleRowChange");
        if (execVisibleRowChg)
            PTC.jst.visibleRowChange(tableId, false);
        else
            PTC.jst.handleVisibleRowsChange(PTC.jst.getExtCmp(tableId), false);
        if (typeof endRecordPerfTime != "undefined")
            endRecordPerfTime("PTC.jst.addRows.visibleRowChange");
        this.runPostRFuncI(wTable.jsttd)
    }
    if (typeof endRecordPerfTime != "undefined")
        endRecordPerfTime("PTC.jst.addRows");
    fireCadxAfterRender(items)
}
;
PTC.jst.deleteRows = function(tableId, items) {
    var wTable = this.getExtCmp(tableId);
    if (wTable && items && items.length > 0) {
        this.extu.u.clearRWC(tableId);
        wTable.deleteRowsByOids(items)
    }
}
;
PTC.jst.getExtCmp = function(tableId) {
    var wTable = Ext.getCmp(tableId + "_WTablePanel");
    return wTable
}
;
PTC.jst.addSelectionListeners = function(tableId, func) {
    var tableR = false;
    if (tableR)
        PTC.jst.addSelectionListenersI(tableId, func);
    else {
        var tc = this.extu.getTableDescriptor(tableId);
        if (!tc.hasOwnProperty("sellisteners"))
            tc.sellisteners = [];
        tc.sellisteners.push(func)
    }
}
;
PTC.jst.rowSelected = function(selModel, rowIndex, record) {
    PTC.jst.callRowSelectionOnClickHandlers(record.store.jscaTableID, record.store.jsca_table, record, true)
}
;
PTC.jst.rowUnselected = function(selModel, rowIndex, record) {
    PTC.jst.callRowSelectionOnClickHandlers(record.store.jscaTableID, record.store.jsca_table, record, false)
}
;
PTC.jst.selectedAll = function(selectionModel, records) {
    var tid = selectionModel.grid.id;
    var t = tableUtils.getTable(tid);
    PTC.jst.callSelectionAllOnClickHandlers(tid, t, records, true)
}
;
PTC.jst.deselectedAll = function(selectionModel, records) {
    var tid = selectionModel.grid.id;
    var t = tableUtils.getTable(tid);
    PTC.jst.callSelectionAllOnClickHandlers(tid, t, records, false)
}
;
PTC.jst.addSelectionListenerI = function(tableId) {
    var tablew = this.extu.u.getT(tableId);
    if (tablew) {
        var stableId = tableId;
        var stbl = tableUtils.getTable(tableId);
        if (stbl) {
            var sm = stbl.getSelectionModel();
            if (sm) {
                sm.on("rowselect", PTC.jst.rowSelected);
                sm.on("rowdeselect", PTC.jst.rowUnselected);
                sm.on("rowmassselection", PTC.jst.selectedAll);
                sm.on("rowmassdeselection", PTC.jst.deselectedAll)
            }
        }
    }
}
;
PTC.jst.callRowSelectionOnClickHandlers = function(tblId, tbl, record, selected, srecs) {
    var tc = this.getTableDescriptor(tblId);
    var l = tc.sellisteners;
    if (l && l.length > 0) {
        var selrows = null;
        if (srecs)
            selrows = srecs;
        else
            selrows = this.extu.getSelectedRows(tbl);
        var wrecord = null;
        if (record)
            if (record.store)
                if (tbl.jstdisplays)
                    wrecord = new JSTRecDisp(record,tbl,PTC.jst.tree.c.isDisplayVisible(record.store.jsca_table.jcaTableConfig.tableID));
                else
                    wrecord = new JSTRec(record,tbl);
            else
                wrecord = record;
        for (var il = 0; il < l.length; il++)
            try {
                l[il](tblId, selrows, wrecord, selected)
            } catch (e) {
                jsca.log("JST Row Selection Listener:" + tblId + e)
            }
    }
}
;
PTC.jst.callSelectionHandlers = function(tblId, record, selected, srecs) {
    if (tblId) {
        var stbl = tableUtils.getTable(tblId);
        if (stbl)
            this.callRowSelectionOnClickHandlers(tblId, stbl, record, selected, srecs)
    }
}
;
PTC.jst.callSelectionAllOnClickHandlers = function(tblId, tbl, records, selected) {
    var tc = this.getTableDescriptor(tblId);
    var l = tc.sellisteners;
    if (records && records.length > 0)
        var selrows = this.extu.u.getRecordWrappersFN(tbl, null, records, false);
    else
        selrows = [];
    if (l)
        for (var il = 0; il < l.length; il++)
            try {
                l[il](tblId, selrows, null, selected)
            } catch (e) {
                jsca.log("JST All Selection Listener:" + tblId + e)
            }
}
;
PTC.jst.resetViewFocusEl = function() {
    var v = this.view;
    if (v && v.focusEl)
        v.focusEl.dom.removeAttribute("style")
}
;
PTC.jst.columnConfigChangeL = function() {
    PTC.jca.table.Utils.applyColumnLock(this)
}
;
PTC.jst.columnResizeI = function(columnIndex, newWidth, cm, tbl) {
    var col = cm.config[columnIndex];
    if (col.jsca_col)
        col.jsca_col.width = col.width;
    if (col.id && col.modifiable && (col.id === "newlocation" || col.id === "location"))
        tbl.getView().refresh(false, true)
}
;
PTC.jst.columnResizeWC = function(cm, columnIndex, newWidth) {
    PTC.jst.columnResizeI(columnIndex, newWidth, cm, this)
}
;
PTC.jst.columnResize = function(columnIndex, newWidth) {
    PTC.jst.columnResizeI(columnIndex, newWidth, this.getColumnModel(), this)
}
;
PTC.jst.postTableBehavior = function(exttbl) {
    var jsttd = exttbl.jcaTableConfig.jsttd;
    var t = $(jsttd.id);
    if (t)
        t.form = $("htmlcompMF");
    var tbarLayout = exttbl.wtableRef.toolBar.layout;
    tbarLayout.fitToSize(tbarLayout.container.getLayoutTarget());
    var srows = this.extu.setPreSelectedRows(exttbl);
    if (srows && srows.length > 0)
        this.callSelectionHandlers(jsttd.id, srows[srows.length - 1], true, srows);
    else
        this.callSelectionHandlers(jsttd.id, null, false, srows);
    this.extu.registerSelectionListeners(exttbl);
    PTC.jst.tree.wu.registerL(exttbl.jcaTableConfig.tableID);
    exttbl.colModel.on("configchange", PTC.jst.columnConfigChangeL, exttbl);
    PTC.jst.postTableBehaviorRef(exttbl);
    delete this.extu.savedConfigs[exttbl.jcaTableConfig.tableID];
    resetOIDMapForJSTable(exttbl.jcaTableConfig.tableID);
    if (Ext.isGecko && ["SaveAsTable", "CSSaveAsTable", "MultiEditAttrTable", "EditAssociationTable"].indexOf(exttbl.id) > -1)
        if (!this.initialized) {
            this.initialized = true;
            if (exttbl.getView())
                exttbl.getView().scroller.on("scroll", function() {
                    var activeEl = document.activeElement;
                    if (activeEl && activeEl.tagName == "INPUT" && activeEl.hasAttribute("onblur"))
                        activeEl.onblur.apply(activeEl, activeEl.onblur.arguments)
                })
        }
    this.runPostRFuncI(jsttd)
}
;
PTC.jst.postTableBehaviorD = function(treegrid) {
    PTC.jst.tree.c.propagateS(treegrid.jcaTableConfig.tableID);
    PTC.jst.tree.c.registerDTreeSelListeners(treegrid);
    PTC.jst.tree.c.registerToolbarStateListeners(treegrid);
    var maxWidth = PTC.htmlcomp._max_tbl_width_answer;
    if (Ext.isNumber(maxWidth) && treegrid.getWidth() < maxWidth) {
        var autoW = treegrid.autoWidth;
        treegrid.autoWidth = false;
        treegrid.setWidth(maxWidth);
        treegrid.autoWidth = autoW
    }
    PTC.jst.visibleRowChange(treegrid.jcaTableConfig.tableID, false);
    PTC.jst.postTableBehaviorRef(treegrid);
    var table_id = PTC.jst.tree.c.getTableId(treegrid.jcaTableConfig.tableID);
    var table = tableUtils.getTable(PTC.jst.tree.c.getTableId(table_id));
    table.jstdisplays = true;
    treegrid.jstdisplays = true;
    treegrid.jstdtree = true;
    PTC.jca.table.handleSelectAllCheckbox(treegrid.getSelectionModel())
}
;
PTC.jst.postTableBehaviorRef = function(exttbl) {
    var cm = exttbl.colModel;
    exttbl.on("columnresize", PTC.jst.columnResize, exttbl);
    exttbl.view.on("refresh", PTC.jst.resetViewFocusEl, exttbl);
    cm.on("widthchange", PTC.jst.columnResizeWC, exttbl);
    var locationCm = cm.getColumnById("location") || cm.getColumnById("newlocation");
    if (locationCm) {
        var locationCmWidthFn = function(dom) {
            var cellWidth = 0
              , utils = PTC.jca.ColumnUtils;
            if (dom.firstChild.tagName === "INPUT")
                cellWidth = utils.getStringWidth(dom.firstChild.value);
            else {
                var firstChildNodes = dom.firstChild.childNodes;
                cellWidth = firstChildNodes.length ? utils.getStringWidth(firstChildNodes[0].innerHTML) + Ext.fly(firstChildNodes[1]).getWidth() : utils.getStringWidth(dom.firstChild)
            }
            return cellWidth
        };
        locationCm.getCellWidth = locationCmWidthFn
    }
}
;
PTC.jst.runPostRFuncI = function(jsttd) {
    if (jsttd) {
        var postRFunc = null;
        if (jsttd.hasOwnProperty("postRFunc") && this.isDataLoadedI(jsttd)) {
            postRFunc = jsttd.postRFunc;
            delete jsttd.postRFunc
        }
        if (postRFunc)
            postRFunc()
    }
}
;
PTC.jst.allRendered = function() {
    var jsts = PTC.jst.extu.getDeferredConfigs();
    for (var tid in jsts)
        if (jsts.hasOwnProperty(tid)) {
            var config = jsts[tid];
            if (config.hasOwnProperty("tableID"))
                return false
        }
    return true
}
;
PTC.jst.setDataLoaded = function(tableId, loaded) {
    var t = PTC.jst.extu.u.getT(tableId);
    if (t) {
        var jsttd = PTC.jst.extu.u.getTC(t.tbl);
        if (jsttd)
            jsttd.dataloaded = loaded
    }
}
;
PTC.jst.isDataLoaded = function(tableId) {
    var l = true;
    var t = PTC.jst.extu.u.getT(tableId);
    if (t)
        l = this.isDataLoadedI(PTC.jst.extu.u.getTC(t.tbl));
    return l
}
;
PTC.jst.isDataLoadedI = function(jsttd) {
    var l = true;
    if (jsttd && jsttd.hasOwnProperty("dataloaded"))
        l = jsttd.dataloaded;
    return l
}
;
PTC.jst.allDataLoaded = function() {
    var tables = PTC.jca.table.Utils.getTables();
    for (var i = 0, l = tables.length; i < l; i++) {
        var item = tables[i];
        if (item)
            if (!PTC.jst.isDataLoaded(item.id))
                return false
    }
    return true
}
;
PTC.jst.allTablesReady = function() {
    return this.allRendered() && this.allDataLoaded()
}
;
PTC.jst.isExcluded = function(row) {
    return false
}
;
PTC.jst.isSysExcluded = function(row) {
    return false
}
;
PTC.jst.setJCAttrs = function(o) {
    if (o.objActions === undefined)
        o.objActions = null;
    var oid = o["objOID"];
    o["oid"] = oid;
    if (oid && oid.startsWith && oid.startsWith("OR:") && !o.hasOwnProperty(PTC.jca.BACKING_VERSION_COLUMN_NAME))
        o[PTC.jca.BACKING_VERSION_COLUMN_NAME] = oid;
    o["jsca_context"] = o["oid"];
    o["name"] = o["objName"];
    o["number"] = o["objNumber"];
    o["rowHidden"] = o["hidden"];
    o["id"] = o["objOID"];
    if (!o.hasOwnProperty("selectableRow"))
        o["selectableRow"] = true;
    if (o["system_excluded"]) {
        o["selectableRow"] = false;
        o["excluded"] = true
    }
}
;
PTC.jst.setJCATreeAttrs = function(o) {
    if (o["objOID"].startsWith("LOR") && o["id"].startsWith("NODE_"))
        o["id"] = o["objOID"];
    o["oid"] = o["id"];
    o["jsca_context"] = o["oid"];
    o["name"] = o["objName"];
    o["number"] = o["objNumber"];
    o["rowHidden"] = o["hidden"];
    if (o["system_excluded"]) {
        o["selectableRow"] = false;
        o["excluded"] = true
    }
}
;
PTC.jst.visibleRowChange = function(tableId, skipFilter) {
    var wtpanel = PTC.jst.getExtCmp(tableId);
    PTC.jst.handleVisibleRowsChange(wtpanel, skipFilter);
    if (typeof htmlcompWzData !== "undefined" && PTC.lightbox.isLightbox(window))
        PTC.htmlcomp.onResizeWindow.defer(50, window, []);
    else
        PTC.jca.table.scroll.updateTableSize.defer(50, PTC.jca.table.scroll, [tableId])
}
;
PTC.jst.removeAllRows = function(tableId) {
    var wTable = this.getExtCmp(tableId);
    if (wTable) {
        var s = wTable.gridPanel.store;
        this.extu.u.clearRWC(tableId);
        s.removeAll(false)
    }
}
;
PTC.jst.getStore = function(tableId) {
    var wTable = this.getExtCmp(tableId);
    return wTable.gridPanel.store
}
;
PTC.jst.addClientDataAttributes = function(tableId, attrs) {
    var t = this.extu.u.getT(tableId);
    if (t.isext) {
        var tdesc = t.tbl.jcaTableConfig;
        if (!attrs.startsWith(":"))
            tdesc.jsttd.tableDataAttributes += ":";
        tdesc.jsttd.tableDataAttributes += attrs;
        var s_attrs = attrs.split(":");
        var sf = tdesc.currentColumnModel.storeFields;
        for (var i = 0, il = s_attrs.length; i < il; i++)
            if (s_attrs[i])
                sf.push({
                    name: s_attrs[i]
                })
    }
}
;
PTC.jst.updateStoreFilterBy = function(tableStore) {
    var isVSO = function(tid) {
        var c_id = tid + "_WTablePanel.selectedOnlyViewItem";
        var c = Ext.getCmp(c_id);
        if (c && c.checked)
            return true;
        return false
    };
    if (!tableStore.snapshot)
        tableStore.snapshot = tableStore.data;
    var tableStoreData = null;
    var subset = isVSO(tableStore.jscaTableID);
    if (subset)
        tableStoreData = tableStore.data;
    else
        tableStoreData = tableStore.snapshot;
    var r = new Ext.util.MixedCollection;
    r.getKey = tableStoreData.getKey;
    var k = tableStoreData.keys
      , it = tableStoreData.items;
    var hc = 0;
    for (var i = 0, len = it.length; i < len; i++) {
        var obj = it[i];
        var h = obj.get("rowHidden");
        if (!h && !obj.get("filtered"))
            r.add(k[i], obj);
        if (h)
            hc++
    }
    var grid = PTC.jca.table.Utils.getTable(tableStore.jscaTableID);
    if (PTC.isDefined(grid)) {
        if (subset)
            var c = grid.jcaTableConfig.totalRows - hc;
        else
            c = tableStore.snapshot.length - hc;
        if (c < r.length)
            c = r.length;
        grid.jcaTableConfig.totalRows = c
    }
    tableStore.data = r;
    if (PTC.jca.table.findInTable.isTableFiltered(grid) && Ext.isFunction(tableStore.searchInListFilterByFunc))
        grid.store.filterBy(tableStore.searchInListFilterByFunc, tableStore);
    tableStore.fireEvent("datachanged", tableStore)
}
;
PTC.jst.updateStoreFilterByTree = function(tableStore, gridP) {
    if (tableStore && gridP) {
        var recs = tableStore.data.items;
        if (tableStore.snapshot)
            recs = tableStore.snapshot.items;
        var t = recs.length
          , hc = 0;
        for (var i = 0; i < t; i++)
            if (recs[i].data.rowHidden)
                hc++;
        gridP.jcaTableConfig.totalRows = t - hc;
        var filterf = function(recordBody, recordId) {
            return !recordBody.data.rowHidden && !recordBody.data.filtered && !recordBody.data.pfiltered
        };
        tableStore.suspendEvents();
        tableStore.filterBy(filterf);
        tableStore.applyTreeSort();
        tableStore.resumeEvents();
        tableStore.fireEvent("datachanged", tableStore)
    }
}
;
PTC.jst.handleVisibleRowsChange = function(tablePanel, skipFilter) {
    var someRowsHidden = false;
    var tableStore = tablePanel.gridPanel.store;
    if (!tableStore)
        return;
    if (!skipFilter)
        if (tablePanel.tree)
            PTC.jst.updateStoreFilterByTree(tableStore, tablePanel.gridPanel);
        else {
            PTC.jst.updateStoreFilterBy(tableStore);
            if (PTC.jst.tree.c.isDisplayVisible(tablePanel.tableID)) {
                var treeId = PTC.jst.tree.c.getTreeId(tablePanel.tableID);
                var treePanel = PTC.jst.getExtCmp(treeId);
                if (treePanel) {
                    var treeStore = treePanel.gridPanel.store;
                    PTC.jst.updateStoreFilterByTree(treeStore, treePanel.gridPanel)
                }
            }
        }
    if (tablePanel.selectable) {
        tablePanel.updateTitle.bind(tableStore)();
        if (typeof tablePanel.gridPanel.updateSelCountMsg === "function")
            tablePanel.gridPanel.updateSelCountMsg()
    }
}
;
PTC.jst.syncSortInfo = function(g, sortInfo) {
    var sortChanged = false;
    if (sortInfo.serverSortInfo) {
        sortChanged = sortInfo.serverSortInfo !== PTC.jca.getMultiColumnSortString(g.jcaTableConfig.tableID);
        if (sortInfo.changeColumns || sortChanged) {
            PTC.jca.clearMultiColumnSortString(g.jcaTableConfig.tableID);
            g.jcaTableConfig.serverSortInfo = sortInfo.serverSortInfo;
            PTC.jca.initializeSortInfo(g.jcaTableConfig, Ext.getCmp(PTC.jca.table.getWTablePanelID(g.jcaTableConfig.tableID)))
        }
        var store = g.getStore();
        if (sortChanged)
            store.applySort()
    }
    return sortChanged
}
;
PTC.jst.listCADXTables = function() {
    var CADXt = [];
    var fr = window.frames;
    var f1 = function(item) {
        var c = item.initialConfig.jcaTableConfig;
        if (c.hasOwnProperty("jsttd"))
            CADXt.push(item)
    };
    var f2 = function(iframe) {
        var contentW = iframe;
        if (iframe.contentWindow)
            contentW = iframe.contentWindow;
        if (true) {
            var tables = iwin.PTC.jca.table.Utils.getTables();
            tables.each(f1)
        }
    };
    if (fr)
        for (var i = 0; i < fr.length; i++)
            f2(frames[i]);
    f2(window);
    alert("CADX table count:" + CADXt.length)
}
;
PTC.jst.suspendDataStoreEvents = function(tableId) {
    var table = tableUtils.getTable(tableId);
    if (table) {
        var s = table.getStore();
        if (s) {
            var suspend = s.eventsSuspended ? false : true;
            if (suspend)
                s.suspendEvents();
            return suspend
        }
    }
    return false
}
;
PTC.jst.resumeDataStoreEvents = function(tableId, fireDataChanged) {
    var table = tableUtils.getTable(tableId);
    if (table) {
        var s = table.getStore();
        if (s && s.eventsSuspended) {
            s.resumeEvents();
            if (fireDataChanged) {
                s.fireEvent("datachanged", s);
                PTC.jst.tree.c.repaintTree(table)
            }
        }
    }
}
;
PTC.jst.repaintTable = function(tableId) {
    var table = tableUtils.getTable(tableId);
    if (table) {
        var s = table.getStore();
        if (s)
            s.fireEvent("datachanged", s)
    }
}
;
PTC.jst.getWTPanelFromRowStore = function(rowStore) {
    if (rowStore) {
        var grid = PTC.jca.table.Utils.getTable(rowStore.jscaTableID);
        if (!PTC.isDefined(grid)) {
            PTC.jst.log.debug("PTC.jst.getWTPanelFromRowStore: grid is null or undefined.");
            return null
        } else
            return Ext.getCmp(PTC.jca.table.getWTablePanelID(grid.id))
    } else {
        PTC.jst.log.debug("PTC.jst.getWTPanelFromRowStore: rowStore is null or undefined.");
        return null
    }
}
;
PTC.jst.isShowTitleVofT = function(wtTablePanel) {
    if (wtTablePanel) {
        var grid = wtTablePanel.gridPanel;
        if (!PTC.isDefined(grid)) {
            PTC.jst.log.debug("PTC.jst.isShowTitleVofT: grid is null or undefined. false is returned");
            return false
        }
        var jcaTableConfig = grid.jcaTableConfig;
        if (!PTC.isDefined(jcaTableConfig)) {
            PTC.jst.log.debug("PTC.jst.isShowTitleVofT: jcaTableConfig is null or undefined. false is returned");
            return false
        }
        if (!PTC.isDefined(jcaTableConfig.jsttd)) {
            PTC.jst.log.debug("PTC.jst.isShowTitleVofT: jcaTableConfig.jsttd is null or undefined. false is returned");
            return false
        }
        PTC.jst.log.debug("PTC.jst.isShowTitleVofT: jcaTableConfig.jsttd.visibleOfTotalTitle = " + jcaTableConfig.jsttd.visibleOfTotalTitle);
        return jcaTableConfig.jsttd.visibleOfTotalTitle
    } else {
        PTC.jst.log.debug("PTC.jst.isShowTitleVofT: wtTablePanel is null or undefined. false is returned");
        return false
    }
}
;
PTC.jst.setTitleVofT = function(wtTablePanel, values) {
    if (!PTC.isDefined(values) || !PTC.jst.isShowTitleVofT(wtTablePanel))
        return false;
    var titleMessage = new Template(wtTablePanel.displayedMessage);
    var titleStatusCmp = wtTablePanel.gridPanel.getTopToolbar();
    if (titleStatusCmp) {
        var titleMessageText = titleMessage.evaluate(values);
        var tbTitleCount = titleStatusCmp.getComponent("titleMessageCount");
        if (tbTitleCount !== undefined)
            tbTitleCount.setText(titleMessageText)
    }
    return true
}
;
PTC.jst.updateTitleVofT = function(wtTablePanel) {
    if (!wtTablePanel || !PTC.jst.isShowTitleVofT(wtTablePanel))
        return false;
    var grid = wtTablePanel.gridPanel;
    var rowStore = grid.store;
    if (!PTC.isDefined(rowStore)) {
        PTC.jst.log.debug("PTC.jst.updateTitleVofT: rowStore is null or undefined. false is returned");
        return false
    }
    var jcaTableConfig = grid.jcaTableConfig;
    var totalRows = jcaTableConfig.totalRows;
    var trundef = typeof totalRows === "undefined";
    var displayedRows = 0;
    if (jcaTableConfig.hasOwnProperty("totalVoTCount")) {
        PTC.jst.log.debug("PTC.jst.updateTitleVofT: Using jcaTableConfig.totalVoTCount = " + jcaTableConfig.totalVoTCount);
        totalRows = jcaTableConfig.totalVoTCount;
        trundef = false
    } else if (jcaTableConfig.hasOwnProperty("totalCount")) {
        PTC.jst.log.debug("PTC.jst.updateTitleVofT: Using jcaTableConfig.totalCount = " + jcaTableConfig.totalCount);
        totalRows = jcaTableConfig.totalCount;
        trundef = false
    } else
        PTC.jst.log.debug("PTC.jst.updateTitleVofT: Using jcaTableConfig.totalRows = " + jcaTableConfig.totalRows);
    displayedRows = totalRows;
    if (PTC.isDefined(rowStore.data))
        displayedRows = rowStore.data.length;
    if (jcaTableConfig.tree) {
        var trows = grid.getView().getAllRenderableRows();
        var isdtree = grid.id.endsWith(PTC.jst.tree.c.CDSUFFIX);
        var g = tableUtils.getTable(PTC.jst.tree.c.getTableId(grid.id));
        if (isdtree && g) {
            totalRows = g.jcaTableConfig.totalRows;
            trundef = false;
            var its = rowStore.data.items;
            var ucnt = 0;
            var scnt = 0;
            var s = new Set;
            for (var j = 0; j < displayedRows; j++) {
                var it = its[trows[j]];
                if (it) {
                    var oid = it.data["objOID"];
                    if (!s.contains(oid)) {
                        s.add(oid);
                        ucnt++;
                        if (it.data["selectableRow"])
                            scnt++
                    }
                }
            }
            displayedRows = ucnt;
            grid.jstvrowcnt = displayedRows;
            grid.jstsrowcnt = scnt
        } else
            displayedRows = trows.length
    }
    if (trundef) {
        if (jcaTableConfig.jsttd.rowData) {
            totalRows = jcaTableConfig.jsttd.rowData.length;
            PTC.jst.log.debug("PTC.jst.updateTitleVofT: Overriding totalRows with jcaTableConfig.jsttd.rowData.length = " + totalRows)
        } else if (jcaTableConfig.initialRows) {
            totalRows = jcaTableConfig.initialRows.length;
            PTC.jst.log.debug("PTC.jst.updateTitleVofT: Overriding totalRows with jcaTableConfig.initialRows.length = " + totalRows)
        } else {
            totalRows = displayedRows;
            PTC.jst.log.debug("PTC.jst.updateTitleVofT: Overriding totalRows with displayedRows = " + totalRows)
        }
        jcaTableConfig.totalRows = totalRows
    }
    var fills = {
        displayed: displayedRows,
        total: totalRows
    };
    return PTC.jst.setTitleVofT(wtTablePanel, fills)
}
;
PTC.jst.tree = {
    tableId: null,
    irows: [],
    hrows: [],
    getTree: function(id) {},
    initTreeCache: function(tid) {
        this.irows = [];
        this.tableId = tid
    },
    addRowToCache: function(row) {
        this.irows.push(row)
    },
    hideRowToCache: function(row) {
        this.hrows.push(row)
    },
    addCacheToTree: function(parentid) {
        this.addCacheToExistingParents()
    },
    addCacheToExistingParents: function() {
        var wTable = PTC.jst.getExtCmp(this.tableId);
        var rows = this.irows;
        var dataRowsLength = rows.length;
        for (var i = 0; i < dataRowsLength; i++) {
            var nrow = rows[i];
            PTC.jst.setJCATreeAttrs(nrow);
            PTC.jst.tree.setATSattrs(rows, i, 10)
        }
        var json = {
            total: rows.length,
            rows: rows,
            newRowsOnly: true,
            addSorted: true
        };
        this.addToExistingParents.bind(wTable)(json);
        this.hideRows();
        PTC.jst.visibleRowChange(this.tableId);
        this.tableId = null;
        this.irows = [];
        this.hrows = []
    },
    addToExistingParents: function(data) {
        var addRows = []
          , addOids = [];
        if (data !== undefined && data.rows !== undefined && data.rows.length !== undefined) {
            var rowStore = this.gridPanel.store;
            var ir, updated;
            for (ir = 0; ir < data.rows.length; ir++) {
                var pid = data.rows[ir]._parent;
                var parentIndex = rowStore.findExact("oid", pid);
                var oid = data.rows[ir].oid;
                updated = new this.rowRecord(data.rows[ir],data.rows[ir].id);
                if (parentIndex > -1) {
                    var parentNode = rowStore.getAt(parentIndex);
                    if (rowStore.isLeafNode(parentNode)) {
                        parentNode.data._is_leaf = false;
                        this.gridPanel.view.refreshRow(parentIndex)
                    }
                    updated.data._level = parentNode.get("_level") + 1;
                    addRows.push(updated)
                } else
                    addRows.push(updated)
            }
            if (addRows.length > 0) {
                rowStore.add(addRows);
                if (data.addSorted === true)
                    rowStore.applySort();
                addRows.each(function(item) {
                    if (item.store) {
                        var s = item.store;
                        var pid = item.data._parent;
                        if (pid > -1) {
                            var p = s.getAt(s.findExact("oid", pid));
                            if (p && s.isExpandedNode(p) === false)
                                s.expandNode(p)
                        }
                    }
                });
                PTC.jst.extu.u.clearRWC(this.tableID)
            }
        }
    },
    hideRows: function() {
        for (var i = 0; i < this.hrows.length; i++)
            this.hrows[i].setHidden(true);
        this.hrows = []
    },
    getTreeRowId: function(o) {
        if (o instanceof JSTRec || o instanceof JSTRecDisp)
            return o.getAttr("oid");
        if (o.item)
            return o.item["oid"];
        return o["oid"]
    },
    setTreeRowId: function(o, i) {
        if (o instanceof JSTRec || o instanceof JSTRecDisp)
            o.setAttr("oid", i);
        else
            o["oid"] = i
    },
    getObjOid: function(o) {
        if (o instanceof JSTRec || o instanceof JSTRecDisp)
            return o.getAttr("objOID");
        if (o.item)
            return o.item["objOID"];
        return o["objOID"]
    },
    setObjOid: function(o, i) {
        if (o instanceof JSTRec || o instanceof JSTRecDisp)
            o.setAttr("objOID", i);
        else
            o["objOID"] = i
    },
    getJsNode: function(tr, i) {
        return PTC.jst.extu.getRowFromId(tr, i)
    },
    hasChildren: function(node) {
        return node.r.currentExpandedChildrenCount > 0
    },
    getChildren: function(item) {
        return this.getChildrenI(item, false)
    },
    getAllChildren: function(item) {
        return this.getChildrenI(item, true)
    },
    getChildrenI: function(item, all) {
        var r = item.r;
        var c = [];
        if (r) {
            var s = r.store;
            var l = r.get("_level");
            var p_id = r.get("id");
            var i = s.indexOfId(p_id);
            var cnt = s.getCount();
            i++;
            while (i < cnt) {
                var n = s.getAt(i);
                var nl = n.get("_level");
                if (nl > l) {
                    if (p_id === n.get("_parent") || all)
                        c.push(new JSTRec(n))
                } else
                    break;
                i++
            }
        }
        return c
    },
    setATSattrs: function(items, l, depth) {
        if (items && items.length > 1 && l < items.length)
            if (l > 0) {
                var lrow = items[l];
                var pvrow = items[l - 1];
                var pl = lrow["_parent"];
                var ppv = pvrow["_parent"];
                var pvid = pvrow["id"];
                if (pl == ppv)
                    lrow["_level"] = pvrow["_level"];
                else if (pvid == pl) {
                    pvrow["_is_leaf"] = false;
                    if (pvrow["_level"] < depth)
                        pvrow["autoexpand"] = true;
                    lrow["_level"] = pvrow["_level"] + 1
                } else if (pl === "-1" || pl === -1)
                    lrow["_level"] = 1;
                else {
                    var cpi = parseInt(pl) - 1;
                    if (cpi < items.length)
                        lrow["_level"] = items[cpi]["_level"] + 1
                }
            }
    },
    isTreeColumnFound: function(cols, ckeys) {
        var foundtc = false;
        for (var i = 0; i < cols.length; i++) {
            var c = cols[i];
            if (ckeys.contains(c.id)) {
                foundtc = true;
                break
            }
        }
        return foundtc
    },
    setTreeColumn: function(tdesc) {
        var treeColumn = 0;
        var ckeys = new Set;
        var typeiconkey = "typeicon";
        ckeys.addAll(["objCadModelName", "objNumber", "objName"]);
        var cols = tdesc.currentColumnModel.gridColumnModel;
        var pickResizable = !PTC.jst.tree.isTreeColumnFound(cols, ckeys);
        var foundtc = false;
        var typeiconi = -1;
        for (var i = 0; i < cols.length; i++) {
            var c = cols[i];
            if (c.id === typeiconkey) {
                typeiconi = i;
                if (foundtc)
                    break
            }
            if (!foundtc) {
                if (ckeys.contains(c.id) || pickResizable && c.resizable) {
                    foundtc = true;
                    treeColumn = treeColumn + i;
                    c.resizable = true;
                    if (c.width < 90)
                        c.width = 90;
                    if (!pickResizable) {
                        tdesc.jsttd.treef = c.jscaRenderer;
                        c.jscaRenderer = PTC.jst.tree.treeCellRender;
                        if (tdesc.jsttd.treef.exportRenderer)
                            c.jscaRenderer.exportRenderer = tdesc.jsttd.treef.exportRenderer
                    }
                }
                if (foundtc && typeiconi > -1)
                    break
            }
        }
        if (!foundtc) {
            if (typeiconi > -1)
                treeColumn = treeColumn + typeiconi
        } else if (typeiconi > -1) {
            if (typeiconi < treeColumn)
                treeColumn--;
            cols.splice(typeiconi, 1)
        }
        if (tdesc.selectable)
            treeColumn++;
        tdesc.treeColumn = treeColumn;
        cols.treeColumnI = treeColumn
    },
    treeCellRender: function(tabledesc, column, row) {
        var tid = tabledesc.id;
        var id = column.id;
        var value = row.get(id);
        var renderStr = '<SPAN style="white-space: nowrap">';
        var rlogic = getColumnRLogic(tabledesc, "typeicon");
        if (rlogic)
            renderStr += rlogic.rf(tabledesc, rlogic.cd, row);
        if (column.id != "typeicon") {
            var rfunc = tabledesc.jcaTableConfig.jsttd.treef;
            var txt = "";
            if (rfunc)
                renderStr += rfunc(tabledesc, column, row);
            else {
                txt = row.get(column.id);
                if (txt) {
                    renderStr += '<span style="padding-left: 4px;">';
                    renderStr += txt;
                    renderStr += "</span>"
                }
            }
        }
        renderStr += "</SPAN>";
        return renderStr
    },
    expandSelected: function(tableId, objs) {
        var tree = Ext.getCmp(tableId);
        if (tree) {
            var store = tree.getStore();
            var s = null;
            if (objs)
                s = objs;
            else
                s = PTC.jst.extu.getSelectedRows(tableId);
            if (s) {
                var dataRowsLength = s.length;
                var eventsSuspended = PTC.jst.suspendDataStoreEvents(tableId);
                for (var i = 0; i < dataRowsLength; i++) {
                    var r = s[i].getRecord();
                    if (!store.isExpandedNode(r))
                        store.expandNode(r)
                }
                applyFilterOnExpand(tableId);
                if (eventsSuspended)
                    PTC.jst.resumeDataStoreEvents(tableId, true)
            }
        }
    },
    collapseSelected: function(tableId) {
        var tree = Ext.getCmp(tableId);
        if (tree) {
            var store = tree.getStore();
            var s = PTC.jst.extu.getSelectedRows(tableId);
            if (s) {
                var dataRowsLength = s.length;
                var eventsSuspended = PTC.jst.suspendDataStoreEvents(tableId, dataRowsLength);
                for (var i = 0; i < dataRowsLength; i++) {
                    var r = s[i].getRecord();
                    if (store.isExpandedNode(r))
                        store.collapseNode(r)
                }
                if (eventsSuspended)
                    PTC.jst.resumeDataStoreEvents(tableId, true)
            }
        }
    },
    expandAllS: function(tableId) {
        var tree = Ext.getCmp(tableId);
        if (!Ext.isEmpty(tree)) {
            var rootexpand = false;
            var store = tree.getStore();
            var s = PTC.jst.extu.getSelectedRows(tableId);
            var ex = [];
            if (s) {
                var len = s.length;
                var inc = new Set;
                for (var i = 0; i < len; i++) {
                    var c = s[i];
                    var p = c.getAttr("_parent");
                    if (p < 0) {
                        rootexpand = true;
                        break
                    }
                    var ci = c.getAttr("id");
                    if (!inc.contains(ci)) {
                        ex.push(c);
                        inc.add(ci);
                        var children = PTC.jst.tree.getAllChildren(s[i]);
                        if (children)
                            for (var j = 0, jl = children.length; j < jl; j++) {
                                var ch = children[j];
                                if (!inc.contains(ch.getAttr("id"))) {
                                    ex.push(ch);
                                    inc.add(ch.getAttr("id"))
                                }
                            }
                    }
                }
                var eventsSuspended = false;
                if (rootexpand) {
                    len = store.getCount();
                    for (i = 0; i < len; i++) {
                        var rec = store.getAt(i);
                        store.expandNode(rec)
                    }
                } else {
                    len = ex.length;
                    for (i = 0; i < len; i++)
                        store.expandNode(ex[i].getRecord())
                }
                applyFilterOnExpand(tableId);
                if (eventsSuspended)
                    PTC.jst.resumeDataStoreEvents(tableId, true)
            }
        }
    },
    expandAll: function(tableId) {
        var tree = Ext.getCmp(tableId);
        if (!Ext.isEmpty(tree)) {
            var eventsSuspended = PTC.jst.suspendDataStoreEvents(tableId);
            PTC.jca.expandAll(null, {
                clearSelections: false
            }, tree);
            if (eventsSuspended)
                PTC.jst.resumeDataStoreEvents(tableId, true)
        }
    },
    collapseAll: function(tableId) {
        var tree = Ext.getCmp(tableId);
        if (!Ext.isEmpty(tree)) {
            var eventsSuspended = PTC.jst.suspendDataStoreEvents(tableId);
            PTC.jca.collapseAll(null, {
                clearSelections: false
            }, tree);
            if (eventsSuspended)
                PTC.jst.resumeDataStoreEvents(tableId, true)
        }
    },
    isSingleDisplay: function(tableId) {
        var t = PTC.jst.extu.u.getT(tableId);
        var jsttd = PTC.jst.extu.u.getTC(t.tbl);
        return jsttd && jsttd.hasOwnProperty("trdisplay")
    },
    getSingleDisplay: function(tableId) {
        var t = PTC.jst.extu.u.getT(tableId);
        var jsttd = PTC.jst.extu.u.getTC(t.tbl);
        if (jsttd && jsttd.hasOwnProperty("trdisplay"))
            return jsttd.trdisplay
    },
    setSingleDisplay: function(tableId, display) {
        var t = PTC.jst.extu.u.getT(tableId);
        var jsttd = PTC.jst.extu.u.getTC(t.tbl);
        if (jsttd)
            jsttd.trdisplay = display
    }
};
function applyFilterOnExpand(tableId) {
    var tabledesc = PTC.jst.extu.getTableDescriptor(tableId);
    var active_filter_id = tabledesc.active_filter;
    var filter = tabledesc.filters[active_filter_id];
    if (filter != null && filter.jsexpr != null && filter.jsexpr != undefined)
        jstExecJSTableFilter(tabledesc, filter, false, null)
}
function collectorTreeBuilder(inId) {
    this.compid = inId;
    this.init()
}
collectorTreeBuilder.prototype = {
    init: function() {
        this.rows = [];
        this.originalRows = null;
        this.idCnt = 1;
        this.xref = new Map;
        this.dirty = true;
        this.depth = 50;
        this.partial = false
    },
    JSTJCAClone: function(obj) {
        if (obj === null || typeof obj !== "object")
            return obj;
        var temp = new JSTableObject;
        for (var property in obj)
            if (obj.hasOwnProperty(property)) {
                var tobj = obj[property];
                if (Ext.isDate(tobj))
                    temp[property] = new Date(tobj.getTime());
                else
                    temp[property] = JCAClone(tobj)
            }
        return temp
    },
    initNode: function(parentNodeID, nodeID, nodeData) {
        var trow = null;
        if (nodeData.getJSON)
            trow = this.JSTJCAClone(nodeData.getJSON());
        else
            trow = this.JSTJCAClone(nodeData);
        this.setTreeAttrs(trow);
        trow["_parent"] = parentNodeID;
        return trow
    },
    addNode: function(parentNodeID, nodeID, nodeData, linkData, linkAttr, hasChildrenNotInModel) {
        var trow = this.initNode(parentNodeID, nodeID, nodeData);
        this.rows[this.rows.length] = trow;
        PTC.jst.tree.setATSattrs(this.rows, this.rows.length - 1, this.depth);
        this.addXref(trow);
        return trow["id"]
    },
    addXref: function(r) {
        var i = r.id;
        var oi = r.objOID;
        var x = this.xref;
        if (x.containsKey(oi))
            x.get(oi).push(i);
        else
            x.put(oi, [i])
    },
    computeRowId: function(p, c) {
        return p["oid"] + "_" + c["oid"]
    },
    addTreeAttrsToStore: function(tdesc) {
        var a = tdesc.currentColumnModel.storeFields;
        a.push({
            name: "_parent",
            type: "auto"
        });
        a.push({
            name: "_is_leaf",
            type: "bool"
        });
        a.push({
            name: "_level",
            type: "int"
        });
        a.push({
            name: "autoexpand",
            type: "bool"
        });
        a.push({
            name: "id",
            type: "auto"
        });
        a.push({
            name: "pfiltered",
            type: "bool"
        })
    },
    setIsLeaf: function(r) {
        var ck = CollectionKind.CAD_WHERE_USED;
        var a = r[APPLIED_COLLECTIONS];
        if (a && a.collectionWasApplied(ck))
            return !a.collectionFoundItems(ck);
        return false
    },
    setTreeAttrs: function(r) {
        r["_is_leaf"] = true;
        if (this.partial)
            r["_is_leaf"] = this.setIsLeaf(r);
        r["autoexpand"] = false;
        r["id"] = this.idCnt.toString();
        this.idCnt++;
        r["oid"] = r["id"];
        r["jsca_context"] = r["id"];
        r["_level"] = 1;
        r["pfiltered"] = false
    },
    readyTreeRows: function() {},
    setTreeInfo: function(tdesc) {
        tdesc.tree = true;
        tdesc.initialDisplayCollapsed = false
    },
    updateTableDescriptorId: function(tableId) {
        var tdesc = PTC.jst.getTableConfig(tableId);
        this.updateTableDescriptor(tdesc)
    },
    adjustDisplayTD: function(tdesc) {},
    updateTableDescriptor: function(tdesc) {
        this.adjustDisplayTD(tdesc);
        this.addTreeAttrsToStore(tdesc);
        this.readyTreeRows();
        this.setTreeInfo(tdesc);
        if (this.originalRows == null)
            this.originalRows = tdesc.initialRows;
        tdesc.initialRows = this.rows;
        var rowOIDs = this.rows.map(function(item, i) {
            return item["objOID"]
        });
        tdesc.totalRows = rowOIDs.filter(function(v, i) {
            return rowOIDs.indexOf(v) === i
        }).length
    }
};
function CFGJCAClone(obj) {
    if (obj === null || typeof obj !== "object")
        return obj;
    var temp;
    if (typeof obj.constructor === "function")
        temp = new obj.constructor;
    else if (isArray(obj))
        temp = [];
    else
        temp = {};
    for (var property in obj)
        if (property == "store")
            temp[property] = obj[property];
        else if (property !== "initialRows" && property !== "rowOIDMap") {
            if (obj.hasOwnProperty(property))
                temp[property] = CFGJCAClone(obj[property])
        } else
            temp[property] = null;
    return temp
}
PTC.jst.tree.builderCache = {
    cache: {},
    getTreeBuilder: function(tid, dispid) {
        var cid = tid;
        var t = null;
        if (this.cache.hasOwnProperty(cid))
            t = this.cache[cid];
        else {
            t = new collectorTreeBuilder(cid);
            this.cache[cid] = t
        }
        if (dispid && dispid !== t.displayid) {
            t.init();
            this.cache[cid].displayid = dispid
        }
        return t
    },
    getCachedTB: function(tid) {
        return this.cache[tid]
    },
    resetCache: function() {
        this.cache = {}
    },
    correctDisplayVisible: function(displayid, colcomp) {
        if (displayid && colcomp) {
            if (colcomp.currentDisplay)
                if (displayid === colcomp.currentDisplay && displayid == Display.ALL_AS_LIST_DISPLAY)
                    return true;
            var tid = colComp.tableId;
            var t = this.cache[tid + displayid];
            if (t) {
                if (displayid !== t.displayid)
                    return false;
                if (!t.dirty)
                    return PTC.jst.tree.c.isDisplayVisible(tid)
            }
        }
        return false
    }
};
function JSTRec(inRecord, inTableRef) {
    this.r = inRecord;
    this.table = inTableRef
}
JSTRec.prototype = {
    getB: function(is_v) {
        if (typeof is_v === "string")
            if (is_v == "true")
                is_v = true;
            else
                is_v = false;
        return is_v
    },
    getBValue: function(attr) {
        var is_v = this.r.data[attr];
        if (typeof is_v === "string")
            if (is_v == "true")
                is_v = true;
            else
                is_v = false;
        return is_v
    },
    getInitBValue: function(attr) {
        return this.getB(this.r.json[attr])
    },
    isSelected: function() {
        return this._isSel()
    },
    _isSel: function() {
        var t = this.table;
        if (!t)
            if (this.r.store) {
                t = this.r.store.jsca_table;
                this.table = t
            }
        if (t) {
            var sm = this.table.getSelectionModel();
            if (sm)
                return sm.isIdSelected(this.r.id) || (sm.snapshot && sm.snapshot.key(this.r.id) ? true : false)
        }
        return false
    },
    deselect: function() {
        if (this._isSel()) {
            var t = this.table;
            if (!t) {
                t = this.r.store.jsca_table;
                this.table = t
            }
            if (t) {
                var sm = this.table.getSelectionModel();
                if (sm)
                    sm.deselectRow(this.r.store.indexOfId(this.r.id), true)
            }
        }
    },
    setSelected: function(s) {
        this.r.set("selected", s)
    },
    isHideNotSel: function() {
        return this.r.get("hideNotSel")
    },
    setHideNotSel: function(inV) {
        this.r.set("hideNotSel", inV)
    },
    isSystemExcluded: function() {
        return this.getBValue("system_excluded")
    },
    setSystemExcluded: function(s_ex) {
        this.r.set("system_excluded", s_ex);
        this.r.set("excluded", s_ex);
        this.r.set("selectableRow", !s_ex)
    },
    setExcluded: function(ex) {
        if (!this.isSystemExcluded())
            this.r.set("excluded", ex)
    },
    isExcludedNotSysExcluded: function() {
        return this.getBValue("excluded")
    },
    isExcluded: function() {
        return this.isExcludedNotSysExcluded() || this.isSystemExcluded()
    },
    isHidden: function() {
        return this.getBValue("hidden")
    },
    isFiltered: function() {
        return this.getBValue("filtered")
    },
    isVisible: function() {
        return !this.isHidden()
    },
    isDisplayed: function() {
        if (this.isHiddenFromUser())
            return false;
        return this.getBValue("display")
    },
    setHidden: function(hidden_state) {
        this.r.set("hidden", hidden_state);
        this.r.set("rowHidden", hidden_state);
        if (this.isHidden()) {
            this.setSelected(false);
            this.deselect()
        }
    },
    setFiltered: function(f) {
        this.r.set("filtered", f);
        if (this.isFiltered())
            this.setSelected(false)
    },
    isHiddenFromUser: function() {
        return this.isFiltered() || this.isHidden()
    },
    isSelectable: function() {
        return !(this.isHidden() || this.isFiltered() || this.isSystemExcluded() || this.nonSelectable === true)
    },
    getPID: function() {
        return this.r.get("objOID")
    },
    hasAttribute: function(attrName) {
        return this.r.data.hasOwnProperty(attrName)
    },
    getAttr: function(attrName) {
        return this.r.get(attrName)
    },
    getAttrModified: function(name) {
        var o = {
            m: false,
            v: null
        };
        if (this.hasAttribute(name)) {
            o.v = this.r.data[name];
            o.m = false;
            if (this.r.modified && this.r.modified.hasOwnProperty(name))
                o.m = this.r.modified[name] !== o.v
        }
        return o
    },
    get: function(attrName) {
        return this.getAttr(attrName)
    },
    setAttr: function(attrName, value) {
        this.r.set(attrName, value)
    },
    setAttrStore: function(name, value) {
        this.r.data[name] = value
    },
    getJSON: function() {
        return this.r.data
    },
    getRecord: function() {
        return this.r
    },
    updateOIDI: function(oldOID, newOID) {
        if (oldOID && newOID && !(oldOID === newOID)) {
            var oid = this.r.data["objOID"];
            if (oid === oldOID) {
                var selected = this._isSel();
                this.r.data["objOID"] = newOID;
                this.r.data["oid"] = newOID;
                if (this.r.id === oldOID) {
                    this.r.id = newOID;
                    var s = this.r.store;
                    var f = function(d) {
                        if (d.containsKey(oldOID)) {
                            d.map[newOID] = d.map[oldOID];
                            delete d.map[oldOID];
                            var k = d.keys;
                            for (var i = 0, len = k.length; i < len; i++)
                                if (k[i] === oldOID) {
                                    k[i] = newOID;
                                    break
                                }
                        }
                    };
                    if (s.data)
                        f(s.data);
                    if (s.snapshot)
                        f(s.snapshot);
                    if (selected)
                        f(s.jsca_table.selModel.selections)
                }
                return true
            }
        }
        return false
    },
    updateOID: function(oldOID, newOID) {
        return this.updateOIDI(oldOID, newOID)
    },
    repaint: function() {
        if (this.r && this.r.store)
            this.r.store.fireEvent("update", this.r.store, this.r, Ext.data.Record.EDIT)
    },
    beginEdit: function() {
        if (this.r) {
            this.itemEditing = this.r.editing;
            this.r.editing = true
        }
    },
    endEdit: function() {
        if (this.r)
            this.r.editing = this.itemEditing || false
    }
};
function JSTInitData(inJSON) {
    this.r = inJSON
}
JSTInitData.prototype = new JSTRec;
JSTInitData.prototype.setAttr = function(attrName, value) {
    this.r[attrName] = value
}
;
JSTInitData.prototype.setAttrStore = JSTInitData.prototype.setAttr;
JSTInitData.prototype.getAttr = function(attrName) {
    return this.r[attrName]
}
;
JSTInitData.prototype.getJSON = function() {
    return this.r
}
;
JSTInitData.prototype.isSelected = function() {
    return this.r.isSelected()
}
;
JSTInitData.prototype.getBValue = function(attr) {
    var is_v = this.r[attr];
    if (typeof is_v === "string")
        if (is_v == "true")
            is_v = true;
        else
            is_v = false;
    return is_v
}
;
JSTInitData.prototype.beginEdit = function() {}
;
JSTInitData.prototype.endEdit = function() {}
;
function JSTRecDisp(inRecord, inTableRef, inTreev) {
    this.treev = inTreev;
    if (inTableRef.jstdtree) {
        this.table = tableUtils.getTable(PTC.jst.tree.c.getTableId(inTableRef.id));
        this.r = this.table.store.getById(inRecord.get("objOID"))
    } else {
        this.r = inRecord;
        this.table = inTableRef
    }
}
JSTRecDisp.prototype = new JSTRec;
JSTRecDisp.prototype.setAttr = function(attrName, value) {
    this.updateTreeRows(this.r, attrName, value, false);
    this.r.set(attrName, value)
}
;
JSTRecDisp.prototype.setAttrStore = function(attrName, value) {
    this.updateTreeRows(this.r, attrName, value, true);
    this.r.data[attrName] = value
}
;
JSTRecDisp.prototype.updateTreeRows = function(ir, aname, avalue, bypassAPI) {
    PTC.jst.tree.c.updateTreeRows(ir, aname, avalue, bypassAPI)
}
;
JSTRecDisp.prototype.setFiltered = function(value) {
    this.updateTreeRows(this.r, "filtered", value);
    this.r.data["filtered"] = value
}
;
JSTRecDisp.prototype.isSelected = function() {
    if (this.treev)
        if (!this._isV())
            return false;
    return this._isSel()
}
;
JSTRecDisp.prototype._isV = function() {
    return PTC.jst.tree.c.anyTRowVisible(this.r)
}
;
JSTRecDisp.prototype.repaint = function() {
    PTC.jst.tree.c.repaintRows(this.r)
}
;
JSTRecDisp.prototype.updateOID = function(oldOID, newOID) {
    var valid = this.updateOIDI(oldOID, newOID);
    if (valid)
        PTC.jst.tree.c.replaceTreeRowOids(this.r, oldOID, newOID);
    return valid
}
;
var jsTmpDataArray = [];
function jstExtPostProcessing() {
    var allProcessed = true;
    var jst = PTC.jst;
    var jsts = jst.extu.getDeferredConfigs();
    if (typeof startRecordPerfTime !== "undefined")
        startRecordPerfTime("jstExtPostProcessing loop");
    for (var tid in jsts)
        if (jsts.hasOwnProperty(tid)) {
            var config = jsts[tid];
            var tableVar = tableUtils.getTable(config.tableID);
            if (!tableVar)
                allProcessed = false;
            else {
                jst.postTableBehavior(tableVar);
                PTC.jca.ColumnUtils.resizeAllColumns(Ext.getCmp(tid), null, null, true)
            }
        }
    if (typeof endRecordPerfTime !== "undefined")
        endRecordPerfTime("jstExtPostProcessing loop");
    if (!allProcessed)
        setTimeout("jstExtPostProcessing()", 500);
    else
        fireCadxAfterRender()
}
PTC.jst.s = {
    sortObjType: function(a, b, rowa, rowb) {
        var ta = rowa.data["objTypeTT"] || getItemTypeTooltip(rowa);
        var tb = rowb.data["objTypeTT"] || getItemTypeTooltip(rowb);
        var result = jsca.cmp(ta, tb);
        if (result == 0) {
            var item1PType = rowa.get("objPDMType");
            var item2PType = rowb.get("objPDMType");
            var image1, image2;
            if (item1PType == null || item2PType == null) {
                image1 = rowa.get("typeicon");
                image2 = rowb.get("typeicon");
                if (image1 == image2)
                    return 0;
                else if (image1 > image2)
                    return 1;
                else
                    return -1
            } else if (item1PType.indexOf("EPMDocument") != -1 && item2PType.indexOf("EPMDocument") != -1)
                if (item1PType == item2PType) {
                    image1 = rowa.get("typeicon");
                    image2 = rowb.get("typeicon");
                    if (image1 == image2)
                        return 0;
                    else if (image1 > image2)
                        return 1;
                    else
                        return -1
                } else
                    return item1PType > item2PType ? 1 : -1;
            else if (item1PType.indexOf("EPMDocument") != -1 && item2PType.indexOf("EPMDocument") == -1)
                return 1;
            else if (item1PType.indexOf("EPMDocument") == -1 && item2PType.indexOf("EPMDocument") != -1)
                return -1;
            else {
                var enumvalues = getTableEnumDescriptor(rowa.store.jsca_table, "objType");
                var item1OType = rowa.get("objType");
                var item2OType = rowb.get("objType");
                if (item1OType != null && item2OType != null && item1OType != item2OType) {
                    var tooltip1 = enumvalues[item1OType];
                    var tooltip2 = enumvalues[item2OType];
                    if (tooltip1 && tooltip2)
                        return tooltip1 > tooltip2 ? 1 : -1;
                    else
                        return item1OType > item2OType ? 1 : -1
                } else
                    return 0
            }
        }
        return result
    },
    skipIsFolderRow: function(a, b, rowa, rowb) {
        return jsca.compare(a, b)
    },
    newDefaultCompareNumber: function(a, b, rowa, rowb) {
        return compareIgnoreNull(a, b)
    },
    cmpCompareStatus: function(colval1, colval2, rowa, rowb) {
        if (colval1 === colval2)
            return 0;
        var item1_weight = 70;
        var item2_weight = 70;
        if (colval1 != null && colval1 != "")
            item1_weight = cmpstat_value_sortweight[colval1];
        if (colval2 != null && colval2 != "")
            item2_weight = cmpstat_value_sortweight[colval2];
        if (item1_weight > item2_weight)
            return 1;
        else if (item1_weight < item2_weight)
            return -1;
        return 0
    },
    cmpOutOfDateStatus: function(colval1, colval2, rowa, rowb) {
        if (colval1 === colval2)
            return 0;
        var item1_weight = 31;
        var item2_weight = 31;
        if (colval1 != null && colval1 != "")
            item1_weight = outofdate_status_sortweight[colval1];
        if (colval2 != null && colval2 != "")
            item2_weight = outofdate_status_sortweight[colval2];
        if (item1_weight > item2_weight)
            return 1;
        else if (item1_weight < item2_weight)
            return -1;
        return 0
    },
    cmpOutOfDateLatestStatus: function(colval1, colval2, rowa, rowb) {
        if (colval1 === colval2)
            return 0;
        var item1_weight = 30;
        var item2_weight = 30;
        if (colval1 != null && colval1 != "")
            item1_weight = outofdatelatest_status_sortweight[colval1];
        if (colval2 != null && colval2 != "")
            item2_weight = outofdatelatest_status_sortweight[colval2];
        if (item1_weight > item2_weight)
            return 1;
        else if (item1_weight < item2_weight)
            return -1;
        return 0
    },
    compareConflictInformation: function(a, b, rowa, rowb) {
        return PTC.jst.s.compareStatus(a, b, rowa, rowb, conflict_information_jsId)
    },
    compareChangeStatus: function(a, b, rowa, rowb) {
        return cmpIconStatus(a, b, rowa, rowb, change_status_jsId)
    },
    compareAuthAppVersion: function(a, b, rowa, rowb) {
        var cmpVal = jsca.cmp(rowa.data["objAuthApp"], rowb.data["objAuthApp"]);
        if (cmpVal == 0)
            return jsca.cmp(a, b);
        return cmpVal
    },
    compareMissingObjectStatus: function(a, b, rowa, rowb) {
        var a_is_null = a === null || a === "" || typeof a === "undefined";
        if (b === null || b === "" || typeof b === "undefined") {
            if (a_is_null)
                return 0;
            return 1
        }
        if (a_is_null)
            return -1;
        return 0
    },
    compareMessageStatus: function(a, b, rowa, rowb) {
        return PTC.jst.s.compareStatus(a, b, rowa, rowb, message_status_jsId)
    },
    compareStatus: function(a, b, rowa, rowb, id) {
        var aMType = getMostSevereMessageType(rowa, id);
        var bMType = getMostSevereMessageType(rowb, id);
        return jsca.compare(aMType, bMType)
    },
    cmpModifiedStatus: function(colval1, colval2, rowa, rowb) {
        if (colval1 === colval2)
            return 0;
        var item1_weight = 0;
        var item2_weight = 0;
        if (colval1 != null && colval1 != "")
            item1_weight = modified_status_sortweight[colval1];
        if (colval2 != null && colval2 != "")
            item2_weight = modified_status_sortweight[colval2];
        if (item1_weight > item2_weight)
            return 1;
        else if (item1_weight < item2_weight)
            return -1;
        return 0
    },
    cmpConflictType: function(a, b, rowa, rowb) {
        return a === b ? 0 : cmpIconStatus(a, b, rowa, rowb, "conflict_type")
    },
    cmpServerStatus: function(a, b, rowa, rowb) {
        return a === b ? 0 : cmpIconStatus(a, b, rowa, rowb, "server_status")
    },
    cmpSandboxStatus: function(a, b, rowa, rowb) {
        return a === b ? 0 : cmpIconStatus(a, b, rowa, rowb, "sandbox_status")
    },
    cmpRemoteObjectStatus: function(a, b, rowa, rowb) {
        return a === b ? 0 : cmpIconStatus(a, b, rowa, rowb, "remoteObjectStatus")
    },
    cmpLocalStatus: function(colval1, colval2, rowa, rowb) {
        if (colval1 === colval2)
            return 0;
        var item1_weight = 40;
        var item2_weight = 40;
        if (colval1 != null && colval1 != "")
            item1_weight = local_status_sortweight[colval1];
        if (colval2 != null && colval2 != "")
            item2_weight = local_status_sortweight[colval2];
        if (item1_weight > item2_weight)
            return 1;
        else if (item1_weight < item2_weight)
            return -1;
        return 0
    },
    cmpEnum: function(a, b, rowa, rowb) {
        var enumdata = getTableEnumDescriptor(rowa.store.jsca_table, this.field) || {};
        return jsca.compare(enumdata[a], enumdata[b])
    },
    cmpRealNums: function(a, b, rowa, rowb) {
        a = a === "" ? null : a;
        b = b === "" ? null : b;
        var v1 = a ? parseFloat(a) : a;
        var v2 = b ? parseFloat(b) : b;
        return jsca.compare(v1, v2)
    },
    cmpBoolean: function(a, b, rowa, rowb) {
        a = a === "" ? null : a;
        b = b === "" ? null : b;
        var v1 = a ? JSON.parse(a) : a;
        var v2 = b ? JSON.parse(b) : b;
        return PTC.jst.s.cmpIntBoolean(v1, v2)
    },
    cmpInteger: function(a, b, rowa, rowb) {
        a = a === "" ? null : a;
        b = b === "" ? null : b;
        var v1 = a ? parseInt(a) : a;
        var v2 = b ? parseInt(b) : b;
        return PTC.jst.s.cmpIntBoolean(v1, v2)
    },
    cmpIntBoolean: function(v1, v2) {
        var v1_is_null = v1 === null || v1 === "";
        if (v2 === null || v2 === "") {
            if (v1_is_null)
                return 0;
            return 1
        }
        if (v1_is_null)
            return -1;
        if (v1 > v2)
            return 1;
        else if (v1 < v2)
            return -1;
        return 0
    },
    cmpRealNumsWithUnit: function(a, b, rowa, rowb) {
        var numericValueA = a;
        if (a)
            numericValueA = a.split(" ")[0];
        var numericValueB = b;
        if (b)
            numericValueB = b.split(" ")[0];
        return PTC.jst.s.cmpRealNums(numericValueA, numericValueB, rowa, rowb)
    },
    cmpWsContentStatus: function(a, b, rowa, rowb) {
        a = getWSContentStatusInt(rowa);
        b = getWSContentStatusInt(rowb);
        return jsca.compare(a, b)
    },
    cmpSoftType: function(a, b, rowa, rowb) {
        var a = getSoftTypeValue(rowa);
        var b = getSoftTypeValue(rowb);
        var enumdata = getTableEnumDescriptor(rowa.store.jsca_table, this.field) || {};
        return jsca.compare(enumdata[a], enumdata[b])
    },
    cmpLifeCycleState: function(a, b, rowa, rowb) {
        var enumdata = getTableEnumDescriptor(rowa.store.jsca_table, this.field) || {};
        getValueToCompare = function(key, enumData) {
            var val = enumData[key];
            if (typeof val == "undefined")
                return key;
            return val
        }
        ;
        var valA = getValueToCompare(a, enumdata);
        var valB = getValueToCompare(b, enumdata);
        return jsca.compare(valA, valB)
    }
};
PTC.jst.initMiscCalls = function() {
    if (PTC.trail.isTrailEnabled())
        PTC.onReady(PTC.trail.wizard.wizardLoadCompleteHandler)
}
;
PTC.jst.tree.c = {
    CDSUFFIX: "_dtree",
    CDPREFIX: "colcomp_",
    id: null,
    displayId: null,
    getTreeId: function(origtid) {
        if (origtid && origtid.endsWith(this.CDSUFFIX))
            return origtid;
        return origtid + this.CDSUFFIX
    },
    getTableId: function(treeid) {
        if (treeid.endsWith(this.CDSUFFIX))
            return treeid.substring(0, treeid.length - this.CDSUFFIX.length);
        return treeid
    },
    isTreeR: function(colcomp) {
        if (colcomp)
            return tableUtils.getTable(this.getTreeId(colcomp.tableId)) != null;
        return false
    },
    adjustNSTBItems: function(cfg, oldtid) {
        var rf = function(item, otid, ntid, prefix) {
            if (item && item.id)
                if (item.id.search(otid) == -1)
                    item.id = prefix + item.id;
                else
                    item.id.replace(otid, ntid);
            if (item.group)
                item.group = prefix + item.group;
            var c = null;
            if (Ext.isArray(item.items))
                c = item.items;
            else if (Ext.isArray(item.menu))
                c = item.menu;
            if (c)
                for (var i = 0, l = c.length; i < l; i++)
                    rf(c[i], otid, ntid, prefix);
            return
        };
        if (cfg) {
            var newtid = cfg.tableID;
            var tb = cfg.toolbar;
            if (tb)
                for (var i = 0, l = tb.items.length; i < l; i++) {
                    var tbi = tb.items[i];
                    if (tbi["xtype"] === "panel")
                        rf(tbi, oldtid, newtid, this.CDPREFIX)
                }
        }
    },
    createDescriptor: function(tid, displayid) {
        var t = tableUtils.getTable(tid), newcfg;
        if (t) {
            newcfg = PTC.jst.extu.getSavedCopy(tid);
            if (newcfg) {
                newcfg.tableID = this.getTreeId(tid);
                newcfg.jsttd.id = newcfg.tableID;
                this.adjustNSTBItems(newcfg, tid);
                this.setDisplayId(newcfg, displayid);
                if (t.jcaTableConfig.jsttd.filters)
                    this.updateTV(newcfg, t.jcaTableConfig.jsttd.active_filter);
                this.resetIds(newcfg);
                this.modifyListeners(newcfg);
                PTC.jca.clearMultiColumnSortString(newcfg.tableID);
                newcfg.serverSortInfo = PTC.jca.getMultiColumnSortString(tid)
            }
        }
        return newcfg
    },
    setComboId: function(d, dispid) {
        if (dispid)
            if (d)
                for (var i = 0, l = d.items.length; i < l; i++) {
                    var found = false;
                    var it = d.items[i];
                    if (it.hasOwnProperty("fid"))
                        found = it.fid === dispid;
                    else
                        found = it.id === dispid;
                    if (found) {
                        d.defaultActionName = d.items[i].text;
                        break
                    }
                }
    },
    setDisplayId: function(cfg, dispid) {
        this.setComboId(cfg.jstfilters, dispid)
    },
    updateTV: function(cfg, tvid) {
        if (cfg && tvid && cfg.jsttd.active_filter && cfg.jsttd.active_filter !== tvid) {
            cfg.jsttd.active_filter = tvid;
            this.setComboId(cfg.pickView, tvid);
            if (cfg.jsttd.altcolumns) {
                var c = cfg.jsttd.altcolumns[tvid];
                if (c) {
                    cfg.currentColumnModel.gridColumnModel = c.columns;
                    if (!c.columns.tvupdated) {
                        PTC.jst.extu.updateJCATableConfigurationI(cfg);
                        c.columns.tvupdated = true
                    }
                }
            }
        }
    },
    resetIds: function(cfg) {
        var mbar = cfg["menubar"];
        var tid = cfg.tableID;
        if (mbar && tid)
            this.resetMBarIds(tid, mbar)
    },
    resetMBarIds: function(tid, mi) {
        if (mi) {
            if (mi.hasOwnProperty("items"))
                if (mi.hasOwnProperty("items")) {
                    var mbi = mi.items;
                    if (mbi && mbi.length > 0)
                        for (var i = 0; i < mbi.length; i++)
                            this.resetMBarIds(tid, mbi[i])
                }
            if (mi.hasOwnProperty("id")) {
                var miid = mi.id;
                if (miid && miid.length > 0)
                    mi.id = miid + tid
            } else if (mi.hasOwnProperty("actionID")) {
                miid = mi.actionID;
                if (miid && miid.length > 0)
                    mi.actionID = miid + this.CDSUFFIX
            }
        }
    },
    modifyListeners: function(cfg) {
        var tc = cfg.jsttd;
        tc.sellisteners = null
    },
    registerDTreeSelListeners: function(tree) {
        if (tree) {
            var rowS = function(selModel, rowIndex, record) {
                PTC.jst.tree.c.treeS(tree, selModel, rowIndex, record, true)
            };
            var rowUns = function(selModel, rowIndex, record) {
                PTC.jst.tree.c.treeS(tree, selModel, rowIndex, record, false)
            };
            var sAll = function(selModel, records) {
                PTC.jst.tree.c.treeSAll(tree, selModel, records, true)
            };
            var desAll = function(selModel, records) {
                PTC.jst.tree.c.treeSAll(tree, selModel, records, false)
            };
            var sm = tree.getSelectionModel();
            sm.on("rowselect", rowS);
            sm.on("rowdeselect", rowUns);
            sm.on("rowmassselection", sAll);
            sm.on("rowmassdeselection", desAll);
            var table_id = PTC.jst.tree.c.getTableId(tree.jcaTableConfig.tableID);
            var table = tableUtils.getTable(table_id);
            var is_row_propagating = {};
            var tree_store = tree.getStore();
            tree_store.on("update", function(s, r, o) {
                PTC.jst.tree.c.updateTableStore(table, tree, is_row_propagating, s, r, o)
            });
            var table_store = table.getStore();
            table_store.on("update", function(s, r, o) {
                PTC.jst.tree.c.updateTreeStore(table, tree, is_row_propagating, s, r, o)
            })
        }
    },
    treeS: function(stbl, sm, rowIndex, record, selected) {
        var oi = record.get("objOID");
        if (oi) {
            var ti = stbl.jcaTableConfig.tableID;
            ti = PTC.jst.tree.c.getTableId(ti);
            var c = PTC.jst.tree.builderCache.getTreeBuilder(ti);
            var r = c.xref.get(oi);
            if (r) {
                var l = r.length;
                if (l > 1) {
                    var ri = record.id;
                    var s = record.store;
                    sm.suspendEvents(false);
                    for (var i = 0; i < l; i++) {
                        var si = r[i];
                        if (ri != si && sm.isIdSelected(si) != selected) {
                            var rc = s.getById(si);
                            if (selected)
                                sm.selectRow(rc._index, true, false, rc);
                            else
                                sm.deselectRow(rc._index, false)
                        }
                    }
                    sm.resumeEvents()
                }
            }
            if (selected)
                stbl.jstselcnt++;
            else
                stbl.jstselcnt--;
            var t = tableUtils.getTable(ti);
            tsm = t.getSelectionModel();
            if (tsm.isIdSelected(oi) != selected) {
                s = t.getStore();
                rc = s.getById(oi);
                var index = s.indexOf(rc);
                if (selected)
                    tsm.selectRow(index, true, false, rc);
                else
                    tsm.deselectRow(index, false)
            }
        }
    },
    treeSAll: function(stbl, selectionModel, records, selected) {
        if (stbl) {
            if (selected)
                stbl.jstselcnt = stbl.jstsrowcnt;
            else
                stbl.jstselcnt = 0;
            var recs = records;
            if (!records && !selected) {
                recs = [];
                var treeStore = selectionModel.grid.store;
                treeStore.each(function(r) {
                    if (PTC.jca.table.isRowSelectable(r, treeStore))
                        recs[recs.length++] = r
                }, treeStore)
            }
            var ti = stbl.jcaTableConfig.tableID;
            ti = PTC.jst.tree.c.getTableId(ti);
            var t = tableUtils.getTable(ti);
            if (t) {
                var tsm = t.getSelectionModel();
                if (tsm.isLocked())
                    return;
                if (tsm.fireEvent("beforerowselectall", tsm) !== false) {
                    tsm.suspendEvents();
                    var store = tsm.grid.store;
                    var nonSelectableRowCount = 0;
                    var i = 0
                      , len = recs.length;
                    var srecs = [];
                    for (; i < len; i++) {
                        var oi = recs[i].get("objOID");
                        if (oi) {
                            var rc = store.getById(oi);
                            if (PTC.jca.table.isRowSelectable(rc, store)) {
                                if (tsm.isIdSelected(oi) != selected) {
                                    var index = store.indexOf(rc);
                                    if (selected)
                                        tsm.selectRow(index, true, false, rc);
                                    else {
                                        srecs.push(rc);
                                        tsm.deselectRow(index, false)
                                    }
                                }
                            } else
                                nonSelectableRowCount++
                        }
                    }
                    tsm.grid.store.nonSelectableRowCount = nonSelectableRowCount;
                    tsm.resumeEvents();
                    if (selected)
                        tsm.fireEvent("rowmassselection", tsm, tsm.selections.items);
                    else
                        tsm.fireEvent("rowmassdeselection", tsm, srecs);
                    tsm.fireEvent("selectionchange", tsm)
                }
                PTC.jca.table.handleSelectAllCheckbox(tsm)
            }
        }
    },
    getTreeTBID: function(t, tbid) {
        return t + this.CDSUFFIX + tbid.substring(t.length)
    },
    disableTBItem: function() {
        PTC.jst.setTBStateC(this.tableID, this.tbid, false)
    },
    enableTBItem: function() {
        PTC.jst.setTBStateC(this.tableID, this.tbid, true)
    },
    registerToolbarStateListeners: function(stbl) {
        if (stbl) {
            var tri = stbl.jcaTableConfig.tableID;
            var ti = PTC.jst.tree.c.getTableId(tri);
            var t = tableUtils.getTable(ti);
            if (t && t.actionsToolBar && t.actionsToolBar.items) {
                var tbis = t.actionsToolBar.items;
                var tbl = tbis.length;
                for (var i = 0; i < tbl; i++) {
                    var tbi = tbis.get(i);
                    var valid = tbi.isXType("button");
                    if (valid) {
                        var tbid = this.getTreeTBID(ti, tbi.id);
                        if (tbi.disabled !== tbi.initialConfig.disabled)
                            PTC.jst.setTBStateC(tri, tbid, !tbi.disabled);
                        tbi.addListener("disable", PTC.jst.tree.c.disableTBItem, {
                            tableID: tri,
                            tbid: tbid
                        });
                        tbi.addListener("enable", PTC.jst.tree.c.enableTBItem, {
                            tableID: tri,
                            tbid: tbid
                        })
                    }
                }
            }
        }
    },
    updateTreeStore: function(table, tree, is_row_propagating, s, r, o) {
        var m = r.modified;
        if (m) {
            var oi = r.get("objOID");
            if (oi) {
                if (is_row_propagating[oi])
                    return;
                is_row_propagating[oi] = true;
                try {
                    var table_id = table.jcaTableConfig.tableID;
                    var c = PTC.jst.tree.builderCache.getTreeBuilder(table_id);
                    var xr = c.xref.get(oi);
                    if (xr) {
                        var l = xr.length;
                        var tree_store = tree.getStore();
                        for (var i = 0; i < l; i++) {
                            var tree_row = tree_store.getById(xr[i]);
                            for (var p in m)
                                if (m.hasOwnProperty(p))
                                    tree_row.set(p, r.data[p]);
                            tree.view._selectCache = {}
                        }
                    }
                } finally {
                    is_row_propagating[oi] = false
                }
            }
        }
    },
    updateTableStore: function(table, tree, is_row_propagating, s, r, o) {
        var m = r.modified;
        if (m) {
            var oi = r.get("objOID");
            if (oi) {
                if (is_row_propagating[oi])
                    return;
                is_row_propagating[oi] = true;
                try {
                    var table_store = table.getStore();
                    var table_row = table_store.getById(oi);
                    for (var p in m)
                        if (m.hasOwnProperty(p))
                            table_row.set(p, r.data[p])
                } finally {
                    is_row_propagating[oi] = false
                }
            }
        }
    },
    getRelatedRows: function(config, r) {
        var xr = [];
        var treeV = false;
        var tree = null;
        var c = null;
        var ifNotVisible = false;
        if (config && config.hasOwnProperty("ifNotVisible"))
            ifNotVisible = config.ifNotVisible;
        if (r) {
            var s = r.store;
            var table = s.jsca_table;
            var table_id = table.jcaTableConfig.tableID;
            var validRec = true;
            tree = tableUtils.getTable(PTC.jst.tree.c.getTreeId(table_id));
            if (tree) {
                treeV = PTC.jst.tree.c.isDisplayVisible(table_id);
                if (treeV || ifNotVisible) {
                    var oi = null;
                    if (config.hasOwnProperty("oldOID"))
                        oi = config["oldOID"];
                    else
                        oi = r.get("objOID");
                    c = PTC.jst.tree.builderCache.getTreeBuilder(table_id);
                    if (c) {
                        var xrt = c.xref.get(oi);
                        if (xrt)
                            xr = xrt
                    }
                }
            }
        }
        var result = {
            tree: tree,
            xr: xr,
            treeV: treeV
        };
        if (config && config["needCache"])
            result.cache = c;
        return result
    },
    updateTreeRows: function(r, aname, avalue, bypassAPI) {
        if (r) {
            var result = this.getRelatedRows({
                ifNotVisible: false
            }, r);
            if (result.treeV && (r.store.eventsSuspended || bypassAPI)) {
                var xr = result["xr"];
                if (xr) {
                    var l = xr.length;
                    try {
                        var tree_store = result.tree.getStore();
                        tree_store.suspendEvents();
                        for (var i = 0; i < l; i++) {
                            var tree_row = tree_store.getById(xr[i]);
                            if (bypassAPI)
                                tree_row.data[aname] = avalue;
                            else
                                tree_row.set(aname, avalue)
                        }
                    } finally {
                        tree_store.resumeEvents()
                    }
                }
            }
        }
    },
    anyTRowVisible: function(r) {
        if (r) {
            var result = this.getRelatedRows({
                ifNotVisible: false
            }, r);
            if (result.treeV) {
                var xr = result["xr"];
                if (xr) {
                    var l = xr.length;
                    if (l === 0)
                        return false;
                    var tree_store = result.tree.getStore();
                    for (var i = 0; i < l; i++) {
                        var tree_row = tree_store.getById(xr[i]);
                        if (!tree_row.data.rowHidden && !tree_row.data.filtered && !tree_row.data.pfiltered)
                            return true
                    }
                }
            }
        }
        return false
    },
    repaintRows: function(r) {
        if (r) {
            var result = this.getRelatedRows({
                ifNotVisible: false
            }, r);
            if (result.treeV) {
                var xr = result["xr"];
                if (xr) {
                    var l = xr.length;
                    var tree_store = result.tree.getStore();
                    for (var i = 0; i < l; i++) {
                        var tree_row = tree_store.getById(xr[i]);
                        if (tree_row)
                            tree_store.fireEvent("update", tree_store, tree_row, Ext.data.Record.EDIT)
                    }
                }
            } else
                r.store.fireEvent("update", r.store, r, Ext.data.Record.EDIT)
        }
    },
    replaceTreeRowOids: function(r, oldOID, newOID) {
        if (r && !(oldOID === newOID)) {
            var result = this.getRelatedRows({
                ifNotVisible: false,
                needCache: true,
                oldOID: oldOID
            }, r);
            if (result.treeV) {
                var xr = result["xr"];
                if (xr) {
                    var l = xr.length;
                    try {
                        var tree_store = result.tree.getStore();
                        tree_store.suspendEvents();
                        for (var i = 0; i < l; i++) {
                            var tree_row = tree_store.getById(xr[i]);
                            tree_row.set("objOID", newOID);
                            tree_row.set("oid", newOID)
                        }
                    } finally {
                        tree_store.resumeEvents()
                    }
                    if (result.cache) {
                        result.cache.xref.put(newOID, xr);
                        result.cache.xref.remove(oldOID)
                    }
                }
            }
        }
    },
    repaintTree: function(table) {
        if (table) {
            var table_id = table.jcaTableConfig.tableID;
            if (PTC.jst.tree.c.isDisplayVisible(table_id)) {
                var tree = tableUtils.getTable(PTC.jst.tree.c.getTreeId(table_id));
                var s = tree.getStore();
                s.fireEvent("datachanged", s)
            }
        }
    },
    syncTableAndTree: function(colcomp) {
        PTC.jst.tree.c.propagateS(colcomp.tableId)
    },
    copyOrigCFG: function(tid) {
        var origcfg = PTC.jst.getTableConfig(tid)
    },
    preGenerate: function(in_id, in_display) {
        this.id = in_id;
        this.displayId = in_display
    },
    postGenerate: function(id) {
        if (this.id) {
            closeBuildDisplayPopup(colComp.id);
            setSelectedDisplayOption(this.id, this.displayId);
            this.id = null;
            this.displayId = null
        }
    },
    replace: function(colcomp, tree) {
        var ti;
        if (colcomp && tree)
            ti = this.getTreeId(colcomp.tableId);
        var t = tableUtils.getTable(ti);
        var wt = PTC.jst.getExtCmp(ti);
        if (t) {
            PTC.jst.removeAllRows(ti);
            PTC.jst.extu.u.clearRWC(ti);
            t.jcaTableConfig.totalRows = tree.rows.length;
            t.jcaTableConfig.initialRows = tree.rows;
            t.initialLoad();
            this.propagateSelections(colcomp.tableId, ti);
            PTC.jst.visibleRowChange(colcomp.tableId, false)
        }
    },
    propagateSelections: function(tid, trid) {
        var c = PTC.jst.tree.builderCache.getTreeBuilder(tid);
        var xr = c.xref;
        var keys = xr.keySet();
        var ids = [];
        if (keys) {
            var t = tableUtils.getTable(tid);
            var tsm = t.getSelectionModel();
            var tr = tableUtils.getTable(trid);
            var sm = tr.getSelectionModel();
            var s = tr.getStore();
            var selectedRowsDiv = document.getElementById("checkboxesFor_" + trid);
            if (selectedRowsDiv)
                selectedRowsDiv.parentNode.removeChild(selectedRowsDiv);
            tr.jstselcnt = 0;
            var selcnt = 0;
            var selected = true;
            var kl = keys.length;
            for (var k = 0; k < kl; k++) {
                var oi = keys[k];
                if (tsm.isIdSelected(oi)) {
                    var r = xr.get(oi);
                    var row_visible = false;
                    if (r) {
                        var l = r.length;
                        sm.suspendEvents(false);
                        for (var i = 0; i < l; i++) {
                            var si = r[i];
                            if (sm.isIdSelected(si) != selected) {
                                var rc = s.getById(si);
                                if (selected) {
                                    sm.selectRow(rc._index, true, false, rc);
                                    ids.push(getRowContext(rc, tr));
                                    row_visible = true
                                } else
                                    sm.deselectRow(rc._index, false)
                            }
                        }
                        if (row_visible && selected)
                            selcnt++;
                        sm.resumeEvents()
                    }
                }
            }
            tr.jstselcnt = selcnt
        }
        if (ids.length > 0)
            PTC.jca.addSelectionCheckbox(ids, trid)
    },
    propagateS: function(tid) {
        if (tid) {
            var t, tr;
            if (tid.endsWith(this.CDSUFFIX)) {
                t = this.getTableId(tid);
                tr = tid
            } else {
                t = tid;
                tr = this.getTreeId(tid)
            }
            this.propagateSelections(t, tr)
        }
    },
    resetTableDisplayId: function(colcomp) {
        var t = tableUtils.getTable(colcomp.tableId);
        if (t) {
            var wt = Ext.getCmp(PTC.jca.table.getWTablePanelID(t.id));
            if (wt) {
                var c = wt.appFiltersCombo;
                c.suspendEvents();
                c.setValue(c.items[0].text);
                c.resumeEvents()
            }
        }
    },
    resetTreeDisplayId: function(colcomp, displayid) {
        var t = tableUtils.getTable(this.getTreeId(colcomp.tableId));
        if (t) {
            var wt = Ext.getCmp(PTC.jca.table.getWTablePanelID(t.id));
            if (wt) {
                var c = wt.appFiltersCombo;
                c.suspendEvents();
                c.setValue(this.findDisplayText(c, displayid));
                c.resumeEvents()
            }
        }
    },
    resetTVId: function(compid) {
        var trid = this.getTreeId(compid);
        if (this.isDisplayVisible(compid)) {
            var src = trid;
            var target = compid
        } else {
            src = compid;
            target = trid
        }
        var s = Ext.getCmp(PTC.jca.table.getWTablePanelID(src));
        var t = Ext.getCmp(PTC.jca.table.getWTablePanelID(target));
        if (s && t) {
            var tc = t.viewsCombo;
            tc.suspendEvents();
            tc.setValue(s.viewsCombo.getValue());
            tc.resumeEvents()
        }
    },
    findDisplayText: function(c, did) {
        var v = did;
        if (c && c.items) {
            var a = c.items
              , l = c.items.length;
            for (var i = 0; i < l; i++)
                if (a[i].id === did) {
                    v = a[i].text;
                    break
                }
        }
        return v
    },
    revertDisplay: function(colcomp, displayid) {
        if (colcomp) {
            var d = colcomp.currentDisplay;
            if (displayid)
                d = displayid;
            if (Display.ALL_AS_LIST_DISPLAY === d) {
                this.showList(colcomp);
                this.resetTableDisplayId(colcomp)
            } else {
                this.showTree(colcomp);
                this.resetTreeDisplayId(colcomp, d)
            }
        }
    },
    isDisplayVisible: function(tid) {
        var t = tableUtils.getTable(this.getTreeId(tid));
        if (t)
            return !t.hidden;
        return false
    },
    isListVisible: function(colcomp) {
        if (colComp) {
            var t = tableUtils.getTable(colcomp.tableId);
            if (t)
                return !t.hidden
        }
        return false
    },
    hideActive: function(colcomp) {
        if (colcomp) {
            var d = Display.ALL_AS_LIST_DISPLAY === colcomp.currentDisplay;
            this.showComp(colcomp, false, !d);
            if (d)
                this.resetTableDisplayId(colcomp)
        }
    },
    setDirty: function(colcomp) {
        var t = PTC.jst.tree.builderCache.getCachedTB(colcomp.tableId);
        if (t)
            t.init()
    },
    isTreeRegenNeeded: function(displayid, colcomp) {
        var t = PTC.jst.tree.builderCache.getCachedTB(colcomp.tableId);
        if (t)
            if (displayid == t.displayid) {
                PTC.jst.tree.builderCache.resetCache();
                return true
            }
        return true
    },
    showTree: function(colcomp) {
        var success = this.showComp(colcomp, true, true);
        if (!success) {
            var d = Ext.getDom("table__" + this.getTreeId(colcomp.tableId) + "_TABLE");
            if (d)
                success = true
        }
        return success
    },
    hideTree: function(colcomp) {
        return this.showComp(colcomp, false, true)
    },
    showList: function(colcomp) {
        return this.showComp(colcomp, true, false)
    },
    hideList: function(colcomp) {
        return this.showComp(colcomp, false, false)
    },
    hideListDiv: function(colcomp) {
        var d = Ext.getDom("table__" + colcomp.tableId + "_TABLE");
        if (d)
            d.setAttribute("style", "display: none;")
    },
    showListDiv: function(colcomp) {
        var d = Ext.getDom("table__" + colcomp.tableId + "_TABLE");
        if (d)
            d.removeAttribute("style")
    },
    showComp: function(colcomp, show, tree) {
        var success = false;
        var debug = false;
        var collapseInsteadOfHide = false;
        if (colcomp) {
            var tid = colComp.tableId;
            if (tree)
                tid = this.getTreeId(tid);
            if (!debug) {
                var t = tableUtils.getTable(tid);
                if (t)
                    if (collapseInsteadOfHide)
                        ;
                    else {
                        success = true;
                        var state = t.isVisible();
                        if (state !== show) {
                            t.setVisible(show);
                            if (!show)
                                colcomp.prevDisplayTree = tree
                        }
                        var updateSort = true;
                        if (tree && typeof colcomp.prevDisplayTree !== "undefined")
                            updateSort = tree !== colcomp.prevDisplayTree;
                        if (show && updateSort) {
                            var sortInfo = {
                                changeColumns: false
                            };
                            if (tree)
                                sortInfo["serverSortInfo"] = PTC.jca.getMultiColumnSortString(colComp.tableId);
                            else
                                sortInfo["serverSortInfo"] = PTC.jca.getMultiColumnSortString(this.getTreeId(tid));
                            PTC.jst.syncSortInfo(t, sortInfo)
                        }
                        if (show && !tree)
                            t.doLayout.defer(50, t, [true, true]);
                        if (show)
                            PTC.jca.table.handleSelectAllCheckbox(t.getSelectionModel())
                    }
            }
        }
        return success
    }
};
PTC.jst.tree.wu = {
    ruleid: "WHERE_USED",
    option: "InitiallySelected",
    oneLevel: 1,
    allLevels: -1,
    displayid: "Where_Used",
    nl_rows: null,
    cache: {
        proxyset: false,
        registered: false,
        omap: new Map,
        clicked: []
    },
    loadSelected: function(tableId) {
        this.findAndLoad(tableId, this.oneLevel)
    },
    loadAllSelected: function(tableId) {
        this.findAndLoad(tableId, this.allLevels)
    },
    findAndLoad: function(tableId, depth) {
        var tree = Ext.getCmp(tableId);
        if (tree) {
            var all = depth === this.allLevels;
            var notLoaded = {
                rows: [],
                included: new Set,
                processed: new Set,
                recurse: all
            };
            this.registerL(tableId);
            var s = PTC.jst.extu.getSelectedRows(tableId);
            if (s) {
                var dataRowsLength = s.length;
                for (var i = 0; i < dataRowsLength; i++)
                    this.findNodes(tree, s[i], notLoaded);
                if (notLoaded.rows.length === 0)
                    if (all)
                        PTC.jst.tree.expandAllS(tableId);
                    else
                        PTC.jst.tree.expandSelected(tableId);
                else {
                    this.setProxyM(tableId);
                    this.doCollection(tableId, notLoaded.rows, null, depth)
                }
            }
        }
    },
    findNodes: function(tree, c, notLoaded) {
        if (!notLoaded.processed.contains(c.getRecord().id))
            if (!this.saveNode(tree, c, notLoaded))
                if (notLoaded.recurse) {
                    var children = PTC.jst.tree.getAllChildren(c);
                    if (children) {
                        var l = children.length;
                        for (var i = 0; i < l; i++)
                            this.saveNode(tree, children[i], notLoaded)
                    }
                }
    },
    saveNode: function(tree, c, notLoaded) {
        var r = c.getRecord();
        notLoaded.processed.add(r.id);
        if (c.getAttr("_is_leaf"))
            return false;
        store = tree.getStore();
        var nl = !store.isLoadedNode(r) && !this.isCached(r);
        if (nl) {
            notLoaded.rows.push(c);
            notLoaded.included.add(c.getAttr("objOID"));
            return true
        }
        return false
    },
    doCollection: function(tableId, objs, postF, depth) {
        this.initCache(objs);
        var colComp = getCollectionComponentByTableId(tableId);
        colComp.postICCB = "PTC.jst.tree.wu.postF";
        if (depth === this.allLevels) {
            colComp.postICCB = "PTC.jst.tree.wu.postFAll";
            this.nl_rows = objs
        }
        if (postF)
            colComp.postICCB = postF;
        colComp.mergeCOF = "PTC.jst.tree.wu.saveChild";
        colComp.overrideLocalICCB = "PTC.jst.tree.wu.localCB";
        var rule = colComp.getUICRule(this.ruleid);
        rule.setRecursionLimit(depth);
        var collections = rule.getOptionById(this.option).collections;
        if (collections && collections.length > 0)
            doCollections(colComp.id, collections, objs)
    },
    doCollectionClick: function(tableId, rc) {
        this.cache.clicked = [new JSTRec(rc,rc.store.jsca_table)];
        this.doCollection(tableId, this.cache.clicked, "PTC.jst.tree.wu.postFClick", this.oneLevel)
    },
    setProxyM: function(tableId) {
        var store = PTC.jst.getStore(tableId);
        if (store && !this.cache.proxyset) {
            var p = new Ext.data.MemoryProxy({
                total: 0,
                rows: []
            });
            p.on("beforeload", PTC.jst.tree.wu.beforeload);
            store.proxy = p;
            this.cache.proxyset = true
        }
    },
    postF: function(tableId) {
        try {
            PTC.jst.tree.expandSelected(tableId)
        } catch (e) {
            jsca.error(e)
        }
        closeCollectingPopup()
    },
    postFAll: function(tableId) {
        try {
            var nl = this.nl_rows;
            for (var i = 0; i < nl.length; i++) {
                var r = nl[i].getRecord();
                r.store.expandNode(r)
            }
            PTC.jst.tree.expandAllS(tableId)
        } catch (e) {
            jsca.error(e)
        }
        this.nl_rows = null;
        closeCollectingPopup()
    },
    postFClick: function(tableId) {
        try {
            var objs = this.cache.clicked;
            if (objs.length > 0) {
                this.cache.clicked = null;
                PTC.jst.tree.expandSelected(tableId, objs)
            }
        } catch (e) {
            jsca.error("Except in post where used function " + e)
        }
        closeCollectingPopup()
    },
    beforeload: function(proxy, params) {
        var si = params.e;
        var level = params.level;
        var tid = params.tableID[0];
        var children = [];
        var all = true;
        var tree = Ext.getCmp(tid);
        if (tree) {
            var util = PTC.jst.tree.wu;
            var s = tree.getStore();
            var rc = s.getById(si);
            if (rc) {
                if (!util.isCached(rc))
                    return false;
                var poid = rc.data.objOID;
                var treeb = PTC.jst.tree.builderCache.getTreeBuilder(tid, util.displayid);
                util.createChildren(si, poid, all, level, treeb, children)
            }
        }
        proxy.data = {
            total: children.length,
            rows: children
        };
        return true
    },
    createChildren: function(precid, poid, all, level, treeb, children) {
        var c = this.cache.omap.get(poid);
        if (c) {
            var nlevel = level + 1;
            for (var i = 0; i < c.length; i++) {
                var node = treeb.initNode(precid, null, c[i]);
                if (node["_is_leaf"]) {
                    var tc = this.cache.omap.get(node.objOID);
                    if (tc && tc.length > 0)
                        node["_is_leaf"] = false
                }
                node["_level"] = nlevel;
                children.push(node);
                if (all && !node["_is_leaf"])
                    this.createChildren(node.id, node.objOID, all, nlevel, treeb, children)
            }
        }
    },
    beforeexpand: function(tree, rc) {
        var loaded = false;
        if (rc) {
            loaded = rc.store.isLoadedNode(rc);
            if (!loaded) {
                var util = PTC.jst.tree.wu;
                util.setProxyM(tree.jscaTableID);
                loaded = util.isCached(rc);
                if (!loaded)
                    loaded = util.loadChildren(rc)
            }
        }
        return loaded
    },
    registerL: function(tableId) {
        if (tableId == this.tid)
            if (!this.cache.registered) {
                var cmp = PTC.jst.getExtCmp(tableId);
                if (cmp) {
                    var p = cmp.gridPanel;
                    p.store.on("beforeexpandnode", PTC.jst.tree.wu.beforeexpand);
                    p.deselectRowsOnCollapse = true;
                    this.cache.registered = true
                }
            }
    },
    initCache: function(objs) {
        var om = this.cache.omap;
        for (var i = 0; i < objs.length; i++)
            om.put(objs[i].getAttr("objOID"), [])
    },
    saveChild: function(tableId, item) {
        var om = this.cache.omap;
        var poids = Object.keys(item.includedBys.map);
        if (poids.length > 0)
            for (var i = 0, len = poids.length; i < len; i++) {
                var poid = poids[i];
                if (om.containsKey(poid))
                    om.get(poid).push(item);
                else
                    om.put(poid, [item])
            }
    },
    localCB: function(colCompId, objs) {
        if (objs && objs.length > 0) {
            var colComp = getCollectionComponent(colCompId);
            if (colComp) {
                var tid = colComp.tableId;
                var util = PTC.jst.tree.wu;
                for (var i = 0; i < objs.length; i++)
                    util.saveChild(tid, objs[i]);
                if (util.cache.clicked.length > 0)
                    util.postFClick(tid);
                else
                    util.postF(tid)
            }
        }
    },
    loadChildren: function(rc) {
        this.doCollectionClick(this.tid, rc);
        return false
    },
    getP: function(item) {
        var m = item.includedBys.map;
        for (var k in m)
            if (m.hasOwnProperty(k))
                return k;
        return null
    },
    isCached: function(r) {
        return this.cache.omap.containsKey(r.data.objOID)
    }
};
jstables.srchfuncs = new Object;
function getImageAHTML(n, h, id) {
    var html = new Array(n);
    for (var i = 0; i < n; i++) {
        html.push("<div>");
        html.push('<a name="');
        html.push(id);
        html.push("r");
        html.push(i);
        html.push('">');
        html.push("<img height=");
        html.push(h);
        html.push(' width=1 src="');
        html.push("com/ptc/windchill/cadx/images/sp.gif");
        html.push('"></a>');
        html.push("</div>")
    }
    return html.join("")
}
function swapInRowImagesP2(t) {
    var el = t.getPageScrollDIVElemForStdTbl();
    if (el != null) {
        var tb = t.getDOMTblElemForStdTbl();
        var trh = tb.rows.length > 1 ? tb.rows[1].offsetHeight : tb.rows[0].offsetHeight;
        el.innerHTML = getImageAHTML(t.visibleCount, trh + 1, t.id + "_sd_image")
    }
}
function jumpToRowLocationReset(tid, rownum) {
    var element = document.getElementsByName(tid + "_sd_image" + "r" + rownum);
    if (element && element[0] && element[0].parentNode && element[0].parentNode.offsetTop >= 0)
        $(tid + "_sd").scrollTop = element[0].parentNode.offsetTop
}
function jumpToRowLocationId(id) {
    var winloc = window.location.href;
    var i = winloc.lastIndexOf("#");
    if (i > -1)
        winloc = winloc.substr(0, i);
    window.location.href = winloc + "#" + id
}
function stopEventPropagation(evt) {
    if (Ext.isIE)
        evt.cancelBubble = true;
    else
        evt.stopPropagation();
    return false
}
function focusSearchBox() {
    var sf = document.getElementById("srchjstable");
    if (sf != null)
        sf.focus()
}
function showFindInJSTablePopup(tableid) {
    var td = jstables[tableid];
    if (td == null) {
        alert("Unable to search table with id=" + tableid);
        return
    }
    var sa = jstables.srchfuncs.createJSTSrchObjArray(td);
    if (sa.length == 0) {
        alert("Table has no search text!");
        return
    }
    var stdt = OLD_getTableById(tableid);
    if (stdt.viewport)
        swapInRowImagesP2(stdt);
    else
        jstables.srchvars.domindex = null;
    var ohtml = getJSTSrchHTML(td);
    var pd = new PopupDef(tableid + "_p");
    pd.alwaysVisible = true;
    pd.fixedWidth = true;
    pd.width = ohtml.width;
    pd.height = 120;
    pd.onkeypress = "javascript:stopEventPropagation(event)";
    pd.onlyOnePopupPerPage = true;
    var pdel = displayWindow(pd, ohtml.html, null, jstables.srchvars.title);
    setTimeout(focusSearchBox, 50);
    var t = jstables.srchvars.active = pdel;
    jstables.srchvars.stext = "";
    jstables.srchvars.mc = false;
    jstables.srchvars.td = td;
    jstables.srchvars.sa = sa;
    jstables.srchvars.row = 0;
    jstables.srchvars.col = -1;
    jstables.srchvars.on = true;
    jstables.srchvars.update = false
}
function toggleSrchBtns() {
    var el = document.getElementById("srchjstable");
    var text = el.value;
    if (text.length == 0) {
        htmlcompDisableButton("srchjstablep");
        htmlcompDisableButton("srchjstablen")
    } else {
        htmlcompEnableButton("srchjstablep");
        htmlcompEnableButton("srchjstablen")
    }
}
function setJSTSrchText() {
    var s = jstables.srchvars;
    var el = document.getElementById("srchjstable");
    if (el != null) {
        var text = el.value;
        if (text.length > 0)
            s.stext = text.replace(/[\$\.\*\+\?\=\!\:\|\/\(\)\[\]\{\}\^\\]/g, "\\$&")
    }
}
function setJSTSrchCase() {
    var s = jstables.srchvars;
    var el = document.getElementById("mcjstable");
    if (el != null)
        if (el.checked)
            s.mc = true;
        else
            s.mc = false
}
function JSTFindPrev() {
    jstables.srchvars.forward = false;
    srchJST(jstables.srchvars)
}
function JSTFindNext() {
    jstables.srchvars.forward = true;
    srchJST(jstables.srchvars)
}
function JSTCancelSrch() {
    var s = jstables.srchvars;
    var ptd = s.ptd;
    if (ptd != null) {
        ptd.removeAttribute("style");
        s.ptd = null
    }
    var pdel = s.active;
    if (pdel != null) {
        hidePopup(pdel);
        s.active = null
    }
    jstables.srchvars.on = false
}
function JSTSrchKeyDown(event) {
    var keyNum = event.which ? event.which : event.keyCode;
    if (keyNum == 13) {
        var el = document.getElementById("srchjstable");
        var text = el.value;
        if (text != null && text.length > 0) {
            setJSTSrchText();
            if (jstables.srchvars.hasOwnProperty("forward") && !jstables.srchvars.forward)
                JSTFindPrev();
            else
                JSTFindNext()
        }
    }
    return true
}
function getJSTSrchHTML(tableid) {
    var t = jstables.srchvars;
    var ohtml = new Object;
    var charpx = 8
      , input_chkbox = 160
      , button_pad = 16;
    var w1 = (t.label.length + t.matchcase.length) * 8 + input_chkbox;
    var w2 = button_pad * 3 + (t.next.length + t.prev.length + t.cancel.length) * 8;
    w1 > w2 ? (ohtml.width = w1) : w2;
    var html = new Array;
    html.push('<div class="findintable">');
    html.push('<label class="findintableflds" for="srchjstable">' + t.label + "</label>");
    html.push("<input class='findintableflds' type=text size='20' id='srchjstable' onkeydown='javascript:JSTSrchKeyDown(event);' onkeyup='javascript:toggleSrchBtns();' onchange='javascript:setJSTSrchText();'></input>");
    html.push("<input class='findintableflds' type=checkbox id='mcjstable' onchange='javascript:setJSTSrchCase();'></input>");
    html.push('<label class="findintableflds" for="mcjstable">' + t.matchcase + "</label>");
    html.push("</div>");
    html.push('<div class="btnslayout">');
    html.push("<button id='srchjstablep' onclick='javascript:JSTFindPrev();'  class='disabledBtn' disabled>");
    html.push(t.prev);
    html.push("</button>");
    html.push("<button id='srchjstablen' onclick='javascript:JSTFindNext();' class='disabledBtn' disabled>");
    html.push(t.next);
    html.push("</button>");
    html.push("<button id='srchjstablec' onclick='javascript:JSTCancelSrch();' class='enabledBtn'>");
    html.push(t.cancel);
    html.push("</button>");
    html.push("</div>");
    ohtml.html = html.join("");
    return ohtml
}
function findTextVPJST(srch) {
    var sa = srch.sa;
    var l = sa.length;
    var nf = true;
    var r = srch.row;
    var c = srch.col;
    var td = srch.td;
    var forward = srch.forward;
    var inc = 1;
    var si = 0;
    if (!forward) {
        inc = -1;
        si = l - 1
    }
    if (c == -1)
        c = 0;
    else if (c == l - 1 && forward) {
        c = 0;
        r++
    } else if (c == 0 && !forward) {
        c = l - 1;
        r--
    } else
        c = c + inc;
    var rx = null;
    if (srch.mc)
        rx = new RegExp(srch.stext);
    else
        rx = new RegExp(srch.stext,"i");
    var stdt = OLD_getTableById(td.id);
    var vc = stdt.visibleCount;
    var vr = stdt.visibleRows;
    var j = r;
    var restart = true;
    var needupdate = true;
    while (restart) {
        restart = false;
        if (vc > 0)
            while (nf && (forward ? j < vc : j > -1)) {
                var row = stdt.rows[vr[j]];
                for (var i = c; forward ? i < l : i > -1; i = i + inc) {
                    var so = sa[i];
                    var text = so.sfunc(td, so.col, row);
                    var f = -1;
                    if (text != null && text.length > 0)
                        f = text.search(rx);
                    if (f != -1) {
                        nf = false;
                        break
                    }
                }
                if (nf) {
                    c = si;
                    j = j + inc
                }
            }
        if (!nf) {
            srch.row = j;
            srch.col = i;
            srch.jumpid = td.id + "_sd_image" + "r" + j;
            needupdate = true;
            if (j < stdt.visibleTop || j > stdt.visibleTop + stdt.pageSize - 1)
                if (navigation.isShell())
                    jumpToRowLocationReset(td.id, j);
                else
                    jumpToRowLocationId(td.id + "_sd_image" + "r" + (j - 4 < 4 ? 0 : j - 4));
            srch.update = true
        } else {
            srch.update = false;
            var msg = forward ? srch.msgb : srch.msge;
            needupdate = false;
            restart = confirm(msg);
            if (restart) {
                j = forward ? 0 : vc - 1;
                c = si
            }
        }
        if (needupdate) {
            var targetedCell = srchJSTFinal();
            if (targetedCell) {
                var targetedRow = targetedCell.parentNode;
                var scrdiv = targetedRow.parentNode.parentNode.parentNode;
                var max_scrleft = scrdiv.scrollWidth - scrdiv.offsetWidth;
                var scrollDiv = scrdiv.tagName === "DIV" && max_scrleft > 2;
                if (scrollDiv) {
                    var cell_leftedge = targetedCell.offsetLeft;
                    var cell_rightedge = cell_leftedge + targetedCell.offsetWidth;
                    if (cell_leftedge < scrdiv.scrollLeft || scrdiv.scrollLeft + scrdiv.offsetWidth < cell_rightedge)
                        scrdiv.scrollLeft = cell_leftedge < max_scrleft ? cell_leftedge : max_scrleft
                } else {
                    var xscroll = targetedCell.cellIndex < 4 ? targetedCell.offsetLeft : targetedRow.cells[targetedCell.cellIndex - 4].offsetLeft;
                    var yscroll = PTC.browser.getScrollY();
                    setTimeout("window.scrollTo(" + xscroll + "," + yscroll + ");", 0)
                }
            }
        }
    }
}
function findTextDOMJST(srch) {
    var sa = srch.sa;
    var l = sa.length;
    var nf = true;
    var r = srch.row;
    var c = srch.col;
    var td = srch.td;
    var forward = srch.forward;
    var inc = 1;
    var si = 0;
    if (!forward) {
        inc = -1;
        si = l - 1
    }
    if (c == -1)
        c = 0;
    else if (c == l - 1 && forward) {
        c = 0;
        r++
    } else if (c == 0 && !forward) {
        c = l - 1;
        r--
    } else
        c = c + inc;
    var rx = null;
    if (srch.mc)
        rx = new RegExp(srch.stext);
    else
        rx = new RegExp(srch.stext,"i");
    var stdt = OLD_getTableById(td.id);
    var domindex = null;
    var vr = stdt.rows;
    var vc = vr.length;
    if (!srch["domindex"] && vc > 0) {
        domindex = new Array(vc);
        for (var vi = 0; vi < vc; vi++)
            domindex[vr[vi].index] = vi;
        srch.domindex = domindex
    }
    domindex = srch.domindex;
    var j = r;
    var restart = true;
    var needupdate = true;
    while (restart) {
        restart = false;
        if (vc > 0)
            while (nf && (forward ? j < vc : j > -1)) {
                var row = vr[domindex[j]];
                for (var i = c; forward ? i < l : i > -1; i = i + inc) {
                    var so = sa[i];
                    var text = so.sfunc(td, so.col, row);
                    var f = -1;
                    if (text != null && text.length > 0)
                        f = text.search(rx);
                    if (f != -1) {
                        nf = false;
                        break
                    }
                }
                if (nf) {
                    c = si;
                    j = j + inc
                }
            }
        if (!nf) {
            srch.row = j;
            srch.col = i;
            needupdate = true;
            if (j < stdt.visibleTop || j > stdt.visibleTop + stdt.pageSize - 1)
                jumpToRowLocationId(td.id + "_sd_image" + "r" + (j - 4 < 4 ? 0 : j - 4));
            srch.update = true
        } else {
            srch.update = false;
            var msg = forward ? srch.msgb : srch.msge;
            needupdate = false;
            restart = confirm(msg);
            if (restart) {
                j = forward ? 0 : vc - 1;
                c = si
            }
        }
        if (needupdate) {
            var targetedCell = srchJSTFinal();
            if (targetedCell) {
                var targetedRow = targetedCell.parentNode;
                var scrdiv = targetedRow.parentNode.parentNode.parentNode;
                var max_scrleft = scrdiv.scrollWidth - scrdiv.offsetWidth;
                var scrollDiv = scrdiv.tagName === "DIV" && max_scrleft > 2;
                if (scrollDiv) {
                    var cell_leftedge = targetedCell.offsetLeft;
                    var cell_rightedge = cell_leftedge + targetedCell.offsetWidth;
                    if (cell_leftedge < scrdiv.scrollLeft || scrdiv.scrollLeft + scrdiv.offsetWidth < cell_rightedge)
                        scrdiv.scrollLeft = cell_leftedge < max_scrleft ? cell_leftedge : max_scrleft
                } else {
                    var xscroll = targetedCell.cellIndex < 4 ? targetedCell.offsetLeft : targetedRow.cells[targetedCell.cellIndex - 4].offsetLeft;
                    var yscroll = PTC.browser.getScrollY();
                    setTimeout("window.scrollTo(" + xscroll + "," + yscroll + ");", 0)
                }
            }
        }
    }
}
function srchJST(srch) {
    var t = OLD_getTableById(srch.td.id);
    if (t.viewport)
        findTextVPJST(srch);
    else
        findTextDOMJST(srch)
}
jstables.srchfuncs.createJSTSrchObjArray_internal = function(td, func) {
    var ro = js_renderers.ro;
    var rot = js_renderers.rotypes;
    var columns = td.columns;
    var cell_index = 0;
    var srch_array = new Array;
    for (var i = 0, l = columns.length; i < l; i++) {
        var column = columns[i];
        var colid = column.id;
        var r = null;
        var s = td.secureAttributesSet;
        if (s != null && s.contains(colid))
            r = ro["secure"];
        else if (column.rt != null)
            r = rot[column.rt];
        else
            r = ro[colid];
        var colInfo = func.call(this, r, srch_array, td);
        if (colInfo) {
            colInfo.attrid = colid;
            colInfo.cell = cell_index;
            colInfo.col = column;
            srch_array.push(colInfo)
        }
        var cell_increment = 1;
        if (column.multipleCells > -1)
            cell_increment = column.multipleCells;
        cell_index = cell_index + cell_increment
    }
    return srch_array
}
;
jstables.srchfuncs.createJSTSrchObjArray = function(td) {
    return jstables.srchfuncs.createJSTSrchObjArray_internal(td, jstables.srchfuncs.createJSTSrchObjArray.closure)
}
;
jstables.srchfuncs.createJSTSrchObjArray.closure = function(r, srch_array, td) {
    if (r != null && r.sfunc != null) {
        var s = new Object;
        s.sfunc = r.sfunc;
        return s
    }
}
;
jstables.srchfuncs.createExportObjArray = function(td) {
    return jstables.srchfuncs.createJSTSrchObjArray_internal(td, jstables.srchfuncs.createExportObjArray.closure)
}
;
jstables.srchfuncs.createExportObjArray.closure = function(r, srch_array, td) {
    if (r != null && (r.sfunc != null || r.efunc != null)) {
        var s = new Object;
        if (r.sfunc != null)
            s.sfunc = r.sfunc;
        if (r.efunc != null)
            s.efunc = r.efunc;
        return s
    }
}
;
function srchJSTFinal() {
    var cell = null;
    var s = jstables.srchvars;
    if (s != null && s.on) {
        var stdt = OLD_getTableById(s.td.id);
        if (stdt.viewport && !isIEUserAgent())
            refreshMe(stdt.getPageScrollDIVElemForStdTbl(), stdt.id);
        cell = updateSrchCell(stdt)
    }
    return cell
}
function updateSrchCell(stdt, override) {
    var s = jstables.srchvars;
    var run = override != null ? override : s.update;
    var ntd = null;
    if (s != null && s.on && run) {
        var ptd = s.ptd;
        if (ptd != null) {
            ptd.removeAttribute("style");
            s.ptd = null
        }
        if (s.col >= 0)
            ntd = getCurrentSrchCell(s, stdt);
        if (ntd != null && s.stext != "") {
            ntd.style.background = "#3D61D9";
            ntd.style.color = "#ffffff";
            s.ptd = ntd;
            s.update = false
        }
    }
    return ntd
}
function getCurrentSrchCell(s, stdt) {
    if (stdt.viewport) {
        var r = s.row;
        if (r < stdt.visibleTop || r > stdt.visibleTop + stdt.pageSize - 1)
            return null;
        var ci = s.sa[s.col].cell;
        var theDOMTbl = null
          , theTableBody = null
          , tre = null;
        if (stdt.locked) {
            theDOMTbl = stdt.getLockedColsTbl();
            theTableBody = theDOMTbl.tBodies[1]
        } else {
            theDOMTbl = stdt.getDOMTblElemForStdTbl();
            theTableBody = theDOMTbl.tBodies[1]
        }
        if (theTableBody.rows && theTableBody.rows.length > 0) {
            tre = theTableBody.rows[r - stdt.visibleTop];
            var cellsl = tre.cells.length;
            if (stdt.locked && ci >= cellsl) {
                ci = ci - cellsl;
                theDOMTbl = stdt.getDOMTblElemForStdTbl();
                theTableBody = theDOMTbl.tBodies[1];
                tre = theTableBody.rows[r - stdt.visibleTop]
            }
            if (ci < tre.cells.length)
                return tre.cells[ci]
        }
    } else {
        var ci = s.sa[s.col].cell;
        var tre = stdt.getDomTblRowForStdTblRow(stdt.rows[s.row]);
        if (ci < tre.cells.length)
            return tre.cells[ci]
    }
    return null
}
PTC.jst.sl = {
    SL_VALID_TYPE: "slvtype",
    SL_MODIFIABLE: "slmodifiable",
    SL_TABLE_ATTR_KEYS: "sltableattrs",
    SL_TABLE_FORM_KEYS: "slformattrs",
    SL_JSBRIDGE_KEY: "slattri",
    SL_CREATE: "slcreate",
    SLOIRID: "JST_SL_CREATE",
    isEnabled: function(tableId) {
        var td = PTC.jst.getTableDescriptor(tableId);
        if (td && td.hasOwnProperty(this.SL_TABLE_ATTR_KEYS))
            return true;
        return false
    },
    renderTDSL: function(tabledesc, column, row) {
        return PTC.jst.sl.renderCell(tabledesc, column, row)
    },
    renderCell: function(tabledesc, column, row) {
        if (!this.isValidType(tabledesc, column, row.item) || row.data.isExcluded() === true)
            return " ";
        var g = getTableEnumDescriptor(tabledesc, column.id);
        if (this.isColumnModifiable(column) && this.isModifiable(row.item))
            return this.renderModifiableCell(tabledesc, column, row, g);
        var enumvalues = g.v;
        var edef = this.getDefaultV(tabledesc.id, column.id, row.item, enumvalues);
        if (edef)
            return renderTDEnum(tabledesc, column, row, enumvalues, edef);
        return renderTDEnum(tabledesc, column, row, enumvalues)
    },
    isModifiable: function(item) {
        if (item && item.hasOwnProperty(this.SL_MODIFIABLE))
            return item[this.SL_MODIFIABLE];
        return false
    },
    isColumnModifiable: function(column) {
        return column.modifiable
    },
    renderModifiableCell: function(tabledesc, column, row, g) {
        var enumvalues = null;
        var enumR = null;
        var slEnabled = null;
        var slCustom = null;
        if (g) {
            enumvalues = g.v;
            enumR = g.e;
            slEnabled = g.isEnabled;
            slCustom = g.isCustom
        }
        var oir = this.getOIR(tabledesc, column, row.item);
        var override = null;
        if (oir) {
            var value = this.getCreoV(oir, row.item);
            if (oir.serverA || oir.immutable) {
                if (!value) {
                    value = oir.serverD;
                    if (oir.serverA) {
                        value = this.getServerAssignedText();
                        enumvalues = null
                    }
                }
                return this.renderAsReadonly(tabledesc, column, row, value, enumvalues)
            }
            if (!value && oir.serverD)
                override = oir.serverD;
            if (enumvalues && oir.enumR)
                enumR = oir.enumR
        }
        if (enumvalues)
            return this.renderSLSelect(tabledesc.id, column.id, row.item, enumvalues, enumR, override, slEnabled, isMultiValuedColumn(column));
        else if (slCustom && !slEnabled) {
            var defaultvalue = "";
            var enumvC = {};
            var enumdC = {};
            enumvC[defaultvalue] = "";
            enumdC[defaultvalue] = true;
            var oldvalue = row.item[column.id + "_disabled"] ? row.item[column.id + "_disabled"] : row.item[column.id];
            if (oldvalue) {
                enumvC[oldvalue] = PTC.util.HTMLEncoder.encodeForHTMLContent(oldvalue);
                enumdC[oldvalue] = false
            }
            return this.renderSLSelect(tabledesc.id, column.id, row.item, enumvC, enumdC, override, slEnabled, isMultiValuedColumn(column))
        }
        return this.renderSLInput(tabledesc.id, column.id, row.item, override, slEnabled)
    },
    renderSLSelect: function(table_id, column_id, item, enumv, enumd, override, slEnabled, isMultiSLValues) {
        var mesg = {};
        var row_id = item["id"];
        var evalue = item[column_id];
        var oldvalue = item.hasOwnProperty(column_id + "_disabled") ? item[column_id + "_disabled"] : null;
        if (override)
            evalue = override;
        if (!evalue || evalue === "")
            evalue = this.getDefaultV(table_id, column_id, item, enumv);
        if (enumv) {
            var selectDOM = "";
            if (!isMultiSLValues || !slEnabled)
                selectDOM = this.buildSingleSelectDOM(table_id, row_id, column_id, item, enumv, enumd, evalue, oldvalue, slEnabled);
            else
                selectDOM = this.buildMultiSelectDOM(table_id, row_id, column_id, item, enumv, enumd, evalue, oldvalue);
            return selectDOM
        }
        return ""
    },
    showHideMultiSelectCheckBoxes: function(outerDivId, checkBoxDivId, table_id, row_id, column_id) {
        var checkboxesDiv = document.getElementById(checkBoxDivId);
        var expanded = checkboxesDiv.style.display === "block";
        if (!expanded) {
            checkboxesDiv.style.display = "block";
            var outerDiv = document.getElementById(outerDivId);
            if (!outerDiv.getAttribute("blurEvtAttached")) {
                var that = this;
                if (Ext.isGecko)
                    outerDiv.addEventListener("focusout", function(evt) {
                        that.handleMultiValuedOnBlur(evt, checkBoxDivId, table_id, row_id, column_id)
                    }, true);
                else
                    outerDiv.addEventListener("blur", function(evt) {
                        that.handleMultiValuedOnBlur(evt, checkBoxDivId, table_id, row_id, column_id)
                    }, true);
                outerDiv.setAttribute("blurEvtAttached", true)
            }
        } else
            this.updateMultiValuedItem(checkboxesDiv, table_id, row_id, column_id)
    },
    handleMultiValuedOnBlur: function(evt, checkBoxDivId, table_id, row_id, column_id) {
        var target = evt.relatedTarget || document.activeElement;
        var targetId = "";
        if (target)
            if (target.tagName === "LABEL") {
                var forAtttrValue = target.getAttribute("for");
                if (forAtttrValue)
                    targetId = forAtttrValue
            } else if (target.id)
                targetId = target.id;
        var uniqueMultiIdPrefix = this.getElemId(table_id, column_id, row_id) + "_htmlcomp_multivalue_";
        if (targetId && targetId.indexOf(uniqueMultiIdPrefix) === 0)
            return;
        else {
            var checkboxesDiv = document.getElementById(checkBoxDivId);
            this.updateMultiValuedItem(checkboxesDiv, table_id, row_id, column_id)
        }
    },
    updateMultiValuedItem: function(checkboxesDiv, tableId, rowId, columnId) {
        var value = [];
        var checkboxes = checkboxesDiv.getElementsByTagName("INPUT");
        if (checkboxes)
            for (var i in checkboxes) {
                var checkbox = checkboxes[i];
                if (checkbox.type === "checkbox" && checkbox.checked)
                    value.push(checkbox.value)
            }
        var stdrow = PTC.jst.extu.getRowFromId(tableId, rowId);
        checkboxesDiv.style.display = "none";
        if (value.length == 1 && value[0] === "NULL" && stdrow.getAttr(columnId) === "")
            return;
        else
            stdrow.setAttr(columnId, value)
    },
    validateMultiSelectChoice: function(event, currentCheckBoxId, checkBoxDivId) {
        var checkboxesDiv = document.getElementById(checkBoxDivId);
        var currentCheckBox = document.getElementById(currentCheckBoxId);
        var currentCheckBoxStatus = currentCheckBox.checked;
        var currentCheckBoxValue = currentCheckBox.value;
        var checkboxes = checkboxesDiv.getElementsByTagName("INPUT");
        for (var i in checkboxes) {
            var checkbox = checkboxes[i];
            if (checkbox.type === "checkbox")
                if (currentCheckBoxValue === "NULL" && checkbox.value !== "NULL")
                    checkbox.checked = false;
                else if (currentCheckBoxValue !== "NULL" && checkbox.value === "NULL")
                    checkbox.checked = false
        }
        if (Ext.isIE)
            event.cancelBubble = true;
        else
            event.stopPropagation()
    },
    buildMultiSelectDOM: function(table_id, row_id, column_id, item, enumv, enumd, evalue, oldvalue, slEnabled) {
        var uniqueIdPrefix = this.getElemId(table_id, column_id, row_id);
        var html = [];
        var outerDivId = uniqueIdPrefix + "_htmlcomp_multivalue_outerDivId";
        var checkBoxDivId = uniqueIdPrefix + "_htmlcomp_multivalue_checkBoxDivId";
        var selectOptionsId = uniqueIdPrefix + "_htmlcomp_multivalue_selectOptionsId";
        var selectDivId = uniqueIdPrefix + "_htmlcomp_multivalue_selectDivId";
        var selectCmpId = uniqueIdPrefix + "_htmlcomp_multivalue_selectCmpId";
        var overSelectDivId = uniqueIdPrefix + "_htmlcomp_multivalue_overSelectDivId";
        html.push('<div tabIndex="0" class="htmlcomp_multiValued_multiselect" id="' + outerDivId + '">');
        html.push('<div class="htmlcomp_multiValued_selectBox" id="' + selectDivId + '" onclick="PTC.jst.sl.showHideMultiSelectCheckBoxes(\'' + outerDivId + "', '" + checkBoxDivId + "', '" + table_id + "', '" + row_id + "', '" + column_id + "')\">");
        html.push('<select id="' + selectCmpId + '">');
        var checkBoxHeadingText = getBundleString("com.ptc.core.htmlcomp.htmlcompResource.SELECT_AN_OPTION");
        var displayLabelValues = [];
        var checkBoxesHtml = [];
        for (var ekey in enumv)
            if (enumv.hasOwnProperty(ekey) && (evalue === ekey || enumd[ekey] || oldvalue === ekey)) {
                if (!enumd[ekey] && !oldvalue && evalue === ekey)
                    item[column_id + "_disabled"] = evalue;
                var checkBoxId = uniqueIdPrefix + "_htmlcomp_multivalue_chk_box_" + ekey;
                var checked = "";
                if (evalue.indexOf(ekey) != -1) {
                    checked = "checked";
                    displayLabelValues.push(enumv[ekey])
                }
                checkBoxesHtml.push('<label for="' + checkBoxId + '" onClick="PTC.jst.sl.validateMultiSelectChoice(event, \'' + checkBoxId + "', '" + checkBoxDivId + "')\">");
                checkBoxesHtml.push("<input type='checkbox' " + checked + " id='" + checkBoxId + "' value ='" + ekey + "'/>" + enumv[ekey] + "</label>")
            }
        if (displayLabelValues.length > 2) {
            var selected_text = getBundleString("com.ptc.core.htmlcomp.htmlcompResource.SELECTED");
            selected_text += " (" + displayLabelValues.length + ")";
            checkBoxHeadingText = selected_text
        } else if (displayLabelValues.length > 0)
            checkBoxHeadingText = displayLabelValues.join(",");
        html.push("<option id='" + selectOptionsId + "'>" + checkBoxHeadingText + "</option>");
        html.push("</select>");
        html.push("<div class='htmlcomp_multiValued_overSelect' id='" + overSelectDivId + "'></div>");
        html.push("</div>");
        html.push("<div class='htmlcomp_multiValued_checkboxes' id='" + checkBoxDivId + "' >");
        html = html.concat(checkBoxesHtml);
        html.push("</div></div>");
        return html.join("")
    },
    buildSingleSelectDOM: function(table_id, row_id, column_id, item, enumv, enumd, evalue, oldvalue, slEnabled) {
        var html = [];
        var slDisalbedStr = slEnabled ? "" : "disabled";
        html.push("<SELECT " + slDisalbedStr + ' style="width: 99%" id="' + this.getElemId(table_id, column_id, row_id) + '" ');
        html.push('name="' + this.getSelectName(column_id, row_id, "combobox") + '" ');
        html.push(this.getChangeListener(table_id, column_id, row_id) + ">");
        var cnt = 0;
        var v;
        for (var ekey in enumv)
            if (enumv.hasOwnProperty(ekey) && (evalue === ekey || enumd[ekey] || oldvalue === ekey)) {
                if (!enumd[ekey] && !oldvalue && evalue === ekey)
                    item[column_id + "_disabled"] = evalue;
                html.push('<OPTION id="' + this.getElemId(table_id, column_id, row_id, ekey) + '" value="' + ekey + '"' + (evalue == ekey ? " SELECTED" : "") + ">" + enumv[ekey] + "</OPTION>");
                cnt++;
                v = enumv[ekey]
            }
        html.push("</SELECT>");
        if (cnt < 2)
            return replaceCharsForInnerHtml(v, false);
        return html.join("")
    },
    renderSLSelectAlt: function(table_id, column_id, item, enumv) {},
    renderSLInput: function(table_id, column_id, item, override, slEnabled) {
        var row_id = item["id"];
        var value = item[column_id];
        if (override)
            value = override;
        var style = "width: 98%";
        var html = [];
        var slDisalbedStr = slEnabled ? "" : "disabled";
        html.push("<input " + slDisalbedStr + ' type="text"');
        html.push(' id="' + this.getElemId(table_id, column_id, row_id) + '" ');
        html.push('name="' + this.getSelectName(column_id, row_id, "textbox") + '" ');
        if (!value)
            value = "";
        html.push('value="' + replaceCharsForInnerHtml(value, false) + '" style="' + style + '" ');
        html.push(this.getChangeListener(table_id, column_id, row_id) + ">");
        return html.join("")
    },
    renderSLInputAlt: function(table_id, column_id, item) {},
    getChangeListener: function(table_id, column_id, row_id) {
        return "onchange=\"PTC.jst.sl.setInRecord('" + table_id + "', '" + column_id + "', '" + row_id + "', this)\""
    },
    getSelectName: function(col_id, row_id, suffix) {
        return "accessPermission$ManageSecurity$" + row_id + "$___SecurityLabel_" + col_id + "___" + suffix
    },
    getElemId: function(table_id, col_id, row_id, suffix) {
        var eid = getSubmitFormId(table_id, col_id, row_id);
        if (suffix)
            eid += suffix;
        return eid
    },
    isValidType: function(tabledesc, column, item) {
        return item[this.SL_VALID_TYPE]
    },
    renderAsReadonly: function(tabledesc, column, row, value, enumv) {
        var v = value;
        if (enumv)
            v = getAbsoluteDisplayValueForEnum(column, enumv, v);
        return replaceCharsForInnerHtml(v, false)
    },
    renderAsJSCAComboBox: function() {},
    validateInput: function() {
        return true
    },
    setInRecord: function(table_id, column_id, row_id, elem) {
        if (elem) {
            var v = elem.value;
            var row = PTC.jst.extu.getRowFromId(table_id, row_id);
            row.setAttr.defer(1, row, [column_id, v])
        }
    },
    getDefaultV: function(table_id, column_id, item, evalues) {
        if (evalues != null)
            return "NULL";
        return null
    },
    getSLFormString: function(table_id) {
        var v = null;
        var td = PTC.jst.getTableDescriptor(table_id);
        if (td && td.hasOwnProperty(this.SL_TABLE_FORM_KEYS))
            v = td[this.SL_TABLE_FORM_KEYS];
        return v
    },
    getServerAssignedText: function() {
        return "(Generated)"
    },
    getOIR: function(tabledesc, column, item) {
        var oir = null;
        if (item.hasOwnProperty(this.SL_CREATE) && item[this.SL_CREATE]) {
            var enumc = getTableEnumDescriptor(tabledesc, this.SLOIRID);
            if (enumc) {
                var enumKey = this.getOIRKey(column.id, item["objType"], item["contextOID"]);
                oir = enumc[enumKey]
            }
        }
        return oir
    },
    getOIRKey: function(attributeId, softType, contextOID) {
        var oirKey = "";
        if (attributeId !== null && typeof attributeId !== "undefined")
            oirKey = attributeId + softType + contextOID;
        return oirKey
    },
    getSLAttributeIds: function(table_id) {
        var td = PTC.jst.getTableDescriptor(table_id);
        var akey = this.SL_TABLE_ATTR_KEYS;
        var jsattrs = [];
        var va = null;
        if (td && td.hasOwnProperty(akey))
            va = td[akey];
        if (va)
            for (var p in va)
                if (va.hasOwnProperty(p))
                    jsattrs.push(p);
        return jsattrs
    },
    getSLAttrs: function(table_id) {
        return this.formatForJSBridge(table_id, this.SL_TABLE_ATTR_KEYS)
    },
    getSLFormAttrs: function(table_id) {
        return this.formatForJSBridge(table_id, this.SL_TABLE_ATTR_KEYS, this.SL_TABLE_FORM_KEYS)
    },
    formatForJSBridge: function(table_id, akey, fkey) {
        var v = null
          , va = null;
        var td = PTC.jst.getTableDescriptor(table_id);
        if (td && td.hasOwnProperty(akey))
            va = td[akey];
        if (va) {
            var jsattrs = [];
            var vf = null;
            if (fkey && td.hasOwnProperty(fkey))
                vf = td[fkey];
            if (vf && vf !== "") {
                var fa = vf.split(jstables.jstc.JSTABLE_ATTR_SEPARATOR);
                if (fa && fa.length > 0)
                    for (var i = 0; i < fa.length; i++) {
                        jsattrs.push(fa[i]);
                        jsattrs.push(va[fa[i]])
                    }
            } else
                for (var p in va)
                    if (va.hasOwnProperty(p)) {
                        jsattrs.push(p);
                        jsattrs.push(va[p])
                    }
            if (jsattrs)
                v = this.SL_JSBRIDGE_KEY + "=" + jsattrs.join(",")
        }
        return v
    },
    getCreoV: function(oir, item) {
        var v = null;
        var attr = oir.id;
        if (item.hasOwnProperty(attr)) {
            var tv = item[attr];
            if (tv !== null && tv !== "")
                v = tv
        }
        return v
    },
    setSLVType: function(jsttd, rows) {
        var needToSet = false;
        var hasP = rows[0].hasOwnProperty(this.SL_VALID_TYPE);
        if (hasP) {
            if (rows[0][this.SL_VALID_TYPE] === "")
                needToSet = true
        } else
            needToSet = true;
        if (needToSet) {
            var svl = getTableEnumDescriptor(jsttd, this.SL_VALID_TYPE);
            var f = function(a, it, svl) {
                it[a] = true
            };
            if (svl && !(svl["WTPart"] && svl["EPMDocument"]))
                f = function(a, it, svl) {
                    var oid = it["objOID"];
                    if (oid.startsWith("LOR") || oid.search("EPMDocument") !== -1)
                        it[a] = svl["EPMDocument"];
                    else
                        it[a] = svl["WTPart"]
                }
                ;
            var il = rows.length;
            for (var i = 0; i < il; i++)
                f(this.SL_VALID_TYPE, rows[i], svl)
        }
    },
    repairSLAttrs: function(jsttd, rows) {
        if (jsttd && jsttd.hasOwnProperty(this.SL_TABLE_ATTR_KEYS) && rows && rows.length > 0) {
            var sls = jsttd[this.SL_TABLE_ATTR_KEYS];
            if (sls) {
                var sla = [], p;
                for (p in sls)
                    if (sls.hasOwnProperty(p))
                        sla.push(p);
                if (sla.length > 0) {
                    this.setSLVType(jsttd, rows);
                    if (!rows[0].hasOwnProperty(sla[0])) {
                        var il = rows.length
                          , jl = sla.length;
                        for (var i = 0; i < il; i++) {
                            var r = rows[i];
                            for (var j = 0; j < jl; j++)
                                if (!r.hasOwnProperty(sla[j]))
                                    r[sla[j]] = null
                        }
                    }
                }
            }
        }
    },
    cellWidthCache: {},
    getCellWidth: function(cell, tabledesc, column) {
        if (!column || !tabledesc)
            return;
        var cid = column.id
          , cache = PTC.jst.sl.cellWidthCache;
        var width = cache[cid];
        if (width)
            return width;
        else
            width = 50;
        var g = getTableEnumDescriptor(tabledesc, cid);
        if (g && PTC.isDefined(g.v)) {
            var props = g.v;
            for (var k in props)
                if (props.hasOwnProperty(k)) {
                    var swidth = PTC.jca.ColumnUtils.getStringWidth(props[k]);
                    if (column.modifiable)
                        swidth += 20;
                    if (swidth > width)
                        width = swidth
                }
        }
        cache[cid] = width;
        return width
    }
};
PTC.jst.sl.renderTDSL.exportRenderer = function(table, column, row) {
    var cId = column.id
      , ekey = row.get(cId);
    var ret = " "
      , g = getTableEnumDescriptor(table, cId);
    if (g && PTC.isDefined(g.v))
        if (ekey && Array.isArray(ekey) && isMultiValuedColumn(column)) {
            var displayValue = [];
            for (var i = 0, l = ekey.length; i < l; i++) {
                var key = ekey[i];
                var value = g.v[key] || ret;
                displayValue.push(value)
            }
            ret = displayValue.join(",")
        } else
            ret = g.v[ekey] || ret;
    else
        ret = ekey || ret;
    return getUnescapedText(ret)
}
;
PTC.jst.sl.renderTDSL.searchFunc = PTC.jst.sl.renderTDSL.exportRenderer;
PTC.htmlcomp.SelectCombo = function(comboConfig, tablePanel) {
    Ext.apply(comboConfig, {
        lazyInit: false,
        enableKeyEvents: true,
        lastQuery: "",
        onKeyUp: this.onKeyUpOverride,
        setValue: this.setValueOverride
    });
    PTC.htmlcomp.SelectCombo.superclass.constructor.call(this, comboConfig)
}
;
Ext.extend(PTC.htmlcomp.SelectCombo, Ext.form.ComboBox, {
    initComponent: function() {
        PTC.htmlcomp.SelectCombo.superclass.initComponent.call(this);
        this.on("render", this.resizeWidthToFitContent, this)
    },
    resizeWidthToFitContent: function() {
        if (!this.elMetrics)
            this.elMetrics = Ext.util.TextMetrics.createInstance(this.getEl());
        var m = this.elMetrics
          , width = 0
          , el = this.el
          , s = this.getSize();
        this.store.each(function(r) {
            var text = r.get(this.displayField);
            width = Math.max(width, m.getWidth(text))
        }, this);
        if (el) {
            width += el.getBorderWidth("lr");
            width += el.getPadding("lr")
        }
        if (this.trigger)
            width += this.trigger.getWidth();
        if (s.width < width) {
            s.width = width;
            this.setSize(s)
        }
    },
    onKeyUpOverride: function(e) {
        if (e.getKey() === 229) {
            this.fireEvent("click", this, e);
            return
        }
        PTC.htmlcomp.SelectCombo.superclass.onKeyUp.call(this, e)
    },
    setValueOverride: function(v) {
        PTC.htmlcomp.SelectCombo.superclass.setValue.call(this, this.unescapeHTML(v))
    },
    unescapeHTML: function(html) {
        var htmlNode = document.createElement("DIV");
        var text = document.createTextNode(html);
        htmlNode.appendChild(text);
        return PTC.util.getTextContent(htmlNode)
    }
});
Ext.ComponentMgr.registerType("selectCombo", PTC.htmlcomp.SelectCombo);
var excluded_key = "exclude";
var action_status_jsId = "action_status";
var ws_content_status_jsId = "ws_content_status";
var local_status_jsId = "local_status";
var message_status_jsId = "message_status";
var conflict_information_jsId = "conflictInformation";
var change_status_jsId = "change_status";
var status_attempted_jsId = "status_attempted";
function _MessageType() {}
_MessageType.prototype.fatal = -1;
_MessageType.prototype.error = 0;
_MessageType.prototype.warning = 1;
_MessageType.prototype.info = 2;
var MessageType = new _MessageType;
function message_class(msg, msgType) {
    this.message = msg;
    this.type = msgType
}
function setWsContentStatusColumn(tableid, rowsToUseFunc, content_status) {
    var tabledesc = jstables[tableid];
    var dataRows = getRowDataForJSTable(tableid);
    var columndesc = getColumnDescriptor(tabledesc, ws_content_status_jsId);
    var row = new Object;
    for (var i = 0, l = dataRows.length; i < l; i++) {
        var item = dataRows[i];
        if (rowsToUseFunc(item)) {
            item.setAttr(ws_content_status_jsId, content_status);
            var cell = document.getElementById(getCellId(tabledesc, ws_content_status_jsId, item));
            if (cell != null) {
                row.item = item;
                cell.innerHTML = columndesc.attrRenderer(tabledesc, columndesc, row)
            }
        }
    }
}
function addItemMessage(tableid, item, message, messageType, messageKey) {
    if (PTC.jst.extu.isExtTable(tableid))
        setMessageStatusToRow(tableid, PTC.jst.extu.getRowFromItem(tableid, item), message, messageType, messageKey)
}
function addItemMessageJSON(item, message, messageType, messageKey) {
    var messages = item[message_status_jsId];
    if (typeof messages === "undefined" || messages == null || typeof messages === "string" && messages == "")
        messages = [];
    else
        for (var j = 0, l = messages.length; j < l; j++) {
            var messObj = messages[j];
            if (messObj["msgtype"] == messageType && messObj["msgtext"] === message)
                return
        }
    messages[messages.length] = {
        msgtype: messageType,
        msgtext: message,
        msgkey: messageKey
    };
    item[message_status_jsId] = messages
}
function removeItemMessage(tableid, item, messageKey) {
    var tabledesc = jstables[tableid];
    var message_removed = false;
    var messages = item[message_status_jsId];
    if (messages == null || messages == "")
        return;
    else
        for (var j = 0, l = messages.length; j < l; j++) {
            var messObj = messages[j];
            if (typeof messObj["msgkey"] !== "undefined" && messObj["msgkey"] != null && messObj["msgkey"] == messageKey) {
                messages.splice(j, 1);
                message_removed = true;
                break
            }
        }
    if (message_removed) {
        var columndesc = getColumnDescriptor(tabledesc, message_status_jsId);
        var row = new Object;
        var cell = document.getElementById(getCellId(tabledesc, message_status_jsId, item));
        if (cell != null) {
            row.item = item;
            cell.innerHTML = columndesc.attrRenderer(tabledesc, columndesc, row)
        }
    }
}
var timer_id = null;
getTop().exec_script_done = false;
var rowsToProcess = null;
function getProELocalStatusForWorkspace(tableid, filenameColumnId, setFunction, callbackWhenDone, wsName) {
    getProELocalStatusForWorkspaceWithMultipleCallback(tableid, filenameColumnId, setFunction, callbackWhenDone, callbackWhenDone, wsName)
}
function getProELocalStatusForWorkspaceWithMultipleCallback(tableid, filenameColumnId, setFunction, callbackWhenModifiedObjsExists, callbackWhenModifiedObjsDoesNotExist, wsName) {
    getProELocalStatusForRowsWithMultipleCallback(tableid, filenameColumnId, setFunction, callbackWhenModifiedObjsExists, callbackWhenModifiedObjsDoesNotExist, getRowDataForJSTable(tableid), wsName)
}
function getProELocalStatus(tableid, filenameColumnId, setFunction, callbackWhenDone) {
    getProELocalStatusForWorkspace(tableid, filenameColumnId, setFunction, callbackWhenDone, null)
}
function getProELocalStatusForRows(tableid, filenameColumnId, setFunction, callbackWhenDone, dataRows, wsName) {
    getProELocalStatusForRowsWithMultipleCallback(tableid, filenameColumnId, setFunction, callbackWhenDone, callbackWhenDone, dataRows, wsName)
}
function getProELocalStatusForRowsWithMultipleCallback(tableid, filenameColumnId, setFunction, callbackWhenModifiedObjsExists, callbackWhenModifiedObjsDoesNotExist, dataRows, wsName) {
    getProELocalStatusForRowsWithMultipleCallback2(tableid, filenameColumnId, setFunction, callbackWhenModifiedObjsExists, callbackWhenModifiedObjsDoesNotExist, dataRows, wsName, false)
}
function getProELocalStatusForRowsWithMultipleCallback2(tableid, filenameColumnId, setFunction, callbackWhenModifiedObjsExists, callbackWhenModifiedObjsDoesNotExist, dataRows, wsName, setAttrOnDataRows) {
    if (typeof startRecordPerfTime !== "undefined")
        startRecordPerfTime("status.js - fetchProELocalStatus - pre-get Pro/E status");
    var params = new Array;
    params.push("GetModifiedDownloaded?");
    if (wsName != null && wsName != "")
        params.push("&ws=" + encodeURIComponent(wsName));
    var separator = "|";
    var validObjFound = false;
    var l = dataRows.length;
    var eventsSuspended = PTC.jst.suspendDataStoreEvents(tableid, l);
    for (var i = 0; i < l; i++) {
        var item = dataRows[i];
        var objPdmType = item.getAttr("objPDMType");
        if (objPdmType != "WTPart" && objPdmType != "EPMDocument_Ghost" && objPdmType != "EPMDocument_Generic_Ghost" && objPdmType != "EPMDocument_Instance_Ghost") {
            validObjFound = true;
            var filename = encodeURIComponent(item.getAttr(filenameColumnId));
            params.push("&mn=");
            params.push(filename);
            params.push("&rn=");
            params.push(i);
            params.push(separator);
            setStatusAttrStore(tableid, item, local_status_jsId, "LOCAL_CONTENT_NOT_MODIFIED", false)
        } else
            setStatusAttrStore(tableid, item, local_status_jsId, "NO_LOCAL_CONTENT_STATUS", false);
        setStatusAttrStore(tableid, item, status_attempted_jsId, true, false)
    }
    if (eventsSuspended)
        PTC.jst.resumeDataStoreEvents(tableid, false);
    if (!validObjFound) {
        if (callbackWhenModifiedObjsDoesNotExist)
            eval(callbackWhenModifiedObjsDoesNotExist + '("' + tableid + '")');
        else
            generateAllJSTables();
        return
    }
    var str_params = params.join("");
    if (typeof endRecordPerfTime !== "undefined")
        endRecordPerfTime("status.js - fetchProELocalStatus - pre-get Pro/E status");
    if (typeof startRecordPerfTime !== "undefined")
        startRecordPerfTime("status.js - fetchProELocalStatus - get Pro/E status");
    getTop().exec_script_done = false;
    ClrTrailSyncButtons();
    rowsToProcess = dataRows;
    if (isLegacyAjaxSupported()) {
        var cmdName = "ExecuteScriptAjax";
        var context = [];
        context.tableid = tableid;
        context.setFunction = setFunction;
        context.callbackWhenModifiedObjsExists = callbackWhenModifiedObjsExists;
        context.callbackWhenModifiedObjsDoesNotExist = callbackWhenModifiedObjsDoesNotExist;
        context.setAttrOnDataRows = setAttrOnDataRows;
        var reqConfig = {
            onSuccess: function(response, context) {
                var list = eval(response);
                updateProELocalStatus(context.tableid, context.setFunction, context.callbackWhenModifiedObjsExists, context.callbackWhenModifiedObjsDoesNotExist, context.setAttrOnDataRows, list)
            },
            onFailure: function(resultCode, resultCodeText) {
                return
            },
            context: context,
            asynchronous: true
        };
        var paramsObj = str_params.substring(0, str_params.length - 1);
        new PTC.JSBridge.Request(cmdName,paramsObj,reqConfig)
    } else {
        str_params = "ExecuteScript?" + str_params;
        TrlUtils.execProeCommandVoidWithPageLoadedButtonOnClickCB(str_params.substring(0, str_params.length - 1), function() {
            setTimeout('fetchProELocalStatus("' + tableid + '", ' + setFunction + ", " + callbackWhenModifiedObjsExists + ", " + callbackWhenModifiedObjsDoesNotExist + ", " + setAttrOnDataRows + ")", 1E3)
        })
    }
}
function setStatusAttrStore(tableid, stdRow, attr, value, repaint) {
    if (PTC.jst.extu.isExtTable(tableid))
        if (repaint && typeof stdRow.setAttrStore == "function" && typeof stdRow.repaint == "function") {
            stdRow.setAttrStore(attr, value);
            stdRow.repaint()
        } else if (!repaint && typeof stdRow.setAttrStore == "function")
            stdRow.setAttrStore(attr, value);
        else
            stdRow.setAttr(attr, value);
    else
        stdRow.setAttr(attr, value, PTC.jst.getTableDescriptor(tableid))
}
function updateProELocalStatus(tableid, setFunction, callbackWhenModifiedObjsExists, callbackWhenModifiedObjsDoesNotExist, setAttrOnDataRows, list) {
    var params1 = "ExecuteScriptPageRendered?";
    ProECommandVoid(params1);
    GenTrailSyncPageRenderedButton();
    if (list == null)
        return;
    if (typeof endRecordPerfTime !== "undefined")
        endRecordPerfTime("status.js - updateProELocalStatus - get Pro/E status");
    if (typeof startRecordPerfTime !== "undefined")
        startRecordPerfTime("status.js - updateProELocalStatus - set status in data");
    var dataRows = rowsToProcess;
    var len = list.length;
    var modifiedObjsFound = len > 0;
    var item;
    var eventsSuspended = PTC.jst.suspendDataStoreEvents(tableid, len);
    for (var j = 0; j < len; j++) {
        var rownum = list[j];
        if (true == setAttrOnDataRows)
            item = dataRows[rownum];
        else
            item = PTC.jst.extu.getRowFromId(tableid, dataRows[rownum].getAttr("objOID"));
        if (setFunction)
            if (typeof setFunction == "function")
                setFunction(item, "LOCAL_CONTENT_MODIFIED");
            else {
                if (typeof setFunction == "string")
                    window[setFunction](item, "LOCAL_CONTENT_MODIFIED")
            }
        else
            item.setAttr(local_status_jsId, "LOCAL_CONTENT_MODIFIED")
    }
    var td = PTC.jst.getTableDescriptor(tableid);
    if (modifiedObjsFound && td.active_filter && td.filters && !td.filteredAtDataSource && td.filters[td.active_filter].jsexpr) {
        var active_filter = td.filters[td.active_filter];
        if (active_filter.jsexpr.indexOf(local_status_jsId) > -1)
            jstExecJSTableFilter(td, td.filters[td.active_filter], false)
    }
    if (eventsSuspended)
        PTC.jst.resumeDataStoreEvents(tableid, len > 0);
    if (typeof endRecordPerfTime !== "undefined")
        endRecordPerfTime("status.js - updateProELocalStatus - set status in data");
    var callbackWhenDone = modifiedObjsFound ? callbackWhenModifiedObjsExists : callbackWhenModifiedObjsDoesNotExist;
    if (callbackWhenDone)
        if (typeof callbackWhenDone == "function")
            callbackWhenDone(tableid);
        else {
            if (typeof callbackWhenDone == "string")
                window[callbackWhenDone](tableid)
        }
    else
        generateAllJSTables()
}
function fetchProELocalStatus(tableid, setFunction, callbackWhenModifiedObjsExists, callbackWhenModifiedObjsDoesNotExist, setAttrOnDataRows) {
    var params = "ExecuteScriptResult?";
    var params1 = "ExecuteScriptPageRendered?";
    if (getTop().exec_script_done == true && !PTC.automation.hybrid.waitForSelenium()) {
        getTop().exec_script_done = false;
        var list = eval(ProECommand(params));
        updateProELocalStatus(tableid, setFunction, callbackWhenModifiedObjsExists, callbackWhenModifiedObjsDoesNotExist, setAttrOnDataRows, list)
    } else
        setTimeout('fetchProELocalStatus("' + tableid + '", ' + setFunction + ", " + callbackWhenModifiedObjsExists + ", " + callbackWhenModifiedObjsDoesNotExist + ", " + setAttrOnDataRows + ")", 1E3)
}
function setActionStatusColumn(tableid, rowsToUseFunc, action_status) {
    var currentTable = OLD_getTableById(tableid);
    setRowsActionStatusColumn(tableid, currentTable.rows, rowsToUseFunc, action_status)
}
function setRowsActionStatusColumn(tableid, stdRows, rowsToUseFunc, action_status) {
    var tabledesc = jstables[tableid];
    var nRows = stdRows.length;
    for (var i = 0; i < nRows; i++) {
        var row = stdRows[i];
        var item = row.item;
        var validRow = rowsToUseFunc(item);
        if (validRow) {
            if (action_status == excluded_key)
                row.setExcluded(true);
            else
                row.setExcluded(false);
            stdRows[i].setAttr(action_status_jsId, action_status, tabledesc)
        }
    }
}
function setActionStatusToAllRows(tableid, action_status, funcToFilterRows) {
    var rows = getRowDataForJSTable(tableid);
    setActionStatusToRows(tableid, action_status, rows, funcToFilterRows)
}
function setActionStatusToRows(tableid, action_status, stdRows, funcToFilterRows) {
    setAttributeStatusToRows(tableid, action_status_jsId, action_status, stdRows, funcToFilterRows)
}
function setAttributeStatusToRows(tableid, attr_jsid, action_status, stdRows, funcToFilterRows) {
    var setRows = function(action_status, records, funcToFilterRows) {
        var count = records.length;
        var eventsSuspended = PTC.jst.suspendDataStoreEvents(tableid);
        for (var i = 0; i < count; i++) {
            var record = records[i];
            var processRow = true;
            if (funcToFilterRows != null)
                if (!funcToFilterRows(record))
                    processRow = false;
            if (processRow) {
                record.setAttr(attr_jsid, action_status);
                if (attr_jsid == action_status_jsId)
                    record.setExcluded(action_status == excluded_key)
            }
        }
        var t = tableUtils.getTable(tableid)
          , fireDataChange = true;
        if (t && !(t.store.getCount() < 8)) {
            var tview = t.view
              , fireDataChange = false;
            tview._cache = {};
            tview.doUpdate(true);
            PTC.jst.tree.c.repaintTree(t)
        }
        if (eventsSuspended)
            PTC.jst.resumeDataStoreEvents(tableid, fireDataChange)
    };
    if (PTC.jst.extu.isExtTable(tableid))
        setRows(action_status, stdRows, funcToFilterRows);
    else {
        var tabledesc = jstables[tableid];
        setRows(action_status, stdRows, funcToFilterRows);
        refreshOnlyDisplayedRows(tabledesc)
    }
}
function setActionStatusToRow(tableid, stdRow, action_status) {
    setActionStatusToRows(tableid, action_status, [stdRow], null)
}
function setWsContentStatusToAllRows(tableid, content_status, funcToFilterRows) {
    var rows = getRowDataForJSTable(tableid);
    setAttributeStatusToRows(tableid, ws_content_status_jsId, content_status, rows, funcToFilterRows)
}
function setWSContentStatusToRow(tableid, stdRow, content_status) {
    setAttributeStatusToRows(tableid, ws_content_status_jsId, content_status, [stdRow], null)
}
function setMessageStatusToRow(tableid, stdRow, message, messageType, messageKey) {
    if (stdRow == null)
        return;
    var messages = stdRow.getAttr(message_status_jsId);
    if (messages === "undefined" || messages == null || messages == "")
        messages = new Array;
    else
        for (var j = 0, l = messages.length; j < l; j++) {
            var messObj = messages[j];
            if (messObj["msgtype"] == messageType && messObj["msgtext"] == message)
                return
        }
    messages[messages.length] = new JSTableObject("msgtype",messageType,"msgtext",message,"msgkey",messageKey);
    setStatusAttrStore(tableid, stdRow, message_status_jsId, messages, true)
}
function removeMessageStatusFromRow(tableid, stdRow, messageKey) {
    var messages = stdRow.getAttr(message_status_jsId);
    var modified = false;
    var m = null;
    if (messages == null || messages == "")
        return;
    else
        for (var j = 0, l = messages.length; j < l; j++) {
            var messObj = messages[j];
            if (typeof messObj["msgkey"] !== "undefined" && messObj["msgkey"] != null && messObj["msgkey"] == messageKey) {
                modified = true;
                if (j === 0)
                    m = messages.slice(1);
                else {
                    m = messages.slice(0, j);
                    if (l > j + 1)
                        m = m.concat(messages.slice(j + 1))
                }
                break
            }
        }
    if (modified) {
        if (m.size() === 0)
            m = null;
        stdRow.setAttr(message_status_jsId, m)
    }
}
function getMostSevereMessageType(item, id) {
    var messages = item.data[id];
    if (messages && messages.length > 0) {
        var type = MessageType.info;
        for (var i = 0, l = messages.length; i < l; i++) {
            var message = messages[i];
            if (message["msgtype"] == MessageType.fatal)
                return MessageType.fatal;
            else if (message["msgtype"] == MessageType.error)
                type = MessageType.error;
            else if (message["msgtype"] == MessageType.warning && type == MessageType.info)
                type = MessageType.warning
        }
        return type
    }
    return 99
}
function cmpChangeStatus(rowa, rowb) {
    var item1 = rowa.item;
    var item2 = rowb.item;
    return cmpIconStatus(item1.get("change_status"), item2.get("change_status"), item1, item2, "change_status")
}
function getWSContentStatusInt(item) {
    var contentStatus = item.get(ws_content_status_jsId);
    if (contentStatus === "download")
        return 1;
    if (contentStatus === "reuse")
        return 2;
    if (contentStatus === "link")
        return 3;
    return 4
}
function clearOldMessages(styleClass) {
    var oldMessages = document.getElementsByClassName(styleClass);
    var length = oldMessages.length;
    for (var i = 0; i < length; i++)
        oldMessages[i].innerHTML = ""
}
function setMessageStatus(id, messages, icons) {
    document.getElementById(id).innerHTML = getMessageStatusGlyph(messages, icons)
}
function getMessageStatusGlyph(messages, icons, qtip, encode) {
    var value = "";
    var MESSAGE_DELIMITER = typeof isWfTrl === "function" && isWfTrl() ? " " : "<BR>";
    if (messages && messages.length > 0) {
        var iconType = MessageType.info;
        for (var i = 0, l = messages.length; i < l; i++) {
            var message = messages[i];
            if (message["msgtype"] == MessageType.fatal) {
                iconType = MessageType.fatal;
                break
            } else if (message["msgtype"] == MessageType.error)
                iconType = MessageType.error;
            else if (message["msgtype"] == MessageType.warning && iconType == MessageType.info)
                iconType = MessageType.warning
        }
        var image = "";
        switch (iconType) {
        case MessageType.fatal:
            image = icons["fatal"].image;
            break;
        case MessageType.error:
            image = icons["error"].image;
            break;
        case MessageType.info:
            image = icons["info"].image;
            break;
        case MessageType.warning:
            image = icons["warning"].image;
            break
        }
        var tooltip = "";
        for (var i = 0, l = messages.length; i < l; i++) {
            var message = messages[i];
            var messageTypeLabel = "";
            if (message["msgtype"] == MessageType.fatal)
                messageTypeLabel = icons["fatal"].tooltip;
            else if (message["msgtype"] == MessageType.error)
                messageTypeLabel = icons["error"].tooltip;
            else if (message["msgtype"] == MessageType.warning)
                messageTypeLabel = icons["warning"].tooltip;
            else if (message["msgtype"] == MessageType.info)
                messageTypeLabel = icons["info"].tooltip;
            tooltip += messageTypeLabel + " " + message["msgtext"];
            if (i < messages.length - 1)
                tooltip += MESSAGE_DELIMITER
        }
        var regexp = /["]/g;
        tooltip = tooltip.replace(regexp, "&quot;");
        if (image != null && image.length > 0) {
            value = '<img src="' + image + '"';
            if (tooltip != null)
                if (!!qtip && !encode)
                    value += 'ext:qtipEncode=false ext:qtip="' + tooltip + '"';
                else if (!!qtip && !!encode)
                    value += 'ext:qtipEncode=true ext:qtip="' + tooltip + '"';
                else
                    value += 'alt="' + tooltip + '" title="' + tooltip + '"';
            value += ">"
        }
    }
    return value
}
jstables.tablepref = {
    initTablePrefsStorage: function() {
        if (jstables.userprefstorage == null) {
            if (Ext.isIE) {
                var stmp = new IEJstUserPrefStorage;
                try {
                    stmp.createStorageElement();
                    jstables.userprefstorage = stmp
                } catch (e) {
                    stmp.deleteStorageElement()
                }
            }
            if (jstables.userprefstorage == null)
                jstables.userprefstorage = new JstCookieOnlyStorage
        }
    }
};
function jstUserPrefStorage() {}
jstUserPrefStorage.prototype = {
    COOKIE_SIZE_LIMIT: 4096,
    EXPIRES: 365,
    FROZEN_ID_SUFFIX: "fc_cnt",
    FROZEN_DEFAULT_VALUE: -1,
    getFrozenColumnCnt: function(compid) {
        var cnt = this.FROZEN_DEFAULT_VALUE;
        var cntstr = readCookie(compid + this.FROZEN_ID_SUFFIX);
        if (typeof cntstr === "string" && cntstr.length > 0)
            cnt = parseInt(cntstr);
        return cnt
    },
    setFrozenColumnCnt: function(compid, cnt) {
        createCookie(compid + this.FROZEN_ID_SUFFIX, cnt, this.EXPIRES)
    },
    clearFrozenColumnCnt: function(compid) {
        eraseCookie(compid + this.FROZEN_ID_SUFFIX)
    },
    RESIZE_ID_SUFFIX: "col_widths",
    getColumnSizes: function(compid) {
        return readCookie(this.getColumnSizeCookieKey(compid))
    },
    setColumnSizes: function(compid, invalue) {
        createCookie(this.getColumnSizeCookieKey(compid), invalue, this.EXPIRES)
    },
    clearColumnSizes: function(compid) {
        eraseCookie(this.getColumnSizeCookieKey(compid))
    },
    getColumnSizeCookieKey: function(tableId) {
        if (tableId === null || tableId == "ta") {
            var path = window.location.pathname;
            path = path.substring(path.lastIndexOf("/") + 1);
            var jspindex = path.indexOf(".jsp");
            if (jspindex > 0)
                path = path.substring(0, jspindex);
            tableId = path
        }
        return tableId + this.RESIZE_ID_SUFFIX
    },
    SORTCOLS_ID_SUFFIX: "_Sorting",
    getSortColumns: function(compid) {
        return readCookie(compid + this.SORTCOLS_ID_SUFFIX)
    },
    setSortColumns: function(compid, invalue) {
        createCookie(compid + this.SORTCOLS_ID_SUFFIX, invalue, this.EXPIRES)
    },
    clearSortColumns: function(compid) {
        eraseCookie(compid + this.SORTCOLS_ID_SUFFIX)
    },
    SERVER_SORT_INFO_SUFFIX: "_Sorting_Column_Info",
    getServerSortInfo: function(compid) {
        return readCookie(compid + this.SERVER_SORT_INFO_SUFFIX)
    },
    setServerSortInfo: function(compid, invalue) {
        createCookie(compid + this.SERVER_SORT_INFO_SUFFIX, invalue, this.EXPIRES)
    },
    clearServerSortInfo: function(compid) {
        eraseCookie(compid + this.SERVER_SORT_INFO_SUFFIX)
    },
    getScrollPosition: function(compid) {
        return readCookie(compid)
    },
    setScrollPosition: function(compid, invalue) {
        createCookie(compid, invalue, this.EXPIRES)
    },
    clearScrollPosition: function(compid) {
        eraseCookie(compid)
    },
    getPageScrollPositions: function(compid) {
        return readCookie(compid)
    },
    setPageScrollPositions: function(compid, invalue) {
        createCookie(compid, invalue, this.EXPIRES)
    },
    clearPageScrollPositions: function(compid) {
        eraseCookie(compid)
    }
};
function DefaultJstUserPrefStorage() {}
DefaultJstUserPrefStorage.prototype = new jstUserPrefStorage;
DefaultJstUserPrefStorage.prototype.constructor = DefaultJstUserPrefStorage;
function IEJstUserPrefStorage() {}
IEJstUserPrefStorage.prototype = new DefaultJstUserPrefStorage;
IEJstUserPrefStorage.prototype.constructor = IEJstUserPrefStorage;
IEJstUserPrefStorage.prototype.STORAGE_NAME = "ptcJstTablePrefs";
IEJstUserPrefStorage.prototype.PLACHOLDER_DIV_ID = "jst_tablepref_userdata_placeholder_element";
IEJstUserPrefStorage.prototype.STORAGE_ELEMENT_ID = "jst_tablepref_usedata_storage_element";
IEJstUserPrefStorage.prototype.createStorageElement = function() {
    var de = document.createElement("DIV");
    de.style.display = "none";
    de.id = this.PLACHOLDER_DIV_ID;
    var se = document.createElement("INPUT");
    se.id = this.STORAGE_ELEMENT_ID;
    se.style.behavior = "url(#default#userData)";
    de.appendChild(se);
    document.body.appendChild(de);
    se.load(this.STORAGE_NAME);
    return se
}
;
IEJstUserPrefStorage.prototype.deleteStorageElement = function() {
    var se = $(this.STORAGE_ELEMENT_ID);
    if (se)
        se.parentNode.removeChild(se)
}
;
IEJstUserPrefStorage.prototype.getStorageElement = function() {
    var se = $(this.STORAGE_ELEMENT_ID);
    if (se === null)
        se = this.createStorageElement();
    return se
}
;
IEJstUserPrefStorage.prototype.pattern = new RegExp("[<>~|]","g");
IEJstUserPrefStorage.prototype.removeBadChars = function(attrid) {
    var l = attrid.replace(this.pattern, "");
    return l
}
;
IEJstUserPrefStorage.prototype.get = function(attrid) {
    var se = this.getStorageElement();
    return se.getAttribute(this.removeBadChars(attrid))
}
;
IEJstUserPrefStorage.prototype.set = function(attrid, attrvalue) {
    var se = this.getStorageElement();
    se.setAttribute(this.removeBadChars(attrid), attrvalue);
    se.save(this.STORAGE_NAME)
}
;
IEJstUserPrefStorage.prototype.remove = function(attrid) {
    var se = this.getStorageElement();
    se.removeAttribute(this.removeBadChars(attrid));
    se.save(this.STORAGE_NAME)
}
;
IEJstUserPrefStorage.prototype.getFrozenColumnCnt = function(compid) {
    var cnt = this.FROZEN_DEFAULT_VALUE;
    var cntstr = this.get(compid + this.FROZEN_ID_SUFFIX);
    if (typeof cntstr === "string" && cntstr.length > 0)
        cnt = parseInt(cntstr);
    return cnt
}
;
IEJstUserPrefStorage.prototype.setFrozenColumnCnt = function(compid, cnt) {
    this.set(compid + this.FROZEN_ID_SUFFIX, cnt)
}
;
IEJstUserPrefStorage.prototype.clearFrozenColumnCnt = function(compid) {
    this.remove(compid + this.FROZEN_ID_SUFFIX)
}
;
IEJstUserPrefStorage.prototype.getColumnSizes = function(compid) {
    return this.get(this.getColumnSizeCookieKey(compid))
}
;
IEJstUserPrefStorage.prototype.setColumnSizes = function(compid, invalue) {
    this.set(this.getColumnSizeCookieKey(compid), invalue)
}
;
IEJstUserPrefStorage.prototype.clearColumnSizes = function(compid) {
    this.remove(this.getColumnSizeCookieKey(compid))
}
;
IEJstUserPrefStorage.prototype.getSortColumns = function(compid) {
    return this.get(compid + this.SORTCOLS_ID_SUFFIX)
}
;
IEJstUserPrefStorage.prototype.setSortColumns = function(compid, invalue) {
    this.set(compid + this.SORTCOLS_ID_SUFFIX, invalue)
}
;
IEJstUserPrefStorage.prototype.clearSortColumns = function(compid) {
    this.remove(compid + this.SORTCOLS_ID_SUFFIX)
}
;
function JstCookieOnlyStorage() {}
JstCookieOnlyStorage.prototype = new DefaultJstUserPrefStorage;
JstCookieOnlyStorage.prototype.constructor = JstCookieOnlyStorage;
JstCookieOnlyStorage.prototype.COOKIE_ID_PREFIX = "jstv_";
JstCookieOnlyStorage.prototype.COOKIE_ID_SUFFIX = "_jstv";
JstCookieOnlyStorage.prototype.SIZES_INDEX = 0;
JstCookieOnlyStorage.prototype.SORT_INDEX = 1;
JstCookieOnlyStorage.prototype.FREEZE_INDEX = 2;
JstCookieOnlyStorage.prototype.SEPARATOR = ":";
JstCookieOnlyStorage.prototype.getCookieId = function(compid) {
    return this.COOKIE_ID_PREFIX + compid + this.COOKIE_ID_SUFFIX
}
;
JstCookieOnlyStorage.prototype.getPrefArray = function(compid) {
    var cid = this.getCookieId(compid);
    var cntstr = readCookie(cid);
    var ca = null;
    if (typeof cntstr === "string" && cntstr.length > 0)
        ca = cntstr.split(this.SEPARATOR);
    else {
        ca = new Array(3);
        ca[0] = "";
        ca[1] = "";
        ca[2] = ""
    }
    return ca
}
;
JstCookieOnlyStorage.prototype.setPrefArray = function(compid, ca) {
    var cid = this.getCookieId(compid);
    var erase = ca[0] !== null && ca[0] === "" && ca[1] !== null && ca[1] === "" && ca[2] !== null && ca[2] === "";
    if (erase)
        eraseCookie(cid);
    else
        createCookie(cid, ca.join(this.SEPARATOR), this.EXPIRES)
}
;
JstCookieOnlyStorage.prototype.get = function(compid, inindex) {
    var ca = this.getPrefArray(compid);
    return ca[inindex]
}
;
JstCookieOnlyStorage.prototype.set = function(compid, inindex, invalue) {
    var ca = this.getPrefArray(compid);
    ca[inindex] = invalue;
    this.setPrefArray(compid, ca)
}
;
JstCookieOnlyStorage.prototype.remove = function(compid, inindex) {
    this.set(compid, inindex, "")
}
;
JstCookieOnlyStorage.prototype.getFrozenColumnCnt = function(compid) {
    var cnt = this.FROZEN_DEFAULT_VALUE;
    var cntstr = this.get(compid, this.FREEZE_INDEX);
    if (typeof cntstr === "string" && cntstr.length > 0)
        cnt = parseInt(cntstr);
    return cnt
}
;
JstCookieOnlyStorage.prototype.setFrozenColumnCnt = function(compid, cnt) {
    this.set(compid, this.FREEZE_INDEX, cnt)
}
;
JstCookieOnlyStorage.prototype.clearFrozenColumnCnt = function(compid) {
    this.remove(compid, this.FREEZE_INDEX)
}
;
JstCookieOnlyStorage.prototype.getColumnSizes = function(compid) {
    return this.get(compid, this.SIZES_INDEX)
}
;
JstCookieOnlyStorage.prototype.setColumnSizes = function(compid, invalue) {
    this.set(compid, this.SIZES_INDEX, invalue)
}
;
JstCookieOnlyStorage.prototype.clearColumnSizes = function(compid) {
    this.remove(compid, this.SIZES_INDEX)
}
;
JstCookieOnlyStorage.prototype.getSortColumns = function(compid) {
    return this.get(compid, this.SORT_INDEX)
}
;
JstCookieOnlyStorage.prototype.setSortColumns = function(compid, invalue) {
    this.set(compid, this.SORT_INDEX, invalue)
}
;
JstCookieOnlyStorage.prototype.clearSortColumns = function(compid) {
    this.remove(compid, this.SORT_INDEX)
}
;
function displayTooltip(popupDef, innerHtml, parentelement, title) {
    popupDef.showClose = false;
    popupDef.tooltipLike = true;
    popupDef.draggable = false;
    popupDef.alwaysVisible = false;
    popupDef.borderWidth = 1;
    popupDef.padding = 4;
    popupDef.backgroundColor = "#FFFFCC";
    var e = createPopup(popupDef, innerHtml, parentelement, title);
    showPopup(e, true);
    return e
}
function displayWindow(popupDef, innerHtml, parentelement, title) {
    if (!title)
        throw "title is a required fiel when displaying a window!!!";
    popupDef.showClose = true;
    popupDef.tooltipLike = false;
    popupDef.backgroundColor = "#EBEAD8";
    popupDef.borderColor = "black";
    popupDef.borderWidth = 1;
    popupDef.titleBackgroundColor = "#D6D5C7";
    popupDef.titleColor = "#48483E";
    popupDef.draggableElementId = "title_div" + popupDef.id;
    popupDef.draggable = true;
    var e = createPopup(popupDef, innerHtml, parentelement, title);
    showPopup(e, true);
    return e
}
function displayCenteredMessage(popupDef, html) {
    popupDef.showClose = false;
    popupDef.draggable = false;
    popupDef.alwaysVisible = false;
    popupDef.padding = 10;
    var e = createPopup(popupDef, html);
    showPopupInCenter(e);
    return e
}
var popupDefsArray = new Array;
function createPopup(popupDef, innerHtml, parentElement, title) {
    if (typeof popupDef == "undefined" || popupDef == null) {
        alert("can't launch a popup without a popup definition");
        return
    }
    if (popupDef.onlyOnePopupPerPage === true)
        for (var obj in popupDefsArray) {
            var id = popupDefsArray[obj].id;
            if (popupDefsArray[id] != null)
                closeDynPopup(id)
        }
    else if (popupDefsArray[popupDef.id] != null)
        closeDynPopup(popupDef.id);
    var popupDiv = document.createElement("DIV");
    popupDiv.className = "dynpopupblock";
    popupDiv.id = popupDef.id;
    popupDiv.style.display = "none";
    popupDiv.style.position = "absolute";
    if (!(typeof popupDef.onkeypress == "undefined" && popupDef.onkeypress == null))
        popupDiv.setAttribute("onkeypress", popupDef.onkeypress);
    if (popupDef.fixedWidth) {
        popupDiv.style.height = popupDef.height + "px";
        popupDiv.style.width = popupDef.width + "px"
    } else
        ;popupDiv.style.left = popupDef.left + "px";
    popupDiv.style.top = popupDef.top + "px";
    popupDiv.style.zIndex = 2004;
    if (popupDef.backgroundColor != null)
        popupDiv.style.backgroundColor = popupDef.backgroundColor;
    Ext.isIE ? (popupDiv.style.filter = "alpha(opacity=" + popupDef.opacity + ")") : (popupDiv.style.MozOpacity = popupDef.opacity / 100);
    if (popupDef.showBorder)
        popupDiv.style.border = popupDef.borderWidth + "px solid " + popupDef.borderColor;
    else
        popupDiv.style.border = "none";
    if (popupDef.padding > 0)
        popupDiv.style.padding = popupDef.padding + "px";
    if (popupDef.tooltipLike)
        popupDiv.onmouseout = tooltipClose;
    var iframe = makeIFrame(popupDef.id, popupDef.width, popupDef.height);
    var html = "";
    if (popupDef.innerBorderColor != null)
        html += '<DIV style="width:100%;height:100%;border:' + popupDef.innerBorderWidth + "px solid " + popupDef.innerBorderColor + '">';
    if (typeof title != "undefined" && title != null || popupDef.showClose) {
        html += '<DIV id="title_div' + popupDef.id + '" width=100% style="color: ' + popupDef.titleColor + "; font-weight: bold; font-size: 0.8em; border: 1px solid #B7B7B7; background-color: " + popupDef.titleBackgroundColor + '" >';
        if (title != null)
            html += '<SPAN id="title_span' + popupDef.id + '" style="padding:5px">' + title + "</span>";
        if (popupDef.showClose)
            html += '<SPAN id="title_close_span' + popupDef.id + '" align="right" style="padding:5px"><IMG style="cursor:pointer" src=com/ptc/core/htmlcomp/images/close.gif onClick="closeDynPopup(\'' + popupDef.id + "')\"></IMG></SPAN>";
        html += "</DIV>"
    }
    html += "<DIV width='100%' height='100%'";
    if (popupDef.backgroundColor != null)
        html += "style='background-color:" + popupDef.backgroundColor + ";'>";
    else
        html += ">";
    html += innerHtml != null ? innerHtml : "...";
    html += "</DIV>";
    if (popupDef.innerBorderColor != null)
        html += "</DIV>";
    popupDiv.innerHTML = html;
    parentElement != null ? parentElement.appendChild(popupDiv) : document.body.appendChild(popupDiv);
    if (popupDef.draggable) {
        var draggableElement = document.getElementById(popupDef.draggableElementId);
        if (draggableElement) {
            draggableElement.style.cursor = "move";
            draggableElement.onmouseup = finishPopupDrag;
            draggableElement.onmousedown = startPopupDrag
        }
    }
    if (popupDef.alwaysVisible)
        startFloatingPopup(popupDef);
    popupDefsArray[popupDef.id] = popupDef;
    return popupDiv
}
function tooltipClose(event) {
    if (!event)
        event = window.event;
    if (event) {
        var sourcePopup = Ext.isIE ? event.srcElement : event.currentTarget;
        var popupDef = popupDefsArray[sourcePopup.id];
        if (popupDef != null && popupDef.tooltipLike) {
            var x = event.clientX + PTC.browser.getScrollX();
            var y = event.clientY + PTC.browser.getScrollY();
            if (!areCoordinatesInsidePopup(x, y, popupDef.id))
                closeDynPopup(popupDef.id)
        }
    }
}
function showPopup(popupDiv, makeVisible) {
    if (!popupDiv)
        return;
    var popupDef = popupDefsArray[popupDiv.id];
    if (popupDef && popupDef.onshow)
        if (!eval(popupDef.onshow))
            return;
    popupDiv.style.display = "block";
    var titleDiv = document.getElementById("title_div" + popupDef.id);
    var titleSpan = document.getElementById("title_span" + popupDef.id);
    var titleCloseSpan = document.getElementById("title_close_span" + popupDef.id);
    if (titleSpan != null && titleCloseSpan != null) {
        var margin = titleDiv.offsetWidth - (titleSpan.offsetWidth + titleCloseSpan.offsetWidth) - 5;
        titleCloseSpan.style.marginLeft = margin + "px"
    }
    if (makeVisible) {
        var frameWidth = PTC.browser.getWindowWidth();
        var frameHeight = PTC.browser.getWindowHeight();
        var scrollX = PTC.browser.getScrollX();
        var scrollY = PTC.browser.getScrollY();
        var width = popupDiv.offsetWidth;
        var height = popupDiv.offsetHeight;
        var left = popupDiv.offsetLeft;
        var top = popupDiv.offsetTop;
        var newLeft = 0;
        var newTop = 0;
        if (left - width - 1 > -1 && left + width > frameWidth + scrollX)
            if (left - width - 1 >= scrollX)
                newLeft = left - width - 1;
        if (newLeft == 0)
            newLeft = left;
        if (top - height - 1 > -1 && top + height > frameHeight + scrollY)
            if (top - height - 1 >= scrollY)
                newTop = top - height - 1;
        if (newTop == 0)
            newTop = top;
        var newPopupWidth = 0;
        var newPopupHeight = 0;
        if (newLeft - scrollX + width > frameWidth) {
            newPopupWidth = frameWidth - (newLeft - scrollX);
            if (Ext.isIE)
                newPopupWidth - 16
        }
        if (newTop - scrollY + height > frameHeight) {
            newPopupHeight = frameHeight - (newTop - scrollY);
            if (Ext.isIE)
                newPopupHeight - 16
        }
        if (newPopupWidth > 0 || newPopupHeight > 0) {
            if (newPopupHeight > 0)
                popupDiv.style.height = newPopupHeight + "px";
            if (newPopupWidth > 0)
                popupDiv.style.width = newPopupWidth + "px";
            popupDiv.style.overflow = "auto"
        }
        if (newLeft > 0)
            popupDiv.style.left = newLeft + "px";
        if (newTop > 0)
            popupDiv.style.top = newTop + "px"
    }
    positionIFrame(popupDef.id, popupDiv);
    setTimeout("", 0)
}
function showPopupInCenter(popupDiv) {
    if (!popupDiv)
        return;
    showPopup(popupDiv);
    centerPopupInWindow(popupDiv)
}
function centerPopupInWindow(popupDiv) {
    var windowWidth = PTC.browser.getWindowWidth();
    var windowHeight = PTC.browser.getWindowHeight();
    var scrollX = PTC.browser.getScrollX();
    var scrollY = PTC.browser.getScrollY();
    popupDiv.style.left = windowWidth / 2 - popupDiv.offsetWidth / 2 + scrollX + "px";
    popupDiv.style.top = windowHeight / 2 - popupDiv.offsetHeight / 2 + scrollY + "px";
    var popupDef = popupDefsArray[popupDiv.id];
    positionIFrame(popupDef.id, popupDiv)
}
function hidePopup(popupDiv) {
    if (!popupDiv)
        return;
    var popupDef = popupDefsArray[popupDiv.id];
    if (popupDef && popupDef.onhide)
        if (!eval(popupDef.onhide))
            return;
    popupDiv.style.display = "none";
    hideIFrame(popupDiv.id)
}
function destroyPopup(popupDiv) {
    var parent = popupDiv.parentNode;
    removePopupIFrame(popupDiv.id);
    parent.removeChild(popupDiv);
    removeFloatingPopup(popupDiv.id)
}
function closeDynPopup(id) {
    var popupDef = popupDefsArray[id];
    var div = document.getElementById(id);
    if (popupDef) {
        if (popupDef.onclose != null)
            if (!eval(popupDef.onclose))
                return;
        destroyPopup(div);
        removePopupDef(id)
    }
}
function removePopupDef(id) {
    var tempdefs = new Array;
    for (var defId in popupDefsArray)
        if (defId != id)
            tempdefs[defId] = popupDefsArray[defId];
    popupDefsArray = tempdefs
}
function getPopupDiv(id) {
    return document.getElementById(id)
}
function getPopupX(id) {
    var popupDiv = getPopupDiv(id);
    if (popupDiv)
        return popupDiv.offsetLeft;
    return -1
}
function getPopupY(id) {
    var popupDiv = getPopupDiv(id);
    if (popupDiv)
        return popupDiv.offsetTop;
    return -1
}
function getPopupWidth(id) {
    var popupDiv = getPopupDiv(id);
    if (popupDiv)
        return popupDiv.offsetWidth;
    return -1
}
function getPopupHeight(id) {
    var popupDiv = getPopupDiv(id);
    if (popupDiv)
        return popupDiv.offsetHeight;
    return -1
}
function areCoordinatesInsidePopup(x, y, popupId) {
    var popupX = getPopupX(popupId);
    var popupY = getPopupY(popupId);
    var popupWidth = getPopupWidth(popupId);
    var popupHeight = getPopupHeight(popupId);
    if (x <= popupX || x >= popupX + popupWidth || y <= popupY || y >= popupY + popupHeight)
        return false;
    else
        return true
}
var FADE_POPUP_UPDATE_INTERVAL = 100;
var FADE_POPUP_OPACITY_DELTA = 1.2;
var fadePopupUpdates = 0;
function fadeAndClosePopup(id) {
    fadePopupUpdates = setTimeout("fadePopup('" + id + "', 'closeDynPopup(\"" + id + "\")')", FADE_POPUP_UPDATE_INTERVAL)
}
function fadePopup(id, callback) {
    var div = document.getElementById(id);
    if (!div) {
        clearTimeout(fadePopupUpdates);
        return
    }
    var delta = FADE_POPUP_OPACITY_DELTA;
    var opacity = Ext.isIE ? div.filters ? div.filters.alpha ? div.filters.alpha.opacity ? div.filters.alpha.opacity : 100 : 100 : 100 : div.style.MozOpacity ? div.style.MozOpacity * 100 : 100;
    if (opacity) {
        opacity = opacity / delta;
        if (opacity < 1) {
            if (fadePopupUpdates)
                clearTimeout(fadePopupUpdates);
            if (callback)
                eval(callback);
            return
        }
    } else
        opacity = 100 / delta;
    Ext.isIE ? (div.filters.alpha.opacity = opacity) : (div.style.MozOpacity = opacity / 100);
    fadePopupUpdates = setTimeout("fadePopup('" + id + "'" + (callback ? ", '" + callback + "'" : "") + ")", FADE_POPUP_UPDATE_INTERVAL)
}
var floatingPopups = new Array;
var floatingPopupsUpdates = 0;
var FLOATING_POPUPS_UPDATE_INTERVAL = 100;
function startFloatingPopup(popupDef) {
    floatingPopups[floatingPopups.length] = popupDef;
    if (floatingPopupsUpdates == 0)
        floatingPopupsUpdates = setTimeout("floatPopups()", FLOATING_POPUPS_UPDATE_INTERVAL)
}
function floatPopups() {
    if (floatingPopupsUpdates) {
        clearTimeout(floatingPopupsUpdates);
        floatingPopupsUpdates = 0
    }
    if (!dragging && floatingPopups.length > 0)
        for (var i = 0; i < floatingPopups.length; i++) {
            var popupDef = floatingPopups[i];
            var div = document.getElementById(popupDef.id);
            if (div) {
                var y = popupDef.top + PTC.browser.getScrollY();
                var x = popupDef.left + PTC.browser.getScrollX();
                y = y > 0 ? y : 0;
                x = x > 0 ? x : 0;
                div.style.top = y + "px";
                div.style.left = x + "px";
                positionIFrame(popupDef.id, div);
                break
            }
        }
    floatingPopupsUpdates = setTimeout("floatPopups()", FLOATING_POPUPS_UPDATE_INTERVAL)
}
function removeFloatingPopup(id) {
    if (floatingPopups.length > 0)
        for (var i = 0; i < floatingPopups.length; i++) {
            var popupDef = floatingPopups[i];
            if (popupDef.id == id)
                floatingPopups = floatingPopups.splice(i - 1, 1)
        }
    if (floatingPopups.length == 0)
        if (floatingPopupsUpdates)
            clearTimeout(floatingPopupsUpdates)
}
var dragging = false;
var sourcePopup = null;
var startXDelta, startYDelta;
function startPopupDrag(e) {
    if (Ext.isIE) {
        e = window.event;
        if (e.button != 1)
            return
    } else if (e.which != 1)
        return;
    sourcePopup = Ext.isIE ? e.srcElement : e.currentTarget;
    sourcePopup = sourcePopup.offsetParent;
    sourcePopup.onmousemove_old = sourcePopup.onmousemove;
    sourcePopup.onmousemove = movePopup;
    document.body.onmousemove_old = document.body.onmousemove;
    document.body.onmouseup_old = document.body.onmouseup;
    document.body.onmousemove = movePopup;
    document.body.onmouseup = finishPopupDrag;
    startXDelta = e.clientX - sourcePopup.offsetLeft;
    startYDelta = e.clientY - sourcePopup.offsetTop;
    dragging = true;
    if (Ext.isIE) {
        event.cancelBubble = true;
        event.returnValue = false
    }
}
function finishPopupDrag(e) {
    if (Ext.isIE) {
        e = window.event;
        if (e.button != 1)
            return
    } else if (e.which != 1)
        return;
    dragging = false;
    if (sourcePopup == null)
        return;
    var pid = sourcePopup.id;
    for (var i = 0; i < floatingPopups.length; i++) {
        var popupDef = floatingPopups[i];
        if (popupDef.id == pid && popupDef.alwaysVisible) {
            var y = sourcePopup.offsetTop - PTC.browser.getScrollY();
            var x = sourcePopup.offsetLeft - PTC.browser.getScrollX();
            popupDef.top = y > 0 ? y : 0;
            popupDef.left = x > 0 ? x : 0;
            break
        }
    }
    sourcePopup.onmousemove = sourcePopup.onmousemove_old;
    document.body.onmousemove = document.body.onmousemove_old;
    document.body.onmouseup = document.body.onmouseup_old;
    sourcePopup = null
}
function movePopup(e) {
    if (Ext.isIE)
        e = window.event;
    if (dragging) {
        var popupDef = popupDefsArray[sourcePopup.id];
        if (popupDef != null && typeof popupDef != "undefined") {
            var x = e.clientX - startXDelta;
            var y = e.clientY - startYDelta;
            sourcePopup.style.left = (x > 0 ? x : 0) + "px";
            sourcePopup.style.top = (y > 0 ? y : 0) + "px";
            var name = popupDef.id + "IFRAME";
            var ifrm = document.getElementById(name);
            ifrm.style.left = (x > 0 ? x : 0) + "px";
            ifrm.style.top = (y > 0 ? y : 0) + "px"
        }
    }
    if (Ext.isIE) {
        event.cancelBubble = true;
        event.returnValue = false
    }
}
function PopupDef(id) {
    this.id = id
}
PopupDef.prototype.left = 100;
PopupDef.prototype.top = 10;
PopupDef.prototype.width = 50;
PopupDef.prototype.heigth = 50;
PopupDef.prototype.opacity = 100;
PopupDef.prototype.fixedWidth = false;
PopupDef.prototype.showClose = false;
PopupDef.prototype.tooltipLike = false;
PopupDef.prototype.draggable = false;
PopupDef.prototype.alwaysVisible = false;
PopupDef.prototype.showBorder = true;
PopupDef.prototype.backgroundColor = "#FFFFCC";
PopupDef.prototype.borderColor = "#000000";
PopupDef.prototype.borderWidth = 1;
PopupDef.prototype.innerBorderColor = null;
PopupDef.prototype.innerBorderWidth = 2;
PopupDef.prototype.titleColor = "#464646";
PopupDef.prototype.titleBackgroundColor = "#F1F1F1";
PopupDef.prototype.padding = 0;
PopupDef.prototype.onclose = null;
PopupDef.prototype.onshow = null;
PopupDef.prototype.onhide = null;
function positionIFrame(popupDefId, popupDiv) {
    var name = popupDefId + "IFRAME";
    var ifrm = document.getElementById(name);
    if (ifrm != null && typeof ifrm != "undefined") {
        var popupLeft = PTC.browser.getElementOffsetLeft(popupDiv);
        var popupTop = PTC.browser.getElementOffsetTop(popupDiv);
        ifrm.style.left = popupLeft + "px";
        ifrm.style.top = popupTop + "px";
        ifrm.style.width = popupDiv.offsetWidth + "px";
        ifrm.style.height = popupDiv.offsetHeight + "px";
        ifrm.style.zIndex = popupDiv.style.zIndex - 1;
        var opacity = 0;
        ifrm.style.opacity = opacity;
        Ext.isIE ? (ifrm.style.filter = "alpha(opacity=" + opacity + ")") : (ifrm.style.MozOpacity = opacity / 100)
    }
}
function makeIFrame(name, width, height, parentElement) {
    var frameName = name + "IFRAME";
    var ifrm = document.getElementById(frameName);
    var newFrame = false;
    if (ifrm == null) {
        ifrm = document.createElement("IFRAME");
        ifrm.setAttribute("src", "templates/htmlcomp/Empty.html");
        ifrm.setAttribute("name", frameName);
        ifrm.setAttribute("id", frameName);
        parentElement != null ? parentElement.appendChild(ifrm) : document.body.appendChild(ifrm)
    }
    ifrm.style.position = "absolute";
    ifrm.style.border = "none";
    ifrm.style.display = "block";
    ifrm.style.left = "0px";
    ifrm.style.top = "0px";
    if (width != null && typeof width != "undefined")
        ifrm.style.width = width + "px";
    if (height != null && typeof height != "undefined")
        ifrm.style.height = height + "px";
    return ifrm
}
function removePopupIFrame(popupDefId) {
    var name = popupDefId + "IFRAME";
    var ifrm = document.getElementById(name);
    if (ifrm != null && typeof ifrm != "undefined") {
        ifrm.style.display = "none";
        htmlcompRemoveIframe(ifrm)
    }
}
function hideIFrame(popupDefId) {
    var name = popupDefId + "IFRAME";
    var ifrm = document.getElementById(name);
    if (ifrm != null && typeof ifrm != "undefined")
        ifrm.style.display = "none"
}
var pageLoadComplete = false;
function cancelRequest(requestId) {
    if (!pageLoadComplete)
        try {
            httprequest = createAjaxObj();
            httprequest.open("GET", "wtcore/jsp/com/ptc/core/halt/haltRequest.jsp?requestId=" + requestId, true);
            httprequest.send("")
        } catch (e) {}
}
function cancelGroup(groupId) {
    try {
        httprequest = createAjaxObj();
        httprequest.open("GET", "wtcore/jsp/com/ptc/core/halt/haltRequestGroup.jsp?requestGroup=" + groupId, true);
        httprequest.send("")
    } catch (e) {}
}
function createAjaxObj() {
    var httprequest = false;
    if (window.XMLHttpRequest) {
        httprequest = new XMLHttpRequest;
        if (httprequest.overrideMimeType)
            httprequest.overrideMimeType("text/xml")
    } else if (window.ActiveXObject)
        try {
            httprequest = new ActiveXObject("Msxml2.XMLHTTP")
        } catch (e) {
            try {
                httprequest = new ActiveXObject("Microsoft.XMLHTTP")
            } catch (e) {}
        }
    return httprequest
}
var _isIE = false;
var _is64bitIE = false;
var _isFirefox = false;
var _isChrome = false;
var _isEdge = false;
var _isEdgeChromium = false;
var usrAgent = navigator.userAgent;
if (usrAgent.indexOf("MSIE") != -1) {
    _isIE = true;
    if (usrAgent.indexOf("Win64") != -1)
        _is64bitIE = true
} else if (usrAgent.indexOf("Trident") != -1) {
    _isIE = true;
    if (usrAgent.indexOf("Win64") != -1)
        _is64bitIE = true
} else if (usrAgent.indexOf("Firefox") > -1)
    _isFirefox = true;
else if (usrAgent.indexOf("Chrome") > -1 && usrAgent.indexOf("Edge") == -1 && usrAgent.indexOf("Edg") == -1)
    _isChrome = true;
else if (usrAgent.indexOf("Edge") > -1)
    _isEdge = true;
else if (usrAgent.indexOf("Edg") > -1)
    _isEdgeChromium = true;
Ext.ns("PTC.wvs");
var logger = log4javascript.getLogger("PTC.wvs");
var _docType = "application/x-pvlite9-ed";
var _docPluginVersion;
var _docPluginURL;
var _docAction;
var g_pluginParams;
var _docOnLoadOverride;
var _docColorOption;
var _docGradColorOption;
var _docViewOrientationOption;
var _docAdditionalOption;
var g_downloaddir;
var _urllist;
var _visNavEvents = null;
var _windowBeforeUnloadOverride = null;
var _windowBeforeUnloadMsgFlag = true;
var _windowUnloadOverride = null;
var _local_UpgradeTitle = "A new version of Creo View is available for download";
var _local_UpgradeContinue = "Use currently installed viewer";
var _local_UpgradeInstall = "Upgrade viewer";
var _local_Install = "Install Creo View";
var _local_Enable_SoftwareUpdate = "You must enable Software Update to install this plugin";
var _local_Install_Failed = "Creo View installation failed";
var _local_Unsupported_Browser = "Unsupported browser platform";
var _local_InitialisePlugin_Error = "An error occured initialising the Creo View plugin";
var _local_Restart_Needed = "You need to restart your browser to complete the Creo View installation";
var _local_nocheck = "Stop Checking for new versions";
var _local_ExitViaProductMenu = "Creo View should be closed via the main menu.\nContinuing may result in lost data!";
var g_docLoadedAction = 0;
var g_oldLoadedFunc = null;
var g_width = null;
var g_height = null;
var g_resetMainDivSize = false;
var g_proeLoadComplete = null;
var g_launchUrl = null;
var _isEmbededCreo = navigator.appVersion.indexOf("ProE") != -1 ? true : false;
var _isVisTab = false;
var _isMPMLink = false;
var _useWebGL = false;
var g_platformSupported = false;
var isLoadingVisTabComplete = false;
var WebGlStartTime = 0;
var WebGlLoadDuration = 0;
var featureSelection = {};
function getBaseURL() {
    if ("baseURI"in document)
        return document.baseURI;
    else {
        var baseTags = document.getElementsByTagName("base");
        if (baseTags.length > 0)
            return baseTags[0].href;
        else if (location.href.length > 0) {
            var url = location.href;
            var pathname = location.pathname;
            var index1 = url.indexOf(pathname);
            var index2 = url.indexOf("/", index1 + 1);
            var baseLocalUrl = url.substr(0, index2);
            return baseLocalUrl + "/"
        } else
            console.error("The function getBaseURL() is not able to return the Windchill base URL. \n It is returning the full URL:" + window.location.href)
    }
}
function PV_InsertPlugin(params, img, width, height, downloaddir, versionstrings, pviewHome) {
    logger.trace("Calling PV_Insert plugin");
    setPVLiteWin(self, window.name);
    if (width.indexOf("%") < 0 && width.indexOf("px") < 0)
        width += "px";
    if (height.indexOf("%") < 0 && height.indexOf("px") < 0)
        height += "px";
    g_width = width;
    g_height = height;
    g_pluginParams = params;
    _isVisTab = g_pluginParams.indexOf("isVisTab") >= 0;
    _isMPMLink = g_pluginParams.indexOf("isMPMLink") >= 0;
    logger.debug("_isVisTab = " + _isVisTab);
    logger.debug("_isMPMLink = " + _isMPMLink);
    if (_isVisTab)
        _useWebGL = PTC.wvs.webgl.isEnabledForVisTab();
    if (_useWebGL)
        _useWebGL = !(usrAgent.indexOf("Gecko/ /2.0") >= 0);
    logger.debug("_useWebGL" + _useWebGL);
    var _mainHTMLstring = "";
    if (_useWebGL === true) {
        _mainHTMLstring += '<div id="pvmaindiv" style="position:relative;top:0;left:0;border-width:0px;border-style:none;width:' + width + ";height:" + height + '">';
        _mainHTMLstring += '<div id=pview_img style="position:relative;top:0;left:0;border-width:0px;border-style:none"></div>';
        _mainHTMLstring += '<div id="pvctl" style="visibility:hidden;position:absolute;top:0;left:0;width:100%;height:100%;zIndex=-1;border-width:0px;border-style:none">';
        _mainHTMLstring += "</div>";
        _mainHTMLstring += '<div id="quickviewindicator" style="visibility:visible;position:absolute;top:0;right:0;zIndex=-1;border-width:0px;border-style:none;background-color: transparent">';
        _mainHTMLstring += "</div>";
        _mainHTMLstring += "</div>";
        window.onbeforeunload = webglBeforeUnload;
        window.onhashchange = webglHashChange;
        document.getElementById("wvs_pview_div").innerHTML = _mainHTMLstring;
        if (img != null && img != "")
            document.getElementById("pview_img").innerHTML = '<A HREF="' + _docAction + '" ><IMG SRC="' + img + '" style="border-height:0;border-width:0;border-style:none;" width=100% height=100% ></IMG></A>';
        docLoaded()
    } else {
        var _browser_type = "";
        var _browser_platform = "";
        var _imageOnly = false;
        var cookies = document.cookie;
        var pvVerChecked = cookies.indexOf("pvlite_version_checked");
        var pvVerRebootNeeded = cookies.indexOf("pvlite_reboot_needed");
        var pvVerPluginFailed = cookies.indexOf("pvlite_plugin_failed");
        g_downloaddir = downloaddir;
        var _docPluginDownloadURL = downloaddir + "/" + _docPluginURL;
        if (navigator.platform == "SunOS sun4u") {
            g_platformSupported = true;
            _browser_platform = "sun4_solaris"
        }
        if (navigator.platform == "SunOS i86pc") {
            g_platformSupported = true;
            _browser_platform = "sun_solaris_x32"
        }
        if (navigator.platform == "Win32") {
            g_platformSupported = true;
            if (_is64bitIE)
                _browser_platform = "x86e_win64";
            else
                _browser_platform = "i486_nt"
        }
        if (navigator.platform == "Win64") {
            g_platformSupported = true;
            _browser_platform = "x86e_win64"
        }
        if (navigator.platform.substring(0, 5) == "HP-UX") {
            g_platformSupported = true;
            _browser_platform = "hpux11_pa32"
        }
        if (navigator.platform.substring(0, 3) == "AIX")
            _browser_platform = "ibm_rs6000";
        if (_isFirefox)
            _browser_type = "ns";
        else if (_isIE)
            _browser_type = "ie";
        if (_browser_type == "" || _browser_platform == "")
            _imageOnly = true;
        else {
            var _browser = _browser_platform + "_" + _browser_type + "/";
            var vs = versionstrings;
            while (true) {
                var loc = vs.indexOf(";");
                var v = loc != -1 ? vs.substring(0, loc) : vs;
                if (v.indexOf(_browser) == 0) {
                    var versionLoc = v.lastIndexOf("/");
                    _docPluginVersion = v.substring(versionLoc + 1);
                    _docPluginURL = v.substring(0, versionLoc)
                }
                if (loc == -1)
                    break;
                vs = vs.substring(loc + 1)
            }
        }
        if (width == "100%" && height == "100%") {
            if (Ext.isIE && !_isVisTab) {
                var d = document
                  , e = d.documentElement;
                width = e.clientWidth + "px";
                height = e.clientHeight + "px"
            }
            document.body.onhelp = function keyhit() {
                event.returnValue = false
            }
            ;
            document.onkeypress = keyHit;
            if (!_isVisTab) {
                var tmp_override = window.onbeforeunload;
                if (tmp_override != pvBeforeUnload) {
                    _windowBeforeUnloadOverride = tmp_override;
                    window.onbeforeunload = pvBeforeUnload
                }
                _windowBeforeUnloadMsgFlag = !_isEmbededCreo
            }
            if (Ext.isIE && !_isVisTab) {
                _mainHTMLstring += '<div id="iepvmaindiv" style="position:relative;top:0;left:0;border-width:0px;border-style:none;width:' + width + ";height:" + height + '">';
                if (typeof _isPvlite != "undefined")
                    window.onresize = ie_resize
            } else
                _mainHTMLstring += '<div style="position:relative;top:0;left:0;border-width:0px;border-style:none;width:' + width + ";height:" + height + '">'
        } else if (Ext.isIE && !_isVisTab) {
            _mainHTMLstring += '<div id="iepvmaindiv" style="position:relative;top:0;left:0;border-width:0px;border-style:none;width:' + width + ";height:" + height + '">';
            if (typeof _isPvlite != "undefined")
                window.onresize = ie_resize
        } else {
            g_resetMainDivSize = true;
            _mainHTMLstring += '<div id="pvmaindiv" style="position:relative;top:0;left:0;border-width:0px;border-style:none;">'
        }
        if (_isIE) {
            var tmp_override = window.onunload;
            if (tmp_override != pvUnloadPage) {
                _windowUnloadOverride = tmp_override;
                window.onunload = pvUnloadPage
            }
        }
        _mainHTMLstring += '<div id=pview_img style="position:relative;top:0;left:0;border-width:0px;border-style:none"></div>';
        if (g_platformSupported == false) {
            if (img == null)
                alert("Platform not supported")
        } else {
            _mainHTMLstring += '<div align=center id=pview_upgrade style="position:relative;top:0;left:0;border-width:0px;border-style:none">';
            _mainHTMLstring += "</div>";
            var ieInstallpv = false;
            if (_isIE)
                if (typeof _docPluginVersion == "undefined")
                    if (pvVerChecked == "-1")
                        ieInstallpv = true;
            if (_docPluginVersion && pvVerChecked == "-1" || ieInstallpv) {
                var installPlugin = PTC.wvs.properties.getProperty("productview.version.checker.plugin.disabled");
                if (installPlugin !== "true") {
                    _mainHTMLstring += '<div id=checkpview style="visibility:hidden;position:absolute;top:2;left:2;zIndex=-1;width:0;height:0;border-style:none">';
                    _mainHTMLstring += GetPvCheckHtml();
                    _mainHTMLstring += "</div>";
                    g_docLoadedAction = 1
                }
            }
            _mainHTMLstring += '<div id=runpview style="visibility:hidden;position:absolute;top:0;left:0;width:100%;height:100%;zIndex=-1;border-width:0px;border-style:none">';
            _mainHTMLstring += "</div>";
            _mainHTMLstring += "</div>"
        }
        document.getElementById("wvs_pview_div").innerHTML = _mainHTMLstring;
        if (img != null && img != "")
            document.getElementById("pview_img").innerHTML = '<A HREF="' + _docAction + '" ><IMG SRC="' + img + '" style="border-height:0;border-width:0;border-style:none;" width=100% height=100% ></IMG></A>';
        docLoaded()
    }
}
function ie_resize() {
    var d = document;
    var e = d.documentElement;
    var width = e.clientWidth;
    var height = e.clientHeight;
    document.getElementById("iepvmaindiv").style.height = height + "px";
    document.getElementById("iepvmaindiv").style.width = width + "px"
}
function webglHashChange() {
    logger.trace("webglHashChange");
    StopWebGLViewer("pvctl")
}
function webglBeforeUnload() {
    logger.trace("webglBeforeUnload")
}
function pvBeforeUnload() {
    var mform = getMainForm();
    if (!mform.windowNameForCookie)
        mform.windowNameForCookie = {};
    mform.windowNameForCookie.value = "edrview_window";
    setWindowSizeCookie();
    if (_windowBeforeUnloadOverride) {
        var func = _windowBeforeUnloadOverride;
        _windowBeforeUnloadOverride = null;
        func()
    }
    if (typeof _pvliteString_ExitViaProductMenu != "undefined")
        _local_ExitViaProductMenu = _pvliteString_ExitViaProductMenu;
    else
        _local_ExitViaProductMenu = bundleHandler.getBundleStringAndInserts("com.ptc.wvs.server.ui.uiResource.PVLITE_CLOSE_MAIN_MENU");
    if (_windowBeforeUnloadMsgFlag)
        return _local_ExitViaProductMenu
}
function pvUnloadPage() {
    if (_windowUnloadOverride) {
        var func = _windowUnloadOverride;
        _windowUnloadOverride = null;
        func()
    }
    _windowUnloadOverride = null;
    try {
        document.getElementById("runpview").innerHTML = ""
    } catch (e) {}
}
function pvUnloadPageCallback() {
    try {
        if (typeof PTC != "undefined") {
            PTC.navigation.un("historyChange", pvUnloadPageCallback);
            PTC.navigation.un("reloadpage", pvUnloadPageCallback)
        } else if (parent != null && typeof parent.PTC != "undefined") {
            parent.PTC.navigation.un("historyChange", pvUnloadPageCallback);
            parent.PTC.navigation.un("reloadpage", pvUnloadPageCallback)
        } else if (getTop() != null && typeof getTop().PTC != "undefined") {
            getTop().PTC.navigation.un("historyChange", pvUnloadPageCallback);
            getTop().PTC.navigation.un("reloadpage", pvUnloadPageCallback)
        }
        document.getElementById("runpview").innerHTML = ""
    } catch (e) {}
    return true
}
function keyHit(event) {
    if (event.keyCode == event.DOM_VK_F1) {
        event.stopPropagation();
        event.preventDefault()
    }
}
function docLoaded() {
    if (_useWebGL === true) {
        WebGlStartTime = Date.now();
        var gl_prop_start = g_pluginParams.indexOf("webGLClientObjToCall='") + "webGLClientObjToCall='".length;
        var gl_prop_end = g_pluginParams.indexOf("'", gl_prop_start);
        StartWebGLViewer("pvctl", g_pluginParams.substring(gl_prop_start, gl_prop_end), g_pluginParams);
        return
    }
    if (g_oldLoadedFunc)
        g_oldLoadedFunc();
    if (g_platformSupported == false)
        return;
    if (g_docLoadedAction == 0) {
        StartPview();
        return
    }
    if (g_docLoadedAction == 1)
        try {
            if (_isIE)
                if (typeof document.pvVerCtl == "undefined")
                    ;
                else if (document.pvVerCtl.ReadyState == "undefined")
                    ;
                else {
                    if (document.pvVerCtl.ReadyState != 4) {
                        StartPview();
                        return
                    }
                }
            else if (document.pvVerCtl.ReadyState != 4) {
                StartPview();
                return
            }
            var isInstalled = document.pvVerCtl.CheckPview(_docPluginVersion);
            var installedVersion = document.pvVerCtl.GetInstalledVersion();
            var installPlugin = PTC.wvs.properties.getProperty("productview.version.checker.plugin.disabled");
            if (installPlugin == "true" && isInstalled == 2)
                StartPview();
            if (isInstalled == 0) {
                if (typeof _pvliteString_Install != "undefined")
                    _local_Install = _pvliteString_Install;
                else
                    _local_Install = bundleHandler.getBundleStringAndInserts("com.ptc.wvs.server.ui.uiResource.PVLITE_INSTALL");
                document.getElementById("pview_upgrade").innerHTML += '<A class=wizardlabel HREF="javascript:void(DoInstall())" TITLE="' + _docPluginVersion + '">' + _local_Install + "</A>";
                document.getElementById("pview_img").style.height = "177px"
            }
            if (isInstalled == 1)
                StartPview();
            if (isInstalled == 2) {
                if (typeof _pvliteString_UpgradeContinue != "undefined")
                    _local_UpgradeContinue = _pvliteString_UpgradeContinue;
                else
                    _local_UpgradeContinue = bundleHandler.getBundleStringAndInserts("com.ptc.wvs.server.ui.uiResource.PVLITE_UPGRADE_CONTINUE");
                if (typeof _pvliteString_UpgradeTitle != "undefined")
                    _local_UpgradeTitle = _pvliteString_UpgradeTitle;
                else
                    _local_UpgradeTitle = bundleHandler.getBundleStringAndInserts("com.ptc.wvs.server.ui.uiResource.PVLITE_UPGRADE_TITLE");
                if (typeof _pvliteString_UpgradeInstall != "undefined")
                    _local_UpgradeInstall = _pvliteString_UpgradeInstall;
                else
                    _local_UpgradeInstall = bundleHandler.getBundleStringAndInserts("com.ptc.wvs.server.ui.uiResource.PVLITE_UPGRADE_INSTALL");
                document.getElementById("pview_upgrade").innerHTML += '<A class=wizardlabel HREF="javascript:void(DoInstall())" TITLE="' + _docPluginVersion + '">' + _local_UpgradeInstall + '</A><BR><A class=wizardlabel HREF="javascript:void(DoNotInstall())" TITLE="' + installedVersion + '">' + _local_UpgradeContinue + "</A><BR>";
                document.getElementById("pview_img").style.height = "162px"
            }
        } catch (e) {
            StartPview()
        }
}
function OnInstalledFinished(name, result) {
    if (result == 0)
        PV_InsertPlugin(thumbnail3d, thumbnail, width, height, downloaddir, versionstrings, pviewhome, false);
    else
        alert("Download failed")
}
function StopWebGLViewer(divID) {
    logger.debug("in StopWebGLViewer for DIV:" + divID);
    window.MyThingView.session.RemoveAllLoadSources();
    window.MyThingView.session.shapeScene.RemoveAllModels();
    window.MyThingView.widget.RemoveObserver(window.MyThingView.modelObserver);
    delete window.MyThingView.modelObserver;
    window.MyThingView.modelObserver = null;
    window.MyThingView.widget = undefined;
    ThingView.DeleteSession(window.MyThingView.session);
    window.MyThingView.session = undefined
}
function StartWebGLViewer(divID, visTabCallbackDivIn, pluginParameters) {
    logger.debug("in StartWebGLViewer for DIV: " + divID);
    logger.trace("in StartWebGLViewer for callback DIV: " + visTabCallbackDivIn);
    document.getElementById(divID).style.visibility = "visible";
    if (window.MyThingView === undefined) {
        PTC.wvs.webgl.addContextMenuEventListener(divID, function(event) {});
        window.MyThingView = new Object;
        PTC.wvs.webgl.getSession(divID, function(session) {
            window.MyThingView.session = session;
            applyWebGLPreferences();
            ThingView.AddSessionID(divID);
            var rp = document.getElementById("pvctl");
            var visTabCallbackDiv = document.getElementById(visTabCallbackDivIn);
            if (!visTabCallbackDiv) {
                var visTabDiv = document.getElementById("MSR.viz");
                if (visTabDiv != null) {
                    var allVisTabChildDivs = visTabDiv.getElementsByTagName("div");
                    if (allVisTabChildDivs != null && allVisTabChildDivs.length > 0)
                        for (var i = 0; i < allVisTabChildDivs.length; ++i)
                            if (typeof allVisTabChildDivs[i].OnLoadComplete == "function") {
                                visTabCallbackDiv = allVisTabChildDivs[i];
                                break
                            }
                }
            }
            if (!visTabCallbackDiv) {
                visTabCallbackDiv = window.parent.document.getElementById(visTabCallbackDivIn);
                if (!visTabCallbackDiv)
                    if (!!window.vizObj && !!window.vizObj.vizPanel)
                        visTabCallbackDiv = document.getElementById(vizObj.vizPanel);
                if (!visTabCallbackDiv)
                    throw "Unable to find the div with viz callbacks";
                rp = new Object;
                document.pvctl = rp
            }
            if (rp) {
                rp.ZoomToAll = function(delay) {
                    window.MyThingView.session.shapeView.ZoomView(Module.ZoomMode.ZOOM_ALL, 1E3);
                    logger.trace("ZoomToAll")
                }
                ;
                rp.ZoomToSelectedTime = function() {
                    logger.trace("ZoomToSelectedTime")
                }
                ;
                rp.ZoomToInstance = function(ids) {
                    logger.trace("ZoomToInstance");
                    logger.trace("propvalues: " + ids);
                    var idsValues = new Module.VectorString;
                    idsValues.push_back(ids);
                    window.MyThingView.session.shapeView.ZoomToParts(idsValues)
                }
                ;
                rp.ZoomToAllTime = function() {
                    logger.trace("ZoomToAllTime")
                }
                ;
                rp.ZoomToSelected = function(flyTime) {
                    window.MyThingView.session.shapeView.ZoomView(Module.ZoomMode.ZOOM_SELECTED, 1E3);
                    logger.trace("ZoomToSelected")
                }
                ;
                rp.SetMode = function(mode) {
                    if (mode == "translate" || mode == "rotate")
                        window.MyThingView.session.shapeView.SetDragMode(Module.DragMode.DRAG);
                    else if (mode == "select") {
                        window.MyThingView.session.shapeView.SetDragMode(Module.DragMode.NONE);
                        window.MyThingView.session.shapeView.ClearActions()
                    } else if (mode == "spincenter")
                        window.MyThingView.session.shapeView.SetSpinCenter();
                    else if (mode == "zoomtowindow") {
                        window.MyThingView.session.shapeView.ZoomView(Module.ZoomMode.ZOOM_WINDOW, 1E3);
                        logger.trace("zoom to window")
                    } else
                        logger.trace("SetMode: " + mode)
                }
                ;
                rp.SetRenderMode = function(mode) {
                    logger.debug("SetMode: " + mode);
                    if (mode == "shaded")
                        window.MyThingView.widget.SetRenderMode(Module.RenderMode.SHADED, 0)
                }
                ;
                rp.DeSelectAll = function() {
                    window.MyThingView.session.shapeScene.DeselectAllInstances();
                    featureSelection = {}
                }
                ;
                rp.FindInstancesWithProperties = function(allGroup, group, propName, propValues) {
                    logger.debug("propName: " + propName + ", propValues: " + propValues);
                    var propValueArr = new Module.VectorString;
                    for (var i = 0; i < propValues.length; ++i) {
                        logger.trace("propvalues: " + propValues[i]);
                        propValueArr.push_back(unescape(encodeURIComponent(propValues[i])))
                    }
                    var insts = window.MyThingView.session.structure.FindInstancesWithProperties(true, group, propName, propValueArr);
                    var results = [];
                    for (var i = 0; i < insts.size(); i++) {
                        var ins = insts.get(i);
                        results.push(ins);
                        logger.trace("res: " + ins)
                    }
                    visTabCallbackDiv.OnFindInstances(results)
                }
                ;
                rp.SynchronousFindInstancesWithProperties = function(allGroup, group, propName, propValues) {
                    logger.debug("propName: " + propName + ", propValues: " + propValues);
                    var propValueArr = new Module.VectorString;
                    for (var i = 0; i < propValues.length; ++i) {
                        logger.trace("propvalues: " + propValues[i]);
                        propValueArr.push_back(propValues[i])
                    }
                    var insts = window.MyThingView.session.structure.FindInstancesWithProperties(true, group, propName, propValueArr);
                    var results = [];
                    for (var i = 0; i < insts.size(); i++) {
                        var ins = insts.get(i);
                        results.push(ins);
                        logger.trace("res: " + ins)
                    }
                    return results
                }
                ;
                rp.GetPropertyValue = function(a, b, c) {
                    logger.debug("GetPropertyValue, a:" + a + ", b: " + b + ", c: " + c);
                    var res = window.MyThingView.session.structure.GetPropertyValue(a, b, c);
                    logger.debug("GetPropertyValue, value: " + res);
                    return res
                }
                ;
                rp.RestoreAllLocations = function() {
                    logger.debug("***RestoreAllLocations");
                    window.MyThingView.widget.UnsetLocation(true)
                }
                ;
                rp.CalculateBoundingBox = function() {
                    logger.debug("CalculateBoundingBox");
                    var propValueArr = new Module.VectorString;
                    var res = window.MyThingView.widget.CalculateBoundingBox(propValueArr);
                    logger.debug("CalculateBoundingBox: valid = " + res.valid);
                    var vals = "";
                    if (res.valid)
                        vals = res.min.x + " " + res.min.y + " " + res.min.z + " " + res.max.x + " " + res.max.y + " " + res.max.z;
                    return vals
                }
                ;
                rp.CalculateBoundingSphere = function() {
                    logger.debug("CalculateBoundingSphere");
                    var propValueArr = new Module.VectorString;
                    var res = window.MyThingView.widget.CalculateBoundingSphere(propValueArr);
                    logger.debug("CalculateBoundingSphere: valid = " + res.valid);
                    var vals = "";
                    if (res.valid)
                        vals = res.center.x + " " + res.center.y + " " + res.center.z + " " + res.radius;
                    return vals
                }
                ;
                rp.SelectInstance = function(idpath) {
                    var utf8EncodedPath = unescape(encodeURIComponent(idpath));
                    window.MyThingView.widget.SelectPart(utf8EncodedPath, true, 0)
                }
                ;
                rp.SelectInstances = function(idpaths) {
                    var idPathArr = new Module.VectorString;
                    for (var i = 0; i < idpaths.length; i++) {
                        var utf8EncodedPath = unescape(encodeURIComponent(idpaths[i]));
                        idPathArr.push_back(utf8EncodedPath)
                    }
                    window.MyThingView.session.shapeScene.SelectInstances(idPathArr, true)
                }
                ;
                rp.DeSelectInstances = function(idpaths) {
                    var idPathArr = new Module.VectorString;
                    for (var i = 0; i < idpaths.length; i++) {
                        var utf8EncodedPath = unescape(encodeURIComponent(idpaths[i]));
                        idPathArr.push_back(utf8EncodedPath)
                    }
                    window.MyThingView.session.shapeScene.SelectInstances(idPathArr, false)
                }
                ;
                rp.SelectAll = function() {
                    window.MyThingView.session.shapeScene.SelectAllInstances();
                    logger.debug("SelectAll")
                }
                ;
                rp.GetVizStructure = function() {
                    var results = [];
                    var mvcallback = window.MyThingView.widget.MakeModelVisitor();
                    mvcallback.SetCallback(function(name, idpath, depth, errorStack) {
                        results.push(idpath)
                    });
                    window.MyThingView.widget.AcceptVisitor(mvcallback);
                    visTabCallbackDiv.OnVizStructureData(results)
                }
                ;
                rp.CreateBoundingBox = function(xmin, ymin, zmin, xmax, ymax, zmax, c, t, d) {
                    logger.debug("CreateBoundingBox");
                    window.MyThingView.bbox = new MyBoundClass(Module.BoundType.BOX);
                    window.MyThingView.bbox.type = "Box";
                    window.MyThingView.bbox.SetBoundingBoxBounds(xmin, ymin, zmin, xmax, ymax, zmax);
                    window.MyThingView.bbox.SetSelectable(d);
                    window.MyThingView.session.shapeScene.AddBoundMarker(window.MyThingView.bbox, window.MyThingView.session.shapeView);
                    return 1
                }
                ;
                rp.DeleteBoundingBox = function(v) {
                    if (window.MyThingView.bbox) {
                        window.MyThingView.session.shapeScene.RemoveBoundMarker(window.MyThingView.bbox);
                        window.MyThingView.bbox["delete"]();
                        window.MyThingView.bbox = null
                    }
                }
                ;
                rp.CreateSphere = function(x, y, z, radius, color, transparency, isDraggable) {
                    logger.debug("CreateBoundingSphere");
                    window.MyThingView.sphere = new MyBoundClass(Module.BoundType.SPHERE);
                    window.MyThingView.sphere.type = "Sphere";
                    window.MyThingView.sphere.SetBoundingSpherePosition(x, y, z, radius);
                    window.MyThingView.sphere.SetSelectable(isDraggable);
                    window.MyThingView.session.shapeScene.AddBoundMarker(window.MyThingView.sphere, window.MyThingView.session.shapeView);
                    return 1
                }
                ;
                rp.DeleteSphere = function(v) {
                    if (window.MyThingView.sphere) {
                        window.MyThingView.session.shapeScene.RemoveBoundMarker(window.MyThingView.sphere);
                        window.MyThingView.sphere["delete"]();
                        window.MyThingView.sphere = null
                    }
                }
                ;
                rp.UpdateSphere = function(spId, x, y, z, r) {
                    window.MyThingView.sphere.SetBoundingSpherePosition(x, y, z, r)
                }
                ;
                rp.UpdateBoundingBox = function(spId, xMin, yMin, zMin, xMax, yMax, zMax) {
                    window.MyThingView.bbox.SetBoundingBoxBounds(xMin, yMin, zMin, xMax, yMax, zMax)
                }
                ;
                rp.ResetInstanceLocation = function() {
                    window.MyThingView.widget.UnsetSelectedLocation()
                }
                ;
                rp.GetOrientations = function() {
                    return this
                }
                ;
                rp.SetOrientation = function(name, type) {
                    var preset = Module.OrientPreset.ORIENT_ISO1;
                    if (name == "ISO1")
                        preset = Module.OrientPreset.ORIENT_ISO1;
                    else if (name == "ISO2")
                        preset = Module.OrientPreset.ORIENT_ISO2;
                    else if (name == "Top")
                        preset = Module.OrientPreset.ORIENT_TOP;
                    else if (name == "Bottom")
                        preset = Module.OrientPreset.ORIENT_BOTTOM;
                    else if (name == "Left")
                        preset = Module.OrientPreset.ORIENT_LEFT;
                    else if (name == "Right")
                        preset = Module.OrientPreset.ORIENT_RIGHT;
                    else if (name == "Front")
                        preset = Module.OrientPreset.ORIENT_FRONT;
                    else if (name == "Back")
                        preset = Module.OrientPreset.ORIENT_BACK;
                    window.MyThingView.session.shapeView.ApplyOrientPreset(preset, 1E3)
                }
                ;
                rp.SetViewState = function(name, type) {
                    window.MyThingView.widget.LoadViewState(name, "/")
                }
                ;
                rp.SetViewSectionCut = function(setAxis, isPlanar) {
                    var axis;
                    if (setAxis == "X-Axis")
                        axis = Module.DefaultAxis.DEFAULTX;
                    else if (setAxis == "Y-Axis")
                        axis = Module.DefaultAxis.DEFAULTY;
                    else if (setAxis == "Z-Axis")
                        axis = Module.DefaultAxis.DEFAULTZ;
                    if (axis == undefined) {
                        console.log("No Valid axis found");
                        return
                    }
                    var bounds = window.MyThingView.session.shapeScene.GetWorldBoundingBox();
                    if (bounds.valid) {
                        var x = (bounds.max.x + bounds.min.x) / 2;
                        var y = (bounds.max.y + bounds.min.y) / 2;
                        var z = (bounds.max.z + bounds.min.z) / 2;
                        var sectionCut = window.MyThingView.session.shapeScene.GetSectionCut(true);
                        if (sectionCut == undefined)
                            return;
                        sectionCut.SetDefaultPlane(x, y, z, axis);
                        sectionCut.SetIntersectAll(true);
                        sectionCut.SetEnable(true);
                        if (isPlanar)
                            sectionCut.SetPlanar();
                        else
                            sectionCut.SetQuarterCut()
                    }
                }
                ;
                rp.DeleteSectionCut = function() {
                    window.MyThingView.session.shapeScene.RemoveSectionCut();
                    console.log("Deleteing the section cut.")
                }
                ;
                rp.SetPlanarOrQuarter = function(isPlanner) {
                    var sectionCut = window.MyThingView.session.shapeScene.GetSectionCut(true);
                    if (sectionCut == undefined) {
                        console.log("section cut not available.");
                        return
                    }
                    if (sectionCut != undefined)
                        if (isPlanner) {
                            console.log("setting planar section cut.");
                            sectionCut.SetPlanar()
                        } else {
                            console.log("setting quarter section cut.");
                            sectionCut.SetQuarterCut()
                        }
                }
                ;
                rp.ReloadStructure = function(srcUrl) {
                    this.ReloadStructureWithParams(srcUrl, false)
                }
                ;
                rp.ReloadStructureWithParams = function(srcUrl, autoLoadFigure) {
                    visTabCallbackDiv.setReloadStructureFinished(false);
                    window.MyThingView.session.RemoveAllLoadSources();
                    window.MyThingView.session.shapeScene.RemoveAllModels();
                    window.MyThingView.widget = window.MyThingView.session.shapeScene.MakeModel();
                    window.MyThingView.widget.type = "Model";
                    initializeShapeFilters();
                    var widgetParams = new Module.NameValueVec;
                    widgetParams.push_back({
                        name: "sourceUrl",
                        value: srcUrl
                    });
                    widgetParams.push_back({
                        name: "baseUrl",
                        value: getBaseURL()
                    });
                    widgetParams.push_back({
                        name: "templateUrl",
                        value: window.MyThingView.urltemplate
                    });
                    widgetParams.push_back({
                        name: "markupUrl",
                        value: window.MyThingView.getmarkupurl
                    });
                    widgetParams.push_back({
                        name: "blparams",
                        value: blparams
                    });
                    window.MyThingView.session.shapeScene.ShowProgress(false);
                    window.MyThingView.session.structure = window.MyThingView.session.LoadStructureWithWCURL(widgetParams, false, function(success, errorStack) {
                        window.MyThingView.session.shapeScene.ShowTicker(false);
                        if (success === true) {
                            if (incrementalLoading != null && !incrementalLoading)
                                setTimeout(function() {
                                    window.MyThingView.session.shapeScene.ShowProgress(true)
                                }, 350);
                            var renderAtStartup = window.MyThingView.renderAtStartup;
                            var illustrationName = undefined;
                            if (autoLoadFigure) {
                                var illustrations = window.MyThingView.session.structure.GetIllustrations();
                                for (var i = 0; i < illustrations.size(); i++) {
                                    var illustration = illustrations.get(i);
                                    if (illustration.type === Module.ViewableType.ILLUSTRATION3D) {
                                        illustrationName = illustration.name;
                                        renderAtStartup = false;
                                        break
                                    }
                                }
                            }
                            window.MyThingView.widget.LoadStructure(window.MyThingView.session.structure, renderAtStartup, false, function(success, isStructure, errorStack) {
                                if (success === true)
                                    if (isStructure === true)
                                        StructureLoadComplete(window.MyThingView.widget);
                                    else {
                                        ModelLoadComplete(window.MyThingView.widget);
                                        if (illustrationName)
                                            window.MyThingView.widget.LoadIllustrationWithCallback(illustrationName, function(success) {
                                                if (success)
                                                    logger.info("Load illustration ", illustrationName, ", completed successfully.");
                                                else
                                                    logger.error("Load illustration ", illustrationName, ", failed.")
                                            });
                                        window.MyThingView.session.shapeScene.ShowProgress(false)
                                    }
                                else {
                                    logger.error("LoadStructure - OnLoadError\n");
                                    visTabCallbackDiv.OnLoadProgress(-1);
                                    window.MyThingView.session.shapeScene.ShowProgress(false);
                                    printErrorInfoForStructure(window.MyThingView.session.structure.GenerateErrorInfo());
                                    printErrorStackTrace(errorStack)
                                }
                                visTabCallbackDiv.setReloadStructureFinished(true)
                            })
                        } else {
                            visTabCallbackDiv.setReloadStructureFinished(true);
                            logger.debug("LoadFromWCURLWithCallback - Fail\n");
                            visTabCallbackDiv.OnLoadProgress(-1);
                            printErrorInfoForStructure(window.MyThingView.session.structure.GenerateErrorInfo());
                            printErrorStackTrace(errorStack)
                        }
                    });
                    setTimeout(function() {
                        window.MyThingView.session.shapeScene.ShowTicker(true)
                    }, 20);
                    featureSelection = {};
                    initializeModelItemSelection(visTabCallbackDiv)
                }
                ;
                rp.RegisterTreeObserver = function(treeObs) {
                    window.MyThingView.treeObserver = treeObs;
                    window.MyThingView.session.treeObserver = new MyTreeClass;
                    window.MyThingView.session.AddTreeObserver(window.MyThingView.session.treeObserver)
                }
                ;
                rp.GetInstanceName = function(idpath) {
                    return window.MyThingView.session.structure.GetInstanceName(idpath)
                }
                ;
                rp.HideInstanceAndDescendants = function(idpath) {
                    if (window.MyThingView.widget) {
                        var idpaths = idpath.split(",");
                        for (var i = 0; i < idpaths.length; ++i)
                            window.MyThingView.widget.SetPartVisibility(idpaths[i], false, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT)
                    }
                }
                ;
                rp.HideInstanceAndDescendantsForMPM = function(idpath) {
                    if (window.MyThingView.widget) {
                        var idpaths = idpath.split(",");
                        for (var i = 0; i < idpaths.length; ++i)
                            window.MyThingView.widget.SetPartVisibility1(idpaths[i], false, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT, 0)
                    }
                }
                ;
                rp.HideInstancesAndDescendants = function(idpaths) {
                    if (window.MyThingView.widget)
                        for (var i = 0; i < idpaths.length; ++i)
                            window.MyThingView.widget.SetPartVisibility(idpaths[i], false, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT)
                }
                ;
                rp.HideInstancesAndDescendantsForMPM = function(idpaths) {
                    if (window.MyThingView.widget)
                        for (var i = 0; i < idpaths.length; ++i)
                            window.MyThingView.widget.SetPartVisibility1(idpaths[i], false, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT, 0)
                }
                ;
                rp.IsolateInstances = function(ids) {
                    logger.debug("IsolateInstances START");
                    if (window.MyThingView.widget)
                        for (var i = 0; i < ids.length; ++i)
                            this.IsolateSelected(ids[i]);
                    logger.debug("IsolateInstances STOP")
                }
                ;
                rp.HideInstance = function(idpath) {
                    if (window.MyThingView.widget) {
                        var idpaths = idpath.split(",");
                        for (var i = 0; i < idpaths.length; ++i)
                            window.MyThingView.widget.SetPartVisibility(idpaths[i], false, Module.ChildBehaviour.IGNORED, Module.InheritBehaviour.USE_DEFAULT)
                    }
                }
                ;
                rp.GetPartVisibility = function(idpath) {
                    if (window.MyThingView.widget)
                        return window.MyThingView.widget.GetPartVisibility(idpath)
                }
                ;
                rp.ShowInstanceAndDescendants = function(idpath) {
                    if (window.MyThingView.widget) {
                        var idpaths = idpath.split(",");
                        for (var i = 0; i < idpaths.length; ++i)
                            window.MyThingView.widget.SetPartVisibility(idpaths[i], true, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT)
                    }
                }
                ;
                rp.LoadInstanceAndDescendents = function(idpath) {
                    logger.debug("LoadInstanceAndDescendents START");
                    logger.debug("idpath: " + idpath);
                    var idPathArr = new Module.VectorString;
                    idPathArr.push_back(idpath);
                    logger.debug("LoadInstanceAndDescendents STOP");
                    return window.MyThingView.widget.LoadPartsWithCb2(idPathArr, true, false, Module.VisibilityBehaviour.DEFAULT, Module.ExpandThumbnails.NO_EXPAND, function() {
                        logger.trace("LoadPartsWithCb2 callback");
                        visTabCallbackDiv.OnLoadComplete();
                        visTabCallbackDiv.OnLoadProgress(100)
                    })
                }
                ;
                rp.GetLoadProgressWebGL = function() {
                    logger.debug("GetLoadProgress START");
                    var progress = MyThingView.session.GetProgress();
                    logger.debug("progress: " + progress);
                    logger.debug("GetLoadProgress STOP");
                    return progress
                }
                ;
                rp.ShowInstancesAndDescendants = function(idpaths) {
                    if (window.MyThingView.widget) {
                        var idPathArr = new Module.VectorString;
                        for (var i = 0; i < idpaths.length; ++i)
                            idPathArr.push_back(idpaths[i]);
                        return window.MyThingView.widget.LoadPartsWithCb2(idPathArr, true, false, Module.VisibilityBehaviour.DEFAULT, Module.ExpandThumbnails.NO_EXPAND, function() {
                            logger.trace("LoadPartsWithCb2 callback");
                            for (var i = 0; i < idpaths.length; ++i)
                                window.MyThingView.widget.SetPartVisibility(idpaths[i], true, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT)
                        })
                    }
                }
                ;
                rp.ShowInstance = function(idpath) {
                    if (window.MyThingView.widget) {
                        var idpaths = idpath.split(",");
                        for (var i = 0; i < idpaths.length; ++i)
                            window.MyThingView.widget.SetPartVisibility(idpaths[i], true, Module.ChildBehaviour.IGNORED, Module.InheritBehaviour.USE_DEFAULT)
                    }
                }
                ;
                rp.SelectTreeNodes = function(message) {
                    window.MyThingView.session.SelectTreeNodes(message, false);
                    setTimeout(function() {
                        window.MyThingView.session.shapeScene.ShowProgress(true)
                    }, 350)
                }
                ;
                rp.SelectTreeNodesWebGL = function(message, shouldZoom) {
                    var zoomed;
                    if (shouldZoom)
                        zoomed = window.MyThingView.session.SelectTreeNodes(message, true);
                    else
                        zoomed = window.MyThingView.session.SelectTreeNodes(message, false);
                    setTimeout(function() {
                        window.MyThingView.session.shapeScene.ShowProgress(true)
                    }, 350);
                    return zoomed
                }
                ;
                rp.UnregisterTreeObserver = function() {
                    window.MyThingView.session.shapeScene.RemoveAllModels();
                    window.MyThingView.widget = null;
                    window.MyThingView.session.RemoveTreeObserver(window.MyThingView.session.treeObserver);
                    delete window.MyThingView.treeObserver;
                    window.MyThingView.treeObserver = null
                }
                ;
                rp.LoadInstances = function(parts) {
                    var partsObj = JSON.parse(parts);
                    if (partsObj.update != "begin" && partsObj.update != "end") {
                        var idPaths = new Module.VectorString;
                        for (var i = 0; i < partsObj.length; ++i)
                            idPaths.push_back(partsObj[i]);
                        window.MyThingView.widget.LoadPartsWithCb2(idPaths, false, false, Module.VisibilityBehaviour.DEFAULT, Module.ExpandThumbnails.NO_EXPAND, function() {
                            window.MyThingView.session.shapeView.ZoomView(Module.ZoomMode.ZOOM_ALL, 1E3)
                        });
                        setTimeout(function() {
                            window.MyThingView.session.shapeScene.ShowProgress(true)
                        }, 350)
                    }
                }
                ;
                rp.InsertComps = function(parentPVIds, names, urls, mapSrcs, autoExpand, autoLoad) {
                    logger.debug("InsertComps START");
                    var se = window.MyThingView.session.GetStructureEdit();
                    var infoVector = Module.IdFileVector.Create();
                    for (var i = 0; i < parentPVIds.length; ++i)
                        infoVector.InsertIdFile(parentPVIds[i], urls[i]);
                    se.InsertBranchesChildren(infoVector, autoExpand, autoLoad, function(success) {
                        window.MyThingView.session.shapeView.ZoomView(Module.ZoomMode.ZOOM_ALL, 1E3);
                        visTabCallbackDiv.OnLoadComplete();
                        visTabCallbackDiv.OnLoadProgress(100);
                        visTabCallbackDiv.OnStructureEditComplete()
                    });
                    logger.debug("InsertComps STOP")
                }
                ;
                rp.InsertCompsWithZoomFlag = function(parentPVIds, names, urls, mapSrcs, autoExpand, autoLoad, autoZoom) {
                    logger.debug("InsertCompsWithZoomFlag START");
                    var se = window.MyThingView.session.GetStructureEdit();
                    var infoVector = Module.IdFileVector.Create();
                    for (var i = 0; i < parentPVIds.length; ++i)
                        infoVector.InsertIdFile(parentPVIds[i], urls[i]);
                    se.InsertBranchesChildren(infoVector, autoExpand, autoLoad, function(success) {
                        if (autoZoom)
                            window.MyThingView.session.shapeView.ZoomView(Module.ZoomMode.ZOOM_ALL, 1E3);
                        visTabCallbackDiv.OnLoadComplete();
                        visTabCallbackDiv.OnLoadProgress(100);
                        visTabCallbackDiv.OnStructureEditComplete()
                    });
                    logger.debug("InsertCompsWithZoomFlag STOP")
                }
                ;
                rp.InsertCompsWithStates = function(parentPVIds, names, urls, mapSrcs, group, propName, dataToLoad, autoExpand) {
                    logger.debug("InsertCompsWithStates START");
                    var se = window.MyThingView.session.GetStructureEdit();
                    var infoVector = Module.IdFileVector.Create();
                    for (var i = 0; i < parentPVIds.length; ++i)
                        infoVector.InsertIdFile(parentPVIds[i], urls[i]);
                    se.InsertBranchesChildren(infoVector, autoExpand, false, function(success) {
                        if (dataToLoad.length === 0) {
                            window.MyThingView.session.shapeView.ZoomView(Module.ZoomMode.ZOOM_ALL, 1E3);
                            visTabCallbackDiv.OnLoadComplete();
                            visTabCallbackDiv.OnLoadProgress(100);
                            return
                        }
                        var propValueArr = new Module.VectorString;
                        for (var i = 0; i < dataToLoad.length; i++) {
                            var tmp = dataToLoad[i];
                            propValueArr.push_back(tmp)
                        }
                        var result = window.MyThingView.session.structure.FindInstancesWithProperties(true, group, propName, propValueArr);
                        var instances = [];
                        for (var i = 0; i < result.size(); i++) {
                            var instance = result.get(i);
                            instances.push(instance)
                        }
                        var idPaths = new Module.VectorString;
                        for (var i = 0; i < result.size(); i++)
                            idPaths.push_back(result.get(i));
                        window.MyThingView.widget.LoadPartsWithCb2(idPaths, true, false, Module.VisibilityBehaviour.DEFAULT, Module.ExpandThumbnails.NO_EXPAND, function() {
                            window.MyThingView.session.shapeView.ZoomView(Module.ZoomMode.ZOOM_ALL, 1E3);
                            visTabCallbackDiv.OnLoadComplete();
                            visTabCallbackDiv.OnLoadProgress(100)
                        });
                        setTimeout(function() {
                            window.MyThingView.session.shapeScene.ShowProgress(true)
                        }, 350)
                    });
                    logger.debug("InsertCompsWithStates STOP")
                }
                ;
                rp.MoveComps = function(idsToBeMoved, newParentId, newNodesIds) {
                    logger.debug("MoveComps START");
                    var se = window.MyThingView.session.GetStructureEdit();
                    var markedComps = Module.StringSet.Create();
                    var newIds = Module.StringMap.Create();
                    for (var i = 0; i < idsToBeMoved.length; ++i)
                        markedComps.Insert(idsToBeMoved[i]);
                    for (var i = 0; i < newNodesIds.length; ++i)
                        newIds.Insert(idsToBeMoved[i], newNodesIds[i]);
                    se.MoveComps(markedComps, newParentId, true, true, newIds, function(success, movedIds) {
                        if (success)
                            logger.debug("Successfully moved " + movedIds.size() + " comp(s)");
                        else
                            logger.debug("Failed to move comp(s)")
                    });
                    logger.debug("MoveComps STOP")
                }
                ;
                rp.RemoveComps = function(pvIdsToBeRemoved) {
                    logger.debug("RemoveComps START");
                    var se = window.MyThingView.session.GetStructureEdit();
                    var stringSet = Module.StringSet.Create();
                    for (var i = 0; i < pvIdsToBeRemoved.length; i++) {
                        logger.debug("RemoveComps pvIdsToBeRemoved [" + pvIdsToBeRemoved[i] + "]");
                        stringSet.Insert(pvIdsToBeRemoved[i])
                    }
                    se.RemoveComps(stringSet, true, true, function(success) {
                        window.MyThingView.session.shapeView.ZoomView(Module.ZoomMode.ZOOM_ALL, 1E3)
                    });
                    logger.debug("RemoveComps STOP")
                }
                ;
                rp.RemoveCompsWithZoomFlag = function(pvIdsToBeRemoved, autoZoom) {
                    logger.debug("RemoveCompsWithZoomFlag START");
                    var se = window.MyThingView.session.GetStructureEdit();
                    var stringSet = Module.StringSet.Create();
                    for (var i = 0; i < pvIdsToBeRemoved.length; i++) {
                        logger.debug("RemoveCompsWithZoomFlag pvIdsToBeRemoved [" + pvIdsToBeRemoved[i] + "]");
                        stringSet.Insert(pvIdsToBeRemoved[i])
                    }
                    se.RemoveComps(stringSet, true, true, function(success) {
                        if (autoZoom)
                            window.MyThingView.session.shapeView.ZoomView(Module.ZoomMode.ZOOM_ALL, 1E3)
                    });
                    logger.debug("RemoveCompsWithZoomFlag STOP")
                }
                ;
                rp.GetProperties = function(pvInstanceIds, property, group) {
                    logger.debug("GetProperties START");
                    var propertiesForInstanceIds = [];
                    for (var i = 0; i < pvInstanceIds.length; i++)
                        propertiesForInstanceIds.push(window.MyThingView.session.structure.GetPropertyValue(pvInstanceIds[i], group, property));
                    visTabCallbackDiv.OnPropertyValue(propertiesForInstanceIds);
                    logger.debug("GetProperties STOP")
                }
                ;
                rp.SetPhantomMode = function(idpaths, mode) {
                    logger.debug("SetPhantomMode START");
                    for (var i = 0; i < idpaths.length; ++i)
                        if (mode) {
                            window.MyThingView.widget.SetPartRenderMode(idpaths[i], Module.PartRenderMode.PHANTOM, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT);
                            window.MyThingView.widget.SetPartPickability(idpaths[i], false, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT)
                        } else if ((idpaths[i].match(/\/\w*$/g) || []).length === 1 || idpaths[i] === ":" || idpaths[i] === "") {
                            window.MyThingView.widget.UnsetPartRenderMode(idpaths[i], Module.ChildBehaviour.INCLUDE);
                            window.MyThingView.widget.UnsetPartPickability(idpaths[i], Module.ChildBehaviour.INCLUDE)
                        } else {
                            window.MyThingView.widget.SetPartRenderMode(idpaths[i], Module.PartRenderMode.SHADED, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT);
                            window.MyThingView.widget.SetPartPickability(idpaths[i], true, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT)
                        }
                    logger.debug("SetPhantomMode STOP")
                }
                ;
                rp.SetTransparency = function(id, transparency, descendant) {
                    logger.debug("SetTransparency START");
                    logger.debug("id: " + id);
                    logger.debug("transparency: " + transparency);
                    logger.debug("descendant: " + descendant);
                    if (transparency != 1) {
                        logger.debug("SetOpacity");
                        window.MyThingView.widget.SetPartOpacity(id, transparency, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT)
                    } else {
                        logger.debug("UnsetOpacity");
                        if ((id.match(/\/\w*$/g) || []).length === 1 || id === ":" || id === "")
                            window.MyThingView.widget.UnsetPartOpacity(id, Module.ChildBehaviour.INCLUDE);
                        else
                            window.MyThingView.widget.SetPartOpacity(id, 1, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT)
                    }
                    logger.debug("SetTransparency STOP")
                }
                ;
                rp.SetTransparencies = function(ids, transparency, descendants) {
                    logger.debug("SetTransparencies START");
                    logger.debug("ids: " + ids);
                    logger.debug("transparency: " + transparency);
                    logger.debug("descendants: " + descendants);
                    for (var i = 0; i < ids.length; ++i) {
                        logger.debug("ids[i]: " + ids[i]);
                        if (transparency != 1) {
                            logger.debug("SetOpacity");
                            window.MyThingView.widget.SetPartOpacity(ids[i], transparency, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT)
                        } else {
                            logger.debug("UnsetOpacity");
                            if ((ids[i].match(/\/\w*$/g) || []).length === 1 || ids[i] === ":" || ids[i] === "")
                                window.MyThingView.widget.UnsetPartOpacity(ids[i], Module.ChildBehaviour.INCLUDE);
                            else
                                window.MyThingView.widget.SetPartOpacity(ids[i], 1, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT)
                        }
                    }
                    logger.debug("SetTransparencies STOP")
                }
                ;
                rp.ShowAll = function() {
                    logger.debug("ShowAll START");
                    window.MyThingView.widget.SetPartVisibility("/", true, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT);
                    window.MyThingView.hideAllOnlyOnce = false;
                    logger.debug("ShowAll STOP")
                }
                ;
                rp.HideAllModelAnnotations = function() {
                    logger.debug("HideAllModelAnnotations START");
                    window.MyThingView.widget.HideAllModelAnnotations();
                    logger.debug("HideAllModelAnnotations STOP")
                }
                ;
                rp.HideModelAnnotations = function(path, featureIds) {
                    logger.debug("HideModelAnnotations START");
                    if (featureIds) {
                        var uidArr = new Module.VectorString;
                        for (var j = 0; j < featureIds.length; j++) {
                            var uniqueId = window.MyThingView.widget.GetModelAnnotationFeatureUniqueId(path, featureIds[j]);
                            uidArr.push_back(uniqueId.toString())
                        }
                        logger.debug("HideModelAnnotations for unique ids : " + uidArr);
                        window.MyThingView.widget.HideModelAnnotations(path, uidArr)
                    }
                    logger.debug("HideModelAnnotations STOP")
                }
                ;
                rp.ShowAllModelAnnotations = function() {
                    logger.debug("ShowAllModelAnnotations START");
                    window.MyThingView.widget.ShowAllModelAnnotations();
                    logger.debug("ShowAllModelAnnotations STOP")
                }
                ;
                rp.SelectAnnotation = function(path, markupId, selected) {
                    logger.debug("SelectAnnotation START");
                    var id = window.MyThingView.widget.GetModelAnnotationFeatureUniqueId(path, markupId);
                    window.MyThingView.widget.SelectFeature(path, id, selected);
                    var features = featureSelection[path];
                    if (features) {
                        var i = features.indexOf(markupId);
                        if (i == -1) {
                            if (selected)
                                features.push(markupId)
                        } else if (!selected) {
                            features.splice(i, 1);
                            if (features.length == 0)
                                delete featureSelection[path]
                        }
                    } else if (selected)
                        featureSelection[path] = [markupId];
                    logger.debug("SelectAnnotation STOP")
                }
                ;
                rp.ShowAllModelAnnotations = function() {
                    logger.debug("ShowAllModelAnnotations START");
                    window.MyThingView.widget.ShowAllModelAnnotations();
                    logger.debug("ShowAllModelAnnotations STOP")
                }
                ;
                rp.IsolateSelected = function(id) {
                    logger.debug("IsolateSelected START");
                    if (!window.MyThingView.hideAllOnlyOnce) {
                        window.MyThingView.widget.SetPartVisibility("/", false, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT);
                        window.MyThingView.hideAllOnlyOnce = true
                    }
                    window.MyThingView.widget.SetPartVisibility(id, true, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT);
                    logger.debug("IsolateSelected STOP")
                }
                ;
                rp.SetPropertyValue = function(pvIds, names, groups, values) {
                    logger.debug("SetPropertyValue START");
                    if (pvIds.length)
                        for (var i = 0; i < pvIds.length; i++) {
                            var result = window.MyThingView.session.structure.SetPropertyValue(pvIds[i], groups[i], names[i], values[i]);
                            if (!result)
                                logger.debug("SetPropertyValue failed: " + pvIds[i] + " " + groups[i] + " " + names[i] + " " + values[i])
                        }
                    logger.debug("SetPropertyValue STOP")
                }
                ;
                rp.CreateComponent = function(newNodesName, objType, URL, boundingBox) {
                    logger.debug("CreateComponent START");
                    window.MyThingView.CreateComponentParams = [];
                    window.MyThingView.CreateComponentParams.push(newNodesName);
                    window.MyThingView.CreateComponentParams.push(objType);
                    window.MyThingView.CreateComponentParams.push(URL);
                    window.MyThingView.CreateComponentParams.push(boundingBox);
                    logger.debug("CreateComponent STOP")
                }
                ;
                rp.AddComponentNode = function(newNodePVGeneratedID, parentId, newNodeId, newNodesName) {
                    logger.debug("AddComponentNode START");
                    var se = window.MyThingView.session.GetStructureEdit();
                    se.CreateComp(newNodesName, parentId, window.MyThingView.CreateComponentParams[2], newNodeId, function(success) {
                        if (success)
                            logger.debug("Successfully created component");
                        else
                            logger.debug("Failed to create component")
                    });
                    logger.debug("AddComponentNode STOP")
                }
                ;
                rp.SetInstancesColor = function(ids, applyToDescendants, instanceColor) {
                    logger.debug("SetInstancesColor START");
                    logger.debug("ids: " + id);
                    logger.debug("applyToDescendants: " + applyToDescendants);
                    logger.debug("instanceColor: " + instanceColor);
                    hex = instanceColor.replace("0x", "");
                    var r = parseInt(hex.substring(0, 2), 16) / 255;
                    var g = parseInt(hex.substring(2, 4), 16) / 255;
                    var b = parseInt(hex.substring(4, 6), 16) / 255;
                    var a = 1;
                    logger.debug("r: " + r);
                    logger.debug("g: " + g);
                    logger.debug("b: " + b);
                    logger.debug("a: " + a);
                    for (var i = 0; i < ids.length; ++i) {
                        logger.debug("id[i] : " + ids[i]);
                        if (applyToDescendants)
                            window.MyThingView.widget.SetPartColor(ids[i], r, g, b, a, Module.ChildBehaviour.INCLUDE, Module.InheritBehaviour.USE_DEFAULT);
                        else
                            window.MyThingView.widget.SetPartColor(ids[i], r, g, b, a, Module.ChildBehaviour.IGNORED, Module.InheritBehaviour.USE_DEFAULT)
                    }
                    logger.debug("SetInstancesColor STOP")
                }
                ;
                rp.GetViewLocation = function() {
                    logger.debug("GetViewLocation START");
                    var locationInformation = window.MyThingView.session.shapeView.GetViewLocation();
                    var locationInformationJson = JSON.stringify(locationInformation);
                    return locationInformationJson
                }
                ;
                rp.SetViewLocationWebGL = function(location) {
                    logger.debug("SetViewLocation START");
                    var splitedLocation = location.split(" ");
                    var locObj = {
                        orientation: {
                            x: parseFloat(splitedLocation[0]),
                            y: parseFloat(splitedLocation[1]),
                            z: parseFloat(splitedLocation[2])
                        },
                        position: {
                            x: parseFloat(splitedLocation[3]),
                            y: parseFloat(splitedLocation[4]),
                            z: parseFloat(splitedLocation[5]),
                            valid: true
                        },
                        scale: {
                            x: 1,
                            y: 1,
                            z: 1
                        },
                        size: {
                            x: 1,
                            y: 1,
                            z: 1
                        },
                        valid: true
                    };
                    window.MyThingView.session.shapeView.SetViewLocation(locObj);
                    logger.debug("SetViewLocation STOP")
                }
                ;
                rp.GetOrthographicWidth = function() {
                    console.log("Not implemented yet by Creo View team. Use 0.94 as default");
                    return 0.94
                }
                ;
                rp.SetInstanceLocation = function(path, position) {
                    logger.debug("SetInstanceLocation START");
                    logger.debug("path: " + path);
                    logger.debug("position: " + position);
                    var locationArr = new Module.PartLocationVec;
                    var location = {};
                    location.idPath = path;
                    var positionRotation = window.MyThingView.Util.GetPositionRotationFromMatrix(position);
                    logger.debug("positionRotation: " + positionRotation);
                    location.position = {};
                    location.position.x = Number(positionRotation[0]);
                    location.position.y = Number(positionRotation[1]);
                    location.position.z = Number(positionRotation[2]);
                    location.orientation = {};
                    location.orientation.x = Number(positionRotation[3]);
                    location.orientation.y = Number(positionRotation[4]);
                    location.orientation.z = Number(positionRotation[5]);
                    location.removeOverride = false;
                    locationArr.push_back(location);
                    window.MyThingView.widget.SetPartLocation(locationArr);
                    logger.debug("SetInstanceLocation STOP")
                }
                ;
                rp.SetInstancesLocation = function(paths, positions) {
                    logger.debug("SetInstancesLocation START");
                    logger.debug("paths: " + paths);
                    logger.debug("positions: " + positions);
                    var locationArr = new Module.PartLocationVec;
                    for (var i = 0; i < paths.length; i++) {
                        var location = {};
                        location.idPath = paths[i];
                        var positionRotation = window.MyThingView.Util.GetPositionRotationFromMatrix(positions[i]);
                        logger.debug("positionRotation: " + positionRotation);
                        location.position = {};
                        location.position.x = Number(positionRotation[0]);
                        location.position.y = Number(positionRotation[1]);
                        location.position.z = Number(positionRotation[2]);
                        location.orientation = {};
                        location.orientation.x = Number(positionRotation[3]);
                        location.orientation.y = Number(positionRotation[4]);
                        location.orientation.z = Number(positionRotation[5]);
                        location.removeOverride = false;
                        locationArr.push_back(location)
                    }
                    window.MyThingView.widget.SetPartLocation(locationArr);
                    logger.debug("SetInstancesLocation STOP")
                }
                ;
                rp.ResetInstanceLocation = function(path) {
                    logger.debug("ResetInstanceLocation START");
                    logger.debug("path: " + path);
                    var idPathArr = new Module.VectorString;
                    idPathArr.push_back(path);
                    window.MyThingView.widget.UnsetPartLocation(idPathArr, true);
                    logger.debug("ResetInstanceLocation STOP")
                }
                ;
                rp.GetInstanceLocation = function(path) {
                    logger.debug("GetInstanceLocation START");
                    logger.debug("path: " + path);
                    var shapeInstance = window.MyThingView.widget.GetShapeInstanceFromIdPath(path);
                    var partLocation = shapeInstance.EvaluateLocation1();
                    var matrix = window.MyThingView.Util.GetMatrixFromPositionRotation(partLocation.position, partLocation.orientation);
                    logger.debug(matrix);
                    logger.debug("GetInstanceLocation STOP");
                    return matrix
                }
                ;
                rp.QuickViewExpandORCollapse = function(group, propName, selectedNodes, isPath, action, shouldZoom) {
                    logger.debug("QuickViewExpandORCollapse START");
                    var results = [];
                    if (!isPath && selectedNodes != null && selectedNodes[0] != "root") {
                        var propValueArr = new Module.VectorString;
                        for (var i = 0; i < selectedNodes.length; i++) {
                            var tmp = selectedNodes[i];
                            propValueArr.push_back(unescape(encodeURIComponent(tmp)))
                        }
                        var insts = window.MyThingView.session.structure.FindInstancesWithProperties(true, group, propName, propValueArr);
                        for (var i = 0; i < insts.size(); i++) {
                            var ins = insts.get(i);
                            results.push(ins);
                            logger.debug("res: " + ins)
                        }
                    } else if (selectedNodes != null) {
                        if (selectedNodes[0] == "root")
                            selectedNodes[0] = "/";
                        results.push(selectedNodes[0])
                    }
                    var idPathArr = new Module.VectorString;
                    for (var i = 0; i < results.length; ++i)
                        idPathArr.push_back(results[i]);
                    if ("ExpandQuickViewNextLevel" == action)
                        window.MyThingView.widget.LoadPartsWithCb2(idPathArr, true, false, Module.VisibilityBehaviour.SHOW_UNLESS_CHILD_AND_HIDDEN_BY_DEFAULT, Module.ExpandThumbnails.ONE_LEVEL, function(success) {
                            if (shouldZoom) {
                                window.MyThingView.session.shapeView.ZoomView(Module.ZoomMode.ZOOM_ALL, 1E3);
                                visTabCallbackDiv.setZoomed(true)
                            }
                        });
                    else if ("ExpandQuickViewFull" == action)
                        window.MyThingView.widget.LoadPartsWithCb2(idPathArr, true, true, Module.VisibilityBehaviour.SHOW_UNLESS_CHILD_AND_HIDDEN_BY_DEFAULT, Module.ExpandThumbnails.COMPLETELY, function() {
                            if (shouldZoom) {
                                window.MyThingView.session.shapeView.ZoomView(Module.ZoomMode.ZOOM_ALL, 1E3);
                                visTabCallbackDiv.setZoomed(true)
                            }
                        });
                    else if ("CollapseQuickView" == action) {
                        var hasQuickView = false;
                        for (var i = 0; i < results.length; ++i) {
                            var node = window.MyThingView.session.structure.FindNode(results[i]);
                            hasQuickView = hasQuickViewSourceInStructureAbove(node);
                            if (hasQuickView == true)
                                break;
                            hasQuickView = hasQuickViewSourceInStructureBelow(node);
                            if (hasQuickView == true)
                                break
                        }
                        if (hasQuickView)
                            window.MyThingView.widget.LoadPartsWithCb2(idPathArr, true, false, Module.VisibilityBehaviour.SHOW, Module.ExpandThumbnails.COLLAPSE, function() {
                                if (shouldZoom) {
                                    window.MyThingView.session.shapeView.ZoomView(Module.ZoomMode.ZOOM_ALL, 1E3);
                                    visTabCallbackDiv.setZoomed(true)
                                }
                            })
                    }
                    logger.debug("QuickViewExpandORCollapse STOP")
                }
                ;
                rp.QuickViewFullExpandThePaths = function(results) {
                    var idPathArr = new Module.VectorString;
                    for (var i = 0; i < results.length; ++i)
                        idPathArr.push_back(results[i]);
                    window.MyThingView.widget.LoadPartsWithCb2(idPathArr, true, true, Module.VisibilityBehaviour.SHOW_UNLESS_CHILD_AND_HIDDEN_BY_DEFAULT, Module.ExpandThumbnails.COMPLETELY, function() {
                        logger.trace("QuickViewFullExpandThePaths callback");
                        visTabCallbackDiv.OnQuickViewLoadComplete()
                    })
                }
                ;
                rp.QuickViewNextLevelExpandThePaths = function(results) {
                    var idPathArr = new Module.VectorString;
                    for (var i = 0; i < results.length; ++i)
                        idPathArr.push_back(results[i]);
                    window.MyThingView.widget.LoadPartsWithCb2(idPathArr, true, false, Module.VisibilityBehaviour.SHOW_UNLESS_CHILD_AND_HIDDEN_BY_DEFAULT, Module.ExpandThumbnails.ONE_LEVEL, function() {
                        logger.trace("QuickViewNextLevelExpandThePaths callback");
                        visTabCallbackDiv.OnQuickViewLoadComplete()
                    })
                }
                ;
                rp.QuickViewExpandLevelByLevel = function(results) {
                    var loadPartsParamsNew = new Module.LoadPartsParamsVec;
                    var pathsToCheck = [];
                    for (var i = 0; i < results.length; ++i) {
                        result = results[i];
                        var paths = result.split("/");
                        var allPaths = ["/"];
                        var flag = false;
                        for (var j = 1; j < paths.length; ++j) {
                            var subPath = paths[j];
                            var lastPath = allPaths[allPaths.length - 1];
                            var subpath = lastPath.endsWith("/") ? lastPath + subPath : lastPath + "/" + subPath;
                            if (!flag) {
                                var shapeInstance = window.MyThingView.widget.GetShapeInstanceFromIdPath(subpath);
                                flag = shapeInstance != null && shapeInstance.IsThumbnailLoaded()
                            }
                            if (!pathsToCheck.includes(subpath))
                                if (flag) {
                                    pathsToCheck.push(subpath);
                                    var idPathArr = new Module.VectorString;
                                    idPathArr.push_back(subpath);
                                    var loadPartsParams = {};
                                    loadPartsParams.idPaths = idPathArr;
                                    loadPartsParams.children = true;
                                    loadPartsParams.childBranchLinks = false;
                                    loadPartsParams.visBehaviour = Module.VisibilityBehaviour.SHOW_UNLESS_CHILD_AND_HIDDEN_BY_DEFAULT;
                                    loadPartsParams.expandThumbnails = Module.ExpandThumbnails.ONE_LEVEL;
                                    loadPartsParamsNew.push_back(loadPartsParams)
                                }
                            allPaths.push(subpath)
                        }
                    }
                    window.MyThingView.widget.MultipleLoadParts(loadPartsParamsNew, function() {
                        visTabCallbackDiv.OnQuickViewLoadComplete()
                    })
                }
                ;
                rp.QuickViewExpandLevelByLeveLThenExpandCompletely = function(results) {
                    var loadPartsParamsNew = new Module.LoadPartsParamsVec;
                    var pathsToCheck = [];
                    for (var i = 0; i < results.length; ++i) {
                        result = results[i];
                        var paths = result.split("/");
                        var allPaths = ["/"];
                        var flag = false;
                        for (var j = 1; j < paths.length; ++j) {
                            var subPath = paths[j];
                            var lastPath = allPaths[allPaths.length - 1];
                            var subpath = lastPath.endsWith("/") ? lastPath + subPath : lastPath + "/" + subPath;
                            if (!flag) {
                                var shapeInstance = window.MyThingView.widget.GetShapeInstanceFromIdPath(subpath);
                                flag = shapeInstance != null && shapeInstance.IsThumbnailLoaded()
                            }
                            if (!pathsToCheck.includes(subpath)) {
                                pathsToCheck.push(subpath);
                                if (flag) {
                                    var idPathArr = new Module.VectorString;
                                    idPathArr.push_back(subpath);
                                    var loadPartsParams = {};
                                    loadPartsParams.idPaths = idPathArr;
                                    loadPartsParams.children = true;
                                    loadPartsParams.childBranchLinks = true;
                                    loadPartsParams.visBehaviour = Module.VisibilityBehaviour.SHOW_UNLESS_CHILD_AND_HIDDEN_BY_DEFAULT;
                                    if (j == paths.length - 1)
                                        loadPartsParams.expandThumbnails = Module.ExpandThumbnails.COMPLETELY;
                                    else
                                        loadPartsParams.expandThumbnails = Module.ExpandThumbnails.ONE_LEVEL;
                                    loadPartsParamsNew.push_back(loadPartsParams)
                                }
                            }
                            allPaths.push(subpath)
                        }
                    }
                    window.MyThingView.widget.MultipleLoadParts(loadPartsParamsNew, function() {
                        visTabCallbackDiv.OnQuickViewLoadComplete()
                    })
                }
                ;
                rp.IsQuickViewThumbnailLoaded = function(path) {
                    var shapeInstance = window.MyThingView.widget.GetShapeInstanceFromIdPath(path);
                    var flag = shapeInstance != null && shapeInstance.IsThumbnailLoaded();
                    return String(flag)
                }
                ;
                rp.IsBranchLink = function(path) {
                    var node = window.MyThingView.session.structure.FindNode(path);
                    var flag = node != null && node.IsBranchLink();
                    return String(flag)
                }
                ;
                rp.QuickViewCollapse = function(results) {
                    var idPathArr = new Module.VectorString;
                    for (var i = 0; i < results.length; ++i)
                        idPathArr.push_back(results[i]);
                    window.MyThingView.widget.LoadPartsWithCb2(idPathArr, true, false, Module.VisibilityBehaviour.SHOW, Module.ExpandThumbnails.COLLAPSE, null)
                }
            }
            window.MyThingView.session.shapeView.SetDragMode(Module.DragMode.NONE);
            window.MyThingView.treeUpdates = [];
            window.MyThingView.hideAllOnlyOnce = false;
            window.MyThingView.treeUpdateTimer = false;
            window.MyThingView.treeMessageWaiting = false;
            window.MyThingView.treeUpdateTimeout = 100;
            window.MyThingView.Util = {
                GetMatrixFromPositionRotation: function(position, orientation) {
                    var eulerX = orientation.x * Math.PI / 180;
                    var eulerY = orientation.y * Math.PI / 180;
                    var eulerZ = orientation.z * Math.PI / 180;
                    var sx = Math.sin(eulerX);
                    var cx = Math.cos(eulerX);
                    var sy = Math.sin(eulerY);
                    var cy = Math.cos(eulerY);
                    var sz = Math.sin(eulerZ);
                    var cz = Math.cos(eulerZ);
                    var zero = function(val) {
                        if (Math.abs(val) < 1.0E-6)
                            return 0;
                        else
                            return parseFloat(val.toFixed(6))
                    };
                    var res = zero(cy * cz) + " " + zero(cy * sz) + " " + zero(-sy) + " 0 " + zero(cz * sx * sy - cx * sz) + " " + zero(cx * cz + sx * sy * sz) + " " + zero(cy * sx) + " 0 " + zero(cx * cz * sy + sx * sz) + " " + zero(-cz * sx + cx * sy * sz) + " " + zero(cx * cy) + " 0 " + zero(position.x) + " " + zero(position.y) + " " + zero(position.z) + " 1";
                    return res
                },
                GetPositionRotationFromMatrix: function(matStr) {
                    var splitArr = matStr.split(" ");
                    var arrLen = splitArr.length;
                    var numArr = new Array(arrLen);
                    var epsilon = 1.0E-6;
                    for (var i = 0; i < arrLen; i++)
                        numArr[i] = Number(splitArr[i]);
                    var res = new Array(6);
                    res[0] = numArr[12];
                    res[1] = numArr[13];
                    res[2] = numArr[14];
                    var sy = -numArr[2];
                    if (sy >= 1 - epsilon) {
                        var sxmz = numArr[4];
                        var cxmz = numArr[5];
                        res[3] = 0;
                        res[4] = Math.PI / 2;
                        res[5] = -Math.atan2(sxmz, cxmz)
                    } else if (sy <= -1 + epsilon) {
                        var sxpz = -numArr[4];
                        var cxpz = numArr[5];
                        res[3] = 0;
                        res[4] = -Math.PI / 2;
                        res[5] = -Math.atan2(sxpz, cxpz)
                    } else {
                        var cysx = numArr[6];
                        var cxcy = numArr[10];
                        var cycz = numArr[0];
                        var cysz = numArr[1];
                        res[3] = Math.atan2(cysx, cxcy);
                        res[4] = Math.asin(sy);
                        res[5] = Math.atan2(cysz, cycz)
                    }
                    res[3] *= 180 / Math.PI;
                    res[4] *= 180 / Math.PI;
                    res[5] *= 180 / Math.PI;
                    return res
                }
            };
            MyTreeClass = Module.TreeEvents.extend("TreeEvents", {
                OnTreeAddBegin: function() {
                    window.MyThingView.treeObserver.OnTreeMappingBegin()
                },
                OnTreeAdd: function(message) {
                    window.MyThingView.treeObserver.OnTreeMapping(decodeURIComponent(escape(message)))
                },
                OnTreeAddEnd: function() {
                    window.MyThingView.treeObserver.OnTreeMappingEnd()
                },
                OnTreeRemoveBegin: function() {},
                OnTreeRemove: function(message) {},
                OnTreeRemoveEnd: function() {},
                OnTreeUpdateBegin: function() {},
                OnTreeUpdate: function(message) {
                    window.MyThingView.treeUpdates.push(decodeURIComponent(escape(message)))
                },
                OnTreeUpdateEnd: function() {
                    if (!window.MyThingView.treeUpdateTimer) {
                        window.MyThingView.treeUpdateTimer = true;
                        if (window.MyThingView.treeMessageWaiting) {
                            window.MyThingView.treeMessageWaiting = false;
                            window.MyThingView.treeUpdateTimeout = 500
                        } else
                            window.MyThingView.treeUpdateTimeout = 100;
                        setTimeout(function() {
                            window.MyThingView.treeUpdateTimer = false;
                            window.MyThingView.treeObserver.OnTreeUpdateBegin();
                            for (var u = 0; u < window.MyThingView.treeUpdates.length; ++u)
                                window.MyThingView.treeObserver.OnTreeUpdateWebGL(window.MyThingView.treeUpdates[u]);
                            window.MyThingView.treeObserver.OnTreeUpdateEndWebGL();
                            window.MyThingView.treeUpdates = []
                        }, window.MyThingView.treeUpdateTimeout)
                    } else
                        window.MyThingView.treeMessageWaiting = true
                }
            });
            MySelectionClass = Module.SelectionEvents.extend("SelectionEvents", {
                OnBegin: function() {
                    logger.debug("OnBegin")
                },
                OnSelectionChanged: function(clear, removed, added) {
                    if (clear)
                        visTabCallbackDiv.OnDeSelectAll();
                    logger.debug("OnSelectionChanged - clear: " + clear);
                    for (var i = 0; i < removed.size(); ++i) {
                        var decodedPath = decodeURIComponent(escape(removed.get(i).toString()));
                        visTabCallbackDiv.OnDeSelect(decodedPath);
                        logger.debug("OnSelectionChanged - removed: " + removed.get(i))
                    }
                    var addedStringifiedList = "";
                    for (var i = 0; i < added.size(); i++) {
                        if (added.size() > 1 && i > 0)
                            addedStringifiedList += ";";
                        var decodedPath = decodeURIComponent(escape(added.get(i).toString()));
                        addedStringifiedList += decodedPath
                    }
                    visTabCallbackDiv.OnSelect(addedStringifiedList);
                    logger.debug("OnSelectionChanged - added: " + addedStringifiedList)
                },
                OnEnd: function() {
                    visTabCallbackDiv.OnEndSelectWebGL()
                }
            });
            MyModelObserverClass = Module.ModelObserver.extend("ModelObserver", {
                OnSelectFeature: function(si, id, selected) {
                    var features = featureSelection[si.GetInstanceIdPath()];
                    var markupId = window.MyThingView.widget.GetModelAnnotationFeatureId(si.GetInstanceIdPath(), id);
                    if (features) {
                        var i = features.indexOf(markupId);
                        if (i == -1) {
                            if (selected)
                                features.push(markupId)
                        } else if (!selected) {
                            features.splice(i, 1);
                            if (features.length == 0)
                                delete featureSelection[si.GetInstanceIdPath()]
                        }
                    } else if (selected)
                        featureSelection[si.GetInstanceIdPath()] = [markupId];
                    var keys = Object.keys(featureSelection);
                    if (keys.length) {
                        var returnString = "";
                        for (var i = 0; i < keys.length; i++) {
                            var features = featureSelection[keys[i]];
                            if (features)
                                returnString = returnString + keys[i] + ":" + features.toString() + "@@@"
                        }
                    }
                    try {
                        visTabCallbackDiv.OnSelectFeature(returnString)
                    } catch (e) {
                        console.log("incorrect ID format:" + returnString)
                    }
                }
            });
            window.MyThingView.selectionObserver = new MySelectionClass;
            window.MyThingView.session.shapeScene.AddInstanceSelectionObserver(window.MyThingView.selectionObserver);
            StructureLoadComplete = function() {
                if (logger.isDebugEnabled())
                    logger.debug("StructureLoadComplete")
            }
            ;
            ModelLoadComplete = function() {
                if (logger.isDebugEnabled()) {
                    var interval = setInterval(checkProgress, 10);
                    function checkProgress() {
                        var progress = MyThingView.session.GetProgress();
                        if (progress == 1E4) {
                            console.timeEnd("loadStructure");
                            clearInterval(interval)
                        }
                    }
                }
                logger.debug("TV ModelLoadComplete");
                try {
                    visTabCallbackDiv.OnBeginOrientation();
                    visTabCallbackDiv.OnAddOrientation("ISO1", "DEF");
                    visTabCallbackDiv.OnAddOrientation("ISO2", "DEF");
                    visTabCallbackDiv.OnAddOrientation("Top", "DEF");
                    visTabCallbackDiv.OnAddOrientation("Bottom", "DEF");
                    visTabCallbackDiv.OnAddOrientation("Left", "DEF");
                    visTabCallbackDiv.OnAddOrientation("Right", "DEF");
                    visTabCallbackDiv.OnAddOrientation("Front", "DEF");
                    visTabCallbackDiv.OnAddOrientation("Back", "DEF");
                    visTabCallbackDiv.OnBeginViewState();
                    var viewStates = window.MyThingView.session.structure.GetViewStates();
                    var name = "";
                    var id = "";
                    var type = "";
                    for (var i = 0; i < viewStates.size(); i++) {
                        name = viewStates.get(i).name;
                        type = viewStates.get(i).type;
                        id = viewStates.get(i).path;
                        if (id == "/") {
                            if (type == "ViewState")
                                type = "VIEW_STATE";
                            visTabCallbackDiv.OnAddViewState(name, type)
                        }
                    }
                } catch (e) {}
                visTabCallbackDiv.OnLoadComplete();
                visTabCallbackDiv.OnLoadProgress(100);
                LoadComplete();
                isLoadingVisTabComplete = true;
                WebGlLoadDuration = Date.now() - WebGlStartTime
            }
            ;
            MyBoundClass = Module.BoundMarker.extend("BoundMarker", {
                OnLoadComplete: function() {
                    logger.debug("BoundMarker created")
                },
                OnLoadError: function() {},
                OnLocationChanged: function() {
                    try {
                        if (window.MyThingView.sphere) {
                            var res = window.MyThingView.sphere.GetBoundDimension();
                            var strArr = res.split(" ");
                            visTabCallbackDiv.OnSphereUpdate(1, strArr[0], strArr[1], strArr[2], strArr[3])
                        } else if (window.MyThingView.bbox) {
                            var res = window.MyThingView.bbox.GetBoundDimension();
                            var strArr = res.split(" ");
                            visTabCallbackDiv.OnBoundingBoxUpdate(1, strArr[0], strArr[1], strArr[2], strArr[3], strArr[4], strArr[5])
                        }
                    } catch (e) {
                        logger.error("TV Bounding markup OnLocationChanged")
                    }
                }
            });
            window.MyThingView.widget = window.MyThingView.session.shapeScene.MakeModel();
            window.MyThingView.widget.type = "Model";
            initializeShapeFilters();
            initializeModelItemSelection(visTabCallbackDiv);
            logger.debug("pluginParameters: " + pluginParameters);
            var params = pluginParameters.split(" ");
            var structureurl = "";
            var urltemplate = "";
            var mapurl = "";
            var getmarkupurl = "";
            var blparams = "";
            var oid = "";
            var renderAtStartup = true;
            for (var i = 0; i < params.length; ++i) {
                var param = params[i].split("=");
                if (param[0] == "src") {
                    logger.debug("***src");
                    structureurl = params[i].substr(5, params[i].length - 6)
                } else if (param[0] == "urltemplate") {
                    logger.debug("***urltemplate");
                    urltemplate = params[i].substr(13, params[i].length - 14)
                } else if (param[0] == "mapurl") {
                    logger.debug("***mapurl");
                    mapurl = params[i].substr(8, params[i].length - 9)
                } else if (param[0] == "getmarkupurl") {
                    logger.debug("***getmarkupurl");
                    getmarkupurl = params[i].substr(14, params[i].length - 15)
                } else if (param[0] == "oid") {
                    logger.debug("***oid");
                    oid = params[i].substr(5, params[i].length - 6)
                } else if (param[0] == "blparams") {
                    logger.debug("***blparams");
                    blparams = params[i].substr(10, params[i].length - 11)
                } else if (param[0] == "renderatstartup") {
                    logger.debug("***renderatstartup");
                    logger.debug(params[i]);
                    if (params[i].indexOf("true") === -1) {
                        renderAtStartup = false;
                        logger.debug("set renderatstartup to false")
                    } else {
                        renderAtStartup = true;
                        logger.debug("set renderatstartup to true")
                    }
                }
            }
            logger.debug("structureurl: " + structureurl + ", urltemplate: " + urltemplate);
            logger.debug("getmarkupurl: " + getmarkupurl + ", renderatstartup: " + renderAtStartup);
            logger.debug("blparams: " + blparams);
            window.MyThingView.urltemplate = urltemplate;
            window.MyThingView.getmarkupurl = getmarkupurl;
            window.MyThingView.renderAtStartup = renderAtStartup;
            window.MyThingView.blparams = blparams;
            if (logger.isDebugEnabled())
                console.time("loadStructure");
            window.MyThingView.session.SetCachePopulateCompleteCallback(function(status) {
                if (status === 0)
                    ;
                else if (status === 1)
                    ;
                else if (status === 2)
                    ;
                else if (status === 3)
                    ;
            });
            var widgetParams = new Module.NameValueVec;
            widgetParams.push_back({
                name: "sourceUrl",
                value: structureurl
            });
            widgetParams.push_back({
                name: "baseUrl",
                value: getBaseURL()
            });
            widgetParams.push_back({
                name: "templateUrl",
                value: urltemplate
            });
            widgetParams.push_back({
                name: "markupUrl",
                value: getmarkupurl
            });
            widgetParams.push_back({
                name: "blparams",
                value: blparams
            });
            window.MyThingView.session.structure = window.MyThingView.session.LoadStructureWithWCURL(widgetParams, false, function(success, errorStack) {
                window.MyThingView.session.shapeScene.ShowTicker(false);
                if (success === true) {
                    if (incrementalLoading != null && !incrementalLoading)
                        setTimeout(function() {
                            window.MyThingView.session.shapeScene.ShowProgress(true)
                        }, 350);
                    window.MyThingView.widget.LoadStructure(window.MyThingView.session.structure, renderAtStartup, false, function(success, isStructure, errorStack) {
                        if (success === true)
                            if (isStructure === true)
                                StructureLoadComplete();
                            else {
                                ModelLoadComplete();
                                window.MyThingView.session.shapeScene.ShowProgress(false)
                            }
                        else {
                            logger.debug("LoadStructure - OnLoadError\n");
                            visTabCallbackDiv.OnLoadProgress(-1);
                            window.MyThingView.session.shapeScene.ShowProgress(false);
                            printErrorInfoForStructure(window.MyThingView.session.structure.GenerateErrorInfo());
                            printErrorStackTrace(errorStack)
                        }
                    })
                } else {
                    logger.debug("LoadStructureWithWCURL - OnLoadError\n");
                    visTabCallbackDiv.OnLoadProgress(-1);
                    printErrorInfoForStructure(window.MyThingView.session.structure.GenerateErrorInfo());
                    printErrorStackTrace(errorStack)
                }
            });
            var oid = null;
            try {
                var array = structureurl.split("partid=");
                array = array[1].split("&");
                oid = array[0]
            } catch (e) {}
            var prefIncrementalLoadingLink = getBaseURL() + "servlet/WindchillAuthGW/com.ptc.wvs.server.ui.ThumbnailHelper/getIncrementalLoadingPreference?oid=" + oid;
            var incrementalLoading = false;
            new Ajax.Request(prefIncrementalLoadingLink,{
                asynchronous: false,
                method: "post",
                parameters: {},
                onSuccess: function(transport) {
                    var preference = transport.responseText;
                    if (preference != null) {
                        var prefJsonObject = Ext.util.JSON.decode(preference);
                        incrementalLoading = prefJsonObject.prefIncrementalLoading
                    }
                },
                onFailure: function() {
                    PTC.wvs.error("An error occurred when attempting to perform an ajax call to " + prefIncrementalLoadingLink)
                }
            });
            setTimeout(function() {
                window.MyThingView.session.shapeScene.ShowTicker(true)
            }, 20)
        })
    } else {
        if (window.MyThingView.session == undefined) {
            app = ThingView.CreateCVApplication(divID);
            window.MyThingView.session = app.GetSession();
            window.MyThingView.session.shapeScene = window.MyThingView.session.MakeShapeScene(true);
            window.MyThingView.session.shapeView = window.MyThingView.session.shapeScene.MakeShapeView(document.getElementById(divID).firstChild.id, true);
            window.MyThingView.session.shapeView.SetTargetFrameTime1(4E4)
        }
        window.MyThingView.session.RemoveAllLoadSources();
        window.MyThingView.session.shapeScene.RemoveAllModels();
        window.MyThingView.widget = window.MyThingView.session.shapeScene.MakeModel();
        window.MyThingView.widget.type = "Model";
        initializeShapeFilters();
        logger.debug(pluginParameters);
        var params = pluginParameters.split(" ");
        for (var i = 0; i < params.length; ++i) {
            var param = params[i].split("=");
            if (param[0] == "src") {
                var p = params[i].substr(5, params[i].length - 6);
                window.MyThingView.session.structure = window.MyThingView.session.LoadStructureWithWCURL(p, function(success, errorStack) {
                    if (success === true)
                        window.MyThingView.widget.LoadStructure(window.MyThingView.session.structure, true, false, function(success, isStructure, errorStack) {
                            if (success === true)
                                if (isStructure === true)
                                    StructureLoadComplete();
                                else
                                    ModelLoadComplete();
                            else {
                                logger.debug("LoadStructure - Fail\n");
                                visTabCallbackDiv.OnLoadProgress(-1);
                                printErrorInfoForStructure(window.MyThingView.session.structure.GenerateErrorInfo());
                                printErrorStackTrace(errorStack)
                            }
                        });
                    else {
                        logger.debug("LoadStructureWithWCURL - Fail\n");
                        visTabCallbackDiv.OnLoadProgress(-1);
                        printErrorInfoForStructure(window.MyThingView.session.structure.GenerateErrorInfo());
                        printErrorStackTrace(errorStack)
                    }
                })
            }
        }
    }
}
function StartPview() {
    document.getElementById("pview_upgrade").style.visibility = "hidden";
    document.getElementById("pview_upgrade").style.display = "none";
    document.getElementById("pview_upgrade").style.height = "0";
    if (g_resetMainDivSize && document.getElementById("pvmaindiv") != null && g_height != null && g_width != null) {
        document.getElementById("pvmaindiv").style.height = g_height;
        document.getElementById("pvmaindiv").style.width = g_width
    }
    document.getElementById("runpview").innerHTML = GetPviewHtml();
    IECallbackEvents();
    document.getElementById("runpview").style.visibility = "visible";
    if (document.getElementById("infoPageinfoPanelID__infoPage_myTab_object_infoDetails_cadx") != null)
        firePluginChecks();
    try {
        document.getElementById("pvctl").ReloadStructure = function(srcUrl) {
            document.getElementById("pvctl").src = srcUrl
        }
    } catch (e) {}
    try {
        document.getElementById("pvctl").IsRunning()
    } catch (e) {
        document.getElementById("runpview").style.visibility = "hidden";
        var cookies = document.cookie;
        var pvVerChecked = cookies.indexOf("pvlite_version_checked");
        var installPlugin = PTC.wvs.properties.getProperty("productview.version.checker.plugin.disabled");
        if (installPlugin !== "true")
            if (pvVerChecked == "-1") {
                if (typeof _pvliteString_Install != "undefined")
                    _local_Install = _pvliteString_Install;
                else
                    _local_Install = bundleHandler.getBundleStringAndInserts("com.ptc.wvs.server.ui.uiResource.PVLITE_INSTALL");
                if (typeof _pvliteString_nocheck != "undefined")
                    _local_nocheck = _pvliteString_nocheck;
                else
                    _local_nocheck = bundleHandler.getBundleStringAndInserts("com.ptc.wvs.server.ui.uiResource.PVLITE_NOCHECK");
                document.getElementById("pview_upgrade").innerHTML = '<A class=wizardlabel HREF="javascript:void(DoInstall())" TITLE="' + _docPluginVersion + '">' + _local_Install + "</A><BR>";
                document.getElementById("pview_upgrade").innerHTML += '<A class=wizardlabel HREF="javascript:void(DoNotCheck())" TITLE="' + _docPluginVersion + '">' + _local_nocheck + "</A>";
                document.getElementById("pview_upgrade").style.visibility = "visible";
                document.getElementById("pview_upgrade").style.display = "";
                if (document.getElementById("pview_imghref"))
                    document.getElementById("pview_img").style.height = "162px"
            }
    }
}
function firePluginChecks() {
    PTC.util.fireEvent("checkplugins")
}
function ConvertNSParamsToIE(nsParams) {
    var params = "";
    var startloc = 0;
    while (true) {
        var loc = nsParams.indexOf("=", startloc);
        if (loc == -1)
            break;
        params += "<param name='";
        var nameStartLoc = nsParams.lastIndexOf(" ", loc);
        params += nsParams.substring(nameStartLoc + 1, loc);
        params += "' value=";
        var loc1 = nsParams.indexOf("'", startloc);
        var loc2 = nsParams.indexOf("'", loc1 + 1);
        params += nsParams.substring(loc1, loc2 + 1);
        params += ">";
        startloc = loc2 + 1
    }
    return params
}
function getProEConnectionId(nsParams) {
    var params = "";
    var startloc = 0;
    while (true) {
        var loc = nsParams.indexOf("=", startloc);
        if (loc == -1)
            break;
        var nameStartLoc = nsParams.lastIndexOf(" ", loc);
        var theParamName = nsParams.substring(nameStartLoc + 1, loc);
        var loc1 = nsParams.indexOf("'", startloc);
        var loc2 = nsParams.indexOf("'", loc1 + 1);
        var theParamValue = nsParams.substring(loc1 + 1, loc2);
        startloc = loc2 + 1;
        if (theParamName == "pvxMethodParam") {
            params += "PVXConnectionID='";
            params += getThumbnailViewerPVXConnectionID(theParamValue);
            params += "' "
        } else if (theParamName == "jsFunc")
            g_proeLoadComplete = theParamValue;
        else {
            params += theParamName;
            params += "='";
            params += theParamValue;
            params += "' "
        }
    }
    return params
}
function getThumbnailViewerPVXConnectionID(pvxMethodParam) {
    PTC.JSBridge.log.debug("Call getThumbnailViewerPVXConnectionID(pvxMethodParam)");
    var pvxConnectionID = null;
    if (pvxMethodParam.indexOf("GetProEPVXHandle?codebase=") != 0) {
        PTC.JSBridge.log.error('"GetProEPVXHandle?codebase=" is not at the head of the string pvxMethodParam = ' + pvxMethodParam);
        return pvxConnectionID
    }
    var encodedServerUrl = pvxMethodParam.substring("GetProEPVXHandle?codebase=".length);
    var reqConfig = {
        onSuccess: function(response) {
            PTC.JSBridge.log.debug("JSONB_GetProEPVXHandle call succeeded.");
            if (typeof response.GetProEPVXHandleResult !== "undefined" && response.GetProEPVXHandleResult != null) {
                pvxConnectionID = response.GetProEPVXHandleResult;
                PTC.JSBridge.log.info("Return value from JSONB_GetProEPVXHandle call - response.GetProEPVXHandleResult: " + pvxConnectionID)
            } else
                PTC.JSBridge.log.error("JSONB_GetProEPVXHandle call does not return GetProEPVXHandleResult!")
        },
        onFailure: function(resultCode, resultCodeText) {
            PTC.JSBridge.log.error("JSONB_GetProEPVXHandle call failed! resultCode: " + resultCode + ", result text: " + resultCodeText)
        },
        asynchronous: false
    };
    var paramsObj = {
        Codebase: encodedServerUrl
    };
    PTC.JSBridge.log.debug("JSONB_GetProEPVXHandle call starts");
    new PTC.JSBridge.Request("JSONB_GetProEPVXHandle",paramsObj,reqConfig);
    PTC.JSBridge.log.debug("JSONB_GetProEPVXHandle call exits");
    return pvxConnectionID
}
function GetHelpUrl() {
    if (_isIE) {
        var browserLang = navigator.userLanguage.substring(0, 2);
        if (browserLang == "zh") {
            browserLang = navigator.userLanguage;
            if (browserLang.indexOf("CN") != -1 || browserLang.indexOf("TW") != -1) {
                if (browserLang.indexOf("-Hans") != -1 || browserLang.indexOf("-Hant") != -1)
                    browserLang = browserLang.replace("-Hans", "").replace("-Hant", "");
                browserLang = browserLang.replace("-", "_")
            } else
                browserLang = navigator.userLanguage.substring(0, 2) + "_TW"
        }
        var helpUrl = " helpurl='/wt/helpfiles/help_" + browserLang + "/online/'";
        return helpUrl
    } else {
        var browserLang = navigator.language.substring(0, 2);
        var helpUrl = " helpurl='/wt/helpfiles/help_" + browserLang + "/online/'";
        return helpUrl
    }
}
function isCVInstalled() {
    if (!navigator.plugins)
        return false;
    if (navigator.plugins["Creo View"] !== undefined)
        return true;
    return false
}
function GetPviewHtml() {
    g_pluginParams += GetHelpUrl();
    var htmlString = "";
    if (_isIE) {
        var ieParams = ConvertNSParamsToIE(g_pluginParams);
        if (_is64bitIE)
            htmlString += '<object classid="CLSID:F1BFCEEA-892D-405c-945F-19F87338A17F" id="pvctl"';
        else
            htmlString += '<object classid="CLSID:F07443A6-02CF-4215-9413-55EE10D509CC" id="pvctl"';
        if (_docType)
            htmlString += ' type="' + _docType + '"';
        htmlString += " width=100%";
        htmlString += " height=100%";
        htmlString += ">\n";
        htmlString += ieParams;
        htmlString += "</object>\n"
    } else if (isCVInstalled()) {
        htmlString += '<embed id="pvctl" name="pvctl" ';
        htmlString += ' type="application/x-pvlite9-ed" ';
        htmlString += " width=100%";
        htmlString += " height=100% ";
        htmlString += g_pluginParams;
        htmlString += ">\n"
    }
    return htmlString
}
function CompareVersion(downloadVersion, installedVersion) {
    var loc1 = 0;
    var loc2 = 0;
    for (i = 0; i < 4; i++) {
        var val1, val2;
        var locEnd = downloadVersion.indexOf(".", loc1);
        if (locEnd != -1)
            val1 = eval(downloadVersion.substring(loc1, locEnd));
        else
            val1 = eval(downloadVersion.substring(loc1));
        loc1 = locEnd + 1;
        locEnd = installedVersion.indexOf(".", loc2);
        if (locEnd != -1)
            val2 = eval(installedVersion.substring(loc2, locEnd));
        else
            val2 = eval(installedVersion.substring(loc2));
        loc2 = locEnd + 1;
        if (val1 > val2)
            return false;
        if (val1 < val2)
            return true
    }
    return true
}
function GetPvCheckHtml() {
    var htmlString = "";
    var installPlugin = PTC.wvs.properties.getProperty("productview.version.checker.plugin.disabled");
    if (installPlugin === "true")
        return htmlString;
    if (_isChrome)
        ;
    else if (_isFirefox)
        ;
    else if (_isIE) {
        htmlString += '<object classid="CLSID:AA34B0DE-D0FE-4587-8B31-0BB687A9EF0B" id="pvVerCtl"';
        if (_docType)
            htmlString += ' type="' + _docType + '"';
        if (_docPluginURL)
            htmlString += ' codebase="' + g_downloaddir + "/" + _docPluginURL;
        if (_docPluginVersion)
            htmlString += "#version=" + _docPluginVersion;
        if (_docPluginURL)
            htmlString += '"';
        htmlString += ">\n";
        htmlString += "</object>\n"
    } else
        ;return htmlString
}
function DoNotInstall() {
    document.cookie = "pvlite_version_checked=true;path=/";
    StartPview()
}
function installDone() {
    StartPview()
}
function installCancel() {}
function DoNotCheck() {
    document.cookie = "pvlite_version_checked=true;path=/";
    document.getElementById("pview_upgrade").style.visibility = "hidden";
    document.getElementById("pview_upgrade").style.display = "none";
    document.getElementById("pview_upgrade").style.height = "0"
}
function DoInstall() {
    var opts = "dependent=yes,toolbar=0,location=0,directory=0,status=1,menubar=0,scrollbars=1,resizable=1,width=760,height=510";
    var modalWin = wfWindowOpen(g_downloaddir + "/download.jsp?force=1", "hello", opts)
}
function _xpiInstallCallback(url, status) {
    url = window.location;
    if (status == 0) {
        navigator.plugins.refresh(false);
        window.location.href = url;
        document.cookie = "pvlite_version_checked=true;path=/"
    } else if (status == 999) {
        window.location.href = url;
        document.cookie = "pvlite_reboot_needed=true;path=/"
    } else {
        if (typeof _pvliteString_Install_Failed != "undefined")
            _local_Install_Failed = _pvliteString_Install_Failed;
        else
            _local_Install_Failed = bundleHandler.getBundleStringAndInserts("com.ptc.wvs.server.ui.uiResource.PVLITE_INSTALL_FAILED");
        msg = _local_Install_Failed + " " + status + "\n" + url;
        window.alert(msg)
    }
}
var VIEW_PROP_CLR_BKG = "clrBkg";
var VIEW_PROP_CLR_WBKG = 2;
var VIEW_PROP_CLR_GRAD = "clrGradient";
var VIEW_PROP_BOOL_GNOMON = 52;
var VIEW_PROP_BOOL_HIGHLIGHTCOLOR = 51;
var VIEW_PROP_BOOL_BBOXSEL = 69;
var VIEW_PROP_BOOL_2BUTTONMOUSE = 93;
var COMPONENT_PROP_BOOL_LOCKED = 25;
function _RGB2BGR(rgb) {
    tmpred = rgb & 16711680;
    tmpblue = rgb & 255;
    return tmpblue << 16 | rgb & 65280 | tmpred >> 16
}
function ViewSetPropValueColor(propid, propVal) {
    return document.pvctl.SetPropValueInt(propid, propVal)
}
function ViewSetPropValueBool(propid, propVal) {
    return document.pvctl.SetPropValueBool(propid, propVal)
}
function ComponentSetPropertyBool(propid, propVal) {
    document.pvctl.SetComponentPropertyBool(propid, propVal)
}
function NSInitialised() {
    document.pvctl.SetSrc(_docPvtURL);
    document.pvctl.SetPvAppLiteMode(1);
    ViewSetPropValueColor(VIEW_PROP_CLR_WBKG, 15654348);
    ViewSetPropValueBool(VIEW_PROP_BOOL_GNOMON, false);
    ViewSetPropValueBool(VIEW_PROP_BOOL_HIGHLIGHTCOLOR, false);
    ViewSetPropValueBool(VIEW_PROP_BOOL_BBOXSEL, false);
    ViewSetPropValueBool(VIEW_PROP_BOOL_2BUTTONMOUSE, true);
    if (_docAdditionalOption)
        eval(_docAdditionalOption)
}
function LoadComplete() {
    NSLoadComplete();
    if (_useWebGL === true)
        GetMsgsFromPVS(false);
    else
        GetMsgsFromPVS(true)
}
function OnActiveViewTitle(text) {
    window.document.title = text
}
function GetMsgsFromPVS(useCreoViewDialog) {
    window.setTimeout("WVSMessage(" + useCreoViewDialog + ");", 0)
}
function WVSMessage(useCreoViewDialog) {
    var resourceClass = "com.ptc.wvs.server.publish.publishResource.";
    var constructMessage = "";
    var hasNext = true;
    var counter = 1;
    var errors = "";
    var warnings = "";
    var info = "";
    var ico = "INFO";
    var smartPlatform = false;
    while (hasNext) {
        var val = "";
        if (_useWebGL)
            val = window.MyThingView.session.structure.GetPropertyValue("/", "", "wvs_message_id" + counter);
        else
            val = document.pvctl.GetPropertyValue("/", "", "wvs_message_id" + counter);
        if (val != null && val != "") {
            var parts = val.split("::");
            var parameters = parts.slice(3, parts.length);
            if (parts[0].localeCompare("1") == 0)
                errors += bundleHandler.getBundleStringAndInserts(parts[1] + "." + parts[2], parameters) + "\n";
            else if (parts[0].localeCompare("2") == 0)
                if (parts[2].indexOf("PRODUCT_ARCHITECTURE_CAN_NOT_RESOLVE_ALL_MODULE") > -1) {
                    smartPlatform = true;
                    var messages = parts[2].split(":");
                    warnings += "<b>" + bundleHandler.getBundleStringAndInserts(parts[1] + "." + messages[0], null) + "</b> \n\n\n";
                    var decodedParameters = new Array(1);
                    decodedParameters[0] = decodeURIComponent(escape(parameters[0]));
                    warnings += bundleHandler.getBundleStringAndInserts(parts[1] + "." + messages[1], decodedParameters) + "\n"
                } else
                    warnings += bundleHandler.getBundleStringAndInserts(parts[1] + "." + parts[2], parameters) + "\n";
            else if (parts[0].localeCompare("3") == 0)
                info += bundleHandler.getBundleStringAndInserts(parts[1] + "." + parts[2], parameters) + "\n"
        } else
            hasNext = false;
        counter += 1
    }
    if (errors != "") {
        constructMessage += "<b>" + bundleHandler.getBundleStringAndInserts(resourceClass + "GENERIC_VISUALIZTION_MESSAGE_ERROR", null) + "</b> \n" + errors;
        ico = "ERROR"
    }
    if (warnings != "") {
        if (smartPlatform)
            constructMessage += warnings;
        else
            constructMessage += "<b>" + bundleHandler.getBundleStringAndInserts(resourceClass + "GENERIC_VISUALIZTION_MESSAGE_WARNING", null) + "</b> \n" + warnings;
        if (ico != "ERROR")
            ico = "WARNING"
    }
    if (info != "")
        constructMessage += "<b>" + bundleHandler.getBundleStringAndInserts(resourceClass + "GENERIC_VISUALIZTION_MESSAGE_INFO", null) + "</b> \n" + info;
    if (constructMessage != "")
        if (useCreoViewDialog) {
            constructMessage = constructMessage.replace(/<b>|<\/b>/g, "");
            try {
                document.pvctl.ShowMsgDialog(bundleHandler.getBundleStringAndInserts(resourceClass + "GENERIC_VISUALIZTION_MESSAGE_TITLE", null), constructMessage, ico)
            } catch (e) {
                alert(constructMessage)
            }
        } else if (smartPlatform) {
            var msgBox = Ext.Msg.show({
                title: bundleHandler.getBundleStringAndInserts(resourceClass + "GENERIC_VISUALIZTION_MESSAGE_TITLE", null),
                msg: constructMessage.replace(/\r\n|\r|\n/g, "<br />"),
                buttons: Ext.Msg.OK,
                icon: Ext.Msg[ico],
                modal: true,
                autoScroll: true,
                minWidth: 600,
                minHeight: 400,
                closable: false
            });
            msgBox.getDialog().getEl().dom.setStyle("padding-left: 4px; padding-right: 4px");
            msgBox.getDialog().body.dom.firstChild.setStyle("margin-left: 8px");
            msgBox.getDialog().footer.dom.setStyle("padding: 16px 8px");
            msgBox.getDialog().footer.dom.firstChild.setStyle("float: right")
        } else {
            Ext.Msg.buttonText.ok = bundleHandler.getBundleStringAndInserts(resourceClass + "GENERIC_VISUALIZTION_MESSAGE_OK_BUTTON", null);
            Ext.Msg.show({
                title: bundleHandler.getBundleStringAndInserts(resourceClass + "GENERIC_VISUALIZTION_MESSAGE_TITLE", null),
                msg: constructMessage.replace(/\r\n|\r|\n/g, "<br />"),
                buttons: Ext.Msg.OK,
                icon: Ext.Msg[ico],
                modal: true,
                autoScroll: true,
                minWidth: 600,
                minHeight: 400
            })
        }
}
function NSLoadComplete() {
    if (_useWebGL === true) {
        if (document.getElementById("pview_img"))
            document.getElementById("pview_img").style.visibility = "hidden"
    } else {
        document.getElementById("pview_upgrade").style.visibility = "hidden";
        document.getElementById("pview_upgrade").style.display = "none";
        document.getElementById("pview_upgrade").style.height = "0";
        if (document.getElementById("pview_img"))
            document.getElementById("pview_img").style.visibility = "hidden";
        if (_docColorOption)
            if (_docGradColorOption) {
                logger.debug("calling plugin background color");
                document.pvctl.backgroundcolor = (_docGradColorOption & 16777215).toString(16) + ":" + (_docColorOption & 16777215).toString(16)
            } else
                document.pvctl.backgroundcolor = (_docColorOption & 16777215).toString(16);
        else
            document.pvctl.backgroundcolor = "0x00000077:0x00eeeeee";
        _UpdateThumbOrientation();
        if (g_proeLoadComplete != null)
            try {
                eval(g_proeLoadComplete + "(" + ")")
            } catch (e) {}
    }
}
function NSDoAction() {
    window.setTimeout(NSTimer, 0)
}
function IECallbackEvents() {
    if (_isIE) {
        try {
            if (typeof PTC != "undefined") {
                PTC.navigation.on("historyChange", pvUnloadPageCallback);
                PTC.navigation.on("reloadpage", pvUnloadPageCallback)
            } else if (parent != null && typeof parent.PTC != "undefined") {
                parent.PTC.navigation.on("historyChange", pvUnloadPageCallback);
                parent.PTC.navigation.on("reloadpage", pvUnloadPageCallback)
            } else if (getTop() != null && typeof getTop().PTC != "undefined") {
                getTop().PTC.navigation.on("historyChange", pvUnloadPageCallback);
                getTop().PTC.navigation.on("reloadpage", pvUnloadPageCallback)
            }
        } catch (e) {}
        if (_visNavEvents != null && _visNavEvents != "null") {
            try {
                eval(_visNavEvents)
            } catch (e) {}
            _visNavEvents = null
        } else
            IEcallback()
    }
}
function IEcallback() {
    var obj = document.getElementById("pvctl");
    if (Ext.isIE) {
        document.getElementById("runpview").innerHTML += "<script for='pvctl' event='OnDoAction()'>NSDoAction()<\/script>\n";
        document.getElementById("runpview").innerHTML += "<script for='pvctl' event='OnLoadComplete()'>LoadComplete()<\/script>\n";
        document.getElementById("runpview").innerHTML += "<script for='pvctl' event='OnActiveViewTitle(text)'>OnActiveViewTitle(text)<\/script>\n";
        document.getElementById("runpview").innerHTML += "<script for='pvctl' event='OnSetStatusText(text)'>NSSetStatusText(text)<\/script>\n";
        document.getElementById("runpview").innerHTML += "<script for='pvctl' event='OnCloseWindow()'>NSCloseWindow()<\/script>\n";
        document.getElementById("runpview").innerHTML += "<script for='pvctl' event='OnSetFocus()'>NSSetFocus()<\/script>\n";
        document.getElementById("runpview").innerHTML += "<script for='pvctl' event='OnLaunchUrl(text, target)'>NSLaunchUrl(text, target)<\/script>\n"
    } else {
        registerIEcallback("OnDoAction()", "NSDoAction();");
        registerIEcallback("OnLoadComplete()", "LoadComplete();");
        registerIEcallback("OnActiveViewTitle(text)", "OnActiveViewTitle(text);");
        registerIEcallback("OnSetStatusText(text)", "NSSetStatusText(text);");
        registerIEcallback("OnCloseWindow()", "NSCloseWindow();");
        registerIEcallback("OnSetFocus()", "NSSetFocus();");
        registerIEcallback("OnLaunchUrl(text, target)", "NSLaunchUrl(text, target);")
    }
}
function registerIEcallback(event, callbackFunction) {
    var handler = document.createElement("script");
    handler.setAttribute("for", "pvctl");
    handler.event = event;
    handler.appendChild(document.createTextNode(callbackFunction));
    document.getElementById("runpview").appendChild(handler)
}
function NSLoadEdComplete() {
    if (_docColorOption) {
        ViewSetPropValueColor("model/" + VIEW_PROP_CLR_BKG, _docColorOption);
        ViewSetPropValueColor("model/" + VIEW_PROP_CLR_GRAD, _docColorOption)
    } else {
        ViewSetPropValueColor("model/" + VIEW_PROP_CLR_BKG, 119);
        ViewSetPropValueColor("model/" + VIEW_PROP_CLR_GRAD, 15658734)
    }
}
function NSDeselect() {}
function NSSelect() {}
var _docDisplayText;
function NSDisplayText(string) {
    _docDisplayText = string;
    window.setTimeout(DoDisplayText, 0)
}
function DoDisplayText() {
    if (typeof decodeURIComponent == "function")
        _docDisplayText = decodeURIComponent(_docDisplayText);
    window.alert(_docDisplayText)
}
function NSSetStatusText(text) {
    if (typeof decodeURIComponent == "function")
        try {
            text = decodeURIComponent(text)
        } catch (e) {
            return
        }
    window.defaultStatus = text
}
function NSSetPage(i) {}
function NSGetLayerStates() {}
function NSReportError(msg) {}
function NSHelp() {}
function NSMove(compid) {}
function NSActivate(compid) {}
function NSView() {}
function NSPreferences() {}
function NSSelectInstance(text) {}
function NSDeSelectInstance(text) {}
function NSDeSelectAll() {}
function NSBeginSelect() {}
function NSEndSelect() {}
function NSPreSelectedInstance(text) {}
function NSClearPreSelection() {}
var confirmMessage = "";
var confirmHandle = "";
function DoConfirm() {
    var ret = window.confirm(confirmMessage);
    document.pvctl.ConfirmReply(ret, confirmHandle)
}
function NSConfirm(text, handle) {
    confirmMessage = text;
    confirmHandle = handle;
    window.setTimeout(DoConfirm, 0)
}
function NSCloseWindow() {
    if (!_isVisTab)
        window.onbeforeunload = null;
    window.setTimeout(ClosePvWindow, 0)
}
function NSSetFocus() {
    window.focus()
}
function ClosePvWindow() {
    var mform = getMainForm();
    if (!mform.windowNameForCookie)
        mform.windowNameForCookie = {};
    mform.windowNameForCookie.value = "edrview_window";
    setWindowSizeCookie();
    window.close()
}
function NS6callback() {
    this.OnLoadComplete = LoadComplete;
    this.OnDoAction = NSDoAction;
    this.OnSetStatusText = NSSetStatusText;
    this.OnSelectInstance = NSSelectInstance;
    this.OnDeSelectInstance = NSDeSelectInstance;
    this.OnDeSelectAll = NSDeSelectAll;
    this.OnBeginSelect = NSBeginSelect;
    this.OnEndSelect = NSEndSelect;
    this.OnCloseWindow = NSCloseWindow;
    this.OnLaunchUrl = NSLaunchUrl;
    this.OnPreSelectedInstance = NSPreSelectedInstance;
    this.OnClearPreSelection = NSClearPreSelection;
    this.OnActiveViewTitle = OnActiveViewTitle
}
function OnLaunchUrlCallback() {
    if (parent)
        parent.location.href = g_launchUrl;
    else
        location.href = g_launchUrl
}
function NSLaunchUrl(text, target) {
    if (target == "_blank" || target == "_BLANK")
        window.open(text, target, "menubar=yes,location=yes,toolbar=yes,status=yes,resizable=yes,scrollbars=yes,minimizable=yes,close=yes,titlebar=yes ");
    else if (target == "_top") {
        g_launchUrl = text;
        window.setTimeout(OnLaunchUrlCallback, 0)
    } else
        window.open(text, target, "dialog")
}
function NSTimer() {
    if (_docAction)
        eval(_docAction)
}
function NS6loaded() {
    if (_isFirefox || _isChrome) {
        var cb = new NS6callback;
        try {
            var retVal = document.pvctl.SetNSCallback(cb)
        } catch (e) {
            document.cookie = "pvlite_plugin_failed=true;path=/";
            if (typeof _pvliteString_InitialisePlugin_Error != "undefined")
                _local_InitialisePlugin_Error = _pvliteString_InitialisePlugin_Error;
            else
                _local_InitialisePlugin_Error = bundleHandler.getBundleStringAndInserts("com.ptc.wvs.server.ui.uiResource.PVLITE_INITIALIZE_PLUGIN_ERROR");
            window.alert(_local_InitialisePlugin_Error + "\n" + e);
            url = window.location;
            window.location.href = url
        }
    }
    if (_docOnLoadOverride)
        _docOnLoadOverride()
}
function printErrorInfoForStructure(errorInfo) {
    try {
        console.warn("Structure with duplicate component id count : ", errorInfo.numDuplicates);
        console.warn("Structure with missing OL count : ", errorInfo.numMissingOls);
        console.warn("Structure with missing branch links count : ", errorInfo.numMissingBranchLinks)
    } catch (e) {}
}
function printErrorStackTrace(errorStack) {
    try {
        for (var i = 0; errorStack.size(); i++) {
            var error = errorStack.get(i);
            if (error !== undefined)
                console.error("Error [" + error.number + "] " + error.name + " - " + error.message)
        }
    } catch (e) {}
}
function _UpdateThumbOrientation() {
    if (_docViewOrientationOption) {
        var s = _docViewOrientationOption.split(" ");
        document.pvctl.SetViewLocation(s[0] + " " + s[1] + " " + s[2] + " 0 " + s[3] + " " + s[4] + " " + s[5] + " 0 " + s[6] + " " + s[7] + " " + s[8] + " 0 0 0 0 1");
        document.pvctl.ZoomToAllTime(0)
    }
}
function thumbview(thumbnail, thumbnail3d, actionString, width, height, downloaddir, versionstrings, pviewhome, options) {
    logger.debug("thumbview");
    if (options && options.length > 0) {
        logger.debug("options = " + options);
        var i = options.indexOf(";");
        var opt = options;
        if (i >= 0) {
            opt = options.substring(0, i);
            if (i < options.length)
                options = options.substring(i + 1);
            else
                options = null
        } else
            options = null;
        i = opt.indexOf(" ");
        if (i > 0) {
            _docColorOption = Math.floor(new Number(opt.substring(0, i)));
            _docGradColorOption = Math.floor(new Number(opt.substring(i + 1)))
        } else {
            _docColorOption = Math.floor(new Number(opt));
            _docGradColorOption = null
        }
        if (options && options.length > 0) {
            var i = options.indexOf(";");
            var opt = options;
            if (i >= 0) {
                opt = options.substring(0, i);
                if (i < options.length)
                    options = options.substring(i + 1);
                else
                    options = null
            } else
                options = null;
            _docViewOrientationOption = opt;
            if (options && options.length > 0)
                _docAdditionalOption = options
        }
    }
    _docAction = actionString;
    var params;
    var httpsIndex = thumbnail3d.indexOf("https:");
    var httpIndex = thumbnail3d.indexOf("http:");
    if (httpsIndex == 0 || httpIndex == 0) {
        params += " src='" + thumbnail3d + "'";
        params += " renderatstartup='true'"
    } else {
        params = getProEConnectionId(thumbnail3d);
        params += " renderatstartup='auto' ";
        params += ' configOptions=\'gnomon="false" navigation="proe" watermarks="false" selection="parts" selectioncallback="pvx"\''
    }
    params += " thumbnailView='true' getetb='false'";
    _visNavEvents = null;
    logger.debug("params = " + params);
    PV_InsertPlugin(params, thumbnail, width, height, downloaddir, versionstrings, pviewhome)
}
function PVLite(embedOptions, downloadDir, versionStrings, visNavEvents) {
    logger.debug("PVLite");
    if (visNavEvents != null && visNavEvents != "null")
        _visNavEvents = visNavEvents;
    PV_InsertPlugin(embedOptions, null, "100%", "100%", downloadDir, versionStrings, "")
}
function pvloaded() {
    window.setTimeout(pvloadedtimeout, 1)
}
function pvloadedtimeout() {
    if (_visNavEvents != null) {
        try {
            eval(_visNavEvents)
        } catch (e) {}
        _visNavEvents = null
    } else {
        var cb = new NS6callback;
        try {
            var retVal = document.pvctl.SetNSCallback(cb)
        } catch (e) {}
    }
}
var PVLiteWin = null;
function setPVLiteWin(win, dialogName) {
    if (win != null && dialogName == "ProductViewLite")
        getMainWindowForPVLite().PVLiteWin = win
}
function getMainWindowForPVLite() {
    try {
        if (Ext.isIE)
            if (history.length == 0 && getTop().window.opener == null)
                return getTop().window;
            else if (getTop().window.opener == null || getTop().window.opener.document == null || getTop().window.opener.closed)
                return getTop().window;
            else if (history.length == 1)
                return getTop().window;
            else {
                if (getTop().window.opener != null && !getTop().window.opener.closed)
                    return getTop().window.opener.getMainWindowForPVLite()
            }
        else if (getTop().window.opener != null && !getTop().window.opener.closed)
            return getTop().window.opener.getMainWindowForPVLite()
    } catch (e) {}
    return getTop().window
}
function doMarkOutOfDateValidation(dialogURL, dialogName, opts) {
    var isOutOfDate = dialogURL.indexOf("outofdate=1") >= 0;
    if (isOutOfDate) {
        var outOfDateWin = new Ext.Window({
            title: bundleHandler.get("com.ptc.wvs.client.beans.messageResource.VIEW_OOD_TITLE"),
            width: 350,
            height: 140,
            modal: true,
            footer: true,
            resizable: false,
            draggable: false,
            shadow: true,
            shadowOffset: 6,
            layout: {
                type: "hbox",
                pack: "center"
            },
            items: [new Ext.Panel({
                border: false,
                margins: "10 5 10 5",
                html: '<table><tr><td><img src="netmarkets/themes/windchill/window/icon-question.gif"></td><td>' + bundleHandler.get("com.ptc.wvs.client.beans.messageResource.VIEW_OOD_MESSAGE_AND_CONTINUE") + "</td></tr></table>"
            })],
            buttons: [{
                id: "yes",
                text: bundleHandler.get("com.ptc.wvs.client.beans.messageResource.YES"),
                handler: function() {
                    outOfDateWin.hide();
                    dialogURL = dialogURL.replace("outofdate=1&", "");
                    dialogURL = dialogURL.replace("outofdate=1", "");
                    window.setTimeout(createDialogWindowOptions(dialogURL, dialogName, opts), 0)
                }
            }, {
                id: "no",
                text: bundleHandler.get("com.ptc.wvs.client.beans.messageResource.NO"),
                handler: function() {
                    outOfDateWin.hide()
                }
            }, {
                id: "ofddetails",
                text: bundleHandler.get("com.ptc.wvs.client.beans.messageResource.VIEW_OODDET_BUTTON"),
                handler: function() {
                    var params = dialogURL.split("&objref=");
                    createDialogWindow("wtcore/jsp/wvs/repood.jsp?repref=" + params[1], "RepOutOfDate", "600", "400", "0")
                }
            }]
        });
        outOfDateWin.show()
    }
    return isOutOfDate
}
function checkaddtopv(dialogURL, dialogName, opts) {
    PTC.wvs.log("dialogURL=" + dialogURL);
    PTC.wvs.log("dialogName=" + dialogName);
    PTC.wvs.log("opts=" + opts);
    if (doMarkOutOfDateValidation(dialogURL, dialogName, opts))
        return true;
    var launchCreoViewWithPlugin = PTC.wvs.forceuseplugin != null && PTC.wvs.forceuseplugin === true ? true : false;
    if (PTC.wvs.forceuseplugin == null) {
        if (_isIE)
            if ("true" === PTC.wvs.properties.getProperty("wvs.openincreoview.use.plugin.ie"))
                launchCreoViewWithPlugin = true;
        if (dialogURL.indexOf("forceuseplugin=true") >= 0)
            launchCreoViewWithPlugin = true;
        if (dialogURL.indexOf("forceuseplugin=false") >= 0)
            launchCreoViewWithPlugin = false
    }
    if (launchCreoViewWithPlugin === false && dialogName === "ProductViewLite" && dialogURL.indexOf("sendToPublisher") == -1) {
        var browser = null;
        if (!_isEmbededCreo)
            if (_isIE)
                browser = "ie";
            else if (_isFirefox)
                browser = "firefox";
            else if (_isChrome)
                browser = "chrome";
            else if (_isEdge)
                browser = "edge";
            else if (_isEdgeChromium)
                browser = "edgechromium";
        var url = PTC.wvs.getWVSGatewayURL("com.ptc.wvs.server.ui.UIHelper", "getOpenInCreoViewServiceCustomURI");
        new Ajax.Request(url,{
            asynchronous: false,
            method: "post",
            parameters: {
                linkurl: dialogURL,
                browser: browser
            },
            onSuccess: function(transport) {
                var response = Ext.util.JSON.decode(transport.responseText);
                PTC.wvs.log("Creo View Custom URI: " + response.uri);
                window.setTimeout(function() {
                    window.location = response.uri
                }, 0)
            },
            onFailure: function() {
                PTC.wvs.error("An error occurred when attempting to perform an Ajax call to " + url)
            }
        });
        return true
    }
    if (dialogName != "ProductViewLite")
        return false;
    try {
        var _PVLiteWin = getMainWindowForPVLite().PVLiteWin;
        if (_PVLiteWin == null || _PVLiteWin.closed)
            return false
    } catch (e) {}
    var pvbatchprint = false;
    try {
        var pvtag = _PVLiteWin.document.getElementById("pvctl");
        if (pvtag == null)
            return false;
        if (_isIE) {
            var xx = pvtag.innerHTML + "";
            if (xx.indexOf('NAME="batchprint" VALUE="true"') != -1 || xx.indexOf('name="batchprint" value="true"') != -1)
                pvbatchprint = true
        } else {
            var bptag = pvtag.getAttribute("batchprint");
            if (bptag != null && bptag)
                pvbatchprint = true
        }
    } catch (e) {
        return false
    }
    var batchprint = dialogURL.split("batchprint=").length > 1 ? true : false;
    if (pvbatchprint != batchprint)
        return false;
    var theURL;
    if ($("basehref")) {
        var href = $("basehref").href;
        theURL = href + "servlet/WindchillAuthGW/com.ptc.wvs.server.ui.ThumbnailHelper/getAddToPVMessages"
    } else
        theURL = "servlet/WindchillAuthGW/com.ptc.wvs.server.ui.ThumbnailHelper/getAddToPVMessages";
    var xmlhttp = newHttp();
    xmlhttp.open("GET", theURL, false);
    setHeaders(xmlhttp);
    xmlhttp.send(null);
    if (xmlhttp.readyState == 4 && xmlhttp.responseText && xmlhttp.responseText.length > 0)
        try {
            var s = xmlhttp.responseText.split("\n");
            Ext.Msg.show({
                title: batchprint ? s[1] : s[0],
                msg: s[2],
                buttons: {
                    yes: s[3],
                    no: s[4],
                    cancel: s[5]
                },
                fn: checkaddtopv_callback,
                icon: Ext.MessageBox.QUESTION,
                modal: false,
                pvlitewin: _PVLiteWin,
                pvlitedialogURL: dialogURL,
                pvliteopts: opts
            });
            return true
        } catch (e) {}
    return false
}
function checkaddtopv_callback(btn, t, obj) {
    if (btn == "cancel")
        return;
    else if (btn == "no" || btn == "yes" && obj.pvlitewin.closed) {
        try {
            if (!obj.pvlitewin.closed)
                obj.pvlitewin._windowBeforeUnloadMsgFlag = false;
            var newwin = wfWindowOpen(obj.pvlitedialogURL, "ProductViewLite", obj.pvliteopts);
            if (newwin != null) {
                getMainWindowForPVLite().PVLiteWin = newwin;
                newwin.focus()
            }
        } catch (e) {}
        return
    }
    var dialogURL = obj.pvlitedialogURL;
    PTC.wvs.log("dialogURL: " + dialogURL);
    var s = dialogURL.split("ContainerOid=");
    var containerOid = "";
    if (s.length > 1)
        containerOid = s[1].split("&")[0].replace(/%3A/g, ":");
    var objref = "";
    s = dialogURL.split("partid=");
    if (s.length > 1)
        objref = s[1].split("&")[0].replace(/%3A/g, ":");
    else {
        s = dialogURL.split("objref=");
        if (s.length > 1)
            objref = s[1].split("&")[0].replace(/%3A/g, ":")
    }
    var fromclip = "";
    if (dialogURL.indexOf("fromclip=1") >= 0)
        fromclip = "true";
    PTC.wvs.log("objref=" + objref + " containerOid=" + containerOid + " fromclip=" + fromclip);
    var url = PTC.wvs.getWVSGatewayURL("com.ptc.wvs.server.util.WVSContentHelper", "getDownloadURLForBranchLink");
    new Ajax.Request(url,{
        asynchronous: false,
        method: "post",
        parameters: {
            oid: objref,
            fromclip: fromclip,
            containeroid: containerOid
        },
        onSuccess: function(transport) {
            PTC.wvs.log("getBranchLinks: onSuccess");
            var allurls = eval("(" + transport.responseText + ")");
            PTC.wvs.log("allurls: " + allurls.length);
            for (var i = 0; i < allurls.length; i++) {
                var urls = allurls[i];
                PTC.wvs.log("url:" + urls.url);
                PTC.wvs.log("edmurl:" + urls.edmurl);
                try {
                    obj.pvlitewin.document.pvctl.InsertBranchLink("/", "", urls.url, urls.edmurl, "", true, true);
                    obj.pvlitewin.focus()
                } catch (e) {
                    PTC.wvs.log("exception occurred during insert branch link: " + e)
                }
            }
        },
        onFailure: function() {
            PTC.wvs.error("getBranchLinks: An error occurred when attempting to perform an ajax call to retrieve branch link URLs" + url)
        }
    })
}
function applyWebGLPreferences() {
    initializeWebGLCache();
    initializeBackgroundColor();
    initializePreselection();
    initializeShapeFilters()
}
function initializeWebGLCache() {
    try {
        if (ThingView.loadedPreferences !== undefined && ThingView.loadedPreferences !== "") {
            var fileCacheSetting = undefined;
            if (ThingView.loadedPreferences["Gen.FileCache"] !== undefined)
                fileCacheSetting = ThingView.loadedPreferences["Gen.FileCache"];
            if (fileCacheSetting !== undefined) {
                if (fileCacheSetting === true)
                    if (ThingView.loadedPreferences["Gen.FileCacheSize"]) {
                        var fileCacheSize = ThingView.loadedPreferences["Gen.FileCacheSize"];
                        window.MyThingView.session.EnableFileCache(Number(fileCacheSize));
                        return
                    }
                return
            }
        }
    } catch (e) {}
    var cacheSize = PTC.wvs.webgl.getCacheSizeForVizTab();
    if (cacheSize > 0) {
        logger.debug("Using cache size: " + cacheSize);
        window.MyThingView.session.EnableFileCache(cacheSize)
    } else
        logger.debug("IndexedDB caching is not enabled. ")
}
function initializeBackgroundColor() {
    try {
        if (ThingView.loadedPreferences !== undefined && ThingView.loadedPreferences !== "")
            if (ThingView.loadedPreferences["View.ShadedColor"] !== undefined && ThingView.loadedPreferences["View.GradientColor"] !== undefined)
                if (window.MyThingView.session.shapeView) {
                    window.MyThingView.session.shapeView.allowBackgroundColorUpdate = true;
                    var topColor = parseInt(ThingView.loadedPreferences["View.ShadedColor"].substr(1).concat("FF"), 16);
                    var bottomColor = parseInt(ThingView.loadedPreferences["View.GradientColor"].substr(1).concat("FF"), 16);
                    window.MyThingView.session.shapeView.SetTopBottomBackgroundColor(topColor, bottomColor)
                }
    } catch (e) {}
}
function initializePreselection() {
    try {
        if (ThingView.loadedPreferences !== undefined && ThingView.loadedPreferences !== "")
            if (ThingView.loadedPreferences["View.Preselection"] !== undefined)
                if (window.MyThingView.session.shapeScene) {
                    window.MyThingView.session.shapeScene.allowPreselectionUpdate = true;
                    window.MyThingView.session.shapeScene.SetSelectionFilter(ThingView.loadedPreferences["View.Preselection"] === true ? Module.SelectionFilter.PART : Module.SelectionFilter.DISABLED, Module.SelectionList.PRESELECTION)
                }
    } catch (e) {}
}
function initializeShapeFilters() {
    try {
        if (ThingView.loadedPreferences !== undefined && ThingView.loadedPreferences !== "")
            if (ThingView.loadedPreferences["View.ModelAnnotation.Hidden"] !== undefined)
                if (window.MyThingView.session.shapeScene) {
                    window.MyThingView.session.shapeScene.allowShapeFilterUpdate = true;
                    var shapeFilters = 9437191;
                    if (ThingView.loadedPreferences["View.ModelAnnotation.Hidden"])
                        shapeFilters = 7;
                    window.MyThingView.session.shapeScene.SetShapeFilters(shapeFilters)
                }
    } catch (e) {}
}
function initializeModelItemSelection(visTabCallbackDiv) {
    window.MyThingView.modelObserver = new MyModelObserverClass;
    window.MyThingView.widget.AddObserver(window.MyThingView.modelObserver)
}
function isLoadCompleted() {
    return isLoadingVisTabComplete
}
function getWebGlLoadDuration() {
    return WebGlLoadDuration
}
function hasQuickViewSourceInStructureAbove(node) {
    if (node != null)
        if (node.NodeHasThumbnailSource())
            return true;
        else
            return hasQuickViewSourceInStructureAbove(node.GetParentNode());
    return false
}
function hasQuickViewSourceInStructureBelow(node) {
    if (node != null)
        if (node.NodeHasThumbnailSource())
            return true;
        else {
            var array = node.GetChildrenArray();
            for (var i = 0; i < array.size(); ++i)
                if (hasQuickViewSourceInStructureBelow(array.get(i)))
                    return true
        }
    return false
}
function launchCreoIllustrate(oid, workspace) {
    var browser = null;
    if (!_isEmbededCreo)
        if (_isIE)
            browser = "ie";
        else if (_isFirefox)
            browser = "firefox";
        else if (_isChrome)
            browser = "chrome";
        else if (_isEdge)
            browser = "edge";
    var serverClass = "com.ptc.wvs.server.ui.UIHelper";
    var methodToInvoke = "getOpenInCreoIllustrateServiceCustomURI";
    var queryString = "?class=" + serverClass + "&method=" + methodToInvoke + "&oid=" + oid;
    if (workspace != null)
        queryString = queryString + "&workspace=" + workspace;
    var url = getBaseHref() + "netmarkets/jsp/wvs/creoIllustrateHelper.jsp" + queryString;
    new Ajax.Request(url,{
        asynchronous: false,
        method: "post",
        parameters: {
            browser: browser
        },
        onSuccess: function(transport) {
            var response = Ext.util.JSON.decode(transport.responseText);
            PTC.wvs.log("Creo Illustrate Custom URI: " + response.uri);
            window.setTimeout(function() {
                window.location = response.uri
            }, 0)
        },
        onFailure: function() {
            PTC.wvs.error("An error occurred when attempting to perform an Ajax call to " + url)
        }
    });
    return true
}
function openCreoViewSaas(pvsrcurl) {
    var browser = null;
    if (!_isEmbededCreo)
        if (_isIE)
            browser = "ie";
        else if (_isFirefox)
            browser = "firefox";
        else if (_isChrome)
            browser = "chrome";
        else if (_isEdge)
            browser = "edge";
    var serverClass = "com.ptc.windchill.enterprise.wvs.common.utils.CreoViewSaasHelper";
    var methodToInvoke = "getOpenInCreoViewSaasServiceCustomURI";
    var url = getBaseHref() + "netmarkets/jsp/wvs/launchCreoViewSaas.jsp?class=" + serverClass + "&method=" + methodToInvoke;
    new Ajax.Request(url,{
        asynchronous: false,
        method: "post",
        parameters: {
            linkurl: pvsrcurl,
            browser: browser
        },
        onSuccess: function(transport) {
            var response = Ext.util.JSON.decode(transport.responseText);
            PTC.wvs.log("Creo View Saas Custom URI: " + response.uri);
            window.setTimeout(function() {
                window.open(response.uri)
            }, 0)
        },
        onFailure: function() {
            PTC.wvs.error("An error occurred when attempting to perform an Ajax call to " + url)
        }
    });
    return true
}
;