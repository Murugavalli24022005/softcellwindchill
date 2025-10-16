(function(factory, root) {
    if (typeof define == "function" && define.amd)
        define(factory);
    else if (typeof module != "undefined" && typeof exports == "object")
        module.exports = factory();
    else
        root.log4javascript = factory()
}
)(function() {
    if (!Array.prototype.push)
        Array.prototype.push = function() {
            for (var i = 0, len = arguments.length; i < len; i++)
                this[this.length] = arguments[i];
            return this.length
        }
        ;
    if (!Array.prototype.shift)
        Array.prototype.shift = function() {
            if (this.length > 0) {
                var firstItem = this[0];
                for (var i = 0, len = this.length - 1; i < len; i++)
                    this[i] = this[i + 1];
                this.length = this.length - 1;
                return firstItem
            }
        }
        ;
    if (!Array.prototype.splice)
        Array.prototype.splice = function(startIndex, deleteCount) {
            var itemsAfterDeleted = this.slice(startIndex + deleteCount);
            var itemsDeleted = this.slice(startIndex, startIndex + deleteCount);
            this.length = startIndex;
            var argumentsArray = [];
            for (var i = 0, len = arguments.length; i < len; i++)
                argumentsArray[i] = arguments[i];
            var itemsToAppend = argumentsArray.length > 2 ? (itemsAfterDeleted = argumentsArray.slice(2).concat(itemsAfterDeleted)) : itemsAfterDeleted;
            for (i = 0,
            len = itemsToAppend.length; i < len; i++)
                this.push(itemsToAppend[i]);
            return itemsDeleted
        }
        ;
    function isUndefined(obj) {
        return typeof obj == "undefined"
    }
    function EventSupport() {}
    EventSupport.prototype = {
        eventTypes: [],
        eventListeners: {},
        setEventTypes: function(eventTypesParam) {
            if (eventTypesParam instanceof Array) {
                this.eventTypes = eventTypesParam;
                this.eventListeners = {};
                for (var i = 0, len = this.eventTypes.length; i < len; i++)
                    this.eventListeners[this.eventTypes[i]] = []
            } else
                handleError("log4javascript.EventSupport [" + this + "]: setEventTypes: eventTypes parameter must be an Array")
        },
        addEventListener: function(eventType, listener) {
            if (typeof listener == "function") {
                if (!array_contains(this.eventTypes, eventType))
                    handleError("log4javascript.EventSupport [" + this + "]: addEventListener: no event called '" + eventType + "'");
                this.eventListeners[eventType].push(listener)
            } else
                handleError("log4javascript.EventSupport [" + this + "]: addEventListener: listener must be a function")
        },
        removeEventListener: function(eventType, listener) {
            if (typeof listener == "function") {
                if (!array_contains(this.eventTypes, eventType))
                    handleError("log4javascript.EventSupport [" + this + "]: removeEventListener: no event called '" + eventType + "'");
                array_remove(this.eventListeners[eventType], listener)
            } else
                handleError("log4javascript.EventSupport [" + this + "]: removeEventListener: listener must be a function")
        },
        dispatchEvent: function(eventType, eventArgs) {
            if (array_contains(this.eventTypes, eventType)) {
                var listeners = this.eventListeners[eventType];
                for (var i = 0, len = listeners.length; i < len; i++)
                    listeners[i](this, eventType, eventArgs)
            } else
                handleError("log4javascript.EventSupport [" + this + "]: dispatchEvent: no event called '" + eventType + "'")
        }
    };
    var applicationStartDate = new Date;
    var uniqueId = "log4javascript_" + applicationStartDate.getTime() + "_" + Math.floor(Math.random() * 1E8);
    var emptyFunction = function() {};
    var newLine = "\r\n";
    var pageLoaded = false;
    function Log4JavaScript() {}
    Log4JavaScript.prototype = new EventSupport;
    var log4javascript = new Log4JavaScript;
    log4javascript.version = "1.4.11.ptc.1";
    log4javascript.edition = "log4javascript";
    function toStr(obj) {
        if (obj && obj.toString)
            return obj.toString();
        else
            return String(obj)
    }
    function getExceptionMessage(ex) {
        if (ex.message)
            return ex.message;
        else if (ex.description)
            return ex.description;
        else
            return toStr(ex)
    }
    function getUrlFileName(url) {
        var lastSlashIndex = Math.max(url.lastIndexOf("/"), url.lastIndexOf("\\"));
        return url.substr(lastSlashIndex + 1)
    }
    function getExceptionStringRep(ex) {
        if (ex) {
            var exStr = "Exception: " + getExceptionMessage(ex);
            try {
                if (ex.lineNumber)
                    exStr += " on line number " + ex.lineNumber;
                if (ex.fileName)
                    exStr += " in file " + getUrlFileName(ex.fileName)
            } catch (localEx) {
                logLog.warn("Unable to obtain file and line information for error")
            }
            if (showStackTraces && ex.stack)
                exStr += newLine + "Stack trace:" + newLine + ex.stack;
            return exStr
        }
        return null
    }
    function bool(obj) {
        return Boolean(obj)
    }
    function trim(str) {
        return str.replace(/^\s+/, "").replace(/\s+$/, "")
    }
    function splitIntoLines(text) {
        var text2 = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
        return text2.split("\n")
    }
    var urlEncode = typeof window.encodeURIComponent != "undefined" ? function(str) {
        return encodeURIComponent(str)
    }
    : function(str) {
        return escape(str).replace(/\+/g, "%2B").replace(/"/g, "%22").replace(/'/g, "%27").replace(/\//g, "%2F").replace(/=/g, "%3D")
    }
    ;
    function array_remove(arr, val) {
        var index = -1;
        for (var i = 0, len = arr.length; i < len; i++)
            if (arr[i] === val) {
                index = i;
                break
            }
        if (index >= 0) {
            arr.splice(index, 1);
            return true
        } else
            return false
    }
    function array_contains(arr, val) {
        for (var i = 0, len = arr.length; i < len; i++)
            if (arr[i] == val)
                return true;
        return false
    }
    function extractBooleanFromParam(param, defaultValue) {
        if (isUndefined(param))
            return defaultValue;
        else
            return bool(param)
    }
    function extractStringFromParam(param, defaultValue) {
        if (isUndefined(param))
            return defaultValue;
        else
            return String(param)
    }
    function extractIntFromParam(param, defaultValue) {
        if (isUndefined(param))
            return defaultValue;
        else
            try {
                var value = parseInt(param, 10);
                return isNaN(value) ? defaultValue : value
            } catch (ex) {
                logLog.warn("Invalid int param " + param, ex);
                return defaultValue
            }
    }
    function extractFunctionFromParam(param, defaultValue) {
        if (typeof param == "function")
            return param;
        else
            return defaultValue
    }
    function isError(err) {
        return err instanceof Error
    }
    if (!Function.prototype.apply)
        Function.prototype.apply = function(obj, args) {
            var methodName = "__apply__";
            if (typeof obj[methodName] != "undefined")
                methodName += String(Math.random()).substr(2);
            obj[methodName] = this;
            var argsStrings = [];
            for (var i = 0, len = args.length; i < len; i++)
                argsStrings[i] = "args[" + i + "]";
            var script = "obj." + methodName + "(" + argsStrings.join(",") + ")";
            var returnValue = eval(script);
            delete obj[methodName];
            return returnValue
        }
        ;
    if (!Function.prototype.call)
        Function.prototype.call = function(obj) {
            var args = [];
            for (var i = 1, len = arguments.length; i < len; i++)
                args[i - 1] = arguments[i];
            return this.apply(obj, args)
        }
        ;
    var logLog = {
        quietMode: false,
        debugMessages: [],
        setQuietMode: function(quietMode) {
            this.quietMode = bool(quietMode)
        },
        numberOfErrors: 0,
        alertAllErrors: false,
        setAlertAllErrors: function(alertAllErrors) {
            this.alertAllErrors = alertAllErrors
        },
        debug: function(message) {
            this.debugMessages.push(message)
        },
        displayDebug: function() {
            alert(this.debugMessages.join(newLine))
        },
        warn: function(message, exception) {},
        error: function(message, exception) {
            if (++this.numberOfErrors == 1 || this.alertAllErrors)
                if (!this.quietMode) {
                    var alertMessage = "log4javascript error: " + message;
                    if (exception)
                        alertMessage += newLine + newLine + "Original error: " + getExceptionStringRep(exception);
                    alert(alertMessage)
                }
        }
    };
    log4javascript.logLog = logLog;
    log4javascript.setEventTypes(["load", "error"]);
    function handleError(message, exception) {
        logLog.error(message, exception);
        log4javascript.dispatchEvent("error", {
            message: message,
            exception: exception
        })
    }
    log4javascript.handleError = handleError;
    var enabled = !(typeof log4javascript_disabled != "undefined" && log4javascript_disabled);
    log4javascript.setEnabled = function(enable) {
        enabled = bool(enable)
    }
    ;
    log4javascript.isEnabled = function() {
        return enabled
    }
    ;
    var useTimeStampsInMilliseconds = true;
    log4javascript.setTimeStampsInMilliseconds = function(timeStampsInMilliseconds) {
        useTimeStampsInMilliseconds = bool(timeStampsInMilliseconds)
    }
    ;
    log4javascript.isTimeStampsInMilliseconds = function() {
        return useTimeStampsInMilliseconds
    }
    ;
    log4javascript.evalInScope = function(expr) {
        return eval(expr)
    }
    ;
    var showStackTraces = false;
    log4javascript.setShowStackTraces = function(show) {
        showStackTraces = bool(show)
    }
    ;
    var Level = function(level, name) {
        this.level = level;
        this.name = name
    };
    Level.prototype = {
        toString: function() {
            return this.name
        },
        equals: function(level) {
            return this.level == level.level
        },
        isGreaterOrEqual: function(level) {
            return this.level >= level.level
        }
    };
    Level.ALL = new Level(Number.MIN_VALUE,"ALL");
    Level.TRACE = new Level(1E4,"TRACE");
    Level.DEBUG = new Level(2E4,"DEBUG");
    Level.INFO = new Level(3E4,"INFO");
    Level.WARN = new Level(4E4,"WARN");
    Level.ERROR = new Level(5E4,"ERROR");
    Level.FATAL = new Level(6E4,"FATAL");
    Level.OFF = new Level(Number.MAX_VALUE,"OFF");
    log4javascript.Level = Level;
    function Timer(name, level) {
        this.name = name;
        this.level = isUndefined(level) ? Level.INFO : level;
        this.start = new Date
    }
    Timer.prototype.getElapsedTime = function() {
        return (new Date).getTime() - this.start.getTime()
    }
    ;
    var anonymousLoggerName = "[anonymous]";
    var defaultLoggerName = "[default]";
    var nullLoggerName = "[null]";
    var rootLoggerName = "root";
    function Logger(name) {
        this.name = name;
        this.parent = null;
        this.children = [];
        var appenders = [];
        var loggerLevel = null;
        var isRoot = this.name === rootLoggerName;
        var isNull = this.name === nullLoggerName;
        var appenderCache = null;
        var appenderCacheInvalidated = false;
        this.addChild = function(childLogger) {
            this.children.push(childLogger);
            childLogger.parent = this;
            childLogger.invalidateAppenderCache()
        }
        ;
        var additive = true;
        this.getAdditivity = function() {
            return additive
        }
        ;
        this.setAdditivity = function(additivity) {
            var valueChanged = additive != additivity;
            additive = additivity;
            if (valueChanged)
                this.invalidateAppenderCache()
        }
        ;
        this.addAppender = function(appender) {
            if (isNull)
                handleError("Logger.addAppender: you may not add an appender to the null logger");
            else if (appender instanceof log4javascript.Appender) {
                if (!array_contains(appenders, appender)) {
                    appenders.push(appender);
                    appender.setAddedToLogger(this);
                    this.invalidateAppenderCache()
                }
            } else
                handleError("Logger.addAppender: appender supplied ('" + toStr(appender) + "') is not a subclass of Appender")
        }
        ;
        this.removeAppender = function(appender) {
            array_remove(appenders, appender);
            appender.setRemovedFromLogger(this);
            this.invalidateAppenderCache()
        }
        ;
        this.removeAllAppenders = function() {
            var appenderCount = appenders.length;
            if (appenderCount > 0) {
                for (var i = 0; i < appenderCount; i++)
                    appenders[i].setRemovedFromLogger(this);
                appenders.length = 0;
                this.invalidateAppenderCache()
            }
        }
        ;
        this.getEffectiveAppenders = function() {
            if (appenderCache === null || appenderCacheInvalidated) {
                var parentEffectiveAppenders = isRoot || !this.getAdditivity() ? [] : this.parent.getEffectiveAppenders();
                appenderCache = parentEffectiveAppenders.concat(appenders);
                appenderCacheInvalidated = false
            }
            return appenderCache
        }
        ;
        this.invalidateAppenderCache = function() {
            appenderCacheInvalidated = true;
            for (var i = 0, len = this.children.length; i < len; i++)
                this.children[i].invalidateAppenderCache()
        }
        ;
        this.log = function(level, params) {
            if (enabled && level.isGreaterOrEqual(this.getEffectiveLevel())) {
                var exception;
                var finalParamIndex = params.length - 1;
                var lastParam = params[finalParamIndex];
                if (params.length > 1 && isError(lastParam)) {
                    exception = lastParam;
                    finalParamIndex--
                }
                var messages = [];
                for (var i = 0; i <= finalParamIndex; i++)
                    messages[i] = params[i];
                var loggingEvent = new LoggingEvent(this,new Date,level,messages,exception);
                this.callAppenders(loggingEvent)
            }
        }
        ;
        this.callAppenders = function(loggingEvent) {
            var effectiveAppenders = this.getEffectiveAppenders();
            for (var i = 0, len = effectiveAppenders.length; i < len; i++)
                effectiveAppenders[i].doAppend(loggingEvent)
        }
        ;
        this.setLevel = function(level) {
            if (isRoot && level === null)
                handleError("Logger.setLevel: you cannot set the level of the root logger to null");
            else if (level instanceof Level)
                loggerLevel = level;
            else
                handleError("Logger.setLevel: level supplied to logger " + this.name + " is not an instance of log4javascript.Level")
        }
        ;
        this.getLevel = function() {
            return loggerLevel
        }
        ;
        this.getEffectiveLevel = function() {
            for (var logger = this; logger !== null; logger = logger.parent) {
                var level = logger.getLevel();
                if (level !== null)
                    return level
            }
        }
        ;
        this.group = function(name, initiallyExpanded) {
            if (enabled) {
                var effectiveAppenders = this.getEffectiveAppenders();
                for (var i = 0, len = effectiveAppenders.length; i < len; i++)
                    effectiveAppenders[i].group(name, initiallyExpanded)
            }
        }
        ;
        this.groupEnd = function() {
            if (enabled) {
                var effectiveAppenders = this.getEffectiveAppenders();
                for (var i = 0, len = effectiveAppenders.length; i < len; i++)
                    effectiveAppenders[i].groupEnd()
            }
        }
        ;
        var timers = {};
        this.time = function(name, level) {
            if (enabled)
                if (isUndefined(name))
                    handleError("Logger.time: a name for the timer must be supplied");
                else if (level && !(level instanceof Level))
                    handleError("Logger.time: level supplied to timer " + name + " is not an instance of log4javascript.Level");
                else
                    timers[name] = new Timer(name,level)
        }
        ;
        this.timeEnd = function(name) {
            if (enabled)
                if (isUndefined(name))
                    handleError("Logger.timeEnd: a name for the timer must be supplied");
                else if (timers[name]) {
                    var timer = timers[name];
                    var milliseconds = timer.getElapsedTime();
                    this.log(timer.level, ["Timer " + toStr(name) + " completed in " + milliseconds + "ms"]);
                    delete timers[name]
                } else
                    logLog.warn("Logger.timeEnd: no timer found with name " + name)
        }
        ;
        this.assert = function(expr) {
            if (enabled && !expr) {
                var args = [];
                for (var i = 1, len = arguments.length; i < len; i++)
                    args.push(arguments[i]);
                args = args.length > 0 ? args : ["Assertion Failure"];
                args.push(newLine);
                args.push(expr);
                this.log(Level.ERROR, args)
            }
        }
        ;
        this.toString = function() {
            return "Logger[" + this.name + "]"
        }
    }
    Logger.prototype = {
        trace: function() {
            this.log(Level.TRACE, arguments)
        },
        debug: function() {
            this.log(Level.DEBUG, arguments)
        },
        info: function() {
            this.log(Level.INFO, arguments)
        },
        warn: function() {
            this.log(Level.WARN, arguments)
        },
        error: function() {
            this.log(Level.ERROR, arguments)
        },
        fatal: function() {
            this.log(Level.FATAL, arguments)
        },
        isEnabledFor: function(level) {
            return level.isGreaterOrEqual(this.getEffectiveLevel())
        },
        isTraceEnabled: function() {
            return this.isEnabledFor(Level.TRACE)
        },
        isDebugEnabled: function() {
            return this.isEnabledFor(Level.DEBUG)
        },
        isInfoEnabled: function() {
            return this.isEnabledFor(Level.INFO)
        },
        isWarnEnabled: function() {
            return this.isEnabledFor(Level.WARN)
        },
        isErrorEnabled: function() {
            return this.isEnabledFor(Level.ERROR)
        },
        isFatalEnabled: function() {
            return this.isEnabledFor(Level.FATAL)
        }
    };
    Logger.prototype.trace.isEntryPoint = true;
    Logger.prototype.debug.isEntryPoint = true;
    Logger.prototype.info.isEntryPoint = true;
    Logger.prototype.warn.isEntryPoint = true;
    Logger.prototype.error.isEntryPoint = true;
    Logger.prototype.fatal.isEntryPoint = true;
    var loggers = {};
    var loggerNames = [];
    var ROOT_LOGGER_DEFAULT_LEVEL = Level.DEBUG;
    var rootLogger = new Logger(rootLoggerName);
    rootLogger.setLevel(ROOT_LOGGER_DEFAULT_LEVEL);
    log4javascript.getRootLogger = function() {
        return rootLogger
    }
    ;
    log4javascript.getLogger = function(loggerName) {
        if (typeof loggerName != "string") {
            loggerName = anonymousLoggerName;
            logLog.warn("log4javascript.getLogger: non-string logger name " + toStr(loggerName) + " supplied, returning anonymous logger")
        }
        if (loggerName == rootLoggerName)
            handleError("log4javascript.getLogger: root logger may not be obtained by name");
        if (!loggers[loggerName]) {
            var logger = new Logger(loggerName);
            loggers[loggerName] = logger;
            loggerNames.push(loggerName);
            var lastDotIndex = loggerName.lastIndexOf(".");
            var parentLogger;
            if (lastDotIndex > -1) {
                var parentLoggerName = loggerName.substring(0, lastDotIndex);
                parentLogger = log4javascript.getLogger(parentLoggerName)
            } else
                parentLogger = rootLogger;
            parentLogger.addChild(logger)
        }
        return loggers[loggerName]
    }
    ;
    var defaultLogger = null;
    log4javascript.getDefaultLogger = function() {
        if (!defaultLogger)
            defaultLogger = createDefaultLogger();
        return defaultLogger
    }
    ;
    var nullLogger = null;
    log4javascript.getNullLogger = function() {
        if (!nullLogger) {
            nullLogger = new Logger(nullLoggerName);
            nullLogger.setLevel(Level.OFF)
        }
        return nullLogger
    }
    ;
    log4javascript.resetConfiguration = function() {
        rootLogger.setLevel(ROOT_LOGGER_DEFAULT_LEVEL);
        loggers = {}
    }
    ;
    var LoggingEvent = function(logger, timeStamp, level, messages, exception) {
        this.logger = logger;
        this.timeStamp = timeStamp;
        this.timeStampInMilliseconds = timeStamp.getTime();
        this.timeStampInSeconds = Math.floor(this.timeStampInMilliseconds / 1E3);
        this.milliseconds = this.timeStamp.getMilliseconds();
        this.level = level;
        this.messages = messages;
        this.exception = exception
    };
    LoggingEvent.prototype = {
        getThrowableStrRep: function() {
            return this.exception ? getExceptionStringRep(this.exception) : ""
        },
        getCombinedMessages: function() {
            return this.messages.length == 1 ? this.messages[0] : this.messages.join(newLine)
        },
        toString: function() {
            return "LoggingEvent[" + this.level + "]"
        }
    };
    log4javascript.LoggingEvent = LoggingEvent;
    var Layout = function() {};
    Layout.prototype = {
        defaults: {
            loggerKey: "logger",
            timeStampKey: "timestamp",
            millisecondsKey: "milliseconds",
            levelKey: "level",
            messageKey: "message",
            exceptionKey: "exception",
            urlKey: "url"
        },
        loggerKey: "logger",
        timeStampKey: "timestamp",
        millisecondsKey: "milliseconds",
        levelKey: "level",
        messageKey: "message",
        exceptionKey: "exception",
        urlKey: "url",
        batchHeader: "",
        batchFooter: "",
        batchSeparator: "",
        returnsPostData: false,
        overrideTimeStampsSetting: false,
        useTimeStampsInMilliseconds: null,
        format: function() {
            handleError("Layout.format: layout supplied has no format() method")
        },
        ignoresThrowable: function() {
            handleError("Layout.ignoresThrowable: layout supplied has no ignoresThrowable() method")
        },
        getContentType: function() {
            return "text/plain"
        },
        allowBatching: function() {
            return true
        },
        setTimeStampsInMilliseconds: function(timeStampsInMilliseconds) {
            this.overrideTimeStampsSetting = true;
            this.useTimeStampsInMilliseconds = bool(timeStampsInMilliseconds)
        },
        isTimeStampsInMilliseconds: function() {
            return this.overrideTimeStampsSetting ? this.useTimeStampsInMilliseconds : useTimeStampsInMilliseconds
        },
        getTimeStampValue: function(loggingEvent) {
            return this.isTimeStampsInMilliseconds() ? loggingEvent.timeStampInMilliseconds : loggingEvent.timeStampInSeconds
        },
        getDataValues: function(loggingEvent, combineMessages) {
            var dataValues = [[this.loggerKey, loggingEvent.logger.name], [this.timeStampKey, this.getTimeStampValue(loggingEvent)], [this.levelKey, loggingEvent.level.name], [this.urlKey, window.location.href], [this.messageKey, combineMessages ? loggingEvent.getCombinedMessages() : loggingEvent.messages]];
            if (!this.isTimeStampsInMilliseconds())
                dataValues.push([this.millisecondsKey, loggingEvent.milliseconds]);
            if (loggingEvent.exception)
                dataValues.push([this.exceptionKey, getExceptionStringRep(loggingEvent.exception)]);
            if (this.hasCustomFields())
                for (var i = 0, len = this.customFields.length; i < len; i++) {
                    var val = this.customFields[i].value;
                    if (typeof val === "function")
                        val = val(this, loggingEvent);
                    dataValues.push([this.customFields[i].name, val])
                }
            return dataValues
        },
        setKeys: function(loggerKey, timeStampKey, levelKey, messageKey, exceptionKey, urlKey, millisecondsKey) {
            this.loggerKey = extractStringFromParam(loggerKey, this.defaults.loggerKey);
            this.timeStampKey = extractStringFromParam(timeStampKey, this.defaults.timeStampKey);
            this.levelKey = extractStringFromParam(levelKey, this.defaults.levelKey);
            this.messageKey = extractStringFromParam(messageKey, this.defaults.messageKey);
            this.exceptionKey = extractStringFromParam(exceptionKey, this.defaults.exceptionKey);
            this.urlKey = extractStringFromParam(urlKey, this.defaults.urlKey);
            this.millisecondsKey = extractStringFromParam(millisecondsKey, this.defaults.millisecondsKey)
        },
        setCustomField: function(name, value) {
            var fieldUpdated = false;
            for (var i = 0, len = this.customFields.length; i < len; i++)
                if (this.customFields[i].name === name) {
                    this.customFields[i].value = value;
                    fieldUpdated = true
                }
            if (!fieldUpdated)
                this.customFields.push({
                    name: name,
                    value: value
                })
        },
        hasCustomFields: function() {
            return this.customFields.length > 0
        },
        formatWithException: function(loggingEvent) {
            var formatted = this.format(loggingEvent);
            if (loggingEvent.exception && this.ignoresThrowable())
                formatted += loggingEvent.getThrowableStrRep();
            return formatted
        },
        toString: function() {
            handleError("Layout.toString: all layouts must override this method")
        }
    };
    log4javascript.Layout = Layout;
    var Appender = function() {};
    Appender.prototype = new EventSupport;
    Appender.prototype.layout = new PatternLayout;
    Appender.prototype.threshold = Level.ALL;
    Appender.prototype.loggers = [];
    Appender.prototype.doAppend = function(loggingEvent) {
        if (enabled && loggingEvent.level.level >= this.threshold.level)
            this.append(loggingEvent)
    }
    ;
    Appender.prototype.append = function(loggingEvent) {}
    ;
    Appender.prototype.setLayout = function(layout) {
        if (layout instanceof Layout)
            this.layout = layout;
        else
            handleError("Appender.setLayout: layout supplied to " + this.toString() + " is not a subclass of Layout")
    }
    ;
    Appender.prototype.getLayout = function() {
        return this.layout
    }
    ;
    Appender.prototype.setThreshold = function(threshold) {
        if (threshold instanceof Level)
            this.threshold = threshold;
        else
            handleError("Appender.setThreshold: threshold supplied to " + this.toString() + " is not a subclass of Level")
    }
    ;
    Appender.prototype.getThreshold = function() {
        return this.threshold
    }
    ;
    Appender.prototype.setAddedToLogger = function(logger) {
        this.loggers.push(logger)
    }
    ;
    Appender.prototype.setRemovedFromLogger = function(logger) {
        array_remove(this.loggers, logger)
    }
    ;
    Appender.prototype.group = emptyFunction;
    Appender.prototype.groupEnd = emptyFunction;
    Appender.prototype.toString = function() {
        handleError("Appender.toString: all appenders must override this method")
    }
    ;
    log4javascript.Appender = Appender;
    function SimpleLayout() {
        this.customFields = []
    }
    SimpleLayout.prototype = new Layout;
    SimpleLayout.prototype.format = function(loggingEvent) {
        return loggingEvent.level.name + " - " + loggingEvent.getCombinedMessages()
    }
    ;
    SimpleLayout.prototype.ignoresThrowable = function() {
        return true
    }
    ;
    SimpleLayout.prototype.toString = function() {
        return "SimpleLayout"
    }
    ;
    log4javascript.SimpleLayout = SimpleLayout;
    function NullLayout() {
        this.customFields = []
    }
    NullLayout.prototype = new Layout;
    NullLayout.prototype.format = function(loggingEvent) {
        return loggingEvent.messages
    }
    ;
    NullLayout.prototype.ignoresThrowable = function() {
        return true
    }
    ;
    NullLayout.prototype.formatWithException = function(loggingEvent) {
        var messages = loggingEvent.messages
          , ex = loggingEvent.exception;
        return ex ? messages.concat([ex]) : messages
    }
    ;
    NullLayout.prototype.toString = function() {
        return "NullLayout"
    }
    ;
    log4javascript.NullLayout = NullLayout;
    function XmlLayout(combineMessages) {
        this.combineMessages = extractBooleanFromParam(combineMessages, true);
        this.customFields = []
    }
    XmlLayout.prototype = new Layout;
    XmlLayout.prototype.isCombinedMessages = function() {
        return this.combineMessages
    }
    ;
    XmlLayout.prototype.getContentType = function() {
        return "text/xml"
    }
    ;
    XmlLayout.prototype.escapeCdata = function(str) {
        return str.replace(/\]\]>/, "]]\>]]&gt;<![CDATA[")
    }
    ;
    XmlLayout.prototype.format = function(loggingEvent) {
        var layout = this;
        var i, len;
        function formatMessage(message) {
            message = typeof message === "string" ? message : toStr(message);
            return "<log4javascript:message><![CDATA[" + layout.escapeCdata(message) + "]]\></log4javascript:message>"
        }
        var str = '<log4javascript:event logger="' + loggingEvent.logger.name + '" timestamp="' + this.getTimeStampValue(loggingEvent) + '"';
        if (!this.isTimeStampsInMilliseconds())
            str += ' milliseconds="' + loggingEvent.milliseconds + '"';
        str += ' level="' + loggingEvent.level.name + '">' + newLine;
        if (this.combineMessages)
            str += formatMessage(loggingEvent.getCombinedMessages());
        else {
            str += "<log4javascript:messages>" + newLine;
            for (i = 0,
            len = loggingEvent.messages.length; i < len; i++)
                str += formatMessage(loggingEvent.messages[i]) + newLine;
            str += "</log4javascript:messages>" + newLine
        }
        if (this.hasCustomFields())
            for (i = 0,
            len = this.customFields.length; i < len; i++)
                str += '<log4javascript:customfield name="' + this.customFields[i].name + '"><![CDATA[' + this.customFields[i].value.toString() + "]]\></log4javascript:customfield>" + newLine;
        if (loggingEvent.exception)
            str += "<log4javascript:exception><![CDATA[" + getExceptionStringRep(loggingEvent.exception) + "]]\></log4javascript:exception>" + newLine;
        str += "</log4javascript:event>" + newLine + newLine;
        return str
    }
    ;
    XmlLayout.prototype.ignoresThrowable = function() {
        return false
    }
    ;
    XmlLayout.prototype.toString = function() {
        return "XmlLayout"
    }
    ;
    log4javascript.XmlLayout = XmlLayout;
    function escapeNewLines(str) {
        return str.replace(/\r\n|\r|\n/g, "\\r\\n")
    }
    function JsonLayout(readable, combineMessages) {
        this.readable = extractBooleanFromParam(readable, false);
        this.combineMessages = extractBooleanFromParam(combineMessages, true);
        this.batchHeader = this.readable ? "[" + newLine : "[";
        this.batchFooter = this.readable ? "]" + newLine : "]";
        this.batchSeparator = this.readable ? "," + newLine : ",";
        this.setKeys();
        this.colon = this.readable ? ": " : ":";
        this.tab = this.readable ? "\t" : "";
        this.lineBreak = this.readable ? newLine : "";
        this.customFields = []
    }
    JsonLayout.prototype = new Layout;
    JsonLayout.prototype.isReadable = function() {
        return this.readable
    }
    ;
    JsonLayout.prototype.isCombinedMessages = function() {
        return this.combineMessages
    }
    ;
    JsonLayout.prototype.format = function(loggingEvent) {
        var layout = this;
        var dataValues = this.getDataValues(loggingEvent, this.combineMessages);
        var str = "{" + this.lineBreak;
        var i, len;
        function formatValue(val, prefix, expand) {
            var formattedValue;
            var valType = typeof val;
            if (val instanceof Date)
                formattedValue = String(val.getTime());
            else if (expand && val instanceof Array) {
                formattedValue = "[" + layout.lineBreak;
                for (var i = 0, len = val.length; i < len; i++) {
                    var childPrefix = prefix + layout.tab;
                    formattedValue += childPrefix + formatValue(val[i], childPrefix, false);
                    if (i < val.length - 1)
                        formattedValue += ",";
                    formattedValue += layout.lineBreak
                }
                formattedValue += prefix + "]"
            } else if (valType !== "number" && valType !== "boolean")
                formattedValue = '"' + escapeNewLines(toStr(val).replace(/\"/g, '\\"')) + '"';
            else
                formattedValue = val;
            return formattedValue
        }
        for (i = 0,
        len = dataValues.length - 1; i <= len; i++) {
            str += this.tab + '"' + dataValues[i][0] + '"' + this.colon + formatValue(dataValues[i][1], this.tab, true);
            if (i < len)
                str += ",";
            str += this.lineBreak
        }
        str += "}" + this.lineBreak;
        return str
    }
    ;
    JsonLayout.prototype.ignoresThrowable = function() {
        return false
    }
    ;
    JsonLayout.prototype.toString = function() {
        return "JsonLayout"
    }
    ;
    JsonLayout.prototype.getContentType = function() {
        return "application/json"
    }
    ;
    log4javascript.JsonLayout = JsonLayout;
    function HttpPostDataLayout() {
        this.setKeys();
        this.customFields = [];
        this.returnsPostData = true
    }
    HttpPostDataLayout.prototype = new Layout;
    HttpPostDataLayout.prototype.allowBatching = function() {
        return false
    }
    ;
    HttpPostDataLayout.prototype.format = function(loggingEvent) {
        var dataValues = this.getDataValues(loggingEvent);
        var queryBits = [];
        for (var i = 0, len = dataValues.length; i < len; i++) {
            var val = dataValues[i][1]instanceof Date ? String(dataValues[i][1].getTime()) : dataValues[i][1];
            queryBits.push(urlEncode(dataValues[i][0]) + "=" + urlEncode(val))
        }
        return queryBits.join("&")
    }
    ;
    HttpPostDataLayout.prototype.ignoresThrowable = function(loggingEvent) {
        return false
    }
    ;
    HttpPostDataLayout.prototype.toString = function() {
        return "HttpPostDataLayout"
    }
    ;
    log4javascript.HttpPostDataLayout = HttpPostDataLayout;
    function formatObjectExpansion(obj, depth, indentation) {
        var objectsExpanded = [];
        function doFormat(obj, depth, indentation) {
            var i, len, childDepth, childIndentation, childLines, expansion, childExpansion;
            if (!indentation)
                indentation = "";
            function formatString(text) {
                var lines = splitIntoLines(text);
                for (var j = 1, jLen = lines.length; j < jLen; j++)
                    lines[j] = indentation + lines[j];
                return lines.join(newLine)
            }
            if (obj === null)
                return "null";
            else if (typeof obj == "undefined")
                return "undefined";
            else if (typeof obj == "string")
                return formatString(obj);
            else if (typeof obj == "object" && array_contains(objectsExpanded, obj)) {
                try {
                    expansion = toStr(obj)
                } catch (ex) {
                    expansion = "Error formatting property. Details: " + getExceptionStringRep(ex)
                }
                return expansion + " [already expanded]"
            } else if (obj instanceof Array && depth > 0) {
                objectsExpanded.push(obj);
                expansion = "[" + newLine;
                childDepth = depth - 1;
                childIndentation = indentation + "  ";
                childLines = [];
                for (i = 0,
                len = obj.length; i < len; i++)
                    try {
                        childExpansion = doFormat(obj[i], childDepth, childIndentation);
                        childLines.push(childIndentation + childExpansion)
                    } catch (ex) {
                        childLines.push(childIndentation + "Error formatting array member. Details: " + getExceptionStringRep(ex) + "")
                    }
                expansion += childLines.join("," + newLine) + newLine + indentation + "]";
                return expansion
            } else if (Object.prototype.toString.call(obj) == "[object Date]")
                return obj.toString();
            else if (typeof obj == "object" && depth > 0) {
                objectsExpanded.push(obj);
                expansion = "{" + newLine;
                childDepth = depth - 1;
                childIndentation = indentation + "  ";
                childLines = [];
                for (i in obj)
                    try {
                        childExpansion = doFormat(obj[i], childDepth, childIndentation);
                        childLines.push(childIndentation + i + ": " + childExpansion)
                    } catch (ex) {
                        childLines.push(childIndentation + i + ": Error formatting property. Details: " + getExceptionStringRep(ex))
                    }
                expansion += childLines.join("," + newLine) + newLine + indentation + "}";
                return expansion
            } else
                return formatString(toStr(obj))
        }
        return doFormat(obj, depth, indentation)
    }
    var SimpleDateFormat;
    (function() {
        var regex = /('[^']*')|(G+|y+|M+|w+|W+|D+|d+|F+|E+|a+|H+|k+|K+|h+|m+|s+|S+|Z+)|([a-zA-Z]+)|([^a-zA-Z']+)/;
        var monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        var dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        var TEXT2 = 0
          , TEXT3 = 1
          , NUMBER = 2
          , YEAR = 3
          , MONTH = 4
          , TIMEZONE = 5;
        var types = {
            G: TEXT2,
            y: YEAR,
            M: MONTH,
            w: NUMBER,
            W: NUMBER,
            D: NUMBER,
            d: NUMBER,
            F: NUMBER,
            E: TEXT3,
            a: TEXT2,
            H: NUMBER,
            k: NUMBER,
            K: NUMBER,
            h: NUMBER,
            m: NUMBER,
            s: NUMBER,
            S: NUMBER,
            Z: TIMEZONE
        };
        var ONE_DAY = 24 * 60 * 60 * 1E3;
        var ONE_WEEK = 7 * ONE_DAY;
        var DEFAULT_MINIMAL_DAYS_IN_FIRST_WEEK = 1;
        var newDateAtMidnight = function(year, month, day) {
            var d = new Date(year,month,day,0,0,0);
            d.setMilliseconds(0);
            return d
        };
        Date.prototype.getDifference = function(date) {
            return this.getTime() - date.getTime()
        }
        ;
        Date.prototype.isBefore = function(d) {
            return this.getTime() < d.getTime()
        }
        ;
        Date.prototype.getUTCTime = function() {
            return Date.UTC(this.getFullYear(), this.getMonth(), this.getDate(), this.getHours(), this.getMinutes(), this.getSeconds(), this.getMilliseconds())
        }
        ;
        Date.prototype.getTimeSince = function(d) {
            return this.getUTCTime() - d.getUTCTime()
        }
        ;
        Date.prototype.getPreviousSunday = function() {
            var midday = new Date(this.getFullYear(),this.getMonth(),this.getDate(),12,0,0);
            var previousSunday = new Date(midday.getTime() - this.getDay() * ONE_DAY);
            return newDateAtMidnight(previousSunday.getFullYear(), previousSunday.getMonth(), previousSunday.getDate())
        }
        ;
        Date.prototype.getWeekInYear = function(minimalDaysInFirstWeek) {
            if (isUndefined(this.minimalDaysInFirstWeek))
                minimalDaysInFirstWeek = DEFAULT_MINIMAL_DAYS_IN_FIRST_WEEK;
            var previousSunday = this.getPreviousSunday();
            var startOfYear = newDateAtMidnight(this.getFullYear(), 0, 1);
            var numberOfSundays = previousSunday.isBefore(startOfYear) ? 0 : 1 + Math.floor(previousSunday.getTimeSince(startOfYear) / ONE_WEEK);
            var numberOfDaysInFirstWeek = 7 - startOfYear.getDay();
            var weekInYear = numberOfSundays;
            if (numberOfDaysInFirstWeek < minimalDaysInFirstWeek)
                weekInYear--;
            return weekInYear
        }
        ;
        Date.prototype.getWeekInMonth = function(minimalDaysInFirstWeek) {
            if (isUndefined(this.minimalDaysInFirstWeek))
                minimalDaysInFirstWeek = DEFAULT_MINIMAL_DAYS_IN_FIRST_WEEK;
            var previousSunday = this.getPreviousSunday();
            var startOfMonth = newDateAtMidnight(this.getFullYear(), this.getMonth(), 1);
            var numberOfSundays = previousSunday.isBefore(startOfMonth) ? 0 : 1 + Math.floor(previousSunday.getTimeSince(startOfMonth) / ONE_WEEK);
            var numberOfDaysInFirstWeek = 7 - startOfMonth.getDay();
            var weekInMonth = numberOfSundays;
            if (numberOfDaysInFirstWeek >= minimalDaysInFirstWeek)
                weekInMonth++;
            return weekInMonth
        }
        ;
        Date.prototype.getDayInYear = function() {
            var startOfYear = newDateAtMidnight(this.getFullYear(), 0, 1);
            return 1 + Math.floor(this.getTimeSince(startOfYear) / ONE_DAY)
        }
        ;
        SimpleDateFormat = function(formatString) {
            this.formatString = formatString
        }
        ;
        SimpleDateFormat.prototype.setMinimalDaysInFirstWeek = function(days) {
            this.minimalDaysInFirstWeek = days
        }
        ;
        SimpleDateFormat.prototype.getMinimalDaysInFirstWeek = function() {
            return isUndefined(this.minimalDaysInFirstWeek) ? DEFAULT_MINIMAL_DAYS_IN_FIRST_WEEK : this.minimalDaysInFirstWeek
        }
        ;
        var padWithZeroes = function(str, len) {
            while (str.length < len)
                str = "0" + str;
            return str
        };
        var formatText = function(data, numberOfLetters, minLength) {
            return numberOfLetters >= 4 ? data : data.substr(0, Math.max(minLength, numberOfLetters))
        };
        var formatNumber = function(data, numberOfLetters) {
            var dataString = "" + data;
            return padWithZeroes(dataString, numberOfLetters)
        };
        SimpleDateFormat.prototype.format = function(date) {
            var formattedString = "";
            var result;
            var searchString = this.formatString;
            while (result = regex.exec(searchString)) {
                var quotedString = result[1];
                var patternLetters = result[2];
                var otherLetters = result[3];
                var otherCharacters = result[4];
                if (quotedString)
                    if (quotedString == "''")
                        formattedString += "'";
                    else
                        formattedString += quotedString.substring(1, quotedString.length - 1);
                else if (otherLetters)
                    ;
                else if (otherCharacters)
                    formattedString += otherCharacters;
                else if (patternLetters) {
                    var patternLetter = patternLetters.charAt(0);
                    var numberOfLetters = patternLetters.length;
                    var rawData = "";
                    switch (patternLetter) {
                    case "G":
                        rawData = "AD";
                        break;
                    case "y":
                        rawData = date.getFullYear();
                        break;
                    case "M":
                        rawData = date.getMonth();
                        break;
                    case "w":
                        rawData = date.getWeekInYear(this.getMinimalDaysInFirstWeek());
                        break;
                    case "W":
                        rawData = date.getWeekInMonth(this.getMinimalDaysInFirstWeek());
                        break;
                    case "D":
                        rawData = date.getDayInYear();
                        break;
                    case "d":
                        rawData = date.getDate();
                        break;
                    case "F":
                        rawData = 1 + Math.floor((date.getDate() - 1) / 7);
                        break;
                    case "E":
                        rawData = dayNames[date.getDay()];
                        break;
                    case "a":
                        rawData = date.getHours() >= 12 ? "PM" : "AM";
                        break;
                    case "H":
                        rawData = date.getHours();
                        break;
                    case "k":
                        rawData = date.getHours() || 24;
                        break;
                    case "K":
                        rawData = date.getHours() % 12;
                        break;
                    case "h":
                        rawData = date.getHours() % 12 || 12;
                        break;
                    case "m":
                        rawData = date.getMinutes();
                        break;
                    case "s":
                        rawData = date.getSeconds();
                        break;
                    case "S":
                        rawData = date.getMilliseconds();
                        break;
                    case "Z":
                        rawData = date.getTimezoneOffset();
                        break
                    }
                    switch (types[patternLetter]) {
                    case TEXT2:
                        formattedString += formatText(rawData, numberOfLetters, 2);
                        break;
                    case TEXT3:
                        formattedString += formatText(rawData, numberOfLetters, 3);
                        break;
                    case NUMBER:
                        formattedString += formatNumber(rawData, numberOfLetters);
                        break;
                    case YEAR:
                        if (numberOfLetters <= 3) {
                            var dataString = "" + rawData;
                            formattedString += dataString.substr(2, 2)
                        } else
                            formattedString += formatNumber(rawData, numberOfLetters);
                        break;
                    case MONTH:
                        if (numberOfLetters >= 3)
                            formattedString += formatText(monthNames[rawData], numberOfLetters, numberOfLetters);
                        else
                            formattedString += formatNumber(rawData + 1, numberOfLetters);
                        break;
                    case TIMEZONE:
                        var isPositive = rawData > 0;
                        var prefix = isPositive ? "-" : "+";
                        var absData = Math.abs(rawData);
                        var hours = "" + Math.floor(absData / 60);
                        hours = padWithZeroes(hours, 2);
                        var minutes = "" + absData % 60;
                        minutes = padWithZeroes(minutes, 2);
                        formattedString += prefix + hours + minutes;
                        break
                    }
                }
                searchString = searchString.substr(result.index + result[0].length)
            }
            return formattedString
        }
    }
    )();
    log4javascript.SimpleDateFormat = SimpleDateFormat;
    function PatternLayout(pattern) {
        if (pattern)
            this.pattern = pattern;
        else
            this.pattern = PatternLayout.DEFAULT_CONVERSION_PATTERN;
        this.customFields = []
    }
    PatternLayout.TTCC_CONVERSION_PATTERN = "%r %p %c - %m%n";
    PatternLayout.DEFAULT_CONVERSION_PATTERN = "%m%n";
    PatternLayout.ISO8601_DATEFORMAT = "yyyy-MM-dd HH:mm:ss,SSS";
    PatternLayout.DATETIME_DATEFORMAT = "dd MMM yyyy HH:mm:ss,SSS";
    PatternLayout.ABSOLUTETIME_DATEFORMAT = "HH:mm:ss,SSS";
    PatternLayout.prototype = new Layout;
    PatternLayout.prototype.format = function(loggingEvent) {
        var regex = /%(-?[0-9]+)?(\.?[0-9]+)?([acdfmMnpr%])(\{([^\}]+)\})?|([^%]+)/;
        var formattedString = "";
        var result;
        var searchString = this.pattern;
        while (result = regex.exec(searchString)) {
            var matchedString = result[0];
            var padding = result[1];
            var truncation = result[2];
            var conversionCharacter = result[3];
            var specifier = result[5];
            var text = result[6];
            if (text)
                formattedString += "" + text;
            else {
                var replacement = "";
                switch (conversionCharacter) {
                case "a":
                case "m":
                    var depth = 0;
                    if (specifier) {
                        depth = parseInt(specifier, 10);
                        if (isNaN(depth)) {
                            handleError("PatternLayout.format: invalid specifier '" + specifier + "' for conversion character '" + conversionCharacter + "' - should be a number");
                            depth = 0
                        }
                    }
                    var messages = conversionCharacter === "a" ? loggingEvent.messages[0] : loggingEvent.messages;
                    for (var i = 0, len = messages.length; i < len; i++) {
                        if (i > 0 && replacement.charAt(replacement.length - 1) !== " ")
                            replacement += " ";
                        if (depth === 0)
                            replacement += messages[i];
                        else
                            replacement += formatObjectExpansion(messages[i], depth)
                    }
                    break;
                case "c":
                    var loggerName = loggingEvent.logger.name;
                    if (specifier) {
                        var precision = parseInt(specifier, 10);
                        var loggerNameBits = loggingEvent.logger.name.split(".");
                        if (precision >= loggerNameBits.length)
                            replacement = loggerName;
                        else
                            replacement = loggerNameBits.slice(loggerNameBits.length - precision).join(".")
                    } else
                        replacement = loggerName;
                    break;
                case "d":
                    var dateFormat = PatternLayout.ISO8601_DATEFORMAT;
                    if (specifier) {
                        dateFormat = specifier;
                        if (dateFormat == "ISO8601")
                            dateFormat = PatternLayout.ISO8601_DATEFORMAT;
                        else if (dateFormat == "ABSOLUTE")
                            dateFormat = PatternLayout.ABSOLUTETIME_DATEFORMAT;
                        else if (dateFormat == "DATE")
                            dateFormat = PatternLayout.DATETIME_DATEFORMAT
                    }
                    replacement = (new SimpleDateFormat(dateFormat)).format(loggingEvent.timeStamp);
                    break;
                case "f":
                    if (this.hasCustomFields()) {
                        var fieldIndex = 0;
                        if (specifier) {
                            fieldIndex = parseInt(specifier, 10);
                            if (isNaN(fieldIndex))
                                handleError("PatternLayout.format: invalid specifier '" + specifier + "' for conversion character 'f' - should be a number");
                            else if (fieldIndex === 0)
                                handleError("PatternLayout.format: invalid specifier '" + specifier + "' for conversion character 'f' - must be greater than zero");
                            else if (fieldIndex > this.customFields.length)
                                handleError("PatternLayout.format: invalid specifier '" + specifier + "' for conversion character 'f' - there aren't that many custom fields");
                            else
                                fieldIndex = fieldIndex - 1
                        }
                        var val = this.customFields[fieldIndex].value;
                        if (typeof val == "function")
                            val = val(this, loggingEvent);
                        replacement = val
                    }
                    break;
                case "n":
                    replacement = newLine;
                    break;
                case "p":
                    replacement = loggingEvent.level.name;
                    break;
                case "r":
                    replacement = "" + loggingEvent.timeStamp.getDifference(applicationStartDate);
                    break;
                case "%":
                    replacement = "%";
                    break;
                default:
                    replacement = matchedString;
                    break
                }
                var l;
                if (truncation) {
                    l = parseInt(truncation.substr(1), 10);
                    var strLen = replacement.length;
                    if (l < strLen)
                        replacement = replacement.substring(strLen - l, strLen)
                }
                if (padding)
                    if (padding.charAt(0) == "-") {
                        l = parseInt(padding.substr(1), 10);
                        while (replacement.length < l)
                            replacement += " "
                    } else {
                        l = parseInt(padding, 10);
                        while (replacement.length < l)
                            replacement = " " + replacement
                    }
                formattedString += replacement
            }
            searchString = searchString.substr(result.index + result[0].length)
        }
        return formattedString
    }
    ;
    PatternLayout.prototype.ignoresThrowable = function() {
        return true
    }
    ;
    PatternLayout.prototype.toString = function() {
        return "PatternLayout"
    }
    ;
    log4javascript.PatternLayout = PatternLayout;
    function AlertAppender() {}
    AlertAppender.prototype = new Appender;
    AlertAppender.prototype.layout = new SimpleLayout;
    AlertAppender.prototype.append = function(loggingEvent) {
        alert(this.getLayout().formatWithException(loggingEvent))
    }
    ;
    AlertAppender.prototype.toString = function() {
        return "AlertAppender"
    }
    ;
    log4javascript.AlertAppender = AlertAppender;
    function BrowserConsoleAppender() {}
    BrowserConsoleAppender.prototype = new log4javascript.Appender;
    BrowserConsoleAppender.prototype.layout = new NullLayout;
    BrowserConsoleAppender.prototype.threshold = Level.DEBUG;
    BrowserConsoleAppender.prototype.append = function(loggingEvent) {
        var appender = this;
        var getFormattedMessage = function() {
            var formattedMessage = appender.getLayout().formatWithException(loggingEvent);
            return typeof formattedMessage == "string" ? [formattedMessage] : formattedMessage
        };
        var console;
        if ((console = window.console) && console.log) {
            var formattedMessage = getFormattedMessage();
            var consoleMethodName;
            if (console.debug && Level.DEBUG.isGreaterOrEqual(loggingEvent.level))
                consoleMethodName = "debug";
            else if (console.info && Level.INFO.equals(loggingEvent.level))
                consoleMethodName = "info";
            else if (console.warn && Level.WARN.equals(loggingEvent.level))
                consoleMethodName = "warn";
            else if (console.error && loggingEvent.level.isGreaterOrEqual(Level.ERROR))
                consoleMethodName = "error";
            else
                consoleMethodName = "log";
            if (console[consoleMethodName].apply)
                console[consoleMethodName].apply(console, formattedMessage);
            else
                console[consoleMethodName](formattedMessage)
        } else if (typeof opera != "undefined" && opera.postError)
            opera.postError(getFormattedMessage())
    }
    ;
    BrowserConsoleAppender.prototype.group = function(name) {
        if (window.console && window.console.group)
            window.console.group(name)
    }
    ;
    BrowserConsoleAppender.prototype.groupEnd = function() {
        if (window.console && window.console.groupEnd)
            window.console.groupEnd()
    }
    ;
    BrowserConsoleAppender.prototype.toString = function() {
        return "BrowserConsoleAppender"
    }
    ;
    log4javascript.BrowserConsoleAppender = BrowserConsoleAppender;
    var xhrFactory = function() {
        return new XMLHttpRequest
    };
    var xmlHttpFactories = [xhrFactory, function() {
        return new ActiveXObject("Msxml2.XMLHTTP")
    }
    , function() {
        return new ActiveXObject("Microsoft.XMLHTTP")
    }
    ];
    var withCredentialsSupported = false;
    var getXmlHttp = function(errorHandler) {
        var xmlHttp = null, factory;
        for (var i = 0, len = xmlHttpFactories.length; i < len; i++) {
            factory = xmlHttpFactories[i];
            try {
                xmlHttp = factory();
                withCredentialsSupported = factory == xhrFactory && "withCredentials"in xmlHttp;
                getXmlHttp = factory;
                return xmlHttp
            } catch (e) {}
        }
        if (errorHandler)
            errorHandler();
        else
            handleError("getXmlHttp: unable to obtain XMLHttpRequest object")
    };
    function isHttpRequestSuccessful(xmlHttp) {
        return isUndefined(xmlHttp.status) || xmlHttp.status === 0 || xmlHttp.status >= 200 && xmlHttp.status < 300 || xmlHttp.status == 1223
    }
    function AjaxAppender(url, withCredentials) {
        var appender = this;
        var isSupported = true;
        if (!url) {
            handleError("AjaxAppender: URL must be specified in constructor");
            isSupported = false
        }
        var timed = this.defaults.timed;
        var waitForResponse = this.defaults.waitForResponse;
        var batchSize = this.defaults.batchSize;
        var timerInterval = this.defaults.timerInterval;
        var requestSuccessCallback = this.defaults.requestSuccessCallback;
        var failCallback = this.defaults.failCallback;
        var postVarName = this.defaults.postVarName;
        var sendAllOnUnload = this.defaults.sendAllOnUnload;
        var contentType = this.defaults.contentType;
        var sessionId = null;
        var queuedLoggingEvents = [];
        var queuedRequests = [];
        var headers = [];
        var sending = false;
        var initialized = false;
        var queuedFormattedMessages = [];
        this.getQueuedLoggingEvents = function() {
            return JSON.parse(JSON.stringify(queuedLoggingEvents))
        }
        ;
        this.getQueuedRequests = function() {
            return JSON.parse(JSON.stringify(queuedRequests))
        }
        ;
        this.getQueuedFormattedMessages = function() {
            return JSON.parse(JSON.stringify(queuedFormattedMessages))
        }
        ;
        function checkCanConfigure(configOptionName) {
            if (initialized) {
                handleError("AjaxAppender: configuration option '" + configOptionName + "' may not be set after the appender has been initialized");
                return false
            }
            return true
        }
        this.getSessionId = function() {
            return sessionId
        }
        ;
        this.setSessionId = function(sessionIdParam) {
            sessionId = extractStringFromParam(sessionIdParam, null);
            this.layout.setCustomField("sessionid", sessionId)
        }
        ;
        this.setLayout = function(layoutParam) {
            if (checkCanConfigure("layout")) {
                this.layout = layoutParam;
                if (sessionId !== null)
                    this.setSessionId(sessionId)
            }
        }
        ;
        this.isTimed = function() {
            return timed
        }
        ;
        this.setTimed = function(timedParam) {
            if (checkCanConfigure("timed"))
                timed = bool(timedParam)
        }
        ;
        this.getTimerInterval = function() {
            return timerInterval
        }
        ;
        this.setTimerInterval = function(timerIntervalParam) {
            if (checkCanConfigure("timerInterval"))
                timerInterval = extractIntFromParam(timerIntervalParam, timerInterval)
        }
        ;
        this.isWaitForResponse = function() {
            return waitForResponse
        }
        ;
        this.setWaitForResponse = function(waitForResponseParam) {
            if (checkCanConfigure("waitForResponse"))
                waitForResponse = bool(waitForResponseParam)
        }
        ;
        this.getBatchSize = function() {
            return batchSize
        }
        ;
        this.setBatchSize = function(batchSizeParam) {
            if (checkCanConfigure("batchSize"))
                batchSize = extractIntFromParam(batchSizeParam, batchSize)
        }
        ;
        this.isSendAllOnUnload = function() {
            return sendAllOnUnload
        }
        ;
        this.setSendAllOnUnload = function(sendAllOnUnloadParam) {
            if (checkCanConfigure("sendAllOnUnload"))
                sendAllOnUnload = extractBooleanFromParam(sendAllOnUnloadParam, sendAllOnUnload)
        }
        ;
        this.setRequestSuccessCallback = function(requestSuccessCallbackParam) {
            requestSuccessCallback = extractFunctionFromParam(requestSuccessCallbackParam, requestSuccessCallback)
        }
        ;
        this.setFailCallback = function(failCallbackParam) {
            failCallback = extractFunctionFromParam(failCallbackParam, failCallback)
        }
        ;
        this.getPostVarName = function() {
            return postVarName
        }
        ;
        this.setPostVarName = function(postVarNameParam) {
            if (checkCanConfigure("postVarName"))
                postVarName = extractStringFromParam(postVarNameParam, postVarName)
        }
        ;
        this.getHeaders = function() {
            return headers
        }
        ;
        this.addHeader = function(name, value) {
            if (name.toLowerCase() == "content-type")
                contentType = value;
            else
                headers.push({
                    name: name,
                    value: value
                })
        }
        ;
        function sendAll() {
            if (isSupported && enabled) {
                sending = true;
                var currentRequestBatch;
                if (waitForResponse)
                    if (queuedRequests.length > 0) {
                        currentRequestBatch = queuedRequests.shift();
                        sendRequest.call(this, preparePostData(currentRequestBatch), sendAll.bind(this))
                    } else {
                        sending = false;
                        if (timed)
                            scheduleSending.call(this)
                    }
                else {
                    while (currentRequestBatch = queuedRequests.shift())
                        sendRequest.call(this, preparePostData(currentRequestBatch));
                    sending = false;
                    if (timed)
                        scheduleSending.call(this)
                }
            }
        }
        this.sendAll = sendAll;
        function sendAllRemaining() {
            var sendingAnything = false;
            if (isSupported && enabled) {
                var actualBatchSize = appender.getLayout().allowBatching() ? batchSize : 1;
                var currentLoggingEvent;
                var batchedLoggingEvents = [];
                while (currentLoggingEvent = queuedLoggingEvents.shift()) {
                    batchedLoggingEvents.push(currentLoggingEvent);
                    if (queuedLoggingEvents.length >= actualBatchSize) {
                        queuedRequests.push(batchedLoggingEvents);
                        batchedLoggingEvents = []
                    }
                }
                if (batchedLoggingEvents.length > 0)
                    queuedRequests.push(batchedLoggingEvents);
                sendingAnything = queuedRequests.length > 0;
                waitForResponse = false;
                timed = false;
                sendAll.call(this)
            }
            return sendingAnything
        }
        this.sendAllRemaining = sendAllRemaining;
        function preparePostData(batchedLoggingEvents) {
            var currentLoggingEvent;
            var postData = "";
            while (currentLoggingEvent = batchedLoggingEvents.shift())
                queuedFormattedMessages.push(appender.getLayout().formatWithException(currentLoggingEvent));
            if (batchedLoggingEvents.length == 1)
                postData = queuedFormattedMessages.join("");
            else
                postData = appender.getLayout().batchHeader + queuedFormattedMessages.join(appender.getLayout().batchSeparator) + appender.getLayout().batchFooter;
            if (contentType == appender.defaults.contentType) {
                postData = appender.getLayout().returnsPostData ? postData : urlEncode(postVarName) + "=" + urlEncode(postData);
                if (postData.length > 0)
                    postData += "&";
                postData += "layout=" + urlEncode(appender.getLayout().toString())
            }
            return postData
        }
        function scheduleSending() {
            window.setTimeout(sendAll.bind(this), timerInterval)
        }
        function xmlHttpErrorHandler() {
            var msg = "AjaxAppender: could not create XMLHttpRequest object. AjaxAppender disabled";
            handleError(msg);
            isSupported = false;
            if (failCallback)
                failCallback(msg)
        }
        function sendRequestFn(successCallback, postData) {
            try {
                var xmlHttp = getXmlHttp(xmlHttpErrorHandler);
                if (isSupported) {
                    xmlHttp.onreadystatechange = function() {
                        if (xmlHttp.readyState == 4) {
                            if (isHttpRequestSuccessful(xmlHttp)) {
                                queuedFormattedMessages = [];
                                if (requestSuccessCallback)
                                    requestSuccessCallback(xmlHttp);
                                if (successCallback)
                                    successCallback(xmlHttp)
                            } else {
                                var msg = "AjaxAppender.append: XMLHttpRequest request to URL " + url + " returned status code " + xmlHttp.status;
                                handleError(msg);
                                if (failCallback)
                                    failCallback(msg)
                            }
                            xmlHttp.onreadystatechange = emptyFunction;
                            xmlHttp = null
                        }
                    }
                    ;
                    xmlHttp.open("POST", url, true);
                    if (withCredentials && withCredentialsSupported)
                        xmlHttp.withCredentials = true;
                    try {
                        for (var i = 0, header; header = headers[i++]; )
                            if (typeof header.value === "function") {
                                var value = header.value.call(this);
                                xmlHttp.setRequestHeader(header.name, value)
                            } else
                                xmlHttp.setRequestHeader(header.name, header.value);
                        xmlHttp.setRequestHeader("Content-Type", contentType)
                    } catch (headerEx) {
                        var msg = "AjaxAppender.append: your browser's XMLHttpRequest implementation" + " does not support setRequestHeader, therefore cannot post data. AjaxAppender disabled";
                        handleError(msg);
                        isSupported = false;
                        if (failCallback)
                            failCallback(msg);
                        return
                    }
                    xmlHttp.send(postData)
                }
            } catch (ex) {
                var errMsg = "AjaxAppender.append: error sending log message to " + url;
                handleError(errMsg, ex);
                isSupported = false;
                if (failCallback)
                    failCallback(errMsg + ". Details: " + getExceptionStringRep(ex))
            }
        }
        function sendRequest(postData, successCallback) {
            this.beforeSendRequest.call(this, sendRequestFn.bind(this, successCallback, postData), this.beforeSendRequestFailureHandler)
        }
        this.sendRequest = sendRequest;
        this.beforeSendRequestFailureHandler = function() {}
        ;
        this.beforeSendRequest = function(sendRequestFn, failureFn) {
            return sendRequestFn()
        }
        ;
        this.append = function(loggingEvent) {
            if (isSupported) {
                if (!initialized)
                    init.call(this);
                queuedLoggingEvents.push(loggingEvent);
                var actualBatchSize = this.getLayout().allowBatching() ? batchSize : 1;
                if (queuedLoggingEvents.length >= actualBatchSize) {
                    var currentLoggingEvent;
                    var batchedLoggingEvents = [];
                    while (currentLoggingEvent = queuedLoggingEvents.shift())
                        batchedLoggingEvents.push(currentLoggingEvent);
                    queuedRequests.push(batchedLoggingEvents);
                    if (!timed && (!waitForResponse || waitForResponse && !sending))
                        sendAll.call(this)
                }
            }
        }
        ;
        function init() {
            initialized = true;
            if (sendAllOnUnload) {
                var oldBeforeUnload = window.onbeforeunload;
                window.onbeforeunload = function() {
                    if (oldBeforeUnload)
                        oldBeforeUnload();
                    sendAllRemaining.call(this)
                }
            }
            if (timed)
                scheduleSending.call(this)
        }
    }
    AjaxAppender.prototype = new Appender;
    AjaxAppender.prototype.defaults = {
        waitForResponse: false,
        timed: false,
        timerInterval: 1E3,
        batchSize: 1,
        sendAllOnUnload: false,
        requestSuccessCallback: null,
        failCallback: null,
        postVarName: "data",
        contentType: "application/x-www-form-urlencoded"
    };
    AjaxAppender.prototype.layout = new HttpPostDataLayout;
    AjaxAppender.prototype.toString = function() {
        return "AjaxAppender"
    }
    ;
    log4javascript.AjaxAppender = AjaxAppender;
    function setCookie(name, value, days, path) {
        var expires;
        path = path ? "; path=" + path : "";
        if (days) {
            var date = new Date;
            date.setTime(date.getTime() + days * 24 * 60 * 60 * 1E3);
            expires = "; expires=" + date.toGMTString()
        } else
            expires = "";
        document.cookie = escape(name) + "=" + escape(value) + expires + path
    }
    function getCookie(name) {
        var nameEquals = escape(name) + "=";
        var ca = document.cookie.split(";");
        for (var i = 0, len = ca.length; i < len; i++) {
            var c = ca[i];
            while (c.charAt(0) === " ")
                c = c.substring(1, c.length);
            if (c.indexOf(nameEquals) === 0)
                return unescape(c.substring(nameEquals.length, c.length))
        }
        return null
    }
    function getBaseUrl() {
        var scripts = document.getElementsByTagName("script");
        for (var i = 0, len = scripts.length; i < len; ++i)
            if (scripts[i].src.indexOf("log4javascript") != -1) {
                var lastSlash = scripts[i].src.lastIndexOf("/");
                return lastSlash == -1 ? "" : scripts[i].src.substr(0, lastSlash + 1)
            }
        return null
    }
    function isLoaded(win) {
        try {
            return bool(win.loaded)
        } catch (ex) {
            return false
        }
    }
    var ConsoleAppender;
    (function() {
        var getConsoleHtmlLines = function() {
            return ['<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Strict//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-strict.dtd">', '<html xmlns="http://www.w3.org/1999/xhtml" lang="en" xml:lang="en">', "\t<head>", "\t\t<title>log4javascript</title>", '\t\t<meta http-equiv="Content-Type" content="text/html; charset=utf-8" />', "\t\t<!-- Make IE8 behave like IE7, having gone to all the trouble of making IE work --\>", '\t\t<meta http-equiv="X-UA-Compatible" content="IE=7" />', '\t\t<script type="text/javascript">var isIe = false, isIePre7 = false;<\/script>', '\t\t<!--[if IE]><script type="text/javascript">isIe = true<\/script><![endif]--\>', '\t\t<!--[if lt IE 7]><script type="text/javascript">isIePre7 = true<\/script><![endif]--\>', '\t\t<script type="text/javascript">', "\t\t\t//<![CDATA[", "\t\t\tvar loggingEnabled = true;", "\t\t\tvar logQueuedEventsTimer = null;", "\t\t\tvar logEntries = [];", "\t\t\tvar logEntriesAndSeparators = [];", "\t\t\tvar logItems = [];", "\t\t\tvar renderDelay = 100;", "\t\t\tvar unrenderedLogItemsExist = false;", "\t\t\tvar rootGroup, currentGroup = null;", "\t\t\tvar loaded = false;", "\t\t\tvar currentLogItem = null;", "\t\t\tvar logMainContainer;", "", "\t\t\tfunction copyProperties(obj, props) {", "\t\t\t\tfor (var i in props) {", "\t\t\t\t\tobj[i] = props[i];", "\t\t\t\t}", "\t\t\t}", "", "\t\t\t/*----------------------------------------------------------------*/", "", "\t\t\tfunction LogItem() {", "\t\t\t}", "", "\t\t\tLogItem.prototype = {", "\t\t\t\tmainContainer: null,", "\t\t\t\twrappedContainer: null,", "\t\t\t\tunwrappedContainer: null,", "\t\t\t\tgroup: null,", "", "\t\t\t\tappendToLog: function() {", "\t\t\t\t\tfor (var i = 0, len = this.elementContainers.length; i < len; i++) {", "\t\t\t\t\t\tthis.elementContainers[i].appendToLog();", "\t\t\t\t\t}", "\t\t\t\t\tthis.group.update();", "\t\t\t\t},", "", "\t\t\t\tdoRemove: function(doUpdate, removeFromGroup) {", "\t\t\t\t\tif (this.rendered) {", "\t\t\t\t\t\tfor (var i = 0, len = this.elementContainers.length; i < len; i++) {", "\t\t\t\t\t\t\tthis.elementContainers[i].remove();", "\t\t\t\t\t\t}", "\t\t\t\t\t\tthis.unwrappedElementContainer = null;", "\t\t\t\t\t\tthis.wrappedElementContainer = null;", "\t\t\t\t\t\tthis.mainElementContainer = null;", "\t\t\t\t\t}", "\t\t\t\t\tif (this.group && removeFromGroup) {", "\t\t\t\t\t\tthis.group.removeChild(this, doUpdate);", "\t\t\t\t\t}", "\t\t\t\t\tif (this === currentLogItem) {", "\t\t\t\t\t\tcurrentLogItem = null;", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\tremove: function(doUpdate, removeFromGroup) {", "\t\t\t\t\tthis.doRemove(doUpdate, removeFromGroup);", "\t\t\t\t},", "", "\t\t\t\trender: function() {},", "", "\t\t\t\taccept: function(visitor) {", "\t\t\t\t\tvisitor.visit(this);", "\t\t\t\t},", "", "\t\t\t\tgetUnwrappedDomContainer: function() {", "\t\t\t\t\treturn this.group.unwrappedElementContainer.contentDiv;", "\t\t\t\t},", "", "\t\t\t\tgetWrappedDomContainer: function() {", "\t\t\t\t\treturn this.group.wrappedElementContainer.contentDiv;", "\t\t\t\t},", "", "\t\t\t\tgetMainDomContainer: function() {", "\t\t\t\t\treturn this.group.mainElementContainer.contentDiv;", "\t\t\t\t}", "\t\t\t};", "", "\t\t\tLogItem.serializedItemKeys = {LOG_ENTRY: 0, GROUP_START: 1, GROUP_END: 2};", "", "\t\t\t/*----------------------------------------------------------------*/", "", "\t\t\tfunction LogItemContainerElement() {", "\t\t\t}", "", "\t\t\tLogItemContainerElement.prototype = {", "\t\t\t\tappendToLog: function() {", "\t\t\t\t\tvar insertBeforeFirst = (newestAtTop && this.containerDomNode.hasChildNodes());", "\t\t\t\t\tif (insertBeforeFirst) {", "\t\t\t\t\t\tthis.containerDomNode.insertBefore(this.mainDiv, this.containerDomNode.firstChild);", "\t\t\t\t\t} else {", "\t\t\t\t\t\tthis.containerDomNode.appendChild(this.mainDiv);", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t};", "", "\t\t\t/*----------------------------------------------------------------*/", "", "\t\t\tfunction SeparatorElementContainer(containerDomNode) {", "\t\t\t\tthis.containerDomNode = containerDomNode;", '\t\t\t\tthis.mainDiv = document.createElement("div");', '\t\t\t\tthis.mainDiv.className = "separator";', '\t\t\t\tthis.mainDiv.innerHTML = "&nbsp;";', "\t\t\t}", "", "\t\t\tSeparatorElementContainer.prototype = new LogItemContainerElement();", "", "\t\t\tSeparatorElementContainer.prototype.remove = function() {", "\t\t\t\tthis.mainDiv.parentNode.removeChild(this.mainDiv);", "\t\t\t\tthis.mainDiv = null;", "\t\t\t};", "", "\t\t\t/*----------------------------------------------------------------*/", "", "\t\t\tfunction Separator() {", "\t\t\t\tthis.rendered = false;", "\t\t\t}", "", "\t\t\tSeparator.prototype = new LogItem();", "", "\t\t\tcopyProperties(Separator.prototype, {", "\t\t\t\trender: function() {", "\t\t\t\t\tvar containerDomNode = this.group.contentDiv;", "\t\t\t\t\tif (isIe) {", "\t\t\t\t\t\tthis.unwrappedElementContainer = new SeparatorElementContainer(this.getUnwrappedDomContainer());", "\t\t\t\t\t\tthis.wrappedElementContainer = new SeparatorElementContainer(this.getWrappedDomContainer());", "\t\t\t\t\t\tthis.elementContainers = [this.unwrappedElementContainer, this.wrappedElementContainer];", "\t\t\t\t\t} else {", "\t\t\t\t\t\tthis.mainElementContainer = new SeparatorElementContainer(this.getMainDomContainer());", "\t\t\t\t\t\tthis.elementContainers = [this.mainElementContainer];", "\t\t\t\t\t}", "\t\t\t\t\tthis.content = this.formattedMessage;", "\t\t\t\t\tthis.rendered = true;", "\t\t\t\t}", "\t\t\t});", "", "\t\t\t/*----------------------------------------------------------------*/", "", "\t\t\tfunction GroupElementContainer(group, containerDomNode, isRoot, isWrapped) {", "\t\t\t\tthis.group = group;", "\t\t\t\tthis.containerDomNode = containerDomNode;", "\t\t\t\tthis.isRoot = isRoot;", "\t\t\t\tthis.isWrapped = isWrapped;", "\t\t\t\tthis.expandable = false;", "", "\t\t\t\tif (this.isRoot) {", "\t\t\t\t\tif (isIe) {", '\t\t\t\t\t\tthis.contentDiv = logMainContainer.appendChild(document.createElement("div"));', '\t\t\t\t\t\tthis.contentDiv.id = this.isWrapped ? "log_wrapped" : "log_unwrapped";', "\t\t\t\t\t} else {", "\t\t\t\t\t\tthis.contentDiv = logMainContainer;", "\t\t\t\t\t}", "\t\t\t\t} else {", "\t\t\t\t\tvar groupElementContainer = this;", "\t\t\t\t\t", '\t\t\t\t\tthis.mainDiv = document.createElement("div");', '\t\t\t\t\tthis.mainDiv.className = "group";', "", '\t\t\t\t\tthis.headingDiv = this.mainDiv.appendChild(document.createElement("div"));', '\t\t\t\t\tthis.headingDiv.className = "groupheading";', "", '\t\t\t\t\tthis.expander = this.headingDiv.appendChild(document.createElement("span"));', '\t\t\t\t\tthis.expander.className = "expander unselectable greyedout";', "\t\t\t\t\tthis.expander.unselectable = true;", '\t\t\t\t\tvar expanderText = this.group.expanded ? "-" : "+";', "\t\t\t\t\tthis.expanderTextNode = this.expander.appendChild(document.createTextNode(expanderText));", "\t\t\t\t\t", '\t\t\t\t\tthis.headingDiv.appendChild(document.createTextNode(" " + this.group.name));', "", '\t\t\t\t\tthis.contentDiv = this.mainDiv.appendChild(document.createElement("div"));', '\t\t\t\t\tvar contentCssClass = this.group.expanded ? "expanded" : "collapsed";', '\t\t\t\t\tthis.contentDiv.className = "groupcontent " + contentCssClass;', "", "\t\t\t\t\tthis.expander.onclick = function() {", "\t\t\t\t\t\tif (groupElementContainer.group.expandable) {", "\t\t\t\t\t\t\tgroupElementContainer.group.toggleExpanded();", "\t\t\t\t\t\t}", "\t\t\t\t\t};", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tGroupElementContainer.prototype = new LogItemContainerElement();", "", "\t\t\tcopyProperties(GroupElementContainer.prototype, {", "\t\t\t\ttoggleExpanded: function() {", "\t\t\t\t\tif (!this.isRoot) {", "\t\t\t\t\t\tvar oldCssClass, newCssClass, expanderText;", "\t\t\t\t\t\tif (this.group.expanded) {", '\t\t\t\t\t\t\tnewCssClass = "expanded";', '\t\t\t\t\t\t\toldCssClass = "collapsed";', '\t\t\t\t\t\t\texpanderText = "-";', "\t\t\t\t\t\t} else {", '\t\t\t\t\t\t\tnewCssClass = "collapsed";', '\t\t\t\t\t\t\toldCssClass = "expanded";', '\t\t\t\t\t\t\texpanderText = "+";', "\t\t\t\t\t\t}", "\t\t\t\t\t\treplaceClass(this.contentDiv, newCssClass, oldCssClass);", "\t\t\t\t\t\tthis.expanderTextNode.nodeValue = expanderText;", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\tremove: function() {", "\t\t\t\t\tif (!this.isRoot) {", "\t\t\t\t\t\tthis.headingDiv = null;", "\t\t\t\t\t\tthis.expander.onclick = null;", "\t\t\t\t\t\tthis.expander = null;", "\t\t\t\t\t\tthis.expanderTextNode = null;", "\t\t\t\t\t\tthis.contentDiv = null;", "\t\t\t\t\t\tthis.containerDomNode = null;", "\t\t\t\t\t\tthis.mainDiv.parentNode.removeChild(this.mainDiv);", "\t\t\t\t\t\tthis.mainDiv = null;", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\treverseChildren: function() {", "\t\t\t\t\t// Invert the order of the log entries", "\t\t\t\t\tvar node = null;", "", "\t\t\t\t\t// Remove all the log container nodes", "\t\t\t\t\tvar childDomNodes = [];", "\t\t\t\t\twhile ((node = this.contentDiv.firstChild)) {", "\t\t\t\t\t\tthis.contentDiv.removeChild(node);", "\t\t\t\t\t\tchildDomNodes.push(node);", "\t\t\t\t\t}", "", "\t\t\t\t\t// Put them all back in reverse order", "\t\t\t\t\twhile ((node = childDomNodes.pop())) {", "\t\t\t\t\t\tthis.contentDiv.appendChild(node);", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\tupdate: function() {", "\t\t\t\t\tif (!this.isRoot) {", "\t\t\t\t\t\tif (this.group.expandable) {", '\t\t\t\t\t\t\tremoveClass(this.expander, "greyedout");', "\t\t\t\t\t\t} else {", '\t\t\t\t\t\t\taddClass(this.expander, "greyedout");', "\t\t\t\t\t\t}", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\tclear: function() {", "\t\t\t\t\tif (this.isRoot) {", '\t\t\t\t\t\tthis.contentDiv.innerHTML = "";', "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t});", "", "\t\t\t/*----------------------------------------------------------------*/", "", "\t\t\tfunction Group(name, isRoot, initiallyExpanded) {", "\t\t\t\tthis.name = name;", "\t\t\t\tthis.group = null;", "\t\t\t\tthis.isRoot = isRoot;", "\t\t\t\tthis.initiallyExpanded = initiallyExpanded;", "\t\t\t\tthis.elementContainers = [];", "\t\t\t\tthis.children = [];", "\t\t\t\tthis.expanded = initiallyExpanded;", "\t\t\t\tthis.rendered = false;", "\t\t\t\tthis.expandable = false;", "\t\t\t}", "", "\t\t\tGroup.prototype = new LogItem();", "", "\t\t\tcopyProperties(Group.prototype, {", "\t\t\t\taddChild: function(logItem) {", "\t\t\t\t\tthis.children.push(logItem);", "\t\t\t\t\tlogItem.group = this;", "\t\t\t\t},", "", "\t\t\t\trender: function() {", "\t\t\t\t\tif (isIe) {", "\t\t\t\t\t\tvar unwrappedDomContainer, wrappedDomContainer;", "\t\t\t\t\t\tif (this.isRoot) {", "\t\t\t\t\t\t\tunwrappedDomContainer = logMainContainer;", "\t\t\t\t\t\t\twrappedDomContainer = logMainContainer;", "\t\t\t\t\t\t} else {", "\t\t\t\t\t\t\tunwrappedDomContainer = this.getUnwrappedDomContainer();", "\t\t\t\t\t\t\twrappedDomContainer = this.getWrappedDomContainer();", "\t\t\t\t\t\t}", "\t\t\t\t\t\tthis.unwrappedElementContainer = new GroupElementContainer(this, unwrappedDomContainer, this.isRoot, false);", "\t\t\t\t\t\tthis.wrappedElementContainer = new GroupElementContainer(this, wrappedDomContainer, this.isRoot, true);", "\t\t\t\t\t\tthis.elementContainers = [this.unwrappedElementContainer, this.wrappedElementContainer];", "\t\t\t\t\t} else {", "\t\t\t\t\t\tvar mainDomContainer = this.isRoot ? logMainContainer : this.getMainDomContainer();", "\t\t\t\t\t\tthis.mainElementContainer = new GroupElementContainer(this, mainDomContainer, this.isRoot, false);", "\t\t\t\t\t\tthis.elementContainers = [this.mainElementContainer];", "\t\t\t\t\t}", "\t\t\t\t\tthis.rendered = true;", "\t\t\t\t},", "", "\t\t\t\ttoggleExpanded: function() {", "\t\t\t\t\tthis.expanded = !this.expanded;", "\t\t\t\t\tfor (var i = 0, len = this.elementContainers.length; i < len; i++) {", "\t\t\t\t\t\tthis.elementContainers[i].toggleExpanded();", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\texpand: function() {", "\t\t\t\t\tif (!this.expanded) {", "\t\t\t\t\t\tthis.toggleExpanded();", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\taccept: function(visitor) {", "\t\t\t\t\tvisitor.visitGroup(this);", "\t\t\t\t},", "", "\t\t\t\treverseChildren: function() {", "\t\t\t\t\tif (this.rendered) {", "\t\t\t\t\t\tfor (var i = 0, len = this.elementContainers.length; i < len; i++) {", "\t\t\t\t\t\t\tthis.elementContainers[i].reverseChildren();", "\t\t\t\t\t\t}", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\tupdate: function() {", "\t\t\t\t\tvar previouslyExpandable = this.expandable;", "\t\t\t\t\tthis.expandable = (this.children.length !== 0);", "\t\t\t\t\tif (this.expandable !== previouslyExpandable) {", "\t\t\t\t\t\tfor (var i = 0, len = this.elementContainers.length; i < len; i++) {", "\t\t\t\t\t\t\tthis.elementContainers[i].update();", "\t\t\t\t\t\t}", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\tflatten: function() {", "\t\t\t\t\tvar visitor = new GroupFlattener();", "\t\t\t\t\tthis.accept(visitor);", "\t\t\t\t\treturn visitor.logEntriesAndSeparators;", "\t\t\t\t},", "", "\t\t\t\tremoveChild: function(child, doUpdate) {", "\t\t\t\t\tarray_remove(this.children, child);", "\t\t\t\t\tchild.group = null;", "\t\t\t\t\tif (doUpdate) {", "\t\t\t\t\t\tthis.update();", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\tremove: function(doUpdate, removeFromGroup) {", "\t\t\t\t\tfor (var i = 0, len = this.children.length; i < len; i++) {", "\t\t\t\t\t\tthis.children[i].remove(false, false);", "\t\t\t\t\t}", "\t\t\t\t\tthis.children = [];", "\t\t\t\t\tthis.update();", "\t\t\t\t\tif (this === currentGroup) {", "\t\t\t\t\t\tcurrentGroup = this.group;", "\t\t\t\t\t}", "\t\t\t\t\tthis.doRemove(doUpdate, removeFromGroup);", "\t\t\t\t},", "", "\t\t\t\tserialize: function(items) {", "\t\t\t\t\titems.push([LogItem.serializedItemKeys.GROUP_START, this.name]);", "\t\t\t\t\tfor (var i = 0, len = this.children.length; i < len; i++) {", "\t\t\t\t\t\tthis.children[i].serialize(items);", "\t\t\t\t\t}", "\t\t\t\t\tif (this !== currentGroup) {", "\t\t\t\t\t\titems.push([LogItem.serializedItemKeys.GROUP_END]);", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\tclear: function() {", "\t\t\t\t\tfor (var i = 0, len = this.elementContainers.length; i < len; i++) {", "\t\t\t\t\t\tthis.elementContainers[i].clear();", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t});", "", "\t\t\t/*----------------------------------------------------------------*/", "", "\t\t\tfunction LogEntryElementContainer() {", "\t\t\t}", "", "\t\t\tLogEntryElementContainer.prototype = new LogItemContainerElement();", "", "\t\t\tcopyProperties(LogEntryElementContainer.prototype, {", "\t\t\t\tremove: function() {", "\t\t\t\t\tthis.doRemove();", "\t\t\t\t},", "", "\t\t\t\tdoRemove: function() {", "\t\t\t\t\tthis.mainDiv.parentNode.removeChild(this.mainDiv);", "\t\t\t\t\tthis.mainDiv = null;", "\t\t\t\t\tthis.contentElement = null;", "\t\t\t\t\tthis.containerDomNode = null;", "\t\t\t\t},", "", "\t\t\t\tsetContent: function(content, wrappedContent) {", "\t\t\t\t\tif (content === this.formattedMessage) {", '\t\t\t\t\t\tthis.contentElement.innerHTML = "";', "\t\t\t\t\t\tthis.contentElement.appendChild(document.createTextNode(this.formattedMessage));", "\t\t\t\t\t} else {", "\t\t\t\t\t\tthis.contentElement.innerHTML = content;", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\tsetSearchMatch: function(isMatch) {", '\t\t\t\t\tvar oldCssClass = isMatch ? "searchnonmatch" : "searchmatch";', '\t\t\t\t\tvar newCssClass = isMatch ? "searchmatch" : "searchnonmatch";', "\t\t\t\t\treplaceClass(this.mainDiv, newCssClass, oldCssClass);", "\t\t\t\t},", "", "\t\t\t\tclearSearch: function() {", '\t\t\t\t\tremoveClass(this.mainDiv, "searchmatch");', '\t\t\t\t\tremoveClass(this.mainDiv, "searchnonmatch");', "\t\t\t\t}", "\t\t\t});", "", "\t\t\t/*----------------------------------------------------------------*/", "", "\t\t\tfunction LogEntryWrappedElementContainer(logEntry, containerDomNode) {", "\t\t\t\tthis.logEntry = logEntry;", "\t\t\t\tthis.containerDomNode = containerDomNode;", '\t\t\t\tthis.mainDiv = document.createElement("div");', "\t\t\t\tthis.mainDiv.appendChild(document.createTextNode(this.logEntry.formattedMessage));", '\t\t\t\tthis.mainDiv.className = "logentry wrapped " + this.logEntry.level;', "\t\t\t\tthis.contentElement = this.mainDiv;", "\t\t\t}", "", "\t\t\tLogEntryWrappedElementContainer.prototype = new LogEntryElementContainer();", "", "\t\t\tLogEntryWrappedElementContainer.prototype.setContent = function(content, wrappedContent) {", "\t\t\t\tif (content === this.formattedMessage) {", '\t\t\t\t\tthis.contentElement.innerHTML = "";', "\t\t\t\t\tthis.contentElement.appendChild(document.createTextNode(this.formattedMessage));", "\t\t\t\t} else {", "\t\t\t\t\tthis.contentElement.innerHTML = wrappedContent;", "\t\t\t\t}", "\t\t\t};", "", "\t\t\t/*----------------------------------------------------------------*/", "", "\t\t\tfunction LogEntryUnwrappedElementContainer(logEntry, containerDomNode) {", "\t\t\t\tthis.logEntry = logEntry;", "\t\t\t\tthis.containerDomNode = containerDomNode;", '\t\t\t\tthis.mainDiv = document.createElement("div");', '\t\t\t\tthis.mainDiv.className = "logentry unwrapped " + this.logEntry.level;', '\t\t\t\tthis.pre = this.mainDiv.appendChild(document.createElement("pre"));', "\t\t\t\tthis.pre.appendChild(document.createTextNode(this.logEntry.formattedMessage));", '\t\t\t\tthis.pre.className = "unwrapped";', "\t\t\t\tthis.contentElement = this.pre;", "\t\t\t}", "", "\t\t\tLogEntryUnwrappedElementContainer.prototype = new LogEntryElementContainer();", "", "\t\t\tLogEntryUnwrappedElementContainer.prototype.remove = function() {", "\t\t\t\tthis.doRemove();", "\t\t\t\tthis.pre = null;", "\t\t\t};", "", "\t\t\t/*----------------------------------------------------------------*/", "", "\t\t\tfunction LogEntryMainElementContainer(logEntry, containerDomNode) {", "\t\t\t\tthis.logEntry = logEntry;", "\t\t\t\tthis.containerDomNode = containerDomNode;", '\t\t\t\tthis.mainDiv = document.createElement("div");', '\t\t\t\tthis.mainDiv.className = "logentry nonielogentry " + this.logEntry.level;', '\t\t\t\tthis.contentElement = this.mainDiv.appendChild(document.createElement("span"));', "\t\t\t\tthis.contentElement.appendChild(document.createTextNode(this.logEntry.formattedMessage));", "\t\t\t}", "", "\t\t\tLogEntryMainElementContainer.prototype = new LogEntryElementContainer();", "", "\t\t\t/*----------------------------------------------------------------*/", "", "\t\t\tfunction LogEntry(level, formattedMessage) {", "\t\t\t\tthis.level = level;", "\t\t\t\tthis.formattedMessage = formattedMessage;", "\t\t\t\tthis.rendered = false;", "\t\t\t}", "", "\t\t\tLogEntry.prototype = new LogItem();", "", "\t\t\tcopyProperties(LogEntry.prototype, {", "\t\t\t\trender: function() {", "\t\t\t\t\tvar logEntry = this;", "\t\t\t\t\tvar containerDomNode = this.group.contentDiv;", "", "\t\t\t\t\t// Support for the CSS attribute white-space in IE for Windows is", "\t\t\t\t\t// non-existent pre version 6 and slightly odd in 6, so instead", "\t\t\t\t\t// use two different HTML elements", "\t\t\t\t\tif (isIe) {", '\t\t\t\t\t\tthis.formattedMessage = this.formattedMessage.replace(/\\r\\n/g, "\\r"); // Workaround for IE\'s treatment of white space', "\t\t\t\t\t\tthis.unwrappedElementContainer = new LogEntryUnwrappedElementContainer(this, this.getUnwrappedDomContainer());", "\t\t\t\t\t\tthis.wrappedElementContainer = new LogEntryWrappedElementContainer(this, this.getWrappedDomContainer());", "\t\t\t\t\t\tthis.elementContainers = [this.unwrappedElementContainer, this.wrappedElementContainer];", "\t\t\t\t\t} else {", "\t\t\t\t\t\tthis.mainElementContainer = new LogEntryMainElementContainer(this, this.getMainDomContainer());", "\t\t\t\t\t\tthis.elementContainers = [this.mainElementContainer];", "\t\t\t\t\t}", "\t\t\t\t\tthis.content = this.formattedMessage;", "\t\t\t\t\tthis.rendered = true;", "\t\t\t\t},", "", "\t\t\t\tsetContent: function(content, wrappedContent) {", "\t\t\t\t\tif (content != this.content) {", "\t\t\t\t\t\tif (isIe && (content !== this.formattedMessage)) {", '\t\t\t\t\t\t\tcontent = content.replace(/\\r\\n/g, "\\r"); // Workaround for IE\'s treatment of white space', "\t\t\t\t\t\t}", "\t\t\t\t\t\tfor (var i = 0, len = this.elementContainers.length; i < len; i++) {", "\t\t\t\t\t\t\tthis.elementContainers[i].setContent(content, wrappedContent);", "\t\t\t\t\t\t}", "\t\t\t\t\t\tthis.content = content;", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\tgetSearchMatches: function() {", "\t\t\t\t\tvar matches = [];", "\t\t\t\t\tvar i, len;", "\t\t\t\t\tif (isIe) {", '\t\t\t\t\t\tvar unwrappedEls = getElementsByClass(this.unwrappedElementContainer.mainDiv, "searchterm", "span");', '\t\t\t\t\t\tvar wrappedEls = getElementsByClass(this.wrappedElementContainer.mainDiv, "searchterm", "span");', "\t\t\t\t\t\tfor (i = 0, len = unwrappedEls.length; i < len; i++) {", "\t\t\t\t\t\t\tmatches[i] = new Match(this.level, null, unwrappedEls[i], wrappedEls[i]);", "\t\t\t\t\t\t}", "\t\t\t\t\t} else {", '\t\t\t\t\t\tvar els = getElementsByClass(this.mainElementContainer.mainDiv, "searchterm", "span");', "\t\t\t\t\t\tfor (i = 0, len = els.length; i < len; i++) {", "\t\t\t\t\t\t\tmatches[i] = new Match(this.level, els[i]);", "\t\t\t\t\t\t}", "\t\t\t\t\t}", "\t\t\t\t\treturn matches;", "\t\t\t\t},", "", "\t\t\t\tsetSearchMatch: function(isMatch) {", "\t\t\t\t\tfor (var i = 0, len = this.elementContainers.length; i < len; i++) {", "\t\t\t\t\t\tthis.elementContainers[i].setSearchMatch(isMatch);", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\tclearSearch: function() {", "\t\t\t\t\tfor (var i = 0, len = this.elementContainers.length; i < len; i++) {", "\t\t\t\t\t\tthis.elementContainers[i].clearSearch();", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\taccept: function(visitor) {", "\t\t\t\t\tvisitor.visitLogEntry(this);", "\t\t\t\t},", "", "\t\t\t\tserialize: function(items) {", "\t\t\t\t\titems.push([LogItem.serializedItemKeys.LOG_ENTRY, this.level, this.formattedMessage]);", "\t\t\t\t}", "\t\t\t});", "", "\t\t\t/*----------------------------------------------------------------*/", "", "\t\t\tfunction LogItemVisitor() {", "\t\t\t}", "", "\t\t\tLogItemVisitor.prototype = {", "\t\t\t\tvisit: function(logItem) {", "\t\t\t\t},", "", "\t\t\t\tvisitParent: function(logItem) {", "\t\t\t\t\tif (logItem.group) {", "\t\t\t\t\t\tlogItem.group.accept(this);", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\tvisitChildren: function(logItem) {", "\t\t\t\t\tfor (var i = 0, len = logItem.children.length; i < len; i++) {", "\t\t\t\t\t\tlogItem.children[i].accept(this);", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\tvisitLogEntry: function(logEntry) {", "\t\t\t\t\tthis.visit(logEntry);", "\t\t\t\t},", "", "\t\t\t\tvisitSeparator: function(separator) {", "\t\t\t\t\tthis.visit(separator);", "\t\t\t\t},", "", "\t\t\t\tvisitGroup: function(group) {", "\t\t\t\t\tthis.visit(group);", "\t\t\t\t}", "\t\t\t};", "", "\t\t\t/*----------------------------------------------------------------*/", "", "\t\t\tfunction GroupFlattener() {", "\t\t\t\tthis.logEntriesAndSeparators = [];", "\t\t\t}", "", "\t\t\tGroupFlattener.prototype = new LogItemVisitor();", "", "\t\t\tGroupFlattener.prototype.visitGroup = function(group) {", "\t\t\t\tthis.visitChildren(group);", "\t\t\t};", "", "\t\t\tGroupFlattener.prototype.visitLogEntry = function(logEntry) {", "\t\t\t\tthis.logEntriesAndSeparators.push(logEntry);", "\t\t\t};", "", "\t\t\tGroupFlattener.prototype.visitSeparator = function(separator) {", "\t\t\t\tthis.logEntriesAndSeparators.push(separator);", "\t\t\t};", "", "\t\t\t/*----------------------------------------------------------------*/", "", "\t\t\twindow.onload = function() {", "\t\t\t\t// Sort out document.domain", "\t\t\t\tif (location.search) {", '\t\t\t\t\tvar queryBits = unescape(location.search).substr(1).split("&"), nameValueBits;', "\t\t\t\t\tfor (var i = 0, len = queryBits.length; i < len; i++) {", '\t\t\t\t\t\tnameValueBits = queryBits[i].split("=");', '\t\t\t\t\t\tif (nameValueBits[0] == "log4javascript_domain") {', "\t\t\t\t\t\t\tdocument.domain = nameValueBits[1];", "\t\t\t\t\t\t\tbreak;", "\t\t\t\t\t\t}", "\t\t\t\t\t}", "\t\t\t\t}", "", "\t\t\t\t// Create DOM objects", '\t\t\t\tlogMainContainer = $("log");', "\t\t\t\tif (isIePre7) {", '\t\t\t\t\taddClass(logMainContainer, "oldIe");', "\t\t\t\t}", "", '\t\t\t\trootGroup = new Group("root", true);', "\t\t\t\trootGroup.render();", "\t\t\t\tcurrentGroup = rootGroup;", "\t\t\t\t", "\t\t\t\tsetCommandInputWidth();", "\t\t\t\tsetLogContainerHeight();", "\t\t\t\ttoggleLoggingEnabled();", "\t\t\t\ttoggleSearchEnabled();", "\t\t\t\ttoggleSearchFilter();", "\t\t\t\ttoggleSearchHighlight();", "\t\t\t\tapplyFilters();", "\t\t\t\tcheckAllLevels();", "\t\t\t\ttoggleWrap();", "\t\t\t\ttoggleNewestAtTop();", "\t\t\t\ttoggleScrollToLatest();", "\t\t\t\trenderQueuedLogItems();", "\t\t\t\tloaded = true;", '\t\t\t\t$("command").value = "";', '\t\t\t\t$("command").autocomplete = "off";', '\t\t\t\t$("command").onkeydown = function(evt) {', "\t\t\t\t\tevt = getEvent(evt);", "\t\t\t\t\tif (evt.keyCode == 10 || evt.keyCode == 13) { // Return/Enter", "\t\t\t\t\t\tevalCommandLine();", "\t\t\t\t\t\tstopPropagation(evt);", "\t\t\t\t\t} else if (evt.keyCode == 27) { // Escape", '\t\t\t\t\t\tthis.value = "";', "\t\t\t\t\t\tthis.focus();", "\t\t\t\t\t} else if (evt.keyCode == 38 && commandHistory.length > 0) { // Up", "\t\t\t\t\t\tcurrentCommandIndex = Math.max(0, currentCommandIndex - 1);", "\t\t\t\t\t\tthis.value = commandHistory[currentCommandIndex];", "\t\t\t\t\t\tmoveCaretToEnd(this);", "\t\t\t\t\t} else if (evt.keyCode == 40 && commandHistory.length > 0) { // Down", "\t\t\t\t\t\tcurrentCommandIndex = Math.min(commandHistory.length - 1, currentCommandIndex + 1);", "\t\t\t\t\t\tthis.value = commandHistory[currentCommandIndex];", "\t\t\t\t\t\tmoveCaretToEnd(this);", "\t\t\t\t\t}", "\t\t\t\t};", "", "\t\t\t\t// Prevent the keypress moving the caret in Firefox", '\t\t\t\t$("command").onkeypress = function(evt) {', "\t\t\t\t\tevt = getEvent(evt);", "\t\t\t\t\tif (evt.keyCode == 38 && commandHistory.length > 0 && evt.preventDefault) { // Up", "\t\t\t\t\t\tevt.preventDefault();", "\t\t\t\t\t}", "\t\t\t\t};", "", "\t\t\t\t// Prevent the keyup event blurring the input in Opera", '\t\t\t\t$("command").onkeyup = function(evt) {', "\t\t\t\t\tevt = getEvent(evt);", "\t\t\t\t\tif (evt.keyCode == 27 && evt.preventDefault) { // Up", "\t\t\t\t\t\tevt.preventDefault();", "\t\t\t\t\t\tthis.focus();", "\t\t\t\t\t}", "\t\t\t\t};", "", "\t\t\t\t// Add document keyboard shortcuts", "\t\t\t\tdocument.onkeydown = function keyEventHandler(evt) {", "\t\t\t\t\tevt = getEvent(evt);", "\t\t\t\t\tswitch (evt.keyCode) {", "\t\t\t\t\t\tcase 69: // Ctrl + shift + E: re-execute last command", "\t\t\t\t\t\t\tif (evt.shiftKey && (evt.ctrlKey || evt.metaKey)) {", "\t\t\t\t\t\t\t\tevalLastCommand();", "\t\t\t\t\t\t\t\tcancelKeyEvent(evt);", "\t\t\t\t\t\t\t\treturn false;", "\t\t\t\t\t\t\t}", "\t\t\t\t\t\t\tbreak;", "\t\t\t\t\t\tcase 75: // Ctrl + shift + K: focus search", "\t\t\t\t\t\t\tif (evt.shiftKey && (evt.ctrlKey || evt.metaKey)) {", "\t\t\t\t\t\t\t\tfocusSearch();", "\t\t\t\t\t\t\t\tcancelKeyEvent(evt);", "\t\t\t\t\t\t\t\treturn false;", "\t\t\t\t\t\t\t}", "\t\t\t\t\t\t\tbreak;", "\t\t\t\t\t\tcase 40: // Ctrl + shift + down arrow: focus command line", "\t\t\t\t\t\tcase 76: // Ctrl + shift + L: focus command line", "\t\t\t\t\t\t\tif (evt.shiftKey && (evt.ctrlKey || evt.metaKey)) {", "\t\t\t\t\t\t\t\tfocusCommandLine();", "\t\t\t\t\t\t\t\tcancelKeyEvent(evt);", "\t\t\t\t\t\t\t\treturn false;", "\t\t\t\t\t\t\t}", "\t\t\t\t\t\t\tbreak;", "\t\t\t\t\t}", "\t\t\t\t};", "", "\t\t\t\t// Workaround to make sure log div starts at the correct size", "\t\t\t\tsetTimeout(setLogContainerHeight, 20);", "", "\t\t\t\tsetShowCommandLine(showCommandLine);", "\t\t\t\tdoSearch();", "\t\t\t};", "", "\t\t\twindow.onunload = function() {", "\t\t\t\tif (mainWindowExists()) {", "\t\t\t\t\tappender.unload();", "\t\t\t\t}", "\t\t\t\tappender = null;", "\t\t\t};", "", "\t\t\t/*----------------------------------------------------------------*/", "", "\t\t\tfunction toggleLoggingEnabled() {", '\t\t\t\tsetLoggingEnabled($("enableLogging").checked);', "\t\t\t}", "", "\t\t\tfunction setLoggingEnabled(enable) {", "\t\t\t\tloggingEnabled = enable;", "\t\t\t}", "", "\t\t\tvar appender = null;", "", "\t\t\tfunction setAppender(appenderParam) {", "\t\t\t\tappender = appenderParam;", "\t\t\t}", "", "\t\t\tfunction setShowCloseButton(showCloseButton) {", '\t\t\t\t$("closeButton").style.display = showCloseButton ? "inline" : "none";', "\t\t\t}", "", "\t\t\tfunction setShowHideButton(showHideButton) {", '\t\t\t\t$("hideButton").style.display = showHideButton ? "inline" : "none";', "\t\t\t}", "", "\t\t\tvar newestAtTop = false;", "", "\t\t\t/*----------------------------------------------------------------*/", "", "\t\t\tfunction LogItemContentReverser() {", "\t\t\t}", "\t\t\t", "\t\t\tLogItemContentReverser.prototype = new LogItemVisitor();", "\t\t\t", "\t\t\tLogItemContentReverser.prototype.visitGroup = function(group) {", "\t\t\t\tgroup.reverseChildren();", "\t\t\t\tthis.visitChildren(group);", "\t\t\t};", "", "\t\t\t/*----------------------------------------------------------------*/", "", "\t\t\tfunction setNewestAtTop(isNewestAtTop) {", "\t\t\t\tvar oldNewestAtTop = newestAtTop;", "\t\t\t\tvar i, iLen, j, jLen;", "\t\t\t\tnewestAtTop = Boolean(isNewestAtTop);", "\t\t\t\tif (oldNewestAtTop != newestAtTop) {", "\t\t\t\t\tvar visitor = new LogItemContentReverser();", "\t\t\t\t\trootGroup.accept(visitor);", "", "\t\t\t\t\t// Reassemble the matches array", "\t\t\t\t\tif (currentSearch) {", "\t\t\t\t\t\tvar currentMatch = currentSearch.matches[currentMatchIndex];", "\t\t\t\t\t\tvar matchIndex = 0;", "\t\t\t\t\t\tvar matches = [];", "\t\t\t\t\t\tvar actOnLogEntry = function(logEntry) {", "\t\t\t\t\t\t\tvar logEntryMatches = logEntry.getSearchMatches();", "\t\t\t\t\t\t\tfor (j = 0, jLen = logEntryMatches.length; j < jLen; j++) {", "\t\t\t\t\t\t\t\tmatches[matchIndex] = logEntryMatches[j];", "\t\t\t\t\t\t\t\tif (currentMatch && logEntryMatches[j].equals(currentMatch)) {", "\t\t\t\t\t\t\t\t\tcurrentMatchIndex = matchIndex;", "\t\t\t\t\t\t\t\t}", "\t\t\t\t\t\t\t\tmatchIndex++;", "\t\t\t\t\t\t\t}", "\t\t\t\t\t\t};", "\t\t\t\t\t\tif (newestAtTop) {", "\t\t\t\t\t\t\tfor (i = logEntries.length - 1; i >= 0; i--) {", "\t\t\t\t\t\t\t\tactOnLogEntry(logEntries[i]);", "\t\t\t\t\t\t\t}", "\t\t\t\t\t\t} else {", "\t\t\t\t\t\t\tfor (i = 0, iLen = logEntries.length; i < iLen; i++) {", "\t\t\t\t\t\t\t\tactOnLogEntry(logEntries[i]);", "\t\t\t\t\t\t\t}", "\t\t\t\t\t\t}", "\t\t\t\t\t\tcurrentSearch.matches = matches;", "\t\t\t\t\t\tif (currentMatch) {", "\t\t\t\t\t\t\tcurrentMatch.setCurrent();", "\t\t\t\t\t\t}", "\t\t\t\t\t} else if (scrollToLatest) {", "\t\t\t\t\t\tdoScrollToLatest();", "\t\t\t\t\t}", "\t\t\t\t}", '\t\t\t\t$("newestAtTop").checked = isNewestAtTop;', "\t\t\t}", "", "\t\t\tfunction toggleNewestAtTop() {", '\t\t\t\tvar isNewestAtTop = $("newestAtTop").checked;', "\t\t\t\tsetNewestAtTop(isNewestAtTop);", "\t\t\t}", "", "\t\t\tvar scrollToLatest = true;", "", "\t\t\tfunction setScrollToLatest(isScrollToLatest) {", "\t\t\t\tscrollToLatest = isScrollToLatest;", "\t\t\t\tif (scrollToLatest) {", "\t\t\t\t\tdoScrollToLatest();", "\t\t\t\t}", '\t\t\t\t$("scrollToLatest").checked = isScrollToLatest;', "\t\t\t}", "", "\t\t\tfunction toggleScrollToLatest() {", '\t\t\t\tvar isScrollToLatest = $("scrollToLatest").checked;', "\t\t\t\tsetScrollToLatest(isScrollToLatest);", "\t\t\t}", "", "\t\t\tfunction doScrollToLatest() {", "\t\t\t\tvar l = logMainContainer;", '\t\t\t\tif (typeof l.scrollTop != "undefined") {', "\t\t\t\t\tif (newestAtTop) {", "\t\t\t\t\t\tl.scrollTop = 0;", "\t\t\t\t\t} else {", "\t\t\t\t\t\tvar latestLogEntry = l.lastChild;", "\t\t\t\t\t\tif (latestLogEntry) {", "\t\t\t\t\t\t\tl.scrollTop = l.scrollHeight;", "\t\t\t\t\t\t}", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tvar closeIfOpenerCloses = true;", "", "\t\t\tfunction setCloseIfOpenerCloses(isCloseIfOpenerCloses) {", "\t\t\t\tcloseIfOpenerCloses = isCloseIfOpenerCloses;", "\t\t\t}", "", "\t\t\tvar maxMessages = null;", "", "\t\t\tfunction setMaxMessages(max) {", "\t\t\t\tmaxMessages = max;", "\t\t\t\tpruneLogEntries();", "\t\t\t}", "", "\t\t\tvar showCommandLine = false;", "", "\t\t\tfunction setShowCommandLine(isShowCommandLine) {", "\t\t\t\tshowCommandLine = isShowCommandLine;", "\t\t\t\tif (loaded) {", '\t\t\t\t\t$("commandLine").style.display = showCommandLine ? "block" : "none";', "\t\t\t\t\tsetCommandInputWidth();", "\t\t\t\t\tsetLogContainerHeight();", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction focusCommandLine() {", "\t\t\t\tif (loaded) {", '\t\t\t\t\t$("command").focus();', "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction focusSearch() {", "\t\t\t\tif (loaded) {", '\t\t\t\t\t$("searchBox").focus();', "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction getLogItems() {", "\t\t\t\tvar items = [];", "\t\t\t\tfor (var i = 0, len = logItems.length; i < len; i++) {", "\t\t\t\t\tlogItems[i].serialize(items);", "\t\t\t\t}", "\t\t\t\treturn items;", "\t\t\t}", "", "\t\t\tfunction setLogItems(items) {", "\t\t\t\tvar loggingReallyEnabled = loggingEnabled;", "\t\t\t\t// Temporarily turn logging on", "\t\t\t\tloggingEnabled = true;", "\t\t\t\tfor (var i = 0, len = items.length; i < len; i++) {", "\t\t\t\t\tswitch (items[i][0]) {", "\t\t\t\t\t\tcase LogItem.serializedItemKeys.LOG_ENTRY:", "\t\t\t\t\t\t\tlog(items[i][1], items[i][2]);", "\t\t\t\t\t\t\tbreak;", "\t\t\t\t\t\tcase LogItem.serializedItemKeys.GROUP_START:", "\t\t\t\t\t\t\tgroup(items[i][1]);", "\t\t\t\t\t\t\tbreak;", "\t\t\t\t\t\tcase LogItem.serializedItemKeys.GROUP_END:", "\t\t\t\t\t\t\tgroupEnd();", "\t\t\t\t\t\t\tbreak;", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t\tloggingEnabled = loggingReallyEnabled;", "\t\t\t}", "", "\t\t\tfunction log(logLevel, formattedMessage) {", "\t\t\t\tif (loggingEnabled) {", "\t\t\t\t\tvar logEntry = new LogEntry(logLevel, formattedMessage);", "\t\t\t\t\tlogEntries.push(logEntry);", "\t\t\t\t\tlogEntriesAndSeparators.push(logEntry);", "\t\t\t\t\tlogItems.push(logEntry);", "\t\t\t\t\tcurrentGroup.addChild(logEntry);", "\t\t\t\t\tif (loaded) {", "\t\t\t\t\t\tif (logQueuedEventsTimer !== null) {", "\t\t\t\t\t\t\tclearTimeout(logQueuedEventsTimer);", "\t\t\t\t\t\t}", "\t\t\t\t\t\tlogQueuedEventsTimer = setTimeout(renderQueuedLogItems, renderDelay);", "\t\t\t\t\t\tunrenderedLogItemsExist = true;", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction renderQueuedLogItems() {", "\t\t\t\tlogQueuedEventsTimer = null;", "\t\t\t\tvar pruned = pruneLogEntries();", "", "\t\t\t\t// Render any unrendered log entries and apply the current search to them", "\t\t\t\tvar initiallyHasMatches = currentSearch ? currentSearch.hasMatches() : false;", "\t\t\t\tfor (var i = 0, len = logItems.length; i < len; i++) {", "\t\t\t\t\tif (!logItems[i].rendered) {", "\t\t\t\t\t\tlogItems[i].render();", "\t\t\t\t\t\tlogItems[i].appendToLog();", "\t\t\t\t\t\tif (currentSearch && (logItems[i] instanceof LogEntry)) {", "\t\t\t\t\t\t\tcurrentSearch.applyTo(logItems[i]);", "\t\t\t\t\t\t}", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t\tif (currentSearch) {", "\t\t\t\t\tif (pruned) {", "\t\t\t\t\t\tif (currentSearch.hasVisibleMatches()) {", "\t\t\t\t\t\t\tif (currentMatchIndex === null) {", "\t\t\t\t\t\t\t\tsetCurrentMatchIndex(0);", "\t\t\t\t\t\t\t}", "\t\t\t\t\t\t\tdisplayMatches();", "\t\t\t\t\t\t} else {", "\t\t\t\t\t\t\tdisplayNoMatches();", "\t\t\t\t\t\t}", "\t\t\t\t\t} else if (!initiallyHasMatches && currentSearch.hasVisibleMatches()) {", "\t\t\t\t\t\tsetCurrentMatchIndex(0);", "\t\t\t\t\t\tdisplayMatches();", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t\tif (scrollToLatest) {", "\t\t\t\t\tdoScrollToLatest();", "\t\t\t\t}", "\t\t\t\tunrenderedLogItemsExist = false;", "\t\t\t}", "", "\t\t\tfunction pruneLogEntries() {", "\t\t\t\tif ((maxMessages !== null) && (logEntriesAndSeparators.length > maxMessages)) {", "\t\t\t\t\tvar numberToDelete = logEntriesAndSeparators.length - maxMessages;", "\t\t\t\t\tvar prunedLogEntries = logEntriesAndSeparators.slice(0, numberToDelete);", "\t\t\t\t\tif (currentSearch) {", "\t\t\t\t\t\tcurrentSearch.removeMatches(prunedLogEntries);", "\t\t\t\t\t}", "\t\t\t\t\tvar group;", "\t\t\t\t\tfor (var i = 0; i < numberToDelete; i++) {", "\t\t\t\t\t\tgroup = logEntriesAndSeparators[i].group;", "\t\t\t\t\t\tarray_remove(logItems, logEntriesAndSeparators[i]);", "\t\t\t\t\t\tarray_remove(logEntries, logEntriesAndSeparators[i]);", "\t\t\t\t\t\tlogEntriesAndSeparators[i].remove(true, true);", "\t\t\t\t\t\tif (group.children.length === 0 && group !== currentGroup && group !== rootGroup) {", "\t\t\t\t\t\t\tarray_remove(logItems, group);", "\t\t\t\t\t\t\tgroup.remove(true, true);", "\t\t\t\t\t\t}", "\t\t\t\t\t}", "\t\t\t\t\tlogEntriesAndSeparators = array_removeFromStart(logEntriesAndSeparators, numberToDelete);", "\t\t\t\t\treturn true;", "\t\t\t\t}", "\t\t\t\treturn false;", "\t\t\t}", "", "\t\t\tfunction group(name, startExpanded) {", "\t\t\t\tif (loggingEnabled) {", '\t\t\t\t\tinitiallyExpanded = (typeof startExpanded === "undefined") ? true : Boolean(startExpanded);', "\t\t\t\t\tvar newGroup = new Group(name, false, initiallyExpanded);", "\t\t\t\t\tcurrentGroup.addChild(newGroup);", "\t\t\t\t\tcurrentGroup = newGroup;", "\t\t\t\t\tlogItems.push(newGroup);", "\t\t\t\t\tif (loaded) {", "\t\t\t\t\t\tif (logQueuedEventsTimer !== null) {", "\t\t\t\t\t\t\tclearTimeout(logQueuedEventsTimer);", "\t\t\t\t\t\t}", "\t\t\t\t\t\tlogQueuedEventsTimer = setTimeout(renderQueuedLogItems, renderDelay);", "\t\t\t\t\t\tunrenderedLogItemsExist = true;", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction groupEnd() {", "\t\t\t\tcurrentGroup = (currentGroup === rootGroup) ? rootGroup : currentGroup.group;", "\t\t\t}", "", "\t\t\tfunction mainPageReloaded() {", "\t\t\t\tcurrentGroup = rootGroup;", "\t\t\t\tvar separator = new Separator();", "\t\t\t\tlogEntriesAndSeparators.push(separator);", "\t\t\t\tlogItems.push(separator);", "\t\t\t\tcurrentGroup.addChild(separator);", "\t\t\t}", "", "\t\t\tfunction closeWindow() {", "\t\t\t\tif (appender && mainWindowExists()) {", "\t\t\t\t\tappender.close(true);", "\t\t\t\t} else {", "\t\t\t\t\twindow.close();", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction hide() {", "\t\t\t\tif (appender && mainWindowExists()) {", "\t\t\t\t\tappender.hide();", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tvar mainWindow = window;", '\t\t\tvar windowId = "log4javascriptConsoleWindow_" + new Date().getTime() + "_" + ("" + Math.random()).substr(2);', "", "\t\t\tfunction setMainWindow(win) {", "\t\t\t\tmainWindow = win;", "\t\t\t\tmainWindow[windowId] = window;", "\t\t\t\t// If this is a pop-up, poll the opener to see if it's closed", "\t\t\t\tif (opener && closeIfOpenerCloses) {", "\t\t\t\t\tpollOpener();", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction pollOpener() {", "\t\t\t\tif (closeIfOpenerCloses) {", "\t\t\t\t\tif (mainWindowExists()) {", "\t\t\t\t\t\tsetTimeout(pollOpener, 500);", "\t\t\t\t\t} else {", "\t\t\t\t\t\tcloseWindow();", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction mainWindowExists() {", "\t\t\t\ttry {", "\t\t\t\t\treturn (mainWindow && !mainWindow.closed &&", "\t\t\t\t\t\tmainWindow[windowId] == window);", "\t\t\t\t} catch (ex) {}", "\t\t\t\treturn false;", "\t\t\t}", "", '\t\t\tvar logLevels = ["TRACE", "DEBUG", "INFO", "WARN", "ERROR", "FATAL"];', "", "\t\t\tfunction getCheckBox(logLevel) {", '\t\t\t\treturn $("switch_" + logLevel);', "\t\t\t}", "", "\t\t\tfunction getIeWrappedLogContainer() {", '\t\t\t\treturn $("log_wrapped");', "\t\t\t}", "", "\t\t\tfunction getIeUnwrappedLogContainer() {", '\t\t\t\treturn $("log_unwrapped");', "\t\t\t}", "", "\t\t\tfunction applyFilters() {", "\t\t\t\tfor (var i = 0; i < logLevels.length; i++) {", "\t\t\t\t\tif (getCheckBox(logLevels[i]).checked) {", "\t\t\t\t\t\taddClass(logMainContainer, logLevels[i]);", "\t\t\t\t\t} else {", "\t\t\t\t\t\tremoveClass(logMainContainer, logLevels[i]);", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t\tupdateSearchFromFilters();", "\t\t\t}", "", "\t\t\tfunction toggleAllLevels() {", '\t\t\t\tvar turnOn = $("switch_ALL").checked;', "\t\t\t\tfor (var i = 0; i < logLevels.length; i++) {", "\t\t\t\t\tgetCheckBox(logLevels[i]).checked = turnOn;", "\t\t\t\t\tif (turnOn) {", "\t\t\t\t\t\taddClass(logMainContainer, logLevels[i]);", "\t\t\t\t\t} else {", "\t\t\t\t\t\tremoveClass(logMainContainer, logLevels[i]);", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction checkAllLevels() {", "\t\t\t\tfor (var i = 0; i < logLevels.length; i++) {", "\t\t\t\t\tif (!getCheckBox(logLevels[i]).checked) {", '\t\t\t\t\t\tgetCheckBox("ALL").checked = false;', "\t\t\t\t\t\treturn;", "\t\t\t\t\t}", "\t\t\t\t}", '\t\t\t\tgetCheckBox("ALL").checked = true;', "\t\t\t}", "", "\t\t\tfunction clearLog() {", "\t\t\t\trootGroup.clear();", "\t\t\t\tcurrentGroup = rootGroup;", "\t\t\t\tlogEntries = [];", "\t\t\t\tlogItems = [];", "\t\t\t\tlogEntriesAndSeparators = [];", " \t\t\t\tdoSearch();", "\t\t\t}", "", "\t\t\tfunction toggleWrap() {", '\t\t\t\tvar enable = $("wrap").checked;', "\t\t\t\tif (enable) {", '\t\t\t\t\taddClass(logMainContainer, "wrap");', "\t\t\t\t} else {", '\t\t\t\t\tremoveClass(logMainContainer, "wrap");', "\t\t\t\t}", "\t\t\t\trefreshCurrentMatch();", "\t\t\t}", "", "\t\t\t/* ------------------------------------------------------------------- */", "", "\t\t\t// Search", "", "\t\t\tvar searchTimer = null;", "", "\t\t\tfunction scheduleSearch() {", "\t\t\t\ttry {", "\t\t\t\t\tclearTimeout(searchTimer);", "\t\t\t\t} catch (ex) {", "\t\t\t\t\t// Do nothing", "\t\t\t\t}", "\t\t\t\tsearchTimer = setTimeout(doSearch, 500);", "\t\t\t}", "", "\t\t\tfunction Search(searchTerm, isRegex, searchRegex, isCaseSensitive) {", "\t\t\t\tthis.searchTerm = searchTerm;", "\t\t\t\tthis.isRegex = isRegex;", "\t\t\t\tthis.searchRegex = searchRegex;", "\t\t\t\tthis.isCaseSensitive = isCaseSensitive;", "\t\t\t\tthis.matches = [];", "\t\t\t}", "", "\t\t\tSearch.prototype = {", "\t\t\t\thasMatches: function() {", "\t\t\t\t\treturn this.matches.length > 0;", "\t\t\t\t},", "", "\t\t\t\thasVisibleMatches: function() {", "\t\t\t\t\tif (this.hasMatches()) {", "\t\t\t\t\t\tfor (var i = 0; i < this.matches.length; i++) {", "\t\t\t\t\t\t\tif (this.matches[i].isVisible()) {", "\t\t\t\t\t\t\t\treturn true;", "\t\t\t\t\t\t\t}", "\t\t\t\t\t\t}", "\t\t\t\t\t}", "\t\t\t\t\treturn false;", "\t\t\t\t},", "", "\t\t\t\tmatch: function(logEntry) {", "\t\t\t\t\tvar entryText = String(logEntry.formattedMessage);", "\t\t\t\t\tvar matchesSearch = false;", "\t\t\t\t\tif (this.isRegex) {", "\t\t\t\t\t\tmatchesSearch = this.searchRegex.test(entryText);", "\t\t\t\t\t} else if (this.isCaseSensitive) {", "\t\t\t\t\t\tmatchesSearch = (entryText.indexOf(this.searchTerm) > -1);", "\t\t\t\t\t} else {", "\t\t\t\t\t\tmatchesSearch = (entryText.toLowerCase().indexOf(this.searchTerm.toLowerCase()) > -1);", "\t\t\t\t\t}", "\t\t\t\t\treturn matchesSearch;", "\t\t\t\t},", "", "\t\t\t\tgetNextVisibleMatchIndex: function() {", "\t\t\t\t\tfor (var i = currentMatchIndex + 1; i < this.matches.length; i++) {", "\t\t\t\t\t\tif (this.matches[i].isVisible()) {", "\t\t\t\t\t\t\treturn i;", "\t\t\t\t\t\t}", "\t\t\t\t\t}", "\t\t\t\t\t// Start again from the first match", "\t\t\t\t\tfor (i = 0; i <= currentMatchIndex; i++) {", "\t\t\t\t\t\tif (this.matches[i].isVisible()) {", "\t\t\t\t\t\t\treturn i;", "\t\t\t\t\t\t}", "\t\t\t\t\t}", "\t\t\t\t\treturn -1;", "\t\t\t\t},", "", "\t\t\t\tgetPreviousVisibleMatchIndex: function() {", "\t\t\t\t\tfor (var i = currentMatchIndex - 1; i >= 0; i--) {", "\t\t\t\t\t\tif (this.matches[i].isVisible()) {", "\t\t\t\t\t\t\treturn i;", "\t\t\t\t\t\t}", "\t\t\t\t\t}", "\t\t\t\t\t// Start again from the last match", "\t\t\t\t\tfor (var i = this.matches.length - 1; i >= currentMatchIndex; i--) {", "\t\t\t\t\t\tif (this.matches[i].isVisible()) {", "\t\t\t\t\t\t\treturn i;", "\t\t\t\t\t\t}", "\t\t\t\t\t}", "\t\t\t\t\treturn -1;", "\t\t\t\t},", "", "\t\t\t\tapplyTo: function(logEntry) {", "\t\t\t\t\tvar doesMatch = this.match(logEntry);", "\t\t\t\t\tif (doesMatch) {", "\t\t\t\t\t\tlogEntry.group.expand();", "\t\t\t\t\t\tlogEntry.setSearchMatch(true);", "\t\t\t\t\t\tvar logEntryContent;", "\t\t\t\t\t\tvar wrappedLogEntryContent;", '\t\t\t\t\t\tvar searchTermReplacementStartTag = "<span class=\\"searchterm\\">";', '\t\t\t\t\t\tvar searchTermReplacementEndTag = "<" + "/span>";', '\t\t\t\t\t\tvar preTagName = isIe ? "pre" : "span";', '\t\t\t\t\t\tvar preStartTag = "<" + preTagName + " class=\\"pre\\">";', '\t\t\t\t\t\tvar preEndTag = "<" + "/" + preTagName + ">";', "\t\t\t\t\t\tvar startIndex = 0;", "\t\t\t\t\t\tvar searchIndex, matchedText, textBeforeMatch;", "\t\t\t\t\t\tif (this.isRegex) {", '\t\t\t\t\t\t\tvar flags = this.isCaseSensitive ? "g" : "gi";', '\t\t\t\t\t\t\tvar capturingRegex = new RegExp("(" + this.searchRegex.source + ")", flags);', "", "\t\t\t\t\t\t\t// Replace the search term with temporary tokens for the start and end tags", '\t\t\t\t\t\t\tvar rnd = ("" + Math.random()).substr(2);', '\t\t\t\t\t\t\tvar startToken = "%%s" + rnd + "%%";', '\t\t\t\t\t\t\tvar endToken = "%%e" + rnd + "%%";', '\t\t\t\t\t\t\tlogEntryContent = logEntry.formattedMessage.replace(capturingRegex, startToken + "$1" + endToken);', "", "\t\t\t\t\t\t\t// Escape the HTML to get rid of angle brackets", "\t\t\t\t\t\t\tlogEntryContent = escapeHtml(logEntryContent);", "", "\t\t\t\t\t\t\t// Substitute the proper HTML back in for the search match", "\t\t\t\t\t\t\tvar result;", "\t\t\t\t\t\t\tvar searchString = logEntryContent;", '\t\t\t\t\t\t\tlogEntryContent = "";', '\t\t\t\t\t\t\twrappedLogEntryContent = "";', "\t\t\t\t\t\t\twhile ((searchIndex = searchString.indexOf(startToken, startIndex)) > -1) {", "\t\t\t\t\t\t\t\tvar endTokenIndex = searchString.indexOf(endToken, searchIndex);", "\t\t\t\t\t\t\t\tmatchedText = searchString.substring(searchIndex + startToken.length, endTokenIndex);", "\t\t\t\t\t\t\t\ttextBeforeMatch = searchString.substring(startIndex, searchIndex);", "\t\t\t\t\t\t\t\tlogEntryContent += preStartTag + textBeforeMatch + preEndTag;", "\t\t\t\t\t\t\t\tlogEntryContent += searchTermReplacementStartTag + preStartTag + matchedText +", "\t\t\t\t\t\t\t\t\tpreEndTag + searchTermReplacementEndTag;", "\t\t\t\t\t\t\t\tif (isIe) {", "\t\t\t\t\t\t\t\t\twrappedLogEntryContent += textBeforeMatch + searchTermReplacementStartTag +", "\t\t\t\t\t\t\t\t\t\tmatchedText + searchTermReplacementEndTag;", "\t\t\t\t\t\t\t\t}", "\t\t\t\t\t\t\t\tstartIndex = endTokenIndex + endToken.length;", "\t\t\t\t\t\t\t}", "\t\t\t\t\t\t\tlogEntryContent += preStartTag + searchString.substr(startIndex) + preEndTag;", "\t\t\t\t\t\t\tif (isIe) {", "\t\t\t\t\t\t\t\twrappedLogEntryContent += searchString.substr(startIndex);", "\t\t\t\t\t\t\t}", "\t\t\t\t\t\t} else {", '\t\t\t\t\t\t\tlogEntryContent = "";', '\t\t\t\t\t\t\twrappedLogEntryContent = "";', "\t\t\t\t\t\t\tvar searchTermReplacementLength = searchTermReplacementStartTag.length +", "\t\t\t\t\t\t\t\tthis.searchTerm.length + searchTermReplacementEndTag.length;", "\t\t\t\t\t\t\tvar searchTermLength = this.searchTerm.length;", "\t\t\t\t\t\t\tvar searchTermLowerCase = this.searchTerm.toLowerCase();", "\t\t\t\t\t\t\tvar logTextLowerCase = logEntry.formattedMessage.toLowerCase();", "\t\t\t\t\t\t\twhile ((searchIndex = logTextLowerCase.indexOf(searchTermLowerCase, startIndex)) > -1) {", "\t\t\t\t\t\t\t\tmatchedText = escapeHtml(logEntry.formattedMessage.substr(searchIndex, this.searchTerm.length));", "\t\t\t\t\t\t\t\ttextBeforeMatch = escapeHtml(logEntry.formattedMessage.substring(startIndex, searchIndex));", "\t\t\t\t\t\t\t\tvar searchTermReplacement = searchTermReplacementStartTag +", "\t\t\t\t\t\t\t\t\tpreStartTag + matchedText + preEndTag + searchTermReplacementEndTag;", "\t\t\t\t\t\t\t\tlogEntryContent += preStartTag + textBeforeMatch + preEndTag + searchTermReplacement;", "\t\t\t\t\t\t\t\tif (isIe) {", "\t\t\t\t\t\t\t\t\twrappedLogEntryContent += textBeforeMatch + searchTermReplacementStartTag +", "\t\t\t\t\t\t\t\t\t\tmatchedText + searchTermReplacementEndTag;", "\t\t\t\t\t\t\t\t}", "\t\t\t\t\t\t\t\tstartIndex = searchIndex + searchTermLength;", "\t\t\t\t\t\t\t}", "\t\t\t\t\t\t\tvar textAfterLastMatch = escapeHtml(logEntry.formattedMessage.substr(startIndex));", "\t\t\t\t\t\t\tlogEntryContent += preStartTag + textAfterLastMatch + preEndTag;", "\t\t\t\t\t\t\tif (isIe) {", "\t\t\t\t\t\t\t\twrappedLogEntryContent += textAfterLastMatch;", "\t\t\t\t\t\t\t}", "\t\t\t\t\t\t}", "\t\t\t\t\t\tlogEntry.setContent(logEntryContent, wrappedLogEntryContent);", "\t\t\t\t\t\tvar logEntryMatches = logEntry.getSearchMatches();", "\t\t\t\t\t\tthis.matches = this.matches.concat(logEntryMatches);", "\t\t\t\t\t} else {", "\t\t\t\t\t\tlogEntry.setSearchMatch(false);", "\t\t\t\t\t\tlogEntry.setContent(logEntry.formattedMessage, logEntry.formattedMessage);", "\t\t\t\t\t}", "\t\t\t\t\treturn doesMatch;", "\t\t\t\t},", "", "\t\t\t\tremoveMatches: function(logEntries) {", "\t\t\t\t\tvar matchesToRemoveCount = 0;", "\t\t\t\t\tvar currentMatchRemoved = false;", "\t\t\t\t\tvar matchesToRemove = [];", "\t\t\t\t\tvar i, iLen, j, jLen;", "", "\t\t\t\t\t// Establish the list of matches to be removed", "\t\t\t\t\tfor (i = 0, iLen = this.matches.length; i < iLen; i++) {", "\t\t\t\t\t\tfor (j = 0, jLen = logEntries.length; j < jLen; j++) {", "\t\t\t\t\t\t\tif (this.matches[i].belongsTo(logEntries[j])) {", "\t\t\t\t\t\t\t\tmatchesToRemove.push(this.matches[i]);", "\t\t\t\t\t\t\t\tif (i === currentMatchIndex) {", "\t\t\t\t\t\t\t\t\tcurrentMatchRemoved = true;", "\t\t\t\t\t\t\t\t}", "\t\t\t\t\t\t\t}", "\t\t\t\t\t\t}", "\t\t\t\t\t}", "", "\t\t\t\t\t// Set the new current match index if the current match has been deleted", "\t\t\t\t\t// This will be the first match that appears after the first log entry being", "\t\t\t\t\t// deleted, if one exists; otherwise, it's the first match overall", "\t\t\t\t\tvar newMatch = currentMatchRemoved ? null : this.matches[currentMatchIndex];", "\t\t\t\t\tif (currentMatchRemoved) {", "\t\t\t\t\t\tfor (i = currentMatchIndex, iLen = this.matches.length; i < iLen; i++) {", "\t\t\t\t\t\t\tif (this.matches[i].isVisible() && !array_contains(matchesToRemove, this.matches[i])) {", "\t\t\t\t\t\t\t\tnewMatch = this.matches[i];", "\t\t\t\t\t\t\t\tbreak;", "\t\t\t\t\t\t\t}", "\t\t\t\t\t\t}", "\t\t\t\t\t}", "", "\t\t\t\t\t// Remove the matches", "\t\t\t\t\tfor (i = 0, iLen = matchesToRemove.length; i < iLen; i++) {", "\t\t\t\t\t\tarray_remove(this.matches, matchesToRemove[i]);", "\t\t\t\t\t\tmatchesToRemove[i].remove();", "\t\t\t\t\t}", "", "\t\t\t\t\t// Set the new match, if one exists", "\t\t\t\t\tif (this.hasVisibleMatches()) {", "\t\t\t\t\t\tif (newMatch === null) {", "\t\t\t\t\t\t\tsetCurrentMatchIndex(0);", "\t\t\t\t\t\t} else {", "\t\t\t\t\t\t\t// Get the index of the new match", "\t\t\t\t\t\t\tvar newMatchIndex = 0;", "\t\t\t\t\t\t\tfor (i = 0, iLen = this.matches.length; i < iLen; i++) {", "\t\t\t\t\t\t\t\tif (newMatch === this.matches[i]) {", "\t\t\t\t\t\t\t\t\tnewMatchIndex = i;", "\t\t\t\t\t\t\t\t\tbreak;", "\t\t\t\t\t\t\t\t}", "\t\t\t\t\t\t\t}", "\t\t\t\t\t\t\tsetCurrentMatchIndex(newMatchIndex);", "\t\t\t\t\t\t}", "\t\t\t\t\t} else {", "\t\t\t\t\t\tcurrentMatchIndex = null;", "\t\t\t\t\t\tdisplayNoMatches();", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t};", "", "\t\t\tfunction getPageOffsetTop(el, container) {", "\t\t\t\tvar currentEl = el;", "\t\t\t\tvar y = 0;", "\t\t\t\twhile (currentEl && currentEl != container) {", "\t\t\t\t\ty += currentEl.offsetTop;", "\t\t\t\t\tcurrentEl = currentEl.offsetParent;", "\t\t\t\t}", "\t\t\t\treturn y;", "\t\t\t}", "", "\t\t\tfunction scrollIntoView(el) {", "\t\t\t\tvar logContainer = logMainContainer;", "\t\t\t\t// Check if the whole width of the element is visible and centre if not", '\t\t\t\tif (!$("wrap").checked) {', "\t\t\t\t\tvar logContainerLeft = logContainer.scrollLeft;", "\t\t\t\t\tvar logContainerRight = logContainerLeft  + logContainer.offsetWidth;", "\t\t\t\t\tvar elLeft = el.offsetLeft;", "\t\t\t\t\tvar elRight = elLeft + el.offsetWidth;", "\t\t\t\t\tif (elLeft < logContainerLeft || elRight > logContainerRight) {", "\t\t\t\t\t\tlogContainer.scrollLeft = elLeft - (logContainer.offsetWidth - el.offsetWidth) / 2;", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t\t// Check if the whole height of the element is visible and centre if not", "\t\t\t\tvar logContainerTop = logContainer.scrollTop;", "\t\t\t\tvar logContainerBottom = logContainerTop  + logContainer.offsetHeight;", "\t\t\t\tvar elTop = getPageOffsetTop(el) - getToolBarsHeight();", "\t\t\t\tvar elBottom = elTop + el.offsetHeight;", "\t\t\t\tif (elTop < logContainerTop || elBottom > logContainerBottom) {", "\t\t\t\t\tlogContainer.scrollTop = elTop - (logContainer.offsetHeight - el.offsetHeight) / 2;", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction Match(logEntryLevel, spanInMainDiv, spanInUnwrappedPre, spanInWrappedDiv) {", "\t\t\t\tthis.logEntryLevel = logEntryLevel;", "\t\t\t\tthis.spanInMainDiv = spanInMainDiv;", "\t\t\t\tif (isIe) {", "\t\t\t\t\tthis.spanInUnwrappedPre = spanInUnwrappedPre;", "\t\t\t\t\tthis.spanInWrappedDiv = spanInWrappedDiv;", "\t\t\t\t}", "\t\t\t\tthis.mainSpan = isIe ? spanInUnwrappedPre : spanInMainDiv;", "\t\t\t}", "", "\t\t\tMatch.prototype = {", "\t\t\t\tequals: function(match) {", "\t\t\t\t\treturn this.mainSpan === match.mainSpan;", "\t\t\t\t},", "", "\t\t\t\tsetCurrent: function() {", "\t\t\t\t\tif (isIe) {", '\t\t\t\t\t\taddClass(this.spanInUnwrappedPre, "currentmatch");', '\t\t\t\t\t\taddClass(this.spanInWrappedDiv, "currentmatch");', "\t\t\t\t\t\t// Scroll the visible one into view", '\t\t\t\t\t\tvar elementToScroll = $("wrap").checked ? this.spanInWrappedDiv : this.spanInUnwrappedPre;', "\t\t\t\t\t\tscrollIntoView(elementToScroll);", "\t\t\t\t\t} else {", '\t\t\t\t\t\taddClass(this.spanInMainDiv, "currentmatch");', "\t\t\t\t\t\tscrollIntoView(this.spanInMainDiv);", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\tbelongsTo: function(logEntry) {", "\t\t\t\t\tif (isIe) {", "\t\t\t\t\t\treturn isDescendant(this.spanInUnwrappedPre, logEntry.unwrappedPre);", "\t\t\t\t\t} else {", "\t\t\t\t\t\treturn isDescendant(this.spanInMainDiv, logEntry.mainDiv);", "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\tsetNotCurrent: function() {", "\t\t\t\t\tif (isIe) {", '\t\t\t\t\t\tremoveClass(this.spanInUnwrappedPre, "currentmatch");', '\t\t\t\t\t\tremoveClass(this.spanInWrappedDiv, "currentmatch");', "\t\t\t\t\t} else {", '\t\t\t\t\t\tremoveClass(this.spanInMainDiv, "currentmatch");', "\t\t\t\t\t}", "\t\t\t\t},", "", "\t\t\t\tisOrphan: function() {", "\t\t\t\t\treturn isOrphan(this.mainSpan);", "\t\t\t\t},", "", "\t\t\t\tisVisible: function() {", "\t\t\t\t\treturn getCheckBox(this.logEntryLevel).checked;", "\t\t\t\t},", "", "\t\t\t\tremove: function() {", "\t\t\t\t\tif (isIe) {", "\t\t\t\t\t\tthis.spanInUnwrappedPre = null;", "\t\t\t\t\t\tthis.spanInWrappedDiv = null;", "\t\t\t\t\t} else {", "\t\t\t\t\t\tthis.spanInMainDiv = null;", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t};", "", "\t\t\tvar currentSearch = null;", "\t\t\tvar currentMatchIndex = null;", "", "\t\t\tfunction doSearch() {", '\t\t\t\tvar searchBox = $("searchBox");', "\t\t\t\tvar searchTerm = searchBox.value;", '\t\t\t\tvar isRegex = $("searchRegex").checked;', '\t\t\t\tvar isCaseSensitive = $("searchCaseSensitive").checked;', "\t\t\t\tvar i;", "", '\t\t\t\tif (searchTerm === "") {', '\t\t\t\t\t$("searchReset").disabled = true;', '\t\t\t\t\t$("searchNav").style.display = "none";', '\t\t\t\t\tremoveClass(document.body, "searching");', '\t\t\t\t\tremoveClass(searchBox, "hasmatches");', '\t\t\t\t\tremoveClass(searchBox, "nomatches");', "\t\t\t\t\tfor (i = 0; i < logEntries.length; i++) {", "\t\t\t\t\t\tlogEntries[i].clearSearch();", "\t\t\t\t\t\tlogEntries[i].setContent(logEntries[i].formattedMessage, logEntries[i].formattedMessage);", "\t\t\t\t\t}", "\t\t\t\t\tcurrentSearch = null;", "\t\t\t\t\tsetLogContainerHeight();", "\t\t\t\t} else {", '\t\t\t\t\t$("searchReset").disabled = false;', '\t\t\t\t\t$("searchNav").style.display = "block";', "\t\t\t\t\tvar searchRegex;", "\t\t\t\t\tvar regexValid;", "\t\t\t\t\tif (isRegex) {", "\t\t\t\t\t\ttry {", '\t\t\t\t\t\t\tsearchRegex = isCaseSensitive ? new RegExp(searchTerm, "g") : new RegExp(searchTerm, "gi");', "\t\t\t\t\t\t\tregexValid = true;", '\t\t\t\t\t\t\treplaceClass(searchBox, "validregex", "invalidregex");', '\t\t\t\t\t\t\tsearchBox.title = "Valid regex";', "\t\t\t\t\t\t} catch (ex) {", "\t\t\t\t\t\t\tregexValid = false;", '\t\t\t\t\t\t\treplaceClass(searchBox, "invalidregex", "validregex");', '\t\t\t\t\t\t\tsearchBox.title = "Invalid regex: " + (ex.message ? ex.message : (ex.description ? ex.description : "unknown error"));', "\t\t\t\t\t\t\treturn;", "\t\t\t\t\t\t}", "\t\t\t\t\t} else {", '\t\t\t\t\t\tsearchBox.title = "";', '\t\t\t\t\t\tremoveClass(searchBox, "validregex");', '\t\t\t\t\t\tremoveClass(searchBox, "invalidregex");', "\t\t\t\t\t}", '\t\t\t\t\taddClass(document.body, "searching");', "\t\t\t\t\tcurrentSearch = new Search(searchTerm, isRegex, searchRegex, isCaseSensitive);", "\t\t\t\t\tfor (i = 0; i < logEntries.length; i++) {", "\t\t\t\t\t\tcurrentSearch.applyTo(logEntries[i]);", "\t\t\t\t\t}", "\t\t\t\t\tsetLogContainerHeight();", "", "\t\t\t\t\t// Highlight the first search match", "\t\t\t\t\tif (currentSearch.hasVisibleMatches()) {", "\t\t\t\t\t\tsetCurrentMatchIndex(0);", "\t\t\t\t\t\tdisplayMatches();", "\t\t\t\t\t} else {", "\t\t\t\t\t\tdisplayNoMatches();", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction updateSearchFromFilters() {", "\t\t\t\tif (currentSearch) {", "\t\t\t\t\tif (currentSearch.hasMatches()) {", "\t\t\t\t\t\tif (currentMatchIndex === null) {", "\t\t\t\t\t\t\tcurrentMatchIndex = 0;", "\t\t\t\t\t\t}", "\t\t\t\t\t\tvar currentMatch = currentSearch.matches[currentMatchIndex];", "\t\t\t\t\t\tif (currentMatch.isVisible()) {", "\t\t\t\t\t\t\tdisplayMatches();", "\t\t\t\t\t\t\tsetCurrentMatchIndex(currentMatchIndex);", "\t\t\t\t\t\t} else {", "\t\t\t\t\t\t\tcurrentMatch.setNotCurrent();", "\t\t\t\t\t\t\t// Find the next visible match, if one exists", "\t\t\t\t\t\t\tvar nextVisibleMatchIndex = currentSearch.getNextVisibleMatchIndex();", "\t\t\t\t\t\t\tif (nextVisibleMatchIndex > -1) {", "\t\t\t\t\t\t\t\tsetCurrentMatchIndex(nextVisibleMatchIndex);", "\t\t\t\t\t\t\t\tdisplayMatches();", "\t\t\t\t\t\t\t} else {", "\t\t\t\t\t\t\t\tdisplayNoMatches();", "\t\t\t\t\t\t\t}", "\t\t\t\t\t\t}", "\t\t\t\t\t} else {", "\t\t\t\t\t\tdisplayNoMatches();", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction refreshCurrentMatch() {", "\t\t\t\tif (currentSearch && currentSearch.hasVisibleMatches()) {", "\t\t\t\t\tsetCurrentMatchIndex(currentMatchIndex);", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction displayMatches() {", '\t\t\t\treplaceClass($("searchBox"), "hasmatches", "nomatches");', '\t\t\t\t$("searchBox").title = "" + currentSearch.matches.length + " matches found";', '\t\t\t\t$("searchNav").style.display = "block";', "\t\t\t\tsetLogContainerHeight();", "\t\t\t}", "", "\t\t\tfunction displayNoMatches() {", '\t\t\t\treplaceClass($("searchBox"), "nomatches", "hasmatches");', '\t\t\t\t$("searchBox").title = "No matches found";', '\t\t\t\t$("searchNav").style.display = "none";', "\t\t\t\tsetLogContainerHeight();", "\t\t\t}", "", "\t\t\tfunction toggleSearchEnabled(enable) {", '\t\t\t\tenable = (typeof enable == "undefined") ? !$("searchDisable").checked : enable;', '\t\t\t\t$("searchBox").disabled = !enable;', '\t\t\t\t$("searchReset").disabled = !enable;', '\t\t\t\t$("searchRegex").disabled = !enable;', '\t\t\t\t$("searchNext").disabled = !enable;', '\t\t\t\t$("searchPrevious").disabled = !enable;', '\t\t\t\t$("searchCaseSensitive").disabled = !enable;', '\t\t\t\t$("searchNav").style.display = (enable && ($("searchBox").value !== "") &&', "\t\t\t\t\t\tcurrentSearch && currentSearch.hasVisibleMatches()) ?", '\t\t\t\t\t"block" : "none";', "\t\t\t\tif (enable) {", '\t\t\t\t\tremoveClass($("search"), "greyedout");', '\t\t\t\t\taddClass(document.body, "searching");', '\t\t\t\t\tif ($("searchHighlight").checked) {', '\t\t\t\t\t\taddClass(logMainContainer, "searchhighlight");', "\t\t\t\t\t} else {", '\t\t\t\t\t\tremoveClass(logMainContainer, "searchhighlight");', "\t\t\t\t\t}", '\t\t\t\t\tif ($("searchFilter").checked) {', '\t\t\t\t\t\taddClass(logMainContainer, "searchfilter");', "\t\t\t\t\t} else {", '\t\t\t\t\t\tremoveClass(logMainContainer, "searchfilter");', "\t\t\t\t\t}", '\t\t\t\t\t$("searchDisable").checked = !enable;', "\t\t\t\t} else {", '\t\t\t\t\taddClass($("search"), "greyedout");', '\t\t\t\t\tremoveClass(document.body, "searching");', '\t\t\t\t\tremoveClass(logMainContainer, "searchhighlight");', '\t\t\t\t\tremoveClass(logMainContainer, "searchfilter");', "\t\t\t\t}", "\t\t\t\tsetLogContainerHeight();", "\t\t\t}", "", "\t\t\tfunction toggleSearchFilter() {", '\t\t\t\tvar enable = $("searchFilter").checked;', "\t\t\t\tif (enable) {", '\t\t\t\t\taddClass(logMainContainer, "searchfilter");', "\t\t\t\t} else {", '\t\t\t\t\tremoveClass(logMainContainer, "searchfilter");', "\t\t\t\t}", "\t\t\t\trefreshCurrentMatch();", "\t\t\t}", "", "\t\t\tfunction toggleSearchHighlight() {", '\t\t\t\tvar enable = $("searchHighlight").checked;', "\t\t\t\tif (enable) {", '\t\t\t\t\taddClass(logMainContainer, "searchhighlight");', "\t\t\t\t} else {", '\t\t\t\t\tremoveClass(logMainContainer, "searchhighlight");', "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction clearSearch() {", '\t\t\t\t$("searchBox").value = "";', "\t\t\t\tdoSearch();", "\t\t\t}", "", "\t\t\tfunction searchNext() {", "\t\t\t\tif (currentSearch !== null && currentMatchIndex !== null) {", "\t\t\t\t\tcurrentSearch.matches[currentMatchIndex].setNotCurrent();", "\t\t\t\t\tvar nextMatchIndex = currentSearch.getNextVisibleMatchIndex();", '\t\t\t\t\tif (nextMatchIndex > currentMatchIndex || confirm("Reached the end of the page. Start from the top?")) {', "\t\t\t\t\t\tsetCurrentMatchIndex(nextMatchIndex);", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction searchPrevious() {", "\t\t\t\tif (currentSearch !== null && currentMatchIndex !== null) {", "\t\t\t\t\tcurrentSearch.matches[currentMatchIndex].setNotCurrent();", "\t\t\t\t\tvar previousMatchIndex = currentSearch.getPreviousVisibleMatchIndex();", '\t\t\t\t\tif (previousMatchIndex < currentMatchIndex || confirm("Reached the start of the page. Continue from the bottom?")) {', "\t\t\t\t\t\tsetCurrentMatchIndex(previousMatchIndex);", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction setCurrentMatchIndex(index) {", "\t\t\t\tcurrentMatchIndex = index;", "\t\t\t\tcurrentSearch.matches[currentMatchIndex].setCurrent();", "\t\t\t}", "", "\t\t\t/* ------------------------------------------------------------------------- */", "", "\t\t\t// CSS Utilities", "", "\t\t\tfunction addClass(el, cssClass) {", "\t\t\t\tif (!hasClass(el, cssClass)) {", "\t\t\t\t\tif (el.className) {", '\t\t\t\t\t\tel.className += " " + cssClass;', "\t\t\t\t\t} else {", "\t\t\t\t\t\tel.className = cssClass;", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction hasClass(el, cssClass) {", "\t\t\t\tif (el.className) {", '\t\t\t\t\tvar classNames = el.className.split(" ");', "\t\t\t\t\treturn array_contains(classNames, cssClass);", "\t\t\t\t}", "\t\t\t\treturn false;", "\t\t\t}", "", "\t\t\tfunction removeClass(el, cssClass) {", "\t\t\t\tif (hasClass(el, cssClass)) {", "\t\t\t\t\t// Rebuild the className property", '\t\t\t\t\tvar existingClasses = el.className.split(" ");', "\t\t\t\t\tvar newClasses = [];", "\t\t\t\t\tfor (var i = 0, len = existingClasses.length; i < len; i++) {", "\t\t\t\t\t\tif (existingClasses[i] != cssClass) {", "\t\t\t\t\t\t\tnewClasses[newClasses.length] = existingClasses[i];", "\t\t\t\t\t\t}", "\t\t\t\t\t}", '\t\t\t\t\tel.className = newClasses.join(" ");', "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction replaceClass(el, newCssClass, oldCssClass) {", "\t\t\t\tremoveClass(el, oldCssClass);", "\t\t\t\taddClass(el, newCssClass);", "\t\t\t}", "", "\t\t\t/* ------------------------------------------------------------------------- */", "", "\t\t\t// Other utility functions", "", "\t\t\tfunction getElementsByClass(el, cssClass, tagName) {", "\t\t\t\tvar elements = el.getElementsByTagName(tagName);", "\t\t\t\tvar matches = [];", "\t\t\t\tfor (var i = 0, len = elements.length; i < len; i++) {", "\t\t\t\t\tif (hasClass(elements[i], cssClass)) {", "\t\t\t\t\t\tmatches.push(elements[i]);", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t\treturn matches;", "\t\t\t}", "", "\t\t\t// Syntax borrowed from Prototype library", "\t\t\tfunction $(id) {", "\t\t\t\treturn document.getElementById(id);", "\t\t\t}", "", "\t\t\tfunction isDescendant(node, ancestorNode) {", "\t\t\t\twhile (node != null) {", "\t\t\t\t\tif (node === ancestorNode) {", "\t\t\t\t\t\treturn true;", "\t\t\t\t\t}", "\t\t\t\t\tnode = node.parentNode;", "\t\t\t\t}", "\t\t\t\treturn false;", "\t\t\t}", "", "\t\t\tfunction isOrphan(node) {", "\t\t\t\tvar currentNode = node;", "\t\t\t\twhile (currentNode) {", "\t\t\t\t\tif (currentNode == document.body) {", "\t\t\t\t\t\treturn false;", "\t\t\t\t\t}", "\t\t\t\t\tcurrentNode = currentNode.parentNode;", "\t\t\t\t}", "\t\t\t\treturn true;", "\t\t\t}", "", "\t\t\tfunction escapeHtml(str) {", '\t\t\t\treturn str.replace(/&/g, "&amp;").replace(/[<]/g, "&lt;").replace(/>/g, "&gt;");', "\t\t\t}", "", "\t\t\tfunction getWindowWidth() {", "\t\t\t\tif (window.innerWidth) {", "\t\t\t\t\treturn window.innerWidth;", "\t\t\t\t} else if (document.documentElement && document.documentElement.clientWidth) {", "\t\t\t\t\treturn document.documentElement.clientWidth;", "\t\t\t\t} else if (document.body) {", "\t\t\t\t\treturn document.body.clientWidth;", "\t\t\t\t}", "\t\t\t\treturn 0;", "\t\t\t}", "", "\t\t\tfunction getWindowHeight() {", "\t\t\t\tif (window.innerHeight) {", "\t\t\t\t\treturn window.innerHeight;", "\t\t\t\t} else if (document.documentElement && document.documentElement.clientHeight) {", "\t\t\t\t\treturn document.documentElement.clientHeight;", "\t\t\t\t} else if (document.body) {", "\t\t\t\t\treturn document.body.clientHeight;", "\t\t\t\t}", "\t\t\t\treturn 0;", "\t\t\t}", "", "\t\t\tfunction getToolBarsHeight() {", '\t\t\t\treturn $("switches").offsetHeight;', "\t\t\t}", "", "\t\t\tfunction getChromeHeight() {", "\t\t\t\tvar height = getToolBarsHeight();", "\t\t\t\tif (showCommandLine) {", '\t\t\t\t\theight += $("commandLine").offsetHeight;', "\t\t\t\t}", "\t\t\t\treturn height;", "\t\t\t}", "", "\t\t\tfunction setLogContainerHeight() {", "\t\t\t\tif (logMainContainer) {", "\t\t\t\t\tvar windowHeight = getWindowHeight();", '\t\t\t\t\t$("body").style.height = getWindowHeight() + "px";', '\t\t\t\t\tlogMainContainer.style.height = "" +', '\t\t\t\t\t\tMath.max(0, windowHeight - getChromeHeight()) + "px";', "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction setCommandInputWidth() {", "\t\t\t\tif (showCommandLine) {", '\t\t\t\t\t$("command").style.width = "" + Math.max(0, $("commandLineContainer").offsetWidth -', '\t\t\t\t\t\t($("evaluateButton").offsetWidth + 13)) + "px";', "\t\t\t\t}", "\t\t\t}", "", "\t\t\twindow.onresize = function() {", "\t\t\t\tsetCommandInputWidth();", "\t\t\t\tsetLogContainerHeight();", "\t\t\t};", "", "\t\t\tif (!Array.prototype.push) {", "\t\t\t\tArray.prototype.push = function() {", "\t\t\t        for (var i = 0, len = arguments.length; i < len; i++){", "\t\t\t            this[this.length] = arguments[i];", "\t\t\t        }", "\t\t\t        return this.length;", "\t\t\t\t};", "\t\t\t}", "", "\t\t\tif (!Array.prototype.pop) {", "\t\t\t\tArray.prototype.pop = function() {", "\t\t\t\t\tif (this.length > 0) {", "\t\t\t\t\t\tvar val = this[this.length - 1];", "\t\t\t\t\t\tthis.length = this.length - 1;", "\t\t\t\t\t\treturn val;", "\t\t\t\t\t}", "\t\t\t\t};", "\t\t\t}", "", "\t\t\tif (!Array.prototype.shift) {", "\t\t\t\tArray.prototype.shift = function() {", "\t\t\t\t\tif (this.length > 0) {", "\t\t\t\t\t\tvar firstItem = this[0];", "\t\t\t\t\t\tfor (var i = 0, len = this.length - 1; i < len; i++) {", "\t\t\t\t\t\t\tthis[i] = this[i + 1];", "\t\t\t\t\t\t}", "\t\t\t\t\t\tthis.length = this.length - 1;", "\t\t\t\t\t\treturn firstItem;", "\t\t\t\t\t}", "\t\t\t\t};", "\t\t\t}", "", "\t\t\tif (!Array.prototype.splice) {", "\t\t\t\tArray.prototype.splice = function(startIndex, deleteCount) {", "\t\t\t\t\tvar itemsAfterDeleted = this.slice(startIndex + deleteCount);", "\t\t\t\t\tvar itemsDeleted = this.slice(startIndex, startIndex + deleteCount);", "\t\t\t\t\tthis.length = startIndex;", "\t\t\t\t\t// Copy the arguments into a proper Array object", "\t\t\t\t\tvar argumentsArray = [];", "\t\t\t\t\tfor (var i = 0, len = arguments.length; i < len; i++) {", "\t\t\t\t\t\targumentsArray[i] = arguments[i];", "\t\t\t\t\t}", "\t\t\t\t\tvar itemsToAppend = (argumentsArray.length > 2) ?", "\t\t\t\t\t\titemsAfterDeleted = argumentsArray.slice(2).concat(itemsAfterDeleted) : itemsAfterDeleted;", "\t\t\t\t\tfor (i = 0, len = itemsToAppend.length; i < len; i++) {", "\t\t\t\t\t\tthis.push(itemsToAppend[i]);", "\t\t\t\t\t}", "\t\t\t\t\treturn itemsDeleted;", "\t\t\t\t};", "\t\t\t}", "", "\t\t\tfunction array_remove(arr, val) {", "\t\t\t\tvar index = -1;", "\t\t\t\tfor (var i = 0, len = arr.length; i < len; i++) {", "\t\t\t\t\tif (arr[i] === val) {", "\t\t\t\t\t\tindex = i;", "\t\t\t\t\t\tbreak;", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t\tif (index >= 0) {", "\t\t\t\t\tarr.splice(index, 1);", "\t\t\t\t\treturn index;", "\t\t\t\t} else {", "\t\t\t\t\treturn false;", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction array_removeFromStart(array, numberToRemove) {", "\t\t\t\tif (Array.prototype.splice) {", "\t\t\t\t\tarray.splice(0, numberToRemove);", "\t\t\t\t} else {", "\t\t\t\t\tfor (var i = numberToRemove, len = array.length; i < len; i++) {", "\t\t\t\t\t\tarray[i - numberToRemove] = array[i];", "\t\t\t\t\t}", "\t\t\t\t\tarray.length = array.length - numberToRemove;", "\t\t\t\t}", "\t\t\t\treturn array;", "\t\t\t}", "", "\t\t\tfunction array_contains(arr, val) {", "\t\t\t\tfor (var i = 0, len = arr.length; i < len; i++) {", "\t\t\t\t\tif (arr[i] == val) {", "\t\t\t\t\t\treturn true;", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t\treturn false;", "\t\t\t}", "", "\t\t\tfunction getErrorMessage(ex) {", "\t\t\t\tif (ex.message) {", "\t\t\t\t\treturn ex.message;", "\t\t\t\t} else if (ex.description) {", "\t\t\t\t\treturn ex.description;", "\t\t\t\t}", '\t\t\t\treturn "" + ex;', "\t\t\t}", "", "\t\t\tfunction moveCaretToEnd(input) {", "\t\t\t\tif (input.setSelectionRange) {", "\t\t\t\t\tinput.focus();", "\t\t\t\t\tvar length = input.value.length;", "\t\t\t\t\tinput.setSelectionRange(length, length);", "\t\t\t\t} else if (input.createTextRange) {", "\t\t\t\t\tvar range = input.createTextRange();", "\t\t\t\t\trange.collapse(false);", "\t\t\t\t\trange.select();", "\t\t\t\t}", "\t\t\t\tinput.focus();", "\t\t\t}", "", "\t\t\tfunction stopPropagation(evt) {", "\t\t\t\tif (evt.stopPropagation) {", "\t\t\t\t\tevt.stopPropagation();", '\t\t\t\t} else if (typeof evt.cancelBubble != "undefined") {', "\t\t\t\t\tevt.cancelBubble = true;", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction getEvent(evt) {", "\t\t\t\treturn evt ? evt : event;", "\t\t\t}", "", "\t\t\tfunction getTarget(evt) {", "\t\t\t\treturn evt.target ? evt.target : evt.srcElement;", "\t\t\t}", "", "\t\t\tfunction getRelatedTarget(evt) {", "\t\t\t\tif (evt.relatedTarget) {", "\t\t\t\t\treturn evt.relatedTarget;", "\t\t\t\t} else if (evt.srcElement) {", "\t\t\t\t\tswitch(evt.type) {", '\t\t\t\t\t\tcase "mouseover":', "\t\t\t\t\t\t\treturn evt.fromElement;", '\t\t\t\t\t\tcase "mouseout":', "\t\t\t\t\t\t\treturn evt.toElement;", "\t\t\t\t\t\tdefault:", "\t\t\t\t\t\t\treturn evt.srcElement;", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tfunction cancelKeyEvent(evt) {", "\t\t\t\tevt.returnValue = false;", "\t\t\t\tstopPropagation(evt);", "\t\t\t}", "", "\t\t\tfunction evalCommandLine() {", '\t\t\t\tvar expr = $("command").value;', "\t\t\t\tevalCommand(expr);", '\t\t\t\t$("command").value = "";', "\t\t\t}", "", "\t\t\tfunction evalLastCommand() {", "\t\t\t\tif (lastCommand != null) {", "\t\t\t\t\tevalCommand(lastCommand);", "\t\t\t\t}", "\t\t\t}", "", "\t\t\tvar lastCommand = null;", "\t\t\tvar commandHistory = [];", "\t\t\tvar currentCommandIndex = 0;", "", "\t\t\tfunction evalCommand(expr) {", "\t\t\t\tif (appender) {", "\t\t\t\t\tappender.evalCommandAndAppend(expr);", "\t\t\t\t} else {", '\t\t\t\t\tvar prefix = ">>> " + expr + "\\r\\n";', "\t\t\t\t\ttry {", '\t\t\t\t\t\tlog("INFO", prefix + eval(expr));', "\t\t\t\t\t} catch (ex) {", '\t\t\t\t\t\tlog("ERROR", prefix + "Error: " + getErrorMessage(ex));', "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t\t// Update command history", "\t\t\t\tif (expr != commandHistory[commandHistory.length - 1]) {", "\t\t\t\t\tcommandHistory.push(expr);", "\t\t\t\t\t// Update the appender", "\t\t\t\t\tif (appender) {", "\t\t\t\t\t\tappender.storeCommandHistory(commandHistory);", "\t\t\t\t\t}", "\t\t\t\t}", "\t\t\t\tcurrentCommandIndex = (expr == commandHistory[currentCommandIndex]) ? currentCommandIndex + 1 : commandHistory.length;", "\t\t\t\tlastCommand = expr;", "\t\t\t}", "\t\t\t//]]\>", "\t\t<\/script>", '\t\t<style type="text/css">', "\t\t\tbody {", "\t\t\t\tbackground-color: white;", "\t\t\t\tcolor: black;", "\t\t\t\tpadding: 0;", "\t\t\t\tmargin: 0;", "\t\t\t\tfont-family: tahoma, verdana, arial, helvetica, sans-serif;", "\t\t\t\toverflow: hidden;", "\t\t\t}", "", "\t\t\tdiv#switchesContainer input {", "\t\t\t\tmargin-bottom: 0;", "\t\t\t}", "", "\t\t\tdiv.toolbar {", "\t\t\t\tborder-top: solid #ffffff 1px;", "\t\t\t\tborder-bottom: solid #aca899 1px;", "\t\t\t\tbackground-color: #f1efe7;", "\t\t\t\tpadding: 3px 5px;", "\t\t\t\tfont-size: 68.75%;", "\t\t\t}", "", "\t\t\tdiv.toolbar, div#search input {", "\t\t\t\tfont-family: tahoma, verdana, arial, helvetica, sans-serif;", "\t\t\t}", "", "\t\t\tdiv.toolbar input.button {", "\t\t\t\tpadding: 0 5px;", "\t\t\t\tfont-size: 100%;", "\t\t\t}", "", "\t\t\tdiv.toolbar input.hidden {", "\t\t\t\tdisplay: none;", "\t\t\t}", "", "\t\t\tdiv#switches input#clearButton {", "\t\t\t\tmargin-left: 20px;", "\t\t\t}", "", "\t\t\tdiv#levels label {", "\t\t\t\tfont-weight: bold;", "\t\t\t}", "", "\t\t\tdiv#levels label, div#options label {", "\t\t\t\tmargin-right: 5px;", "\t\t\t}", "", "\t\t\tdiv#levels label#wrapLabel {", "\t\t\t\tfont-weight: normal;", "\t\t\t}", "", "\t\t\tdiv#search label {", "\t\t\t\tmargin-right: 10px;", "\t\t\t}", "", "\t\t\tdiv#search label.searchboxlabel {", "\t\t\t\tmargin-right: 0;", "\t\t\t}", "", "\t\t\tdiv#search input {", "\t\t\t\tfont-size: 100%;", "\t\t\t}", "", "\t\t\tdiv#search input.validregex {", "\t\t\t\tcolor: green;", "\t\t\t}", "", "\t\t\tdiv#search input.invalidregex {", "\t\t\t\tcolor: red;", "\t\t\t}", "", "\t\t\tdiv#search input.nomatches {", "\t\t\t\tcolor: white;", "\t\t\t\tbackground-color: #ff6666;", "\t\t\t}", "", "\t\t\tdiv#search input.nomatches {", "\t\t\t\tcolor: white;", "\t\t\t\tbackground-color: #ff6666;", "\t\t\t}", "", "\t\t\tdiv#searchNav {", "\t\t\t\tdisplay: none;", "\t\t\t}", "", "\t\t\tdiv#commandLine {", "\t\t\t\tdisplay: none;", "\t\t\t}", "", "\t\t\tdiv#commandLine input#command {", "\t\t\t\tfont-size: 100%;", "\t\t\t\tfont-family: Courier New, Courier;", "\t\t\t}", "", "\t\t\tdiv#commandLine input#evaluateButton {", "\t\t\t}", "", "\t\t\t*.greyedout {", "\t\t\t\tcolor: gray !important;", "\t\t\t\tborder-color: gray !important;", "\t\t\t}", "", "\t\t\t*.greyedout *.alwaysenabled { color: black; }", "", "\t\t\t*.unselectable {", "\t\t\t\t-khtml-user-select: none;", "\t\t\t\t-moz-user-select: none;", "\t\t\t\tuser-select: none;", "\t\t\t}", "", "\t\t\tdiv#log {", "\t\t\t\tfont-family: Courier New, Courier;", "\t\t\t\tfont-size: 75%;", "\t\t\t\twidth: 100%;", "\t\t\t\toverflow: auto;", "\t\t\t\tclear: both;", "\t\t\t\tposition: relative;", "\t\t\t}", "", "\t\t\tdiv.group {", "\t\t\t\tborder-color: #cccccc;", "\t\t\t\tborder-style: solid;", "\t\t\t\tborder-width: 1px 0 1px 1px;", "\t\t\t\toverflow: visible;", "\t\t\t}", "", "\t\t\tdiv.oldIe div.group, div.oldIe div.group *, div.oldIe *.logentry {", "\t\t\t\theight: 1%;", "\t\t\t}", "", "\t\t\tdiv.group div.groupheading span.expander {", "\t\t\t\tborder: solid black 1px;", "\t\t\t\tfont-family: Courier New, Courier;", "\t\t\t\tfont-size: 0.833em;", "\t\t\t\tbackground-color: #eeeeee;", "\t\t\t\tposition: relative;", "\t\t\t\ttop: -1px;", "\t\t\t\tcolor: black;", "\t\t\t\tpadding: 0 2px;", "\t\t\t\tcursor: pointer;", "\t\t\t\tcursor: hand;", "\t\t\t\theight: 1%;", "\t\t\t}", "", "\t\t\tdiv.group div.groupcontent {", "\t\t\t\tmargin-left: 10px;", "\t\t\t\tpadding-bottom: 2px;", "\t\t\t\toverflow: visible;", "\t\t\t}", "", "\t\t\tdiv.group div.expanded {", "\t\t\t\tdisplay: block;", "\t\t\t}", "", "\t\t\tdiv.group div.collapsed {", "\t\t\t\tdisplay: none;", "\t\t\t}", "", "\t\t\t*.logentry {", "\t\t\t\toverflow: visible;", "\t\t\t\tdisplay: none;", "\t\t\t\twhite-space: pre;", "\t\t\t}", "", "\t\t\tspan.pre {", "\t\t\t\twhite-space: pre;", "\t\t\t}", "\t\t\t", "\t\t\tpre.unwrapped {", "\t\t\t\tdisplay: inline !important;", "\t\t\t}", "", "\t\t\tpre.unwrapped pre.pre, div.wrapped pre.pre {", "\t\t\t\tdisplay: inline;", "\t\t\t}", "", "\t\t\tdiv.wrapped pre.pre {", "\t\t\t\twhite-space: normal;", "\t\t\t}", "", "\t\t\tdiv.wrapped {", "\t\t\t\tdisplay: none;", "\t\t\t}", "", "\t\t\tbody.searching *.logentry span.currentmatch {", "\t\t\t\tcolor: white !important;", "\t\t\t\tbackground-color: green !important;", "\t\t\t}", "", "\t\t\tbody.searching div.searchhighlight *.logentry span.searchterm {", "\t\t\t\tcolor: black;", "\t\t\t\tbackground-color: yellow;", "\t\t\t}", "", "\t\t\tdiv.wrap *.logentry {", "\t\t\t\twhite-space: normal !important;", "\t\t\t\tborder-width: 0 0 1px 0;", "\t\t\t\tborder-color: #dddddd;", "\t\t\t\tborder-style: dotted;", "\t\t\t}", "", "\t\t\tdiv.wrap #log_wrapped, #log_unwrapped {", "\t\t\t\tdisplay: block;", "\t\t\t}", "", "\t\t\tdiv.wrap #log_unwrapped, #log_wrapped {", "\t\t\t\tdisplay: none;", "\t\t\t}", "", "\t\t\tdiv.wrap *.logentry span.pre {", "\t\t\t\toverflow: visible;", "\t\t\t\twhite-space: normal;", "\t\t\t}", "", "\t\t\tdiv.wrap *.logentry pre.unwrapped {", "\t\t\t\tdisplay: none;", "\t\t\t}", "", "\t\t\tdiv.wrap *.logentry span.wrapped {", "\t\t\t\tdisplay: inline;", "\t\t\t}", "", "\t\t\tdiv.searchfilter *.searchnonmatch {", "\t\t\t\tdisplay: none !important;", "\t\t\t}", "", "\t\t\tdiv#log *.TRACE, label#label_TRACE {", "\t\t\t\tcolor: #666666;", "\t\t\t}", "", "\t\t\tdiv#log *.DEBUG, label#label_DEBUG {", "\t\t\t\tcolor: green;", "\t\t\t}", "", "\t\t\tdiv#log *.INFO, label#label_INFO {", "\t\t\t\tcolor: #000099;", "\t\t\t}", "", "\t\t\tdiv#log *.WARN, label#label_WARN {", "\t\t\t\tcolor: #999900;", "\t\t\t}", "", "\t\t\tdiv#log *.ERROR, label#label_ERROR {", "\t\t\t\tcolor: red;", "\t\t\t}", "", "\t\t\tdiv#log *.FATAL, label#label_FATAL {", "\t\t\t\tcolor: #660066;", "\t\t\t}", "", "\t\t\tdiv.TRACE#log *.TRACE,", "\t\t\tdiv.DEBUG#log *.DEBUG,", "\t\t\tdiv.INFO#log *.INFO,", "\t\t\tdiv.WARN#log *.WARN,", "\t\t\tdiv.ERROR#log *.ERROR,", "\t\t\tdiv.FATAL#log *.FATAL {", "\t\t\t\tdisplay: block;", "\t\t\t}", "", "\t\t\tdiv#log div.separator {", "\t\t\t\tbackground-color: #cccccc;", "\t\t\t\tmargin: 5px 0;", "\t\t\t\tline-height: 1px;", "\t\t\t}", "\t\t</style>", "\t</head>", "", '\t<body id="body">', '\t\t<div id="switchesContainer">', '\t\t\t<div id="switches">', '\t\t\t\t<div id="levels" class="toolbar">', "\t\t\t\t\tFilters:", '\t\t\t\t\t<input type="checkbox" id="switch_TRACE" onclick="applyFilters(); checkAllLevels()" checked="checked" title="Show/hide trace messages" /><label for="switch_TRACE" id="label_TRACE">trace</label>', '\t\t\t\t\t<input type="checkbox" id="switch_DEBUG" onclick="applyFilters(); checkAllLevels()" checked="checked" title="Show/hide debug messages" /><label for="switch_DEBUG" id="label_DEBUG">debug</label>', '\t\t\t\t\t<input type="checkbox" id="switch_INFO" onclick="applyFilters(); checkAllLevels()" checked="checked" title="Show/hide info messages" /><label for="switch_INFO" id="label_INFO">info</label>', '\t\t\t\t\t<input type="checkbox" id="switch_WARN" onclick="applyFilters(); checkAllLevels()" checked="checked" title="Show/hide warn messages" /><label for="switch_WARN" id="label_WARN">warn</label>', '\t\t\t\t\t<input type="checkbox" id="switch_ERROR" onclick="applyFilters(); checkAllLevels()" checked="checked" title="Show/hide error messages" /><label for="switch_ERROR" id="label_ERROR">error</label>', '\t\t\t\t\t<input type="checkbox" id="switch_FATAL" onclick="applyFilters(); checkAllLevels()" checked="checked" title="Show/hide fatal messages" /><label for="switch_FATAL" id="label_FATAL">fatal</label>', '\t\t\t\t\t<input type="checkbox" id="switch_ALL" onclick="toggleAllLevels(); applyFilters()" checked="checked" title="Show/hide all messages" /><label for="switch_ALL" id="label_ALL">all</label>', "\t\t\t\t</div>", '\t\t\t\t<div id="search" class="toolbar">', '\t\t\t\t\t<label for="searchBox" class="searchboxlabel">Search:</label> <input type="text" id="searchBox" onclick="toggleSearchEnabled(true)" onkeyup="scheduleSearch()" size="20" />', '\t\t\t\t\t<input type="button" id="searchReset" disabled="disabled" value="Reset" onclick="clearSearch()" class="button" title="Reset the search" />', '\t\t\t\t\t<input type="checkbox" id="searchRegex" onclick="doSearch()" title="If checked, search is treated as a regular expression" /><label for="searchRegex">Regex</label>', '\t\t\t\t\t<input type="checkbox" id="searchCaseSensitive" onclick="doSearch()" title="If checked, search is case sensitive" /><label for="searchCaseSensitive">Match case</label>', '\t\t\t\t\t<input type="checkbox" id="searchDisable" onclick="toggleSearchEnabled()" title="Enable/disable search" /><label for="searchDisable" class="alwaysenabled">Disable</label>', '\t\t\t\t\t<div id="searchNav">', '\t\t\t\t\t\t<input type="button" id="searchNext" disabled="disabled" value="Next" onclick="searchNext()" class="button" title="Go to the next matching log entry" />', '\t\t\t\t\t\t<input type="button" id="searchPrevious" disabled="disabled" value="Previous" onclick="searchPrevious()" class="button" title="Go to the previous matching log entry" />', '\t\t\t\t\t\t<input type="checkbox" id="searchFilter" onclick="toggleSearchFilter()" title="If checked, non-matching log entries are filtered out" /><label for="searchFilter">Filter</label>', '\t\t\t\t\t\t<input type="checkbox" id="searchHighlight" onclick="toggleSearchHighlight()" title="Highlight matched search terms" /><label for="searchHighlight" class="alwaysenabled">Highlight all</label>', "\t\t\t\t\t</div>", "\t\t\t\t</div>", '\t\t\t\t<div id="options" class="toolbar">', "\t\t\t\t\tOptions:", '\t\t\t\t\t<input type="checkbox" id="enableLogging" onclick="toggleLoggingEnabled()" checked="checked" title="Enable/disable logging" /><label for="enableLogging" id="enableLoggingLabel">Log</label>', '\t\t\t\t\t<input type="checkbox" id="wrap" onclick="toggleWrap()" title="Enable / disable word wrap" /><label for="wrap" id="wrapLabel">Wrap</label>', '\t\t\t\t\t<input type="checkbox" id="newestAtTop" onclick="toggleNewestAtTop()" title="If checked, causes newest messages to appear at the top" /><label for="newestAtTop" id="newestAtTopLabel">Newest at the top</label>', '\t\t\t\t\t<input type="checkbox" id="scrollToLatest" onclick="toggleScrollToLatest()" checked="checked" title="If checked, window automatically scrolls to a new message when it is added" /><label for="scrollToLatest" id="scrollToLatestLabel">Scroll to latest</label>', '\t\t\t\t\t<input type="button" id="clearButton" value="Clear" onclick="clearLog()" class="button" title="Clear all log messages"  />', '\t\t\t\t\t<input type="button" id="hideButton" value="Hide" onclick="hide()" class="hidden button" title="Hide the console" />', '\t\t\t\t\t<input type="button" id="closeButton" value="Close" onclick="closeWindow()" class="hidden button" title="Close the window" />', "\t\t\t\t</div>", "\t\t\t</div>", "\t\t</div>", '\t\t<div id="log" class="TRACE DEBUG INFO WARN ERROR FATAL"></div>', '\t\t<div id="commandLine" class="toolbar">', '\t\t\t<div id="commandLineContainer">', '\t\t\t\t<input type="text" id="command" title="Enter a JavaScript command here and hit return or press \'Evaluate\'" />', '\t\t\t\t<input type="button" id="evaluateButton" value="Evaluate" class="button" title="Evaluate the command" onclick="evalCommandLine()" />', "\t\t\t</div>", "\t\t</div>", "\t</body>", "</html>", ""]
        };
        var defaultCommandLineFunctions = [];
        ConsoleAppender = function() {}
        ;
        var consoleAppenderIdCounter = 1;
        ConsoleAppender.prototype = new Appender;
        ConsoleAppender.prototype.create = function(inPage, container, lazyInit, initiallyMinimized, useDocumentWrite, width, height, focusConsoleWindow) {
            var appender = this;
            var initialized = false;
            var consoleWindowCreated = false;
            var consoleWindowLoaded = false;
            var consoleClosed = false;
            var queuedLoggingEvents = [];
            var isSupported = true;
            var consoleAppenderId = consoleAppenderIdCounter++;
            initiallyMinimized = extractBooleanFromParam(initiallyMinimized, this.defaults.initiallyMinimized);
            lazyInit = extractBooleanFromParam(lazyInit, this.defaults.lazyInit);
            useDocumentWrite = extractBooleanFromParam(useDocumentWrite, this.defaults.useDocumentWrite);
            var newestMessageAtTop = this.defaults.newestMessageAtTop;
            var scrollToLatestMessage = this.defaults.scrollToLatestMessage;
            width = width ? width : this.defaults.width;
            height = height ? height : this.defaults.height;
            var maxMessages = this.defaults.maxMessages;
            var showCommandLine = this.defaults.showCommandLine;
            var commandLineObjectExpansionDepth = this.defaults.commandLineObjectExpansionDepth;
            var showHideButton = this.defaults.showHideButton;
            var showCloseButton = this.defaults.showCloseButton;
            this.setLayout(this.defaults.layout);
            var init, createWindow, safeToAppend, getConsoleWindow, open;
            var appenderName = inPage ? "InPageAppender" : "PopUpAppender";
            var checkCanConfigure = function(configOptionName) {
                if (consoleWindowCreated) {
                    handleError(appenderName + ": configuration option '" + configOptionName + "' may not be set after the appender has been initialized");
                    return false
                }
                return true
            };
            var consoleWindowExists = function() {
                return consoleWindowLoaded && isSupported && !consoleClosed
            };
            this.isNewestMessageAtTop = function() {
                return newestMessageAtTop
            }
            ;
            this.setNewestMessageAtTop = function(newestMessageAtTopParam) {
                newestMessageAtTop = bool(newestMessageAtTopParam);
                if (consoleWindowExists())
                    getConsoleWindow().setNewestAtTop(newestMessageAtTop)
            }
            ;
            this.isScrollToLatestMessage = function() {
                return scrollToLatestMessage
            }
            ;
            this.setScrollToLatestMessage = function(scrollToLatestMessageParam) {
                scrollToLatestMessage = bool(scrollToLatestMessageParam);
                if (consoleWindowExists())
                    getConsoleWindow().setScrollToLatest(scrollToLatestMessage)
            }
            ;
            this.getWidth = function() {
                return width
            }
            ;
            this.setWidth = function(widthParam) {
                if (checkCanConfigure("width"))
                    width = extractStringFromParam(widthParam, width)
            }
            ;
            this.getHeight = function() {
                return height
            }
            ;
            this.setHeight = function(heightParam) {
                if (checkCanConfigure("height"))
                    height = extractStringFromParam(heightParam, height)
            }
            ;
            this.getMaxMessages = function() {
                return maxMessages
            }
            ;
            this.setMaxMessages = function(maxMessagesParam) {
                maxMessages = extractIntFromParam(maxMessagesParam, maxMessages);
                if (consoleWindowExists())
                    getConsoleWindow().setMaxMessages(maxMessages)
            }
            ;
            this.isShowCommandLine = function() {
                return showCommandLine
            }
            ;
            this.setShowCommandLine = function(showCommandLineParam) {
                showCommandLine = bool(showCommandLineParam);
                if (consoleWindowExists())
                    getConsoleWindow().setShowCommandLine(showCommandLine)
            }
            ;
            this.isShowHideButton = function() {
                return showHideButton
            }
            ;
            this.setShowHideButton = function(showHideButtonParam) {
                showHideButton = bool(showHideButtonParam);
                if (consoleWindowExists())
                    getConsoleWindow().setShowHideButton(showHideButton)
            }
            ;
            this.isShowCloseButton = function() {
                return showCloseButton
            }
            ;
            this.setShowCloseButton = function(showCloseButtonParam) {
                showCloseButton = bool(showCloseButtonParam);
                if (consoleWindowExists())
                    getConsoleWindow().setShowCloseButton(showCloseButton)
            }
            ;
            this.getCommandLineObjectExpansionDepth = function() {
                return commandLineObjectExpansionDepth
            }
            ;
            this.setCommandLineObjectExpansionDepth = function(commandLineObjectExpansionDepthParam) {
                commandLineObjectExpansionDepth = extractIntFromParam(commandLineObjectExpansionDepthParam, commandLineObjectExpansionDepth)
            }
            ;
            var minimized = initiallyMinimized;
            this.isInitiallyMinimized = function() {
                return initiallyMinimized
            }
            ;
            this.setInitiallyMinimized = function(initiallyMinimizedParam) {
                if (checkCanConfigure("initiallyMinimized")) {
                    initiallyMinimized = bool(initiallyMinimizedParam);
                    minimized = initiallyMinimized
                }
            }
            ;
            this.isUseDocumentWrite = function() {
                return useDocumentWrite
            }
            ;
            this.setUseDocumentWrite = function(useDocumentWriteParam) {
                if (checkCanConfigure("useDocumentWrite"))
                    useDocumentWrite = bool(useDocumentWriteParam)
            }
            ;
            function QueuedLoggingEvent(loggingEvent, formattedMessage) {
                this.loggingEvent = loggingEvent;
                this.levelName = loggingEvent.level.name;
                this.formattedMessage = formattedMessage
            }
            QueuedLoggingEvent.prototype.append = function() {
                getConsoleWindow().log(this.levelName, this.formattedMessage)
            }
            ;
            function QueuedGroup(name, initiallyExpanded) {
                this.name = name;
                this.initiallyExpanded = initiallyExpanded
            }
            QueuedGroup.prototype.append = function() {
                getConsoleWindow().group(this.name, this.initiallyExpanded)
            }
            ;
            function QueuedGroupEnd() {}
            QueuedGroupEnd.prototype.append = function() {
                getConsoleWindow().groupEnd()
            }
            ;
            var checkAndAppend = function() {
                safeToAppend();
                if (!initialized)
                    init();
                else if (consoleClosed && reopenWhenClosed)
                    createWindow();
                if (safeToAppend())
                    appendQueuedLoggingEvents()
            };
            this.append = function(loggingEvent) {
                if (isSupported) {
                    var formattedMessage = appender.getLayout().formatWithException(loggingEvent);
                    queuedLoggingEvents.push(new QueuedLoggingEvent(loggingEvent,formattedMessage));
                    checkAndAppend()
                }
            }
            ;
            this.group = function(name, initiallyExpanded) {
                if (isSupported) {
                    queuedLoggingEvents.push(new QueuedGroup(name,initiallyExpanded));
                    checkAndAppend()
                }
            }
            ;
            this.groupEnd = function() {
                if (isSupported) {
                    queuedLoggingEvents.push(new QueuedGroupEnd);
                    checkAndAppend()
                }
            }
            ;
            var appendQueuedLoggingEvents = function() {
                while (queuedLoggingEvents.length > 0)
                    queuedLoggingEvents.shift().append();
                if (focusConsoleWindow)
                    getConsoleWindow().focus()
            };
            this.setAddedToLogger = function(logger) {
                this.loggers.push(logger);
                if (enabled && !lazyInit)
                    init()
            }
            ;
            this.clear = function() {
                if (consoleWindowExists())
                    getConsoleWindow().clearLog();
                queuedLoggingEvents.length = 0
            }
            ;
            this.focus = function() {
                if (consoleWindowExists())
                    getConsoleWindow().focus()
            }
            ;
            this.focusCommandLine = function() {
                if (consoleWindowExists())
                    getConsoleWindow().focusCommandLine()
            }
            ;
            this.focusSearch = function() {
                if (consoleWindowExists())
                    getConsoleWindow().focusSearch()
            }
            ;
            var commandWindow = window;
            this.getCommandWindow = function() {
                return commandWindow
            }
            ;
            this.setCommandWindow = function(commandWindowParam) {
                commandWindow = commandWindowParam
            }
            ;
            this.executeLastCommand = function() {
                if (consoleWindowExists())
                    getConsoleWindow().evalLastCommand()
            }
            ;
            var commandLayout = new PatternLayout("%m");
            this.getCommandLayout = function() {
                return commandLayout
            }
            ;
            this.setCommandLayout = function(commandLayoutParam) {
                commandLayout = commandLayoutParam
            }
            ;
            this.evalCommandAndAppend = function(expr) {
                var commandReturnValue = {
                    appendResult: true,
                    isError: false
                };
                var commandOutput = "";
                try {
                    var result, i;
                    if (!commandWindow.eval && commandWindow.execScript)
                        commandWindow.execScript("null");
                    var commandLineFunctionsHash = {};
                    for (i = 0,
                    len = commandLineFunctions.length; i < len; i++)
                        commandLineFunctionsHash[commandLineFunctions[i][0]] = commandLineFunctions[i][1];
                    var objectsToRestore = [];
                    var addObjectToRestore = function(name) {
                        objectsToRestore.push([name, commandWindow[name]])
                    };
                    addObjectToRestore("appender");
                    commandWindow.appender = appender;
                    addObjectToRestore("commandReturnValue");
                    commandWindow.commandReturnValue = commandReturnValue;
                    addObjectToRestore("commandLineFunctionsHash");
                    commandWindow.commandLineFunctionsHash = commandLineFunctionsHash;
                    var addFunctionToWindow = function(name) {
                        addObjectToRestore(name);
                        commandWindow[name] = function() {
                            return this.commandLineFunctionsHash[name](appender, arguments, commandReturnValue)
                        }
                    };
                    for (i = 0,
                    len = commandLineFunctions.length; i < len; i++)
                        addFunctionToWindow(commandLineFunctions[i][0]);
                    if (commandWindow === window && commandWindow.execScript) {
                        addObjectToRestore("evalExpr");
                        addObjectToRestore("result");
                        window.evalExpr = expr;
                        commandWindow.execScript("window.result=eval(window.evalExpr);");
                        result = window.result
                    } else
                        result = commandWindow.eval(expr);
                    commandOutput = isUndefined(result) ? result : formatObjectExpansion(result, commandLineObjectExpansionDepth);
                    for (i = 0,
                    len = objectsToRestore.length; i < len; i++)
                        commandWindow[objectsToRestore[i][0]] = objectsToRestore[i][1]
                } catch (ex) {
                    commandOutput = "Error evaluating command: " + getExceptionStringRep(ex);
                    commandReturnValue.isError = true
                }
                if (commandReturnValue.appendResult) {
                    var message = ">>> " + expr;
                    if (!isUndefined(commandOutput))
                        message += newLine + commandOutput;
                    var level = commandReturnValue.isError ? Level.ERROR : Level.INFO;
                    var loggingEvent = new LoggingEvent(null,new Date,level,[message],null);
                    var mainLayout = this.getLayout();
                    this.setLayout(commandLayout);
                    this.append(loggingEvent);
                    this.setLayout(mainLayout)
                }
            }
            ;
            var commandLineFunctions = defaultCommandLineFunctions.concat([]);
            this.addCommandLineFunction = function(functionName, commandLineFunction) {
                commandLineFunctions.push([functionName, commandLineFunction])
            }
            ;
            var commandHistoryCookieName = "log4javascriptCommandHistory";
            this.storeCommandHistory = function(commandHistory) {
                setCookie(commandHistoryCookieName, commandHistory.join(","))
            }
            ;
            var writeHtml = function(doc) {
                var lines = getConsoleHtmlLines();
                doc.open();
                for (var i = 0, len = lines.length; i < len; i++)
                    doc.writeln(lines[i]);
                doc.close()
            };
            this.setEventTypes(["load", "unload"]);
            var consoleWindowLoadHandler = function() {
                var win = getConsoleWindow();
                win.setAppender(appender);
                win.setNewestAtTop(newestMessageAtTop);
                win.setScrollToLatest(scrollToLatestMessage);
                win.setMaxMessages(maxMessages);
                win.setShowCommandLine(showCommandLine);
                win.setShowHideButton(showHideButton);
                win.setShowCloseButton(showCloseButton);
                win.setMainWindow(window);
                var storedValue = getCookie(commandHistoryCookieName);
                if (storedValue) {
                    win.commandHistory = storedValue.split(",");
                    win.currentCommandIndex = win.commandHistory.length
                }
                appender.dispatchEvent("load", {
                    win: win
                })
            };
            this.unload = function() {
                logLog.debug("unload " + this + ", caller: " + this.unload.caller);
                if (!consoleClosed) {
                    logLog.debug("really doing unload " + this);
                    consoleClosed = true;
                    consoleWindowLoaded = false;
                    consoleWindowCreated = false;
                    appender.dispatchEvent("unload", {})
                }
            }
            ;
            var pollConsoleWindow = function(windowTest, interval, successCallback, errorMessage) {
                function doPoll() {
                    try {
                        if (consoleClosed)
                            clearInterval(poll);
                        if (windowTest(getConsoleWindow())) {
                            clearInterval(poll);
                            successCallback()
                        }
                    } catch (ex) {
                        clearInterval(poll);
                        isSupported = false;
                        handleError(errorMessage, ex)
                    }
                }
                var poll = setInterval(doPoll, interval)
            };
            var getConsoleUrl = function() {
                var documentDomainSet = document.domain != location.hostname;
                return useDocumentWrite ? "" : getBaseUrl() + "console_uncompressed.html" + (documentDomainSet ? "?log4javascript_domain=" + escape(document.domain) : "")
            };
            if (inPage) {
                var containerElement = null;
                var cssProperties = [];
                this.addCssProperty = function(name, value) {
                    if (checkCanConfigure("cssProperties"))
                        cssProperties.push([name, value])
                }
                ;
                var windowCreationStarted = false;
                var iframeContainerDiv;
                var iframeId = uniqueId + "_InPageAppender_" + consoleAppenderId;
                this.hide = function() {
                    if (initialized && consoleWindowCreated) {
                        if (consoleWindowExists())
                            getConsoleWindow().$("command").blur();
                        iframeContainerDiv.style.display = "none";
                        minimized = true
                    }
                }
                ;
                this.show = function() {
                    if (initialized)
                        if (consoleWindowCreated) {
                            iframeContainerDiv.style.display = "block";
                            this.setShowCommandLine(showCommandLine);
                            minimized = false
                        } else if (!windowCreationStarted)
                            createWindow(true)
                }
                ;
                this.isVisible = function() {
                    return !minimized && !consoleClosed
                }
                ;
                this.close = function(fromButton) {
                    if (!consoleClosed && (!fromButton || confirm("This will permanently remove the console from the page. No more messages will be logged. Do you wish to continue?"))) {
                        iframeContainerDiv.parentNode.removeChild(iframeContainerDiv);
                        this.unload()
                    }
                }
                ;
                open = function() {
                    var initErrorMessage = "InPageAppender.open: unable to create console iframe";
                    function finalInit() {
                        try {
                            if (!initiallyMinimized)
                                appender.show();
                            consoleWindowLoadHandler();
                            consoleWindowLoaded = true;
                            appendQueuedLoggingEvents()
                        } catch (ex) {
                            isSupported = false;
                            handleError(initErrorMessage, ex)
                        }
                    }
                    function writeToDocument() {
                        try {
                            var windowTest = function(win) {
                                return isLoaded(win)
                            };
                            if (useDocumentWrite)
                                writeHtml(getConsoleWindow().document);
                            if (windowTest(getConsoleWindow()))
                                finalInit();
                            else
                                pollConsoleWindow(windowTest, 100, finalInit, initErrorMessage)
                        } catch (ex) {
                            isSupported = false;
                            handleError(initErrorMessage, ex)
                        }
                    }
                    minimized = false;
                    iframeContainerDiv = containerElement.appendChild(document.createElement("div"));
                    iframeContainerDiv.style.width = width;
                    iframeContainerDiv.style.height = height;
                    iframeContainerDiv.style.border = "solid gray 1px";
                    for (var i = 0, len = cssProperties.length; i < len; i++)
                        iframeContainerDiv.style[cssProperties[i][0]] = cssProperties[i][1];
                    var iframeSrc = useDocumentWrite ? "" : " src='" + getConsoleUrl() + "'";
                    iframeContainerDiv.innerHTML = "<iframe id='" + iframeId + "' name='" + iframeId + "' width='100%' height='100%' frameborder='0'" + iframeSrc + " scrolling='no'></iframe>";
                    consoleClosed = false;
                    var iframeDocumentExistsTest = function(win) {
                        try {
                            return bool(win) && bool(win.document)
                        } catch (ex) {
                            return false
                        }
                    };
                    if (iframeDocumentExistsTest(getConsoleWindow()))
                        writeToDocument();
                    else
                        pollConsoleWindow(iframeDocumentExistsTest, 100, writeToDocument, initErrorMessage);
                    consoleWindowCreated = true
                }
                ;
                createWindow = function(show) {
                    if (show || !initiallyMinimized) {
                        var pageLoadHandler = function() {
                            if (!container) {
                                containerElement = document.createElement("div");
                                containerElement.style.position = "fixed";
                                containerElement.style.left = "0";
                                containerElement.style.right = "0";
                                containerElement.style.bottom = "0";
                                document.body.appendChild(containerElement);
                                appender.addCssProperty("borderWidth", "1px 0 0 0");
                                appender.addCssProperty("zIndex", 1E6);
                                open()
                            } else
                                try {
                                    var el = document.getElementById(container);
                                    if (el.nodeType == 1)
                                        containerElement = el;
                                    open()
                                } catch (ex) {
                                    handleError("InPageAppender.init: invalid container element '" + container + "' supplied", ex)
                                }
                        };
                        if (pageLoaded && container && container.appendChild) {
                            containerElement = container;
                            open()
                        } else if (pageLoaded)
                            pageLoadHandler();
                        else
                            log4javascript.addEventListener("load", pageLoadHandler);
                        windowCreationStarted = true
                    }
                }
                ;
                init = function() {
                    createWindow();
                    initialized = true
                }
                ;
                getConsoleWindow = function() {
                    var iframe = window.frames[iframeId];
                    if (iframe)
                        return iframe
                }
                ;
                safeToAppend = function() {
                    if (isSupported && !consoleClosed) {
                        if (consoleWindowCreated && !consoleWindowLoaded && getConsoleWindow() && isLoaded(getConsoleWindow()))
                            consoleWindowLoaded = true;
                        return consoleWindowLoaded
                    }
                    return false
                }
            } else {
                var useOldPopUp = appender.defaults.useOldPopUp;
                var complainAboutPopUpBlocking = appender.defaults.complainAboutPopUpBlocking;
                var reopenWhenClosed = this.defaults.reopenWhenClosed;
                this.isUseOldPopUp = function() {
                    return useOldPopUp
                }
                ;
                this.setUseOldPopUp = function(useOldPopUpParam) {
                    if (checkCanConfigure("useOldPopUp"))
                        useOldPopUp = bool(useOldPopUpParam)
                }
                ;
                this.isComplainAboutPopUpBlocking = function() {
                    return complainAboutPopUpBlocking
                }
                ;
                this.setComplainAboutPopUpBlocking = function(complainAboutPopUpBlockingParam) {
                    if (checkCanConfigure("complainAboutPopUpBlocking"))
                        complainAboutPopUpBlocking = bool(complainAboutPopUpBlockingParam)
                }
                ;
                this.isFocusPopUp = function() {
                    return focusConsoleWindow
                }
                ;
                this.setFocusPopUp = function(focusPopUpParam) {
                    focusConsoleWindow = bool(focusPopUpParam)
                }
                ;
                this.isReopenWhenClosed = function() {
                    return reopenWhenClosed
                }
                ;
                this.setReopenWhenClosed = function(reopenWhenClosedParam) {
                    reopenWhenClosed = bool(reopenWhenClosedParam)
                }
                ;
                this.close = function() {
                    logLog.debug("close " + this);
                    try {
                        popUp.close();
                        this.unload()
                    } catch (ex) {}
                }
                ;
                this.hide = function() {
                    logLog.debug("hide " + this);
                    if (consoleWindowExists())
                        this.close()
                }
                ;
                this.show = function() {
                    logLog.debug("show " + this);
                    if (!consoleWindowCreated)
                        open()
                }
                ;
                this.isVisible = function() {
                    return safeToAppend()
                }
                ;
                var popUp;
                open = function() {
                    var windowProperties = "width=" + width + ",height=" + height + ",status,resizable";
                    var frameInfo = "";
                    try {
                        var frameEl = window.frameElement;
                        if (frameEl)
                            frameInfo = "_" + frameEl.tagName + "_" + (frameEl.name || frameEl.id || "")
                    } catch (e) {
                        frameInfo = "_inaccessibleParentFrame"
                    }
                    var windowName = "PopUp_" + location.host.replace(/[^a-z0-9]/gi, "_") + "_" + consoleAppenderId + frameInfo;
                    if (!useOldPopUp || !useDocumentWrite)
                        windowName = windowName + "_" + uniqueId;
                    var checkPopUpClosed = function(win) {
                        if (consoleClosed)
                            return true;
                        else
                            try {
                                return bool(win) && win.closed
                            } catch (ex) {}
                        return false
                    };
                    var popUpClosedCallback = function() {
                        if (!consoleClosed)
                            appender.unload()
                    };
                    function finalInit() {
                        getConsoleWindow().setCloseIfOpenerCloses(!useOldPopUp || !useDocumentWrite);
                        consoleWindowLoadHandler();
                        consoleWindowLoaded = true;
                        appendQueuedLoggingEvents();
                        pollConsoleWindow(checkPopUpClosed, 500, popUpClosedCallback, "PopUpAppender.checkPopUpClosed: error checking pop-up window")
                    }
                    try {
                        popUp = window.open(getConsoleUrl(), windowName, windowProperties);
                        consoleClosed = false;
                        consoleWindowCreated = true;
                        if (popUp && popUp.document)
                            if (useDocumentWrite && useOldPopUp && isLoaded(popUp)) {
                                popUp.mainPageReloaded();
                                finalInit()
                            } else {
                                if (useDocumentWrite)
                                    writeHtml(popUp.document);
                                var popUpLoadedTest = function(win) {
                                    return bool(win) && isLoaded(win)
                                };
                                if (isLoaded(popUp))
                                    finalInit();
                                else
                                    pollConsoleWindow(popUpLoadedTest, 100, finalInit, "PopUpAppender.init: unable to create console window")
                            }
                        else {
                            isSupported = false;
                            logLog.warn("PopUpAppender.init: pop-ups blocked, please unblock to use PopUpAppender");
                            if (complainAboutPopUpBlocking)
                                handleError("log4javascript: pop-up windows appear to be blocked. Please unblock them to use pop-up logging.")
                        }
                    } catch (ex) {
                        handleError("PopUpAppender.init: error creating pop-up", ex)
                    }
                }
                ;
                createWindow = function() {
                    if (!initiallyMinimized)
                        open()
                }
                ;
                init = function() {
                    createWindow();
                    initialized = true
                }
                ;
                getConsoleWindow = function() {
                    return popUp
                }
                ;
                safeToAppend = function() {
                    if (isSupported && !isUndefined(popUp) && !consoleClosed) {
                        if (popUp.closed || consoleWindowLoaded && isUndefined(popUp.closed)) {
                            appender.unload();
                            logLog.debug("PopUpAppender: pop-up closed");
                            return false
                        }
                        if (!consoleWindowLoaded && isLoaded(popUp))
                            consoleWindowLoaded = true
                    }
                    return isSupported && consoleWindowLoaded && !consoleClosed
                }
            }
            this.getConsoleWindow = getConsoleWindow
        }
        ;
        ConsoleAppender.addGlobalCommandLineFunction = function(functionName, commandLineFunction) {
            defaultCommandLineFunctions.push([functionName, commandLineFunction])
        }
        ;
        function PopUpAppender(lazyInit, initiallyMinimized, useDocumentWrite, width, height) {
            this.create(false, null, lazyInit, initiallyMinimized, useDocumentWrite, width, height, this.defaults.focusPopUp)
        }
        PopUpAppender.prototype = new ConsoleAppender;
        PopUpAppender.prototype.defaults = {
            layout: new PatternLayout("%d{HH:mm:ss} %-5p - %m{1}%n"),
            initiallyMinimized: false,
            focusPopUp: false,
            lazyInit: true,
            useOldPopUp: true,
            complainAboutPopUpBlocking: true,
            newestMessageAtTop: false,
            scrollToLatestMessage: true,
            width: "600",
            height: "400",
            reopenWhenClosed: false,
            maxMessages: null,
            showCommandLine: true,
            commandLineObjectExpansionDepth: 1,
            showHideButton: false,
            showCloseButton: true,
            useDocumentWrite: true
        };
        PopUpAppender.prototype.toString = function() {
            return "PopUpAppender"
        }
        ;
        log4javascript.PopUpAppender = PopUpAppender;
        function InPageAppender(container, lazyInit, initiallyMinimized, useDocumentWrite, width, height) {
            this.create(true, container, lazyInit, initiallyMinimized, useDocumentWrite, width, height, false)
        }
        InPageAppender.prototype = new ConsoleAppender;
        InPageAppender.prototype.defaults = {
            layout: new PatternLayout("%d{HH:mm:ss} %-5p - %m{1}%n"),
            initiallyMinimized: false,
            lazyInit: true,
            newestMessageAtTop: false,
            scrollToLatestMessage: true,
            width: "100%",
            height: "220px",
            maxMessages: null,
            showCommandLine: true,
            commandLineObjectExpansionDepth: 1,
            showHideButton: false,
            showCloseButton: false,
            showLogEntryDeleteButtons: true,
            useDocumentWrite: true
        };
        InPageAppender.prototype.toString = function() {
            return "InPageAppender"
        }
        ;
        log4javascript.InPageAppender = InPageAppender;
        log4javascript.InlineAppender = InPageAppender
    }
    )();
    function padWithSpaces(str, len) {
        if (str.length < len) {
            var spaces = [];
            var numberOfSpaces = Math.max(0, len - str.length);
            for (var i = 0; i < numberOfSpaces; i++)
                spaces[i] = " ";
            str += spaces.join("")
        }
        return str
    }
    (function() {
        function dir(obj) {
            var maxLen = 0;
            for (var p in obj)
                maxLen = Math.max(toStr(p).length, maxLen);
            var propList = [];
            for (p in obj) {
                var propNameStr = "  " + padWithSpaces(toStr(p), maxLen + 2);
                var propVal;
                try {
                    propVal = splitIntoLines(toStr(obj[p])).join(padWithSpaces(newLine, maxLen + 6))
                } catch (ex) {
                    propVal = "[Error obtaining property. Details: " + getExceptionMessage(ex) + "]"
                }
                propList.push(propNameStr + propVal)
            }
            return propList.join(newLine)
        }
        var nodeTypes = {
            ELEMENT_NODE: 1,
            ATTRIBUTE_NODE: 2,
            TEXT_NODE: 3,
            CDATA_SECTION_NODE: 4,
            ENTITY_REFERENCE_NODE: 5,
            ENTITY_NODE: 6,
            PROCESSING_INSTRUCTION_NODE: 7,
            COMMENT_NODE: 8,
            DOCUMENT_NODE: 9,
            DOCUMENT_TYPE_NODE: 10,
            DOCUMENT_FRAGMENT_NODE: 11,
            NOTATION_NODE: 12
        };
        var preFormattedElements = ["script", "pre"];
        var emptyElements = ["br", "img", "hr", "param", "link", "area", "input", "col", "base", "meta"];
        var indentationUnit = "  ";
        function getXhtml(rootNode, includeRootNode, indentation, startNewLine, preformatted) {
            includeRootNode = typeof includeRootNode == "undefined" ? true : !!includeRootNode;
            if (typeof indentation != "string")
                indentation = "";
            startNewLine = !!startNewLine;
            preformatted = !!preformatted;
            var xhtml;
            function isWhitespace(node) {
                return node.nodeType == nodeTypes.TEXT_NODE && /^[ \t\r\n]*$/.test(node.nodeValue)
            }
            function fixAttributeValue(attrValue) {
                return attrValue.toString().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;")
            }
            function getStyleAttributeValue(el) {
                var stylePairs = el.style.cssText.split(";");
                var styleValue = "";
                for (var j = 0, len = stylePairs.length; j < len; j++) {
                    var nameValueBits = stylePairs[j].split(":");
                    var props = [];
                    if (!/^\s*$/.test(nameValueBits[0]))
                        props.push(trim(nameValueBits[0]).toLowerCase() + ":" + trim(nameValueBits[1]));
                    styleValue = props.join(";")
                }
                return styleValue
            }
            function getNamespace(el) {
                if (el.prefix)
                    return el.prefix;
                else if (el.outerHTML) {
                    var regex = new RegExp("<([^:]+):" + el.tagName + "[^>]*>","i");
                    if (regex.test(el.outerHTML))
                        return RegExp.$1.toLowerCase()
                }
                return ""
            }
            var lt = "<";
            var gt = ">";
            var i, len;
            if (includeRootNode && rootNode.nodeType != nodeTypes.DOCUMENT_FRAGMENT_NODE)
                switch (rootNode.nodeType) {
                case nodeTypes.ELEMENT_NODE:
                    var tagName = rootNode.tagName.toLowerCase();
                    xhtml = startNewLine ? newLine + indentation : "";
                    xhtml += lt;
                    var prefix = getNamespace(rootNode);
                    var hasPrefix = !!prefix;
                    if (hasPrefix)
                        xhtml += prefix + ":";
                    xhtml += tagName;
                    for (i = 0,
                    len = rootNode.attributes.length; i < len; i++) {
                        var currentAttr = rootNode.attributes[i];
                        if (!currentAttr.specified || currentAttr.nodeValue === null || currentAttr.nodeName.toLowerCase() === "style" || typeof currentAttr.nodeValue !== "string" || currentAttr.nodeName.indexOf("_moz") === 0)
                            continue;
                        xhtml += " " + currentAttr.nodeName.toLowerCase() + '="';
                        xhtml += fixAttributeValue(currentAttr.nodeValue);
                        xhtml += '"'
                    }
                    if (rootNode.style.cssText) {
                        var styleValue = getStyleAttributeValue(rootNode);
                        if (styleValue !== "")
                            xhtml += ' style="' + getStyleAttributeValue(rootNode) + '"'
                    }
                    if (array_contains(emptyElements, tagName) || hasPrefix && !rootNode.hasChildNodes())
                        xhtml += "/" + gt;
                    else {
                        xhtml += gt;
                        var childStartNewLine = !(rootNode.childNodes.length === 1 && rootNode.childNodes[0].nodeType === nodeTypes.TEXT_NODE);
                        var childPreformatted = array_contains(preFormattedElements, tagName);
                        for (i = 0,
                        len = rootNode.childNodes.length; i < len; i++)
                            xhtml += getXhtml(rootNode.childNodes[i], true, indentation + indentationUnit, childStartNewLine, childPreformatted);
                        var endTag = lt + "/" + tagName + gt;
                        xhtml += childStartNewLine ? newLine + indentation + endTag : endTag
                    }
                    return xhtml;
                case nodeTypes.TEXT_NODE:
                    if (isWhitespace(rootNode))
                        xhtml = "";
                    else {
                        if (preformatted)
                            xhtml = rootNode.nodeValue;
                        else {
                            var lines = splitIntoLines(trim(rootNode.nodeValue));
                            var trimmedLines = [];
                            for (i = 0,
                            len = lines.length; i < len; i++)
                                trimmedLines[i] = trim(lines[i]);
                            xhtml = trimmedLines.join(newLine + indentation)
                        }
                        if (startNewLine)
                            xhtml = newLine + indentation + xhtml
                    }
                    return xhtml;
                case nodeTypes.CDATA_SECTION_NODE:
                    return "<![CDA" + "TA[" + rootNode.nodeValue + "]" + "]>" + newLine;
                case nodeTypes.DOCUMENT_NODE:
                    xhtml = "";
                    for (i = 0,
                    len = rootNode.childNodes.length; i < len; i++)
                        xhtml += getXhtml(rootNode.childNodes[i], true, indentation);
                    return xhtml;
                default:
                    return ""
                }
            else {
                xhtml = "";
                for (i = 0,
                len = rootNode.childNodes.length; i < len; i++)
                    xhtml += getXhtml(rootNode.childNodes[i], true, indentation + indentationUnit);
                return xhtml
            }
        }
        function createCommandLineFunctions() {
            ConsoleAppender.addGlobalCommandLineFunction("$", function(appender, args, returnValue) {
                return document.getElementById(args[0])
            });
            ConsoleAppender.addGlobalCommandLineFunction("dir", function(appender, args, returnValue) {
                var lines = [];
                for (var i = 0, len = args.length; i < len; i++)
                    lines[i] = dir(args[i]);
                return lines.join(newLine + newLine)
            });
            ConsoleAppender.addGlobalCommandLineFunction("dirxml", function(appender, args, returnValue) {
                var lines = [];
                for (var i = 0, len = args.length; i < len; i++)
                    lines[i] = getXhtml(args[i]);
                return lines.join(newLine + newLine)
            });
            ConsoleAppender.addGlobalCommandLineFunction("cd", function(appender, args, returnValue) {
                var win, message;
                if (args.length === 0 || args[0] === "") {
                    win = window;
                    message = "Command line set to run in main window"
                } else if (args[0].window == args[0]) {
                    win = args[0];
                    message = "Command line set to run in frame '" + args[0].name + "'"
                } else {
                    win = window.frames[args[0]];
                    if (win)
                        message = "Command line set to run in frame '" + args[0] + "'";
                    else {
                        returnValue.isError = true;
                        message = "Frame '" + args[0] + "' does not exist";
                        win = appender.getCommandWindow()
                    }
                }
                appender.setCommandWindow(win);
                return message
            });
            ConsoleAppender.addGlobalCommandLineFunction("clear", function(appender, args, returnValue) {
                returnValue.appendResult = false;
                appender.clear()
            });
            ConsoleAppender.addGlobalCommandLineFunction("keys", function(appender, args, returnValue) {
                var keys = [];
                for (var k in args[0])
                    keys.push(k);
                return keys
            });
            ConsoleAppender.addGlobalCommandLineFunction("values", function(appender, args, returnValue) {
                var values = [];
                for (var k in args[0])
                    try {
                        values.push(args[0][k])
                    } catch (ex) {
                        logLog.warn("values(): Unable to obtain value for key " + k + ". Details: " + getExceptionMessage(ex))
                    }
                return values
            });
            ConsoleAppender.addGlobalCommandLineFunction("expansionDepth", function(appender, args, returnValue) {
                var expansionDepth = parseInt(args[0], 10);
                if (isNaN(expansionDepth) || expansionDepth < 0) {
                    returnValue.isError = true;
                    return "" + args[0] + " is not a valid expansion depth"
                } else {
                    appender.setCommandLineObjectExpansionDepth(expansionDepth);
                    return "Object expansion depth set to " + expansionDepth
                }
            })
        }
        function init() {
            createCommandLineFunctions()
        }
        init()
    }
    )();
    function createDefaultLogger() {
        var logger = log4javascript.getLogger(defaultLoggerName);
        var a = new log4javascript.PopUpAppender;
        logger.addAppender(a);
        return logger
    }
    log4javascript.setDocumentReady = function() {
        pageLoaded = true;
        log4javascript.dispatchEvent("load", {})
    }
    ;
    if (window.addEventListener)
        window.addEventListener("load", log4javascript.setDocumentReady, false);
    else if (window.attachEvent)
        window.attachEvent("onload", log4javascript.setDocumentReady);
    else {
        var oldOnload = window.onload;
        if (typeof window.onload != "function")
            window.onload = log4javascript.setDocumentReady;
        else
            window.onload = function(evt) {
                if (oldOnload)
                    oldOnload(evt);
                log4javascript.setDocumentReady()
            }
    }
    return log4javascript
}, this);
function TrlUtils() {
    return TrlUtils
}
TrlUtils.priorPLBOnClickStillPending = false;
TrlUtils.priorPRBOnClickStillPending = false;
TrlUtils.debug = false;
TrlUtils.EXECUTE_SCRIPT_RESULT_COMMAND = "ExecuteScriptResult";
TrlUtils.EXECUTE_SCRIPT_PAGE_RENDERED_COMMAND = "ExecuteScriptPageRendered";
TrlUtils.proeCommandToLogTiming = null;
var trlUtilsLog = null;
if ("log4javascript"in window)
    trlUtilsLog = log4javascript.getLogger("PTC.cadx.common.trlUtils");
else {
    var element = document.createElement("script");
    element.src = "netmarkets/javascript/util/log4javascript/log4javascript.js";
    document.getElementsByTagName("head")[0].appendChild(element);
    TrlUtils.waitForLog4javascriptTimer = null;
    TrlUtils.waitForLog4javascriptTimer = setInterval(function() {
        if ("log4javascript"in window) {
            trlUtilsLog = log4javascript.getLogger("PTC.cadx.common.trlUtils");
            clearInterval(TrlUtils.waitForLog4javascriptTimer);
            TrlUtils.waitForLog4javascriptTimer = null
        }
    }, 100)
}
if (!("s_wfenv"in window))
    var s_wfenv = null;
if (!("legacyAjaxSupported"in window))
    var legacyAjaxSupported = null;
var datecode = null;
var proe_supports_window_param = null;
var proe_supports_window_open_close_param = null;
var parent_result = false;
var WF_TRAIL_SYNC_DIV_ID = "wf_trail_sync";
function ProcessRelUrl(url) {
    var dot_regexp1 = /\.\//g;
    var dot_regexp2 = /\/\.$/;
    var doubledot_regexp1 = /\w+\/\.\.\//g;
    var doubledot_regexp2 = /\w+\/\.\.$/;
    var empty_replacestr = "";
    var slash_replacestr = "/";
    var returl = url;
    while (returl.indexOf("/../") != -1)
        returl = returl.replace(doubledot_regexp1, empty_replacestr);
    returl = returl.replace(doubledot_regexp2, empty_replacestr);
    while (returl.indexOf("./") != -1)
        returl = returl.replace(dot_regexp1, empty_replacestr);
    returl = returl.replace(dot_regexp2, slash_replacestr);
    return returl
}
function GetAbsUrl(url, base_url) {
    var base_url_to_use = null;
    var returl = null;
    var scheme_regexp = /^[A-Za-z0-9+.-]+:/;
    if (base_url == null || base_url == "")
        return url;
    if (url == null || url == "")
        return base_url;
    if (url.match(scheme_regexp) != null)
        return url;
    if (url.charAt(0) == "/") {
        for (u = 0,
        b = 0; b < base_url.length; b++)
            if (base_url.charAt(b) == "/")
                if (++u == 3) {
                    base_url_to_use = base_url.substring(0, b);
                    break
                }
        returl = base_url_to_use + url
    } else {
        var i = base_url.indexOf("?");
        if (i > 0)
            base_url_to_use = base_url.substring(0, i);
        else
            base_url_to_use = base_url;
        returl = base_url_to_use.substring(0, base_url_to_use.lastIndexOf("/") + 1) + url;
        returl = ProcessRelUrl(returl)
    }
    if (returl == null)
        returl = url;
    return returl
}
function ProExec(cmd) {
    if (top.window.external && top.window.external.ptc) {
        TrlUtils.logTimingForAsyncProECommandVoid(cmd);
        var cmdResult = top.window.external.ptc(cmd);
        return cmdResult
    }
    return null
}
function ProECommandVoid(cmd) {
    if (isWfTrlReplay() || isWfTrlRecord())
        ProExec("0" + cmd);
    else {
        cmd = cmd.replace(/[\n]/g, "\\n");
        cmd = cmd.replace(/[\r]/g, "\\r");
        cmd = cmd.replace(/[\']/g, "\\'");
        setTimeout("_ProECommandVoid('" + cmd + "')", 5)
    }
}
function _ProECommandVoid(cmd) {
    ProExec("0" + cmd)
}
function ProECommand(cmd) {
    return ProExec("1" + cmd)
}
function ProExecWithWindow(cmd) {
    if (top.window.external && top.window.external.ptc)
        return top.window.external.ptc(cmd, window);
    return null
}
function ProECommandVoidWithWindow(cmd) {
    if (isWfTrlReplay())
        ProExecWithWindow("0" + cmd);
    else {
        cmd = cmd.replace(/[\n]/g, "\\n");
        cmd = cmd.replace(/[\r]/g, "\\r");
        cmd = cmd.replace(/[']/g, "\\'");
        setTimeout("_ProECommandVoidWithWindow('" + cmd + "')", 5)
    }
}
function _ProECommandVoidWithWindow(cmd) {
    ProExecWithWindow("0" + cmd)
}
function ProECommandWithWindow(cmd) {
    return ProExecWithWindow("1" + cmd)
}
var alertShownForBridgeCallFailure = false;
function wfenv() {
    if (s_wfenv != null)
        return s_wfenv;
    if (top.window.external && top.window.external.ptc) {
        var succeeded = false;
        try {
            var failureResultText = "";
            var reqConfig = {
                onSuccess: function(response) {
                    trlUtilsLog.debug("JSONB_getWfBrowserEnv call succeeded.");
                    if (typeof response.GetWfBrowserEnvResult !== "undefined")
                        s_wfenv = response.GetWfBrowserEnvResult;
                    else {
                        failureResultText = "JSONB_getWfBrowserEnv call does not return GetWSFrameCountResult!";
                        trlUtilsLog.error(failureResultText)
                    }
                    succeeded = true
                },
                onFailure: function(resultCode, resultCodeText) {
                    failureResultText = "JSONB_getWfBrowserEnv call failed! resultCode: " + resultCode + ", result text: " + resultCodeText;
                    trlUtilsLog.error(failureResultText)
                },
                asynchronous: false
            };
            var paramsObj = {
                Request: null
            };
            trlUtilsLog.debug("JSONB_getWfBrowserEnv call starts");
            new PTC.JSBridge.Request("JSONB_getWfBrowserEnv",paramsObj,reqConfig);
            trlUtilsLog.debug("JSONB_getWfBrowserEnv call exits")
        } catch (e) {
            succeeded = false;
            failureResultText += e.toString();
            trlUtilsLog.error("TrlUtils.wfenv() - got exception - ", e)
        }
        if (!succeeded && !alertShownForBridgeCallFailure) {
            alert("Unexpected error!\r\n" + failureResultText);
            alertShownForBridgeCallFailure = true
        }
    }
    return s_wfenv
}
function isWf() {
    return navigator.userAgent.toLowerCase().indexOf("wildfire") > -1 || navigator.userAgent.toLowerCase().indexOf("creo browser") > -1
}
function isAjaxJSCBSupported(cbName) {
    var isCBSupported = false;
    var reqConfig = {
        onSuccess: function(response) {
            PTC.JSBridge.log.debug("JSONB_IsAjaxJSCBSupported call succeeded.");
            isCBSupported = response.IsAjaxJSCBSupportedResult === "true"
        },
        onFailure: function(resultCode, resultCodeText) {
            PTC.JSBridge.log.debug("isAjaxJSCBSupported is false, using old JSCB");
            isCBSupported = false
        },
        asynchronous: false
    };
    var paramsObj = {
        CBName: cbName
    };
    new PTC.JSBridge.Request("JSONB_IsAjaxJSCBSupported",paramsObj,reqConfig);
    return isCBSupported
}
function isLegacyAjaxSupported(cbName) {
    if (typeof cbName !== "undefined")
        return isAjaxJSCBSupported(cbName);
    else {
        if (legacyAjaxSupported != null)
            return legacyAjaxSupported;
        var reqConfig = {
            onSuccess: function(response) {
                PTC.JSBridge.log.debug("JSONB_getIsLegacyAjaxSupported call succeeded.");
                legacyAjaxSupported = response.getIsLegacyAjaxSupportedResult === "true"
            },
            onFailure: function(resultCode, resultCodeText) {
                PTC.JSBridge.log.debug("isLegacyAjaxSupported is false, using old JSCB");
                legacyAjaxSupported = false
            },
            asynchronous: false
        };
        var paramsObj = {
            Request: null
        };
        new PTC.JSBridge.Request("JSONB_getIsLegacyAjaxSupported",paramsObj,reqConfig);
        return legacyAjaxSupported
    }
}
function isWfTrl() {
    var env = wfenv();
    var rv = env != null && env != "";
    if (rv)
        rv = getWfEnv("Trail-Record") === "on";
    return rv
}
function isWfTrlReplay() {
    return isWfTrl() && getWfEnv("Trail-Replay") === "on"
}
function isWfTrlRecord() {
    return isWfTrl() && getWfEnv("Trail-Replay") === "off"
}
function getWfEnv(name) {
    var rv = null;
    var env = wfenv();
    if (isWf()) {
        var param = env[name];
        if (typeof param !== "undefined")
            rv = param
    }
    return rv
}
function getResultFromTrl(cmd, str) {
    trlUtilsLog.info("trlUtils.getResultFromTrl(): Reading trail file for ", cmd, "\tdialog message: ", str);
    var rv = null;
    var trl = ProECommand("TrlRead");
    trlUtilsLog.info("trlUtils.getResultFromTrl(): trl got from TrlRead : ", trl);
    if (!trl) {
        ProECommandVoid("TrlOOS" + "trl.js:getResultFromTrl()\t no recorded trail line found for javascript popup dialog: " + cmd);
        ProECommandVoid("TrlOOS" + "trlUtils.js:getResultFromTrl()\t was expecting trail line for javascript popup message : " + str);
        trlUtilsLog.warn("trlUtils.js:getResultFromTrl(): trl is undefined for while reading trail line for: ", cmd, " with message : ", str);
        return rv
    }
    var resArr = trl.split("`");
    if (!resArr)
        ProECommandVoid("TrlOOS" + "trl.js:getResultFromTrl()\ntrl.split failed");
    else if (cmd != resArr[1]) {
        ProECommandVoid("TrlOOS" + "trlUtils.js:getResultFromTrl()\n" + "\tcmd = " + cmd + "\n\tresArr[1] = " + resArr[1]);
        ProECommandVoid("TrlOOS" + "trlUtils.js:getResultFromTrl(): Trying to read trail line for: " + cmd + "\n" + "\tInstead found this trail line: " + resArr);
        ProECommandVoid("TrlOOS" + "trlUtils.js:getResultFromTrl()\t was expecting trail line for javascript popup message : " + str);
        trlUtilsLog.warn("trlUtils.js:getResultFromTrl(): Trying to read trail line for: ", cmd, " Instead found this trail line: ", resArr)
    } else if (resArr.length == 5 && cmd == "alert")
        rv = true;
    else if (resArr.length == 7 && (cmd == "prompt" || cmd == "confirm" || cmd == "HTMLPopUp")) {
        var value = resArr[resArr.length - 2];
        if (cmd == "confirm")
            rv = value == "true";
        else
            rv = value
    } else
        ProECommandVoid("TrlOOS" + "trl.js:getResultFromTrl()");
    return rv
}
function wfconfirm(str) {
    var rv = null;
    if (isWfTrlReplay()) {
        trlUtilsLog.info("trlUtils.wfconfirm(): Reading trail file for confirm dialog string: ", str);
        rv = getResultFromTrl("confirm", str)
    } else {
        rv = window.confirm(str);
        if (isWfTrlRecord())
            ProECommandVoid("TrlWrite" + "`confirm`" + " `" + str + "`" + " `" + rv + "`")
    }
    return rv
}
function wfconfirm_gen(str) {
    var rv = null;
    if (isWfTrlReplay()) {
        trlUtilsLog.info("trlUtils.wfconfirm_gen(): Reading trail file for confirm dialog string: ", str);
        rv = getResultFromTrl("confirm", str)
    } else {
        rv = window.confirm(str);
        if (isWfTrlRecord())
            ProECommandVoid("TrlWrite" + "0?`confirm`" + " `" + str + "`" + " `" + rv + "`")
    }
    return rv
}
function wfalert(str) {
    if (isWfTrlReplay()) {
        trlUtilsLog.info("trlUtils.wfalert(): Reading trail file for alert dialog string: ", str);
        getResultFromTrl("alert", str)
    } else {
        window.alert(str);
        if (isWfTrlRecord())
            ProECommandVoid("TrlWrite" + "`alert`" + " `" + str + "`")
    }
}
function wfalert_gen(str) {
    if (isWfTrlReplay()) {
        trlUtilsLog.info("trlUtils.wfalert_gen(): Reading trail file for alert dialog string: ", str);
        getResultFromTrl("alert", str)
    } else {
        window.alert(str);
        if (isWfTrlRecord())
            ProECommandVoid("TrlWrite" + "0?`alert`" + " `" + str + "`")
    }
}
function wfprompt(msg, defVal) {
    var rv = null;
    if (!defVal)
        defVal = "";
    if (isWfTrlReplay())
        rv = getResultFromTrl("prompt", msg);
    else {
        rv = window.prompt(msg, defVal);
        if (isWfTrlRecord())
            ProECommandVoid("TrlWrite" + "`prompt`" + " `" + msg + "`" + " `" + rv + "`")
    }
    return rv
}
function wfprompt_gen(msg, defVal) {
    var rv = null;
    if (!defVal)
        defVal = "";
    if (isWfTrlReplay())
        rv = getResultFromTrl("prompt", msg);
    else {
        rv = window.prompt(msg, defVal);
        if (isWfTrlRecord())
            ProECommandVoid("TrlWrite" + "0?`prompt`" + " `" + msg + "`" + " `" + rv + "`")
    }
    return rv
}
function ClrTrailSyncButtons() {
    if (!isWfTrl())
        return;
    var elem = getWfTrailSyncDivElement();
    if (elem != null)
        elem.innerHTML = ""
}
function GenTrailSyncButton(btnName) {
    GenTrailSyncButtonWithOnclickFunction(btnName)
}
function GenTrailSyncButtonWithOnclick(btnName, onclickHandlingExpression) {
    GenTrailSyncButtonWithOnclickFunction(btnName, function() {
        eval(onclickHandlingExpression)
    })
}
function GenTrailSyncButtonWithOnclickFunction(btnName, onclickFunc) {
    if (!isWfTrl())
        return;
    trlUtilsLog.info("Entered TrlUtils.GenTrailSyncButtonWithOnclickFunction for ", btnName);
    var divElem = getWfTrailSyncDivElement();
    if (divElem != null) {
        TrlUtils.checkForPriorTrailSyncButtonOnClickStillPending(btnName);
        var buttonElem = top.document.createElement("button");
        buttonElem.id = btnName;
        buttonElem.style.display = "none";
        if (typeof onclickFunc == "function") {
            trlUtilsLog.info("TrlUtils.GenTrailSyncButtonWithOnclickFunction: Attaching onclickFunc handler to ", buttonElem.id, " button to be executed when onclick event is fired on it.");
            buttonElem.onclick = function() {
                trlUtilsLog.info("TrlUtils.GenTrailSyncButtonWithOnclickFunction(): The onclick handler execution started for ", buttonElem.id, " element.");
                onclickFunc();
                TrlUtils.defaultOnclickHandlerForTrailSyncButton(this)
            }
        } else {
            trlUtilsLog.info("TrlUtils.GenTrailSyncButtonWithOnclickFunction: no explicit onclickFunc specified. Registering default onclick handler.");
            buttonElem.onclick = function(evt) {
                TrlUtils.defaultOnclickHandlerForTrailSyncButton(this)
            }
        }
        divElem.appendChild(buttonElem)
    } else
        trlUtilsLog.warn("GenTrailSyncButtonWithOnclickFunction: getWfTrailSyncDivElement returned null?")
}
TrlUtils.checkForPriorTrailSyncButtonOnClickStillPending = function(trailSyncButtonId) {
    var preExistingButtonElem = top.document.getElementById(trailSyncButtonId);
    if (preExistingButtonElem && trailSyncButtonId == "PageLoadedButton") {
        TrlUtils.priorPLBOnClickStillPending = true;
        trlUtilsLog.warn("trlUtils.checkForPriorTrailSyncButtonOnClickStillPending: Prior onclick event is still pending for ", trailSyncButtonId, " element when this onclick event is fired. Investigate and put proper trail sync hook to fix this trail racing condition.")
    } else
        TrlUtils.priorPLBOnClickStillPending = false;
    if (preExistingButtonElem && trailSyncButtonId == "PageRenderedButton") {
        TrlUtils.priorPRBOnClickStillPending = true;
        trlUtilsLog.warn("trlUtils.checkForPriorTrailSyncButtonOnClickStillPending: Prior onclick event is still pending for ", trailSyncButtonId, " element when this onclick event is fired. Investigate and put proper trail sync hook to fix this trail racing condition.")
    } else
        TrlUtils.priorPRBOnClickStillPending = false
}
;
TrlUtils.genTrailSyncPageRenderedButton = function(onclickFunc) {
    GenTrailSyncButtonWithOnclickFunction("PageRenderedButton", onclickFunc)
}
;
function GenTrailSyncPageLoadedButton() {
    GenTrailSyncButton("PageLoadedButton")
}
function GenTrailSyncPageRenderedButton() {
    GenTrailSyncButton("PageRenderedButton")
}
function ClrTrailSyncButtons_cdip() {
    if (!isWfTrl())
        return;
    var elem = parent.document.getElementById("wf_trail_sync");
    if (elem != null)
        elem.innerHTML = ""
}
function GenTrailSyncPageLoadedButton_cdip() {
    GenTrailSyncPageLoadedButton()
}
function GenTrailSyncPageRenderedButton_cdip() {
    GenTrailSyncPageRenderedButton()
}
function wfWindowOpenModal(url, name, opts) {
    if (isWfTrlRecord()) {
        var rv = null;
        window.open(url, name, opts);
        rv = parent_result;
        ProECommandVoid("TrlWrite" + "0?`HTMLPopUp`" + " `" + url + "`" + " `" + rv + "`")
    } else if (isWfTrlReplay())
        parent_result = getResultFromTrl("HTMLPopUp");
    else
        window.open(url, name, opts);
    return parent_result
}
function wfWindowOpenIEModal(url, name, opts) {
    if (isWfTrlRecord()) {
        var rv = null;
        window.showModalDialog(url, name, opts);
        rv = parent_result;
        ProECommandVoid("TrlWrite" + "0?`HTMLPopUp`" + " `" + url + "`" + " `" + rv + "`")
    } else if (isWfTrlReplay())
        parent_result = getResultFromTrl("HTMLPopUp");
    else
        window.showModalDialog(url, name, opts);
    return parent_result
}
function wfWindowOpen(url, name, opts) {
    try {
        trlUtilsLog.info("Entered wfWindowOpen")
    } catch (e) {}
    try {
        var popupWin = window.open(url, name, opts);
        if (Ext.isGecko && !popupWin)
            wfalert(bundleHandler.get("com.ptc.core.htmlcomp.htmlcompResource.FF_FAILED_TO_OPEN_PUPUP_WINDOW"));
        else
            setTimeout(function() {
                popupWin.focus()
            }, 1);
        return popupWin
    } catch (e) {
        try {
            trlUtilsLog.warn("trlUtils.wfWindowOpen: window.open has thrown an exception. Unable to open window - ", name, e)
        } catch (e) {}
    }
}
function wfWindowClose() {
    if (!opener)
        trlUtilsLog.warn("wfWindowClose: wfWindowClose called from a window which is not a popup?");
    if ("PTC"in window && "log"in PTC)
        PTC.log.sendAllMessages();
    top.close()
}
function getCookieVal(offset) {
    var endstr = document.cookie.indexOf(";", offset);
    if (endstr == -1)
        endstr = document.cookie.length;
    return unescape(document.cookie.substring(offset, endstr))
}
function GetCookie(name) {
    var arg = name + "=";
    var alen = arg.length;
    var clen = document.cookie.length;
    var i = 0;
    while (i < clen) {
        var j = i + alen;
        if (document.cookie.substring(i, j) == arg)
            return getCookieVal(j);
        i = document.cookie.indexOf(" ", i) + 1;
        if (i == 0)
            break
    }
    return null
}
function ProETrailOOS(msg) {
    ProECommandVoid("TrlOOS?" + msg)
}
function ProETrailWrite(cmd) {
    ProECommandVoid("JavaScript Record('" + cmd + "')")
}
function wfWindowCloseMyWindow(myWindow) {
    try {
        _closeMyWindow(myWindow)
    } catch (e) {}
}
function _closeMyWindow(myWindow) {
    try {
        if (myWindow && !myWindow.closed)
            myWindow.close()
    } catch (e) {
        if (e.description && /permission/i.test(e.description))
            trlUtilsLog.warn("_closeMyWindow : permission error occured trying to close window");
        else
            trlUtilsLog.warn("_closeMyWindow : error occured trying to close window")
    }
}
function createWfTrailSyncDivIfNotFound() {
    if (top.document.getElementById(WF_TRAIL_SYNC_DIV_ID) == null) {
        var wfTrailSyncDiv = top.document.createElement("div");
        wfTrailSyncDiv.id = WF_TRAIL_SYNC_DIV_ID;
        wfTrailSyncDiv.style.display = "none";
        top.document.body.appendChild(wfTrailSyncDiv)
    }
}
function getWfTrailSyncDivElement() {
    var elem = top.document.getElementById(WF_TRAIL_SYNC_DIV_ID);
    if (elem == null) {
        createWfTrailSyncDivIfNotFound();
        elem = top.document.getElementById(WF_TRAIL_SYNC_DIV_ID)
    }
    return elem
}
function processAsPageRenderedButtonOnClickCB(cbFunction) {
    if (typeof isServerRegistered == "undefined")
        trlUtilsLog.warn("isServerRegistered not defined? processAsPageRenderedButtonOnClickCB call ignored. Function cbFunction was executed directly without any trail synchronization.");
    if (isWf() && typeof isServerRegistered != "undefined" && (isServerRegistered || isServerRegistered == "true")) {
        ProECommandVoid("ExecuteScriptPageRendered?");
        if (isWfTrlReplay())
            GenTrailSyncButtonWithOnclickFunction("PageRenderedButton", cbFunction);
        else {
            GenTrailSyncPageRenderedButton();
            if (typeof cbFunction == "function")
                cbFunction()
        }
    } else {
        trlUtilsLog.info("isWf is false OR isServerRegistered is not defined or false");
        if (typeof cbFunction != "undefined")
            cbFunction()
    }
}
TrlUtils.execProeCommandVoidWithPageLoadedButtonOnClickCB = function(commandString, cbFunction) {
    trlUtilsLog.debug("Entered execProeCommandVoidWithPageLoadedButtonOnClickCB");
    ProECommandVoid(commandString);
    if (isWfTrlReplay()) {
        trlUtilsLog.debug("execProeCommandVoidWithPageLoadedButtonOnClickCB: in replay mode");
        GenTrailSyncButtonWithOnclickFunction("PageLoadedButton", cbFunction)
    } else {
        GenTrailSyncPageLoadedButton();
        if (typeof cbFunction == "function")
            cbFunction();
        else
            trlUtilsLog.debug("execProeCommandVoidWithPageLoadedButtonOnClickCB: No call back function was specified")
    }
}
;
TrlUtils.defaultOnclickHandlerForTrailSyncButton = function(buttonElem) {
    if (isWfTrlReplay())
        if (buttonElem)
            if (buttonElem.id && (buttonElem.id == "PageLoadedButton" || buttonElem.id == "PageRenderedButton")) {
                if (buttonElem.id == "PageLoadedButton" && TrlUtils.priorPLBOnClickStillPending || buttonElem.id == "PageRenderedButton" && TrlUtils.priorPRBOnClickStillPending) {
                    trlUtilsLog.warn("TrlUtils.defaultOnclickHandlerForTrailSyncButton: trail sync button ", buttonElem.id, " was NOT removed after onclick event on it, as prior onclick event on this button is still pending. Some trail synchronization logic is missing and should be corrected to avoid possible trail replay racing situation.");
                    return
                }
                if (buttonElem.parentNode) {
                    buttonElem.parentNode.removeChild(buttonElem);
                    trlUtilsLog.info("TrlUtils.defaultOnclickHandlerForTrailSyncButton: Element ", buttonElem.id, " was removed from DOM after onclick event on this element.")
                } else
                    trlUtilsLog.warn("TrlUtils.defaultOnclickHandlerForTrailSyncButton: buttonElem.parentNode undefined ? for Element ", buttonElem.id)
            } else
                trlUtilsLog.warn("TrlUtils.defaultOnclickHandlerForTrailSyncButton: Onclick event target ", buttonElem, " is invalid and so it was not removed from DOM.");
        else
            trlUtilsLog.warn("TrlUtils.defaultOnclickHandlerForTrailSyncButton: trail sync button could not be removed as it was not found.");
    else
        ;
}
;
TrlUtils.isExecuteScriptResultCommand = function(commandString) {
    if (commandString)
        return commandString.indexOf(TrlUtils.EXECUTE_SCRIPT_RESULT_COMMAND) == 1;
    else
        trlUtilsLog.warn("TrlUtils.isExecuteScriptResultCommand: Invalid commandString: ", commandString)
}
;
TrlUtils.isExecuteScriptPageRenderedCommand = function(commandString) {
    if (commandString)
        return commandString.indexOf(TrlUtils.EXECUTE_SCRIPT_PAGE_RENDERED_COMMAND) == 1;
    else
        trlUtilsLog.warn("TrlUtils.isExecuteScriptPageRenderedCommand: Invalid commandString: ", commandString)
}
;
TrlUtils.isAsyncProECommandVoid = function(cmd) {
    var asyncProECommandVoid = false;
    if (cmd.substring(0, 1) == "0") {
        asyncProECommandVoid = true;
        if (TrlUtils.isExecuteScriptPageRenderedCommand(cmd) || cmd.indexOf("SetTrailRecordPolicy") > 0 || cmd.indexOf("JavaScript Record") > 0 || cmd.indexOf("TrlOOS") > 0 || cmd.indexOf("Wait For ") > 0)
            asyncProECommandVoid = false
    }
    return asyncProECommandVoid
}
;
TrlUtils.logProECommandResponse = function(cmd, cmdResult) {
    trlUtilsLog.info("ProECommand executed: " + cmd);
    if (cmd.substring(0, 1) == "1") {
        var commandName = TrlUtils.getCommandName(cmd);
        trlUtilsLog.info("ProECommand ", commandName, " response string: ");
        trlUtilsLog.info(cmdResult)
    }
}
;
TrlUtils.logTimingForAsyncProECommandVoid = function(cmd) {
    if (TrlUtils.isAsyncProECommandVoid(cmd)) {
        var commandName = TrlUtils.getCommandName(cmd);
        trlUtilsLog.info("Execution started for ", commandName, " : ", (new Date).toString());
        TrlUtils.proeCommandToLogTiming = commandName
    } else if (TrlUtils.isExecuteScriptResultCommand(cmd))
        if (TrlUtils.proeCommandToLogTiming) {
            var commandName = TrlUtils.proeCommandToLogTiming;
            trlUtilsLog.info("Execution ended for ", commandName, " : ", (new Date).toString());
            TrlUtils.proeCommandToLogTiming = null
        }
}
;
TrlUtils.getCommandName = function(fullyFormedCommandString) {
    var queryStringSeparatorIndex = fullyFormedCommandString.indexOf("?") > 0 ? fullyFormedCommandString.lastIndexOf("?") : fullyFormedCommandString.length;
    return fullyFormedCommandString.substring(0, queryStringSeparatorIndex)
}
;
Creo = {
    _datecode: null,
    _dateCodeMajorVer: null,
    _dateCodeMinorVer: null,
    _majorVerLength: 3,
    _isCreo: null,
    _isUwgm: null,
    datecode_K03: "260",
    datecode_L03: "310",
    datecode_L05: "320",
    datecode_P10: "330",
    datecode_P20: "340",
    isK03: function(orLater) {
        return this.isVer(this.datecode_K03, orLater)
    },
    isL03: function(orLater) {
        return this.isVer(this.datecode_L03, orLater)
    },
    isL05: function(orLater) {
        return this.isVer(this.datecode_L05, orLater)
    },
    isP10: function(orLater) {
        return this.isVer(this.datecode_P10, orLater)
    },
    isP20: function(orLater) {
        return this.isVer(this.datecode_P20, orLater)
    },
    isVer: function(ver, orLater) {
        var majorVer = this.getDateCodeMajorVer();
        if (majorVer)
            return orLater ? parseInt(majorVer) >= parseInt(ver) : majorVer === ver;
        else
            trlUtilsLog.info("Unable to obtain Creo.getDateCodeMajorVer()! Returning false (undefined). This may indicate standalone browser usage")
    },
    getDateCode: function() {
        if (this._datecode === null) {
            var dc = getWfEnv("Creo-Datecode") || getWfEnv("WF-ProE-Datecode");
            if (dc)
                this._datecode = dc;
            else
                trlUtilsLog.info("Unable to obtain Creo._datecode! Returning null, which may indicate standalone browser usage, not error.")
        }
        return this._datecode
    },
    getDateCodeMajorVer: function() {
        if (this._dateCodeMajorVer === null) {
            var dc = this.getDateCode();
            if (dc)
                this._dateCodeMajorVer = dc.substring(0, this._majorVerLength);
            else
                trlUtilsLog.info("Unable to obtain Creo._datecodeMajorVer! Returning null, which may indicate standalone browser usage.")
        }
        return this._dateCodeMajorVer
    },
    getDateCodeMinorVer: function() {
        if (this._dateCodeMinorVer === null) {
            var dc = this.getDateCode();
            if (dc)
                this._dateCodeMinorVer = dc.substring(this._majorVerLength);
            else
                trlUtilsLog.info("Unable to obtain Creo._datecodeMinorVer! Returning null, which may indicate standalone browser usage.")
        }
        return this._dateCodeMinorVer
    },
    isCreo: function() {
        if (this._isCreo !== null)
            return this._isCreo;
        else {
            var userAgent = navigator.userAgent.toLowerCase();
            this._isCreo = (userAgent.indexOf("wildfire") >= 0 || userAgent.indexOf("creo browser") >= 0) && userAgent.indexOf("uwgm") < 0;
            return this._isCreo
        }
    },
    isUwgm: function() {
        if (this._isUwgm !== null)
            return this._isUwgm;
        else {
            var userAgent = navigator.userAgent.toLowerCase();
            this._isUwgm = userAgent.indexOf("uwgm") >= 0;
            return this._isUwgm
        }
    },
    isCreoOrUwgm: function() {
        return this.isCreo() || this.isUwgm()
    }
};
function submitLink(formName, elementName) {
    var selectedForm = null;
    for (var i = 0; i < document.forms.length; i++)
        if (document.forms[i].name == formName)
            selectedForm = document.forms[i];
    var selectElement = null;
    for (var i = 0; i < selectedForm.elements.length; i++)
        if (selectedForm.elements[i].name == elementName)
            selectElement = selectedForm.elements[i];
    var newPage = selectElement.options[selectElement.selectedIndex].value;
    if (newPage == "#separator#") {
        selectedOption = selectElement.options[selectElement.selectedIndex - 1];
        selectedOption.selected = true
    } else if (newPage.search("/^javascript:/i") != -1)
        eval(newPage);
    else if (newPage != "#no-op#")
        document.location = newPage;
    selectElement.selectedIndex = 0;
    selectElement.initValue = selectElement.value
}
function submitMultiSelectAction(formName, formAction) {
    var submitForm;
    for (var i = 0; i < document.forms.length; i++)
        if (document.forms[i].name == formName)
            submitForm = document.forms[i];
    submitForm.action = formAction;
    submitForm.submit()
}
function encodeQueryString(linkText) {
    if (navigator.userAgent.indexOf("MSIE") != -1)
        if (linkText.indexOf("?") >= 0) {
            var str = linkText.substring(0, linkText.indexOf("?"));
            var query = "";
            if (linkText.length > linkText.indexOf("?") + 1) {
                var query = linkText.substring(linkText.indexOf("?") + 1, linkText.length);
                var newquery = "";
                while (query.indexOf("&") > 0 || query.indexOf("=") > 0 || query.indexOf("+") > 0 || query.indexOf("#") > 0) {
                    var indx = Number.MAX_VALUE;
                    var c = "";
                    var multi = 0;
                    if (query.indexOf("&") > -1) {
                        indx = query.indexOf("&");
                        c = "&";
                        multi = 0
                    }
                    if (query.indexOf("=") > -1 && query.indexOf("=") < indx) {
                        indx = query.indexOf("=");
                        c = "=";
                        multi = 0
                    }
                    if (query.indexOf("+") > -1 && query.indexOf("+") < indx) {
                        indx = query.indexOf("+");
                        c = "+";
                        multi = 0
                    }
                    if (query.indexOf("#") > -1 && query.indexOf("#") < indx) {
                        indx = query.indexOf("#");
                        c = "#";
                        multi = 0
                    }
                    var value = query.substring(0, indx);
                    newquery = newquery + escape(value) + c;
                    query = query.substring(indx + 1 + multi, query.length)
                }
                query = newquery + query;
                linkText = str + "?" + query
            }
        }
    return linkText
}
function launchWindow(linkText, winName, props) {
    if (PTC.lightbox.isActionRenderedAsLightbox({
        actionURL: linkText
    }))
        PTC.lightbox.activate({
            contentHref: linkText
        });
    else
        wfWindowOpen(linkText, winName, props)
}
function launchWindow2(linkText, winName, props) {
    launchWindow(linkText, winName, props)
}
function launchWindowForMultiSelectAction(newURL, winName, props) {
    if (PTC.lightbox.isActionRenderedAsLightbox({
        actionURL: newURL
    }))
        PTC.lightbox.activate({
            contentHref: newURL
        });
    else
        wfWindowOpen(newURL, winName, props)
}
function submitFormToNewWindow(newURL, winName, props, formName) {
    theForm = window.document.forms[formName];
    tempAction = theForm.action;
    tempTarget = theForm.target;
    theForm.action = newURL;
    theForm.target = winName;
    window.open("", winName, props);
    theForm.submit();
    theForm.action = tempAction;
    theForm.target = tempTarget
}
calDateFormat = "MM/DD/YYYY";
defaultDateFormat = "MM/DD/YYYY";
dateDelimiter = "/";
calCss = "";
trlUtils = "";
calTop_str = "";
dayPos = 1;
monPos = 2;
yrPos = 3;
monLabel = "";
yrLabel = "";
weekdays_str = "";
wk_str_sep = "";
firstCalWeekDay = 0;
numYearsToShow = 6;
startingYearDate = new Date;
startingYear = parseInt(startingYearDate.getFullYear() - 79, 10);
disablePastDays = false;
bottomBorder = false;
tableBorder = 0;
selectedLanguage = navigator.language;
buildCalParts();
function initCal(_title, _stylesheet, _trlUtils, _dayPos, _monPos, _yrPos, _monLabel, _yrLabel, _disablePastDays, _numYearsToShow, _startingYear) {
    calTitle = _title;
    calCss = _stylesheet;
    trlUtils = _trlUtils;
    monPos = _monPos;
    yrPos = _yrPos;
    dayPos = _dayPos;
    monLabel = _monLabel;
    yrLabel = _yrLabel;
    disablePastDays = _disablePastDays;
    numYearsToShow = _numYearsToShow;
    startingYear = _startingYear
}
function closeCalendar() {
    try {
        if (myCalendarWindow && myCalendarWindow.open && !myCalendarWindow.closed)
            wfWindowCloseMyWindow(myCalendarWindow)
    } catch (e) {}
}
function setDateField(dateField, dateformat, months_yrs_widget, weekSep, weeks, _firstCalWeekDay) {
    calDateFormat = dateformat;
    calTop_str = months_yrs_widget;
    weekdays_str = weeks;
    wk_str_sep = weekSep;
    firstCalWeekDay = _firstCalWeekDay;
    calDateField = dateField;
    inDate = dateField.value;
    setDateFormat(calDateFormat);
    setInitialDate();
    calDocTop = buildTopCalFrame();
    calDocBottom = buildBottomCalFrame()
}
function setInitialDate() {
    calDate = convertToDateFormat(inDate);
    var _yr = calDate.getFullYear();
    var _d = new Date(startingYear,1,1);
    if (_yr < _d || _yr > _d + numYearsToShow - 1)
        calDate = new Date;
    calDay = calDate.getDate();
    calDate.setDate(1)
}
function convertToDateFormat(someDate) {
    someDate = jsReplace(someDate, " ", "");
    if (someDate == "")
        return new Date;
    if (isValidDate(someDate)) {
        someDate = jsReplace(someDate, ".", dateDelimiter);
        var date_pieces = someDate.split(dateDelimiter);
        var newDay = _getDate(new Date, date_pieces[monPos - 1] - 1, date_pieces[yrPos - 1], date_pieces[dayPos - 1]);
        return newDay
    } else
        return new Date
}
function _getDate(newDay, m, y, d) {
    newDay.setFullYear(y, m, d);
    return newDay
}
function isValidDate2(someDate, dp, mp, yp) {
    dayPos = dp;
    monPos = mp;
    yrPos = yp;
    return isValidDate(someDate)
}
function isValidDate(someDate) {
    var delimited_str = someDate.split(dateDelimiter);
    if (delimited_str.length < 3 || delimited_str.length > 3)
        return false;
    var valueTable = someDate.split(dateDelimiter);
    var day = valueTable[dayPos - 1];
    var month = valueTable[monPos - 1];
    var year = valueTable[yrPos - 1];
    if (month < 1 || month > 12 || isNaN(month))
        return false;
    var yd = new Date;
    if (calDateFormat.indexOf("YYYY") != -1 || calDateFormat.indexOf("yyyy") != -1) {
        if (year.length < 4)
            return false;
        if (year.length > 4)
            return false
    } else if (calDateFormat.indexOf("YY") != -1 || calDateFormat.indexOf("yy") != -1) {
        if (year.length < 2)
            return false;
        if (year.length > 2)
            return false;
        var rangeBegin = Date().getFullYear() - 79;
        var rangeEnd = Date().getFullYear() + 20;
        if (year >= rangeBegin.slice(2))
            year = rangeBegin.substr(0, 2).concat(year);
        else if (year <= rangeEnd.slice(2))
            year = rangeEnd.substr(0, 2).concat(year);
        else
            return false
    }
    yd.setYear(year);
    if (isNaN(yd))
        return false;
    yd.setMonth(month - 1);
    var numDays = getDaysInMonth(yd.getMonth(), yd.getFullYear());
    if (isNaN(day))
        return false;
    if (day < 1 || day > numDays)
        return false;
    return true
}
function setDateFormat(format) {
    calDateFormat = format;
    if (format.indexOf("/") > 0)
        dateDelimiter = "/";
    else if (format.indexOf("-") > 0)
        dateDelimiter = "-";
    else if (format.indexOf(".") > 0)
        dateDelimiter = ".";
    else if (format.indexOf(",") > 0)
        dateDelimiter = ",";
    else
        dateDelimiter = "/"
}
function suppressCalendarBlur() {
    validateDate1 = TRUE_FUNC;
    setTimeout("validateDate1 = origValidDate1;", 20)
}
function validateDate1(dateField, msgRB, dp, mp, yp, format, forceFocus, event) {
    var message = getBundleStringAndInserts(msgRB);
    setDateFormat(format);
    return validateDate(dateField, message, dp, mp, yp, forceFocus)
}
var origValidDate1 = validateDate1;
function validateDateRange(dateField1, dateField2, msgRB, dp, mp, yp, format, forceFocus) {
    if (validateDate1(dateField1, msgRB, dp, mp, yp, format, forceFocus) && validateDate1(dateField2, msgRB, dp, mp, yp, format, forceFocus))
        validateDateRanges(dateField1.value, dateField2.value)
}
function validateDate(dateField, msg, dp, mp, yp, forceFocus) {
    someDate = dateField.value;
    if (someDate === "" || someDate === " " || someDate === "  ")
        return true;
    dayPos = dp;
    monPos = mp;
    yrPos = yp;
    if (!isValidDate(someDate)) {
        wfalert(msg);
        if (forceFocus)
            setTimeout(function() {
                dateField.focus();
                dateField.select()
            }, 20);
        else
            dateField.focus();
        return false
    }
    return true
}
function validateDateRangeForEnterKey(event, dateField1, dateField2, msg, dp, mp, yp, format, forceFocus) {
    console.log("in enterkey")
}
function validateDateRanges(startDate, endDate) {
    if (startDate && endDate && convertToDateFormat(startDate) > convertToDateFormat(endDate)) {
        JCAAlert("com.ptc.windchill.enterprise.change2.reports.change2ReportsResource.TO_DATE_AFTER_FROM_DATE");
        return false
    }
    return true
}
function validateDate1ForEnterKey(event, dateField, msg, dp, mp, yp, format, forceFocus) {
    if (event.keyCode == 13) {
        setDateFormat(format);
        someDate = dateField.value;
        if (someDate === "" || someDate === " " || someDate === "  ")
            return;
        dayPos = dp;
        monPos = mp;
        yrPos = yp;
        if (!isValidDate(someDate)) {
            var msg = getBundleStringAndInserts(msg);
            dateField.blur();
            PTC.browser.stopEvent(event);
            return false
        }
    }
    return true
}
function buildTopCalFrame() {
    var _sel = getMonthYearSection();
    var calDoc = "<HTML>" + "<HEAD>" + "</HEAD>" + "<BODY class=bodybg >" + "<FORM NAME='calControl' onSubmit='return false;'>" + "<CENTER>" + "<TABLE CELLPADDING=0 CELLSPACING=1 BORDER=0>" + "<TR><TD class= COLSPAN=7>" + "<CENTER>" + _sel + "</CENTER>" + "</TD>" + "</TR>" + "</TABLE>" + "</CENTER>" + "</FORM>" + "</BODY>" + "</HTML>";
    return calDoc
}
function buildBottomCalFrame() {
    var calDoc = calendarHead;
    calDoc += "<HEAD>" + calCss + "</HEAD>";
    calDoc += calendarBody;
    calDoc = getMonthCalendar(calDoc);
    calDoc += calendarEnd;
    return calDoc
}
function getMonthCalendar(calDoc) {
    calDoc += "<TABLE class=caltableborderbg CELLPADDING=0 CELLSPACING=1 BORDER=" + tableBorder + " ALIGN=CENTER>";
    _weekdayList = createWeekdayList();
    calDoc += _weekdayList + "<TR>";
    month = calDate.getMonth();
    year = calDate.getFullYear();
    day = calDay;
    var i = 0;
    var days = getDaysInMonth(calDate.getMonth(), calDate.getFullYear());
    if (day > days)
        day = days;
    var firstOfMonth = new Date(year,month,1);
    var startingPos = firstOfMonth.getDay();
    var locStart = startingPos - firstCalWeekDay;
    if (locStart < 0)
        locStart = 7 + locStart;
    startingPos = locStart;
    days += startingPos;
    var columnCount = 0;
    for (i = 0; i < startingPos; i++) {
        calDoc += blankCell;
        columnCount++
    }
    var currentDay = 0;
    var dayType = "calweekday";
    for (i = startingPos; i < days; i++) {
        var paddingChar = "&nbsp;";
        if (i - startingPos + 1 < 10)
            padding = "&nbsp;";
        else
            padding = "&nbsp;";
        currentDay = i - startingPos + 1;
        if (currentDay == day)
            dayType = "calfocusDay";
        else
            dayType = "calweekday";
        var today = new Date;
        var disablePast = false;
        if (disablePastDays)
            if (year < today.getFullYear()) {
                disablePast = true;
                dayType = currentDay == day ? "calpastdaySel" : "calpastday"
            } else if (year == today.getFullYear() && month < today.getMonth()) {
                disablePast = true;
                dayType = currentDay == day ? "calpastdaySel" : "calpastday"
            } else if (year == today.getFullYear() && month == today.getMonth() && currentDay < today.getDate()) {
                disablePast = true;
                dayType = currentDay == day ? "calpastdaySel" : "calpastday"
            }
        if (disablePast)
            calDoc += "<TD class=calcellbg align=center >" + "<a class=" + dayType + ">" + padding + currentDay + paddingChar + "</a></TD>";
        else
            calDoc += "<TD class=calcellbg align=center >" + "<a class=" + dayType + " href='javascript:parent.opener.returnDate(" + currentDay + ",window)'>" + padding + currentDay + paddingChar + "</a></TD>";
        columnCount++;
        if (columnCount % 7 == 0)
            calDoc += "</TR><TR>"
    }
    for (i = days; i < 42; i++) {
        calDoc += blankCell;
        columnCount++;
        if (columnCount % 7 == 0) {
            calDoc += "</TR>";
            if (i < 41)
                calDoc += "<TR>"
        }
    }
    calDoc += "</TABLE>";
    return calDoc
}
function buildCalParts() {
    blankCell = "<TD class=calcellbg align=center>&nbsp;&nbsp;&nbsp;</TD>";
    calendarHead = "<HTML>";
    calendarBody = "<BODY class=bodybg>" + "<CENTER>";
    calendarEnd = "";
    if (bottomBorder)
        calendarEnd += "<TR></TR>";
    calendarEnd += "</CENTER>" + "</BODY>" + "</HTML>"
}
function buildFramelessCal() {
    var _sel = getMonthYearSection();
    var calDoc = calendarHead;
    calDoc += "<HEAD>" + calCss + '<script type="text/javascript" src="netmarkets/javascript/util/windchill-libs.js"><\/script>' + '<script type="text/javascript" src="netmarkets/javascript/ext/adapter/ext/ext-base.js"><\/script>' + '<script type="text/javascript" src="netmarkets/javascript/util/ext-and-extensions.js"><\/script>' + '<script type="text/javascript" src="netmarkets/javascript/util/jstable-all.js"><\/script>' + '<script type="text/javascript" src="netmarkets/javascript/util/windchill-all.js"><\/script>' + "<TITLE>" + calTitle + "</TITLE>" + "</HEAD>";
    calDoc += calendarBody + "<FORM NAME='calControl' onSubmit='return false;'>" + "<TABLE CELLPADDING=0 CELLSPACING=1 BORDER=0>" + "<TR><TD class= COLSPAN=7>" + "<CENTER>" + _sel + "</CENTER>" + "</TD>" + "</TR>" + "</TABLE>" + "</FORM>";
    calDoc = getMonthCalendar(calDoc);
    calDoc += calendarEnd;
    return calDoc
}
function writeCalendar() {
    calDocBottom = buildBottomCalFrame();
    myCalendarWindow.frames["bottomCalFrame"].document.open();
    myCalendarWindow.frames["bottomCalFrame"].document.write(calDocBottom);
    myCalendarWindow.frames["bottomCalFrame"].document.close()
}
function writeNoFramesCalendar() {
    var framelessCal = buildFramelessCal();
    myCalendarWindow.document.open();
    myCalendarWindow.document.write(framelessCal);
    myCalendarWindow.document.close()
}
function setYear() {
    var yearIdx = myCalendarWindow.document.calControl.clndr_year.selectedIndex;
    var year = myCalendarWindow.document.calControl.clndr_year.options[yearIdx].text;
    calDate.setFullYear(year);
    writeNoFramesCalendar()
}
function setCurrentMonth() {
    var month = myCalendarWindow.document.calControl.clndr_month.selectedIndex;
    calDate.setMonth(month);
    writeNoFramesCalendar()
}
function getDaysInMonth(_month, _yr) {
    var days;
    var month = _month;
    var year = _yr;
    if (month == 0 || month == 2 || month == 4 || month == 6 || month == 7 || month == 9 || month == 11)
        days = 31;
    else if (month == 3 || month == 5 || month == 8 || month == 10)
        days = 30;
    else if (month == 1)
        if (isLeapYear(year))
            days = 29;
        else
            days = 28;
    return days
}
function isLeapYear(Year) {
    if (Year % 4 == 0 && Year % 100 != 0 || Year % 400 == 0)
        return true;
    else
        return false
}
function createWeekdayList() {
    var weekdays = "<TR class=calcellheadingbg>";
    _weeks = weekdays_str;
    startPos = 0;
    for (i = 0; i < 7; i++) {
        endPos = _weeks.indexOf(wk_str_sep);
        weekday_name = _weeks.substring(startPos, endPos);
        _weeks = _weeks.substring(endPos + 1);
        weekdays += "<TD class=calheadingfont align=center>" + weekday_name + "</TD>"
    }
    weekdays += "</TR>";
    return weekdays
}
function getMonthYearSection() {
    var buf = "";
    var month_name = "clndr_month";
    var year_name = "clndr_year";
    var curMonth = calDate.getMonth();
    var curYear = calDate.getFullYear();
    var DAY_P = 3;
    var MONTH_P = 2;
    var YEAR_P = 3;
    var posTable = new Array(3);
    posTable[yrPos - 1] = YEAR_P;
    posTable[monPos - 1] = MONTH_P;
    var months = getMonthsArray();
    for (pos = 0; pos < 3; pos++)
        switch (posTable[pos]) {
        case 2:
            {
                var monthSelect = "";
                buf += '<SELECT class="accessibleChange" name="' + month_name + '" onChange="parent.opener.setCurrentMonth();"> ';
                for (i = 0; i < 12; i++) {
                    var mStr = i;
                    monthSelect += '\n<OPTION value="' + months[i] + '" ' + isSelected(curMonth, mStr) + ">" + months[i] + "</OPTION>"
                }
                monthSelect += "\n</SELECT>";
                buf += monthSelect;
                if (monLabel != null && monLabel != "null")
                    buf += monLabel;
                buf += "&nbsp;";
                break
            }
        case 3:
            {
                buf += '\n<SELECT class="accessibleChange" name="' + year_name + '" onChange="parent.opener.setYear()" size="1" >';
                var currentYear = (new Date).getFullYear();
                var y = currentYear - 1;
                yStr = startingYear;
                for (i = 0; i < numYearsToShow; i++) {
                    buf += "\n<OPTION value=" + yStr + " " + isSelected(curYear, yStr) + ">" + yStr + "</OPTION>";
                    yStr++
                }
                buf += "\n</SELECT>";
                if (yrLabel != null && yrLabel != "null")
                    buf += yrLabel;
                buf += "&nbsp;\n";
                break
            }
        }
    return buf
}
function getMonthsArray() {
    var _ar = new Array(12);
    var _str = calTop_str;
    var start = 0;
    var _idx = 0;
    var end = _str.indexOf(wk_str_sep);
    while (end != -1)
        if (_idx < 12) {
            _s = _str.substring(start, end);
            _ar[_idx] = _s;
            _idx++;
            _str = _str.substring(end + 1);
            end = _str.indexOf(wk_str_sep)
        }
    return _ar
}
function jsReplace(inString, find, replace) {
    var outString = "";
    if (!inString)
        return "";
    if (inString.indexOf(find) != -1) {
        t = inString.split(find);
        if (t.length == 1) {
            outString = t[0];
            outString += replace;
            return outString
        }
        return t.join(replace)
    } else
        return inString
}
function isSelected(input, cur) {
    if (input == cur)
        return " selected ";
    else
        return ""
}
function doNothing() {}
function makeTwoDigit(inValue) {
    var numVal = parseInt(inValue, 10);
    if (numVal < 10)
        return "0" + numVal;
    else
        return numVal
}
function jsAppend(outDate, value, pos) {
    outDate += value;
    if (pos != 3)
        outDate += calDateFormatSeparator
}
function returnDate(inDay, calWindow) {
    calDate.setDate(inDay);
    var day = calDate.getDate();
    var month = calDate.getMonth() + 1;
    var year = calDate.getFullYear();
    outDate = calDateFormat;
    if (calDateFormat.indexOf("DD") != -1) {
        day = makeTwoDigit(day);
        outDate = jsReplace(outDate, "DD", day)
    } else if (calDateFormat.indexOf("dd") != -1) {
        day = makeTwoDigit(day);
        outDate = jsReplace(outDate, "dd", day)
    }
    if (calDateFormat.indexOf("MM") != -1) {
        month = makeTwoDigit(month);
        outDate = jsReplace(outDate, "MM", month)
    } else if (calDateFormat.indexOf("mm") != -1)
        outDate = jsReplace(outDate, "mm", month);
    if (calDateFormat.indexOf("yyyy") != -1)
        outDate = jsReplace(outDate, "yyyy", year);
    else if (calDateFormat.indexOf("yy") != -1) {
        var yearString = "" + year;
        var yearString = yearString.substring(2, 4);
        outDate = jsReplace(outDate, "yy", yearString)
    } else if (calDateFormat.indexOf("YYYY") != -1)
        outDate = jsReplace(outDate, "YYYY", year);
    if (calDateFormat.indexOf("Month") != -1)
        outDate = jsReplace(outDate, "Month", monthString);
    else if (calDateFormat.indexOf("month") != -1)
        outDate = jsReplace(outDate, "month", monthString.toLowerCase());
    else if (calDateFormat.indexOf("MONTH") != -1)
        outDate = jsReplace(outDate, "MONTH", monthString.toUpperCase());
    if (calDateFormat.indexOf("Mon") != -1)
        outDate = jsReplace(outDate, "Mon", monthAbbrev);
    else if (calDateFormat.indexOf("mon") != -1)
        outDate = jsReplace(outDate, "mon", monthAbbrev.toLowerCase());
    else if (calDateFormat.indexOf("MON") != -1)
        outDate = jsReplace(outDate, "MON", monthAbbrev.toUpperCase());
    if (calDateFormat.indexOf("Weekday") != -1)
        outDate = jsReplace(outDate, "Weekday", weekday);
    else if (calDateFormat.indexOf("weekday") != -1)
        outDate = jsReplace(outDate, "weekday", weekday.toLowerCase());
    else if (calDateFormat.indexOf("WEEKDAY") != -1)
        outDate = jsReplace(outDate, "WEEKDAY", weekday.toUpperCase());
    if (calDateFormat.indexOf("Wkdy") != -1)
        outDate = jsReplace(outDate, "Wkdy", weekdayAbbrev);
    else if (calDateFormat.indexOf("wkdy") != -1)
        outDate = jsReplace(outDate, "wkdy", weekdayAbbrev.toLowerCase());
    else if (calDateFormat.indexOf("WKDY") != -1)
        outDate = jsReplace(outDate, "WKDY", weekdayAbbrev.toUpperCase());
    calDateField.value = outDate;
    if (calDateField.onchange != null)
        calDateField.onchange();
    if (isWizardWindow())
        PTC.wizard.saveTableData.saveToStore(calDateField);
    calDateField.focus();
    if (calWindow && !calWindow.closed)
        calWindow.close()
}
var primaryDragAndDropFileSelectionAppletSource = null;
var dragAndDropFileSelectionAppletSource = null;
var DELIM = ";;;qqq";
var RECORD_DELIM = ";;;zzz";
var currenFileFieldIds = "";
var FILE_SELECTION_APPLET_NAME = "fileSelectionAndUploadAppletApplet";
var FILE_UPLOAD_APPLET_NAME = "fileSelectionAndUploadAppletApplet";
var SOURCE_COMBO_BOX_ID = "primary0contentSourceList";
var PRIMARY_FILE_PREFIX = "PRIMARY_FILE";
var DIRTY = "DIRTY";
var scmpickerlocation = "http://www.ptc.com";
var ACTION_NAME = null;
function fileNameChanged(fileNameInput) {}
function preAttachmentsStep() {
    if (dragAndDropFileSelectionAppletSource)
        CreateControl("dragAndDropFileSelectionAppletDiv", dragAndDropFileSelectionAppletSource)
}
function setFilePath(filePathElem, filepath) {
    if (filePathElem && filepath) {
        filePathElem.focus();
        filePathElem.value = CheckFilePathSeparators(filepath, getFileSeparator());
        filePathElem.blur()
    }
}
function dndSetFilePath(newValue, fileSep, pathComplete) {
    var textbox = getFirstInputByName(fileInputFieldName);
    dndPutFilePathsInTextField(newValue, fileSep, pathComplete, textbox);
    textbox.onchange()
}
function dndSetFilePathWithFileComponentId(newValue, fileSep, pathComplete, fileComponentId) {
    var textbox = document.getElementById(fileComponentId);
    if (textbox) {
        dndPutFilePathsInTextField(newValue, fileSep, pathComplete, textbox);
        textbox.onchange()
    }
}
function dndSetNewFilesPaths(newValue, fileSep, pathComplete) {
    dndPutFilePathsInTextField(newValue, fileSep, pathComplete, getFirstInputByName("newFiles"))
}
function dndPutFilePathsInTextField(newValue, fileSep, pathComplete, textField) {
    window.focus();
    newValue = CheckFilePathSeparators(newValue, fileSep);
    if (newValue)
        textField.value = newValue
}
function getFirstInputByName(name) {
    var inputsArray = document.getElementsByName(name);
    return inputsArray[0]
}
function setFileName(filepathElement, filepathString, fileNameString) {
    var filepathElementName = filepathElement.name;
    var filenameElementName = filepathElementName.replace(filepathString, fileNameString);
    filenameElement = document.getElementsByName(filenameElementName)[0];
    if (filenameElement)
        setFileNameElement(filepathElement, filenameElement)
}
function setFileNameElement(filepathElement, filenameElement) {
    var filenameValue = new Array(1);
    filenameValue[0] = filenameElement.maxLength;
    if (filepathElement && filenameElement) {
        var fileName = getFileName(filepathElement.value, getFileSeparator());
        if (filenameElement.maxLength > 0 && fileName.length > filenameElement.maxLength) {
            JCAAlert("com.ptc.windchill.enterprise.attachments.attachmentsResource.TEXT_BOX_LENGTH_EXCEED_ERROR_MSG", "", filenameValue);
            filepathElement.value = ""
        }
        filenameElement.value = fileName;
        if (filenameElement.onchange)
            filenameElement.onchange();
        if (filepathElement.id == "primaryFilepathInput" || filenameElement.id == "primaryFilenameInput")
            if (document.forms[0].upload_file_from_selected_filepath)
                document.forms[0].upload_file_from_selected_filepath.checked = true
    }
}
function setUploadOption(obj) {
    obj = getParentNode(obj, "td");
    var inputTags = obj.getElementsByTagName("input");
    for (i = 0; i < inputTags.length; i++) {
        var inputTag = inputTags.item(i);
        if (inputTag.type == "radio" && inputTag.id == "upload_file_from_selected_filepath")
            inputTag.checked = true;
        if (inputTag.type == "text" && inputTag.id.indexOf("wt.content.ApplicationData:") != -1) {
            inputTag.className = "contentRequired";
            break
        }
    }
}
function getParentNode(anode, tag) {
    while (anode != null && anode.tagName != tag && anode.tagName != "tr") {
        anode = anode.parentNode;
        if (!anode.tagName || anode.tagName.toLowerCase() == tag)
            break
    }
    return anode
}
function setBusinessObjectName(filepathElement, nameFunction, contentSource) {
    if (filepathElement && nameFunction)
        nameFunction(getFileName(filepathElement.value, getFileSeparator(), contentSource), contentSource)
}
function setBusinessObjectNameForMulti(filepathElement, boNameElementID) {
    if (filepathElement && boNameElementID) {
        var fileName = getFileName(filepathElement.value, getFileSeparator());
        var boNameElement = document.getElementById(boNameElementID);
        if (boNameElement && boNameElement.value == "" && boNameElement.maxLength > 0) {
            var dotIndex = fileName.lastIndexOf(".");
            if (dotIndex > -1)
                fileName = fileName.substring(0, dotIndex);
            if (fileName.length > boNameElement.maxLength)
                fileName = fileName.substring(0, boNameElement.maxLength);
            boNameElement.value = fileName;
            PTC.wizard.saveTableData.saveToStore(boNameElement)
        }
    }
}
function getFileName(filepath, fileSep, contentSource) {
    var filename = "";
    if (filepath && contentSource != "URL" && contentSource != "EXTERNAL") {
        filepath = CheckFilePathSeparators(filepath, fileSep);
        var indexOfLastSep = filepath.lastIndexOf(fileSep);
        filename = filepath.substring(indexOfLastSep + 1, filepath.length)
    } else
        filename = filepath;
    return filename
}
function CheckFilePathSeparators(path, fileSeparator) {
    var JSPath = "";
    if (fileSeparator == "\\")
        JSPath = safeReplaceChar(path, "/", "\\");
    else
        JSPath = path;
    JSPath = safeReplaceChar(JSPath, ">", "'");
    return JSPath
}
function safeReplaceChar(input, search, replacestring) {
    var newStr = new String(input);
    var tvLast = 0;
    var result = "";
    for (var i = 0; i < newStr.length; i++)
        if (newStr.charAt(i) == search) {
            result += newStr.substr(tvLast, i - tvLast);
            result += replacestring;
            tvLast = i + 1
        }
    if (tvLast < newStr.length)
        result += newStr.substr(tvLast, newStr.length - tvLast);
    return result
}
function displayInvalidPaths(invalidFilepaths, nextURL) {
    alert(JS_MSG_INVALID_PATHS + invalidFilepaths);
    location = nextURL
}
function enableFileNameField(nameElement) {
    if (nameElement)
        nameElement.disabled = false
}
function submitFileContent() {
    if (checkContentRequiredFields())
        try {
            var uploadApplet = getAppletByName(FILE_UPLOAD_APPLET_NAME);
            var retVal = true;
            if (uploadApplet) {
                goProgress();
                fileUploadApplet = uploadApplet;
                retVal = submitFileContentUsingApplet();
                if (retVal != null && !retVal)
                    clearActionFormData()
            } else {
                goProgress();
                retVal = submitFileContentUsingHttpUpload()
            }
            if (!retVal)
                stopProgress();
            return retVal
        } catch (e) {
            stopProgress();
            alert("An exception occurred in the JS API submitFileContent().\nError name: " + e.name + ".\nError message: " + e.message);
            return false
        }
    else
        return false
}
function submitFileContentUsingHttpUpload() {
    if (document.getElementById("Upload_Preference"))
        return true;
    var mform = getMainFormForAttachments();
    var fileElements = getFileElements(mform, false, "cachedContentDescriptor");
    var filePaths = addFilePathsAsElementsToForm(mform, fileElements);
    var fileNameMaxLength = new Array("256");
    if (filePaths.length > 0) {
        var url = "servlet/GetCacheDescriptorServlet";
        var postString = "fileCount=" + filePaths.length + "&contentIdentities=";
        for (var i = 0; i < filePaths.length; i++) {
            if (i > 0)
                postString = postString + RECORD_DELIM;
            var fileName = getFileName(filePaths[i], getFileSeparator());
            if (fileName.length > fileNameMaxLength) {
                JCAAlert("com.ptc.windchill.enterprise.attachments.attachmentsResource.TEXT_BOX_LENGTH_EXCEED_ERROR_MSG", "", fileNameMaxLength);
                return false
            }
            postString = postString + filePaths[i].length
        }
        var xmlHttp = newHttp();
        xmlHttp.open("POST", url, false);
        xmlHttp.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
        xmlHttp.send(postString);
        if (xmlHttp && xmlHttp.readyState == 4) {
            var responseText = xmlHttp.responseText;
            try {
                var respData = eval("(" + responseText + ")");
                var baseHrefUrl = "";
                var baseHref = $("basehref");
                if (baseHref)
                    baseHrefUrl = baseHref.href;
                if (!document.getElementById("SubmissionURL"))
                    createHiddenAttachmentsField(mform, "SubmissionURL", mform.action, true);
                var masterUrlElem = createHiddenAttachmentsField(mform, "Master_URL", respData.masterUrl, true);
                var ccdArrayElem = createHiddenAttachmentsField(mform, "CacheDescriptor_array", respData.cacheDescriptors, true);
                var knownWizardFormElem = $("requiredMessage");
                mform.insertBefore(masterUrlElem, knownWizardFormElem);
                mform.insertBefore(ccdArrayElem, knownWizardFormElem);
                mform.action = respData.uploadUrl
            } catch (e) {
                JCAAlert("com.ptc.windchill.enterprise.attachments.attachmentsResource.DO_APPLET_UPLOAD_ERROR", "[" + responseText + "]");
                return false
            }
        }
    }
    return true
}
function contentIdentityConversion(stringToConvert) {
    if (stringToConvert != null) {
        stringToConvert = safeReplaceChar(stringToConvert, "\\", ">");
        stringToConvert = safeReplaceChar(stringToConvert, "/", ">");
        stringToConvert = safeReplaceChar(stringToConvert, ":", ">")
    }
    return stringToConvert
}
var fileUploadApplet = null;
var attemptAppletUploadWaitTime = 0;
var uploaded = false;
function submitFileContentUsingApplet() {
    if (uploaded)
        return true;
    try {
        var theapplet = fileUploadApplet.getTargetApplet();
        if (theapplet == null) {
            if (attemptAppletUploadWaitTime == 0)
                attemptAppletUploadWaitTime = 100;
            if (attemptAppletUploadWaitTime < 13E3) {
                setTimeout("submitFileContentUsingApplet()", attemptAppletUploadWaitTime);
                attemptAppletUploadWaitTime = attemptAppletUploadWaitTime * 2
            } else
                JCAAlert("com.ptc.windchill.enterprise.attachments.attachmentsResource.MISSING_APPLET");
            return false
        } else {
            var apltStarted = theapplet.isAppletStarted();
            if (!apltStarted) {
                JCAAlert("com.ptc.windchill.enterprise.attachments.attachmentsResource.MISSING_APPLET");
                return false
            }
            var mform = getMainFormForAttachments();
            var fileElements = getFileElements(mform, false, "filePath");
            var filePaths = getFilePaths(fileElements);
            if (filePaths) {
                var responseText = theapplet.uploadFilesAndReturnCCDs(filePaths);
                if (responseText && responseText != "")
                    try {
                        var respData = eval("(" + responseText + ")");
                        var ccds = respData.cachedContentDescriptors;
                        for (var i = 0; ccds && i < ccds.length; i++)
                            if (ccds[i].cachedContentDescriptor) {
                                var ccdFieldName = ccds[i].cachedContentDescriptor.htmlFileInputFieldName.replace("filePath", "cachedContentDescriptor");
                                var ccdField = createHiddenAttachmentsField(mform, ccdFieldName, ccds[i].cachedContentDescriptor.value, true)
                            } else {
                                alert(ccds[i].error);
                                return false
                            }
                    } catch (e) {
                        JCAAlert("com.ptc.windchill.enterprise.attachments.attachmentsResource.DO_APPLET_UPLOAD_ERROR", responseText);
                        return false
                    }
                else
                    return false
            }
        }
        if (attemptAppletUploadWaitTime > 0) {
            uploaded = true;
            mform.submit()
        }
    } catch (e) {
        JCAAlert("com.ptc.windchill.enterprise.attachments.attachmentsResource.DO_APPLET_UPLOAD_ERROR");
        return false
    }
    return true
}
function addFilePathsAsElementsToForm(mform, fileElements) {
    var filePaths = new Array(fileElements.length);
    if (mform && fileElements)
        for (var i = 0; i < fileElements.length; i++) {
            var fileElement = fileElements[i];
            if (fileElement) {
                addFilePathAsElementToForm(mform, fileElement.name, fileElement.value);
                filePaths[i] = fileElement.value
            }
        }
    return filePaths
}
function addFilePathAsElementToForm(mform, fileInputElemName, fileInputElemValue) {
    if (mform && fileInputElemName) {
        var htmlFileInputFieldName = fileInputElemName.replace("_cachedContentDescriptor", "_filePath");
        createHiddenAttachmentsField(mform, htmlFileInputFieldName, fileInputElemValue, false)
    }
}
function createHiddenAttachmentsField(form, fieldName, value, returnElement) {
    var newField;
    if (fieldName && value) {
        newField = document.getElementById(fieldName);
        if (newField == null) {
            var fields = document.getElementsByName(fieldName);
            if (fields != null)
                newField = fields[0]
        }
        if (newField)
            newField.setAttribute("value", value.toString());
        else {
            newField = document.createElement("input");
            newField.setAttribute("type", "hidden");
            newField.setAttribute("name", fieldName);
            newField.setAttribute("id", fieldName);
            newField.setAttribute("value", value.toString());
            form.appendChild(newField)
        }
    }
    if (returnElement)
        return newField
}
function browseForFile(targetFieldName) {
    try {
        var currentFieldArray = document.getElementsByName(targetFieldName);
        var currentField = currentFieldArray[0];
        if (currentField) {
            var currentValue = currentField.value;
            if (currentValue == "") {
                var inputDefaultPathArray = document.getElementsByName("prefDefaultPath");
                var inputDefaultPath = inputDefaultPathArray[0];
                if (inputDefaultPath)
                    currentValue = inputDefaultPath.value
            }
            var newValue;
            var fileSelectionApplet = getAppletByName(FILE_SELECTION_APPLET_NAME);
            if (fileSelectionApplet)
                fileSelectionApplet.getTargetApplet().fileLocatorFireAndForget(currentValue, false, "afterBrowseForFile", targetFieldName)
        }
        return true
    } catch (e) {
        alert("An exception occurred in the JS API browseForFile().\nError name: " + e.name + ".\nError message: " + e.message)
    }
}
function afterBrowseForFile(targetFieldName, newValue) {
    var currentFieldArray = document.getElementsByName(targetFieldName);
    var currentField = currentFieldArray[0];
    if (currentField) {
        if (!newValue || newValue == "")
            return false;
        newValue = CheckFilePathSeparators(newValue, getFileSeparator());
        currentField.value = newValue;
        PTC.wizard.saveTableData.saveToStore(currentField);
        if (currentField.onchange)
            currentField.onchange()
    }
}
function browseForFiles(evt, targetFieldName, actionName) {
    ACTION_NAME = null;
    if (actionName != null)
        ACTION_NAME = actionName;
    try {
        var defaultValue = "";
        var inputDefaultPathArray = document.getElementsByName("prefDefaultPath");
        var inputUpdatedPathArray = document.getElementsByName("updateDefaultPath");
        var inputUpdatedPath = inputUpdatedPathArray[0];
        var inputDefaultPath = inputDefaultPathArray[0];
        if (inputDefaultPath && typeof inputDefaultPath != "undefined") {
            defaultValue = inputDefaultPath.value;
            if ("" == inputDefaultPath.value)
                if (inputUpdatedPath && typeof inputUpdatedPath != "undefined")
                    defaultValue = inputUpdatedPath.value
        }
        var fileSelectionApplet = getAppletByName(FILE_SELECTION_APPLET_NAME);
        if (fileSelectionApplet) {
            fileSelectionApplet.getTargetApplet().fileLocatorFireAndForget(defaultValue, true, "afterBrowseForFiles", targetFieldName);
            evt = evt ? evt : event;
            Event.stop(evt);
            return false
        } else {
            var isIE8 = false;
            if (document.all && document.querySelector && !document.addEventListener) {
                isIE8 = true;
                console.log("isIE8:" + isIE8 + "  PTC_isIE11:" + PTC_isIE11)
            }
            if (isIE8 == false) {
                var createType = document.getElementById("createType");
                if (createType) {
                    var val = createType.value;
                    if (val.length == 0)
                        return false
                }
                var fs = document.createElement("input");
                fs.setAttribute("type", "file");
                fs.setAttribute("multiple", "multiple");
                fs.setAttribute("style", "display: none;");
                if (PTC_isIE11 == true)
                    document.forms[0].appendChild(fs);
                fs.onchange = function(e) {
                    var files = this.files;
                    if (files === "undefined")
                        files = this.value;
                    createRowsAndStartUpload(targetFieldName, files, actionName)
                }
                ;
                fs.click();
                if (PTC_isIE11 == true)
                    document.forms[0].removeChild(fs);
                return false
            }
        }
        return true
    } catch (e) {
        alert("An exception occurred in the JS API browseForFiles().\nError name: " + e.name + ".\nError message: " + e.message)
    }
}
function createRowsAndStartUpload(targetFieldName, files, actionName, rowTable) {
    var fileNames = "";
    var uploaderFileList = [];
    for (var i = 0; i < files.length; i++) {
        var key = "UPLOADITEM_" + files[i].name;
        window[key] = files[i];
        uploaderFileList.push(files[i]);
        if (i === 0)
            fileNames = files[i].name;
        else
            fileNames = fileNames + DELIM + files[i].name
    }
    if (uploaderFileList.length > 0) {
        fileNames = CheckFilePathSeparators(fileNames, getFileSeparator());
        var newFilesField = document.getElementsByName(targetFieldName)[0];
        newFilesField.value = fileNames;
        if (rowTable == null) {
            var rowTable = "table__attachments.list.editable_TABLE";
            var currentStep = getCurrentStep();
            if (actionName == "wp_addFileAttachment" || currentStep.indexOf("wp.wp_exp_attachments") != -1)
                rowTable = "wp.attachments.list.editable"
        }
        var domElem = document.getElementById("setTypeAndAttributesWizStepForCreateMulti");
        if (domElem)
            rowTable = "table__multiDocWizAttributesTableDescriptor_TABLE";
        submitIt("addFileAttachment", "null", "", "", "", "", "", "", "", "", "", "", "", "", "portlet", "poppedup", "context", "", "oid", "", "", "none", "com.ptc.windchill.enterprise.attachments.commands.AttachmentCommands", "addFileAttachment", "null", "", "", false, "", "row", "", false, rowTable)
    }
}
function afterBrowseForFiles(targetFieldName, newValue) {
    var inputDefaultPathArray = document.getElementsByName("prefDefaultPath");
    var inputUpdatedPathArray = document.getElementsByName("updateDefaultPath");
    var inputDefaultPath = inputDefaultPathArray[0];
    var inputUpdatedPath = inputUpdatedPathArray[0];
    if (inputDefaultPath && typeof inputDefaultPath != "undefined")
        if ("" == inputDefaultPath.value)
            if (inputUpdatedPath && typeof inputUpdatedPath != "undefined") {
                newValue = CheckFilePathSeparators(newValue, getFileSeparator());
                inputUpdatedPath.value = newValue
            }
    if (newValue && newValue.length > 0)
        if (ACTION_NAME == "wp_dragAndDropFileSelectionApplet" || ACTION_NAME == "wp_addFileAttachment")
            wp_dragAndDropFileSelectionAppletJavascriptFunction(newValue, getFileSeparator(), true);
        else
            dragAndDropFileSelectionAppletJavascriptFunction(newValue, getFileSeparator(), true)
}
function getFileSeparator() {
    var ua = navigator.userAgent;
    if (ua.indexOf("Win") > 0)
        return "\\";
    else
        return "/"
}
function getAppletByName(appletName) {
    var a_applet = null;
    if (appletName)
        a_applet = document.getElementsByName(appletName);
    if (a_applet && a_applet.length)
        for (i = 0; i < a_applet.length; i++) {
            var appletObject = a_applet[i];
            if (appletObject.width <= 2)
                try {
                    if (appletObject.getTargetApplet()) {
                        a_applet = appletObject;
                        break
                    }
                } catch (e) {}
        }
    else
        return null;
    return a_applet
}
function getMainFormForAttachments() {
    var mainForm = window.document.forms.mainform;
    if (!mainForm)
        mainForm = getMainForm();
    return mainForm
}
function getFileElements(mform, includeEmptyFields, fileElementIndicator) {
    var fileElements = [];
    if (mform) {
        var curActionName = "";
        var url = window.location.href;
        var vars = url.split("&");
        for (var i = 0; i < vars.length; i++) {
            var pair = vars[i].split("=");
            if (pair[0] == "actionName") {
                curActionName = pair[1];
                break
            }
        }
        var arrayIndex = 0;
        var formElements = mform.elements;
        var formElementslength = formElements.length;
        for (var i = 0; formElements && i < formElementslength; i++) {
            if (typeof formElements[i].name == "undefined")
                continue;
            var formElementName = formElements[i].name;
            if ((formElementName.indexOf(fileElementIndicator + "_") >= 0 || formElementName.indexOf(fileElementIndicator + "!") >= 0) && formElementName.lastIndexOf("_old") < 0)
                if (includeEmptyFields || formElements[i].value.length > 0)
                    if (formElementName.indexOf(PRIMARY_FILE_PREFIX) >= 0 && document.getElementById(SOURCE_COMBO_BOX_ID))
                        if (document.getElementById(SOURCE_COMBO_BOX_ID).value == "FILE")
                            if (document.forms[0].upload_file_from_selected_filepath)
                                if (document.forms[0].upload_file_from_selected_filepath.checked == true) {
                                    formElements[i].disabled = false;
                                    fileElements[arrayIndex] = formElements[i];
                                    arrayIndex = arrayIndex + 1
                                } else
                                    formElements[i].disabled = true;
                            else {
                                formElements[i].disabled = false;
                                fileElements[arrayIndex] = formElements[i];
                                arrayIndex = arrayIndex + 1
                            }
                        else
                            formElements[i].disabled = true;
                    else {
                        var optionFound = false;
                        var optionValue = false;
                        if (curActionName == "editMultiObjects") {
                            var obj = getParentNode(formElements[i], "td");
                            var inputTags = obj.getElementsByTagName("input");
                            for (inputCount = 0; inputCount < inputTags.length; inputCount++) {
                                var inputTag = inputTags.item(inputCount);
                                if (inputTag.type == "radio" && inputTag.id == "upload_file_from_selected_filepath") {
                                    optionFound = true;
                                    if (inputTag.checked) {
                                        optionValue = inputTag.checked;
                                        break
                                    }
                                }
                            }
                        }
                        if (optionFound && optionValue || !optionFound) {
                            formElements[i].disabled = false;
                            fileElements[arrayIndex] = formElements[i];
                            arrayIndex = arrayIndex + 1
                        }
                    }
                else
                    formElements[i].disabled = true
        }
    }
    return fileElements
}
function getFilePaths(fileElements) {
    var filePaths = "";
    if (fileElements)
        for (var i = 0; i < fileElements.length; i++) {
            var fileElement = fileElements[i];
            if (fileElement && fileElement.value.length > 0) {
                var recordString = fileElement.name + DELIM + fileElement.value;
                if (filePaths && filePaths.length > 0)
                    filePaths = filePaths + RECORD_DELIM + recordString;
                else
                    filePaths = recordString
            }
        }
    return filePaths
}
function getFileCount(mform) {
    var fileCount = 0;
    if (mform) {
        var htmlElements = mform.elements;
        for (var i = 0; i < htmlElements.length; i++) {
            var elementType = htmlElements[i].type;
            if (elementType.toLowerCase() == "file" && htmlElements[i].value.length > 0)
                fileCount++
        }
    }
    return fileCount
}
function stripFileOffFilePath(filepath, fileSep) {
    var path = "";
    if (filepath) {
        filepath = CheckFilePathSeparators(filepath, fileSep);
        var indexOfLastSep = filepath.lastIndexOf(fileSep);
        path = filepath.substring(0, indexOfLastSep + 1)
    }
    return path
}
function setStrippedFilePath(filePathElementId, strippedPathElementId) {
    var filePathElement = document.getElementById(filePathElementId);
    var strippedPathElement = document.getElementById(strippedPathElementId);
    if (filePathElement && strippedPathElement) {
        var strippedPath = stripFileOffFilePath(filePathElement.value, getFileSeparator());
        if (strippedPathElement.maxLength > 0 && strippedPath.length > strippedPathElement.maxLength)
            strippedPath = strippedPath.substring(0, strippedPathElement.maxLength);
        strippedPathElement.value = strippedPath;
        if (strippedPathElement.onchange)
            strippedPathElement.onchange()
    }
    if (filePathElement)
        filePathElement.parentNode.removeChild(filePathElement);
    var fileHasDirElements = Form.getInputs(getMainFormForAttachments(), "hidden", "file_has_dir");
    if (fileHasDirElements.length > 0)
        fileHasDirElements[0].parentNode.removeChild(fileHasDirElements[0])
}
function setStatus(status) {
    document.getElementById("primary0contentStatus").value = status
}
function hideElement(id) {
    var elem = document.getElementById(id);
    if (elem) {
        inputs = elem.getElementsByTagName("input");
        for (i = 0; i < inputs.length; i++)
            if (inputs[i].className.indexOf("required") == 0)
                inputs[i].className = "hide_must";
        areas = elem.getElementsByTagName("textarea");
        for (a = 0; a < areas.length; a++)
            if (areas[a].className.indexOf("required") == 0)
                areas[a].className = "hide_must";
        if (elem.style)
            elem.style.display = "none";
        else
            elem.display = "none"
    }
}
function showElement(id) {
    var elem = document.getElementById(id);
    if (elem) {
        inputs = elem.getElementsByTagName("input");
        for (i = 0; i < inputs.length; i++)
            if (inputs[i].name.lastIndexOf("_old") != -1)
                inputs[i].className = "none";
            else if (inputs[i].type == "file" && document.forms[0].upload_file_from_selected_filepath != null && document.forms[0].upload_file_from_selected_filepath.checked == false)
                inputs[i].className = "none";
            else if (inputs[i].className.indexOf("hide_must") == 0)
                inputs[i].className = "required";
        areas = elem.getElementsByTagName("textarea");
        for (a = 0; a < areas.length; a++)
            if (areas[a].name.lastIndexOf("_old") != -1)
                areas[a].className = "none";
            else if (areas[a].className.indexOf("hide_must") == 0)
                areas[a].className = "required";
        var tagName = elem.tagName.toUpperCase();
        if (elem.style)
            if (tagName === "TBODY" || tagName === "TR")
                elem.style.display = "";
            else
                elem.style.display = "block";
        else if (tagName === "TBODY" || tagName === "TR")
            elem.display = "";
        else
            elem.display = "block"
    }
}
function setFieldRequired(elementId, isRequired) {
    var element = document.getElementById(elementId);
    var fiWrapperElem = document.getElementById("fiWrapper");
    var rowElementUpload = document.getElementById("UploadNoContent");
    var rowElementUploadWithContent = document.getElementById("UploadWithContent");
    var radioButtonUploadWithContent = document.getElementById("upload_file_from_selected_filepath");
    var urlstr = window.location.href;
    urlstr = urlstr.substring(urlstr.indexOf("?") + 1);
    var params = urlstr.parseQuery();
    if (isRequired == "true") {
        if (rowElementUpload)
            rowElementUpload.style.display = "none";
        if (rowElementUploadWithContent)
            rowElementUploadWithContent.style.display = "";
        if (radioButtonUploadWithContent) {
            if (params != null && params.actionName != "editMultiObjects")
                radioButtonUploadWithContent.checked = true;
            element.checked = true
        }
        if (fiWrapperElem)
            fiWrapperElem.style.display = ""
    } else {
        if (rowElementUpload)
            rowElementUpload.style.display = "";
        if (rowElementUploadWithContent)
            rowElementUploadWithContent.style.display = "none";
        if (fiWrapperElem)
            fiWrapperElem.style.display = "none"
    }
    showFileSelector(elementId, isRequired);
    var buddyTextBox = null;
    if (elementId == "primaryFilepathInput")
        buddyTextBox = document.getElementById("primaryFilenameInput");
    if (buddyTextBox)
        setFieldRequiredByElement(buddyTextBox, isRequired);
    setFieldRequiredByElement(element, isRequired)
}
function showFileSelector(elementId, bShow) {
    var selector = "input[type='file'][id^='" + elementId + "']";
    var matchingElements = document.querySelectorAll(selector);
    if (matchingElements !== null && matchingElements.length == 1) {
        var fileInputBox = matchingElements[0];
        var decoratorWrapper = getDecoratorWrapper(fileInputBox, "fileinput-wrapper");
        if (decoratorWrapper)
            if (bShow == "true")
                decoratorWrapper.style.display = "";
            else
                decoratorWrapper.style.display = "none";
        else if (bShow == "true")
            fileInputBox.style.display = "";
        else
            fileInputBox.style.display = "none"
    }
}
function getDecoratorWrapper(element, matchClass) {
    var parent = element.parentNode;
    if (parent)
        if (parent.className == matchClass)
            return parent;
        else
            return getDecoratorWrapper(parent, matchClass);
    return null
}
function setFieldRequiredByElement(element, isRequired) {
    if (isRequired == true || isRequired == "true")
        element.className = "required";
    else
        element.className = "none"
}
function displayBefore() {
    hideElement("after");
    showElement("before")
}
function displayAfter() {
    hideElement("before");
    showElement("after")
}
function updateVisibleContentFields() {
    contentTypeChanged("primary0contentSourceList")
}
function contentTypeChanged(comboBoxId) {
    if (comboBoxId == null || comboBoxId.length == 0)
        comboBoxId = SOURCE_COMBO_BOX_ID;
    var source = document.getElementById(comboBoxId).value;
    hideElement("primaryFileWidgets");
    hideElement("primaryURLWidgets");
    hideElement("primaryExternalWidgets");
    hideElement("primarySCMWidgets");
    if (source == "URL")
        showElement("primaryURLWidgets");
    else if (source == "EXTERNAL")
        showElement("primaryExternalWidgets");
    else if (source == "CLEARCASE")
        showElement("primarySCMWidgets");
    else if (source == "FILE") {
        showElement("primaryFileWidgets");
        if (primaryDragAndDropFileSelectionAppletSource != null)
            CreateControl("primaryDragAndDropFileSelectionAppletDiv", primaryDragAndDropFileSelectionAppletSource)
    }
}
function CreateControl(divID, controlSource) {
    var d = document.getElementById(divID);
    if (d != null && controlSource != null)
        d.innerHTML = controlSource
}
function checkContentRequiredFields() {
    var pass = true;
    var currentStep = $(currentStepStrName);
    var tagNames = [];
    tagNames[0] = "input";
    tagNames[1] = "textarea";
    tagNames[2] = "select";
    var tagNames_length = tagNames.length;
    var urlstr = window.location.href;
    urlstr = urlstr.substring(urlstr.indexOf("?") + 1);
    var params = urlstr.parseQuery();
    for (var tagIdx = 0; tagIdx < tagNames_length; tagIdx++) {
        var contentRequired = getElementsByClassNameAndTag("contentRequired", currentStep, tagNames[tagIdx]);
        if (document.getElementById(SOURCE_COMBO_BOX_ID) && document.getElementById(SOURCE_COMBO_BOX_ID).value == "FILE" || params != null && params.actionName == "editMultiObjects") {
            var regExp = /[^ ]/;
            var contentRequiredLength = contentRequired.length;
            for (var i = 0; i < contentRequiredLength; i++) {
                var contentRequird = contentRequired[i];
                if (contentRequird.value.length <= 0 || !contentRequird.value.match(regExp)) {
                    pass = false;
                    var message = $("requiredMessage");
                    wfalert(message.value);
                    var element = contentRequird;
                    try {
                        (new Ext.get(element)).highlight({
                            duration: 5
                        });
                        break
                    } catch (e) {}
                }
            }
        }
    }
    return pass
}
var scmWindow = "";
function launchSCMPicker(location) {
    scmWindow = wfWindowOpen(location, "scmWindow", "resizable=yes,scrollbars=yes,menubar=no,toolbar=no,location=no,status=yes,height=800,width=800")
}
function setSCMAttachment(newValue) {
    document.forms[0].___PRIMARY_CLEARCASE__ccPath___textbox.value = newValue;
    document.forms[0].___PRIMARY_CLEARCASE__ccLocation___textbox.value = parseSCMDisplayString(newValue);
    document.forms[0].___PRIMARY_CLEARCASE__ccLocation___textbox.focus();
    scmWindow.wfWindowClose()
}
function parseSCMDisplayString(value) {
    value = value.substring(value.lastIndexOf("path=") + 5, value.length);
    value = value.substring(value.indexOf("/") + 1);
    value = value.substring(value.indexOf("/"));
    return value
}
function setSCMSecondaryAttachments(record) {
    var scmControl = document.forms[0].scmResults;
    if (scmControl.value.length > 0)
        scmControl.value = scmControl.value + ";;;zzz";
    scmControl.value = scmControl.value + record;
    var idList = record.split(";;;zzz");
    var oidList = new Array;
    var baseNumber = generateRandomNumber();
    for (var i = 0; i < idList.length; ++i) {
        var number = baseNumber + i;
        oidList[i] = "wt.facade.scm.ScmApplicationData:" + number;
        var location = parseSCMDisplayString(idList[i]);
        addScmSecondaryHiddenFields(oidList[i], idList[i], location)
    }
    if (0 < oidList.length)
        addRows(oidList, "attachments.list.editable", false, true, true, null);
    scmWindow.wfWindowClose()
}
function generateRandomNumber() {
    var randomnumber = Math.floor(Math.random() * 111111);
    var today = new Date;
    var to_return = today.getMilliseconds() + randomnumber;
    return to_return
}
function launchScmiBrowser(evt) {
    if (scmpickerlocation == "http://www.ptc.com")
        launchSCMPicker(document.forms[0].scmi_picker.value);
    else
        launchSCMPicker(scmpickerlocation);
    evt = evt ? evt : event;
    Event.stop(evt);
    return false
}
function addScmSecondaryHiddenFields(oid, ccPath, ccLocation) {
    var ccPathName = oid + "ccPath";
    var ccLocationName = oid + "ccLocation";
    addScmField(ccPathName, ccPathName, ccPath);
    addScmField(ccLocationName, ccLocationName, ccLocation)
}
function addScmField(name, id, value) {
    var field = document.createElement("input");
    field.setAttribute("type", "hidden");
    field.setAttribute("name", name);
    field.setAttribute("id", id);
    field.setAttribute("value", value);
    var mform = getMainFormForAttachments();
    mform.appendChild(field)
}
function refreshTable() {
    var tableID = extractParamValue(getWindow().location.href, "tableID");
    if (tableID)
        window.opener.refreshCurrentElement(tableID, false, Ext.isIE)
}
function getContextTable() {
    var tableID = null;
    var urlstr = window.location.href;
    urlstr = urlstr.substring(urlstr.indexOf("?") + 1);
    var params = urlstr.parseQuery();
    if (params.tableID && isArray(params.tableID))
        params.tableID = params.tableID[0];
    if (params.tableID == "table__attachments.table.secondary_TABLE")
        tableID = "table__attachments.list.editable_TABLE";
    else if (params.actionName && params.actionName == "createMulti")
        tableID = "multiDocWizAttributesTableDescriptor";
    else if (params.actionName && params.actionName == "create")
        tableID = "table__attachments.list.editable_TABLE";
    if (!tableID)
        return null;
    else
        return tableID
}
function setTextAreaValueByName(textAreaName, value) {
    var textArea = document.getElementsByTagName("textarea");
    if (textArea.length > 0)
        for (i = 0; i < textArea.length; i++)
            if (textAreaName == textArea[i].name) {
                textArea[i].value = value;
                break
            }
}
function setTextAreaValueById(textAreaId, value) {
    var textArea = document.getElementById(textAreaId);
    textArea.value = value
}
function OpenModelCadTool(oidstring, authAppName, ischkOut, fromWs, location, objVersion, objcadName, wccodebase, SecFileName, pjlContextWsName, placeIn, autoLock, isOpenInSession, customParam) {
    _OpenModelCadTool(oidstring, authAppName, ischkOut, fromWs, location, objVersion, objcadName, wccodebase, SecFileName, pjlContextWsName, placeIn, autoLock, isOpenInSession, null, null, customParam)
}
function OpenModelCadToolCreo(oidstring, authAppName, ischkOut, fromWs, location, objVersion, objcadName, wccodebase, SecFileName, pjlContextWsName, placeIn, autoLock, isOpenInSession, ica, customParam) {
    _OpenModelCadTool(oidstring, authAppName, ischkOut, fromWs, location, objVersion, objcadName, wccodebase, SecFileName, pjlContextWsName, placeIn, autoLock, isOpenInSession, false, ica, customParam)
}
function _OpenModelCadToolNonInteractive(oidstring, authAppName, ischkOut, fromWs, location, objVersion, objcadName, wccodebase, SecFileName, pjlContextWsName, placeIn, autoLock, isOpenInSession) {
    _OpenModelCadTool(oidstring, authAppName, ischkOut, fromWs, location, objVersion, objcadName, wccodebase, SecFileName, pjlContextWsName, placeIn, autoLock, isOpenInSession, true, null, null)
}
function _OpenModelCadTool(oidstring, authAppName, ischkOut, fromWs, location, objVersion, objcadName, wccodebase, SecFileName, pjlContextWsName, placeIn, autoLock, isOpenInSession, isNonInteractiveOpen, ica, customParam) {
    var params = "";
    var download = true;
    var reuseContent = true;
    if (!!fromWs) {
        download = false;
        reuseContent = true
    } else
        reuseContent = false;
    params = "oid=" + oidstring + "&v=" + encodeURIComponent(objVersion) + "&c=false&loc=" + encodeURIComponent(location) + "&authApp=" + authAppName + "&fws=" + fromWs + "&sel=true" + "&ru=" + reuseContent;
    if (!!objcadName)
        params += "&mn=" + encodeURIComponent(objcadName);
    if (!!pjlContextWsName)
        params += "&ws=" + encodeURIComponent(pjlContextWsName);
    if (!!SecFileName)
        params += "&sec=true&sn=" + encodeURIComponent(SecFileName);
    if (!!placeIn)
        params += "&place=" + placeIn;
    if (!!isNonInteractiveOpen)
        params += "&nio=" + isNonInteractiveOpen;
    if (!!autoLock)
        params += "&dn=" + download + "|open=true|lock=true|base=" + wccodebase + "/";
    else
        params += "&dn=" + download + "|open=" + isOpenInSession + "|base=" + wccodebase + "/";
    if (ica != null)
        params += "&ica=" + ica;
    if (!!customParam)
        params += "&customParam=" + encodeURIComponent(customParam);
    var ajaxCBName = "AddDownloadOpenInCadToolAjax";
    if (isLegacyAjaxSupported(ajaxCBName)) {
        var reqConfig = {
            onSuccess: function(response) {
                top.isOperationComplete = true;
                top.isActionSuccess = true
            },
            onFailure: function(resultCode, resultCodeText) {
                PTC.JSBridge.log.error("AddDownloadOpenInCadToolAjax call failed! resultCode: " + resultCode + ", result text: " + resultCodeText);
                top.isOperationComplete = true;
                top.isActionSuccess = false
            },
            asynchronous: true
        };
        new PTC.JSBridge.Request(ajaxCBName,params,reqConfig)
    } else {
        params = "AddDownloadOpenInCadTool?" + params;
        ProECommandVoid(params)
    }
    GenTrailSyncPageLoadedButton()
}
var addPlaceHolderResponseMessageObj = new Object;
function AddPlaceHolder(addPlaceHolderActionURL) {
    if (addPlaceHolderActionURL != null && addPlaceHolderActionURL != "") {
        var temp_csrf_nonce = PTC.cat.nonce;
        if (typeof temp_csrf_nonce == "undefined")
            temp_csrf_nonce = PTC.templateProcessor.getTPContentWindow().csrf_nonce;
        var requestObject = new Ajax.Request(addPlaceHolderActionURL,{
            method: "post",
            parameters: {
                CSRF_NONCE: temp_csrf_nonce
            },
            asynchronous: true,
            evalScripts: true,
            onComplete: AddPlaceholderRefreshCC
        })
    }
}
function AddPlaceholderRefreshCC(transport) {
    eval(transport.responseText);
    var messageType = addPlaceHolderResponseMessageObj.MessageType;
    if (messageType == "SUCCESS") {
        var oid = extractParamValue(decodeURIComponent(window.location.href), "oid");
        oid = decodeURIComponent(oid);
        refreshInfoServerContent = new Array("'" + oid + "'");
        WildfireUserAgent = "Wildfire";
        if (typeof refreshCCInfo != "undefined")
            refreshCCInfo(reloadCurrentPage);
        else
            PTC.templateProcessor.getTPContentWindow().refreshCCInfo(reloadCurrentPage)
    } else if (messageType == "FAILURE") {
        PTC.messaging.showInlineMessage([addPlaceHolderResponseMessageObj]);
        addPlaceHolderResponseMessageObj = new Object
    }
}
function reloadCurrentPage() {
    PTC.navigation.reload();
    PTC.messaging.showInlineMessage([addPlaceHolderResponseMessageObj])
}
function OpenModelK03(cadName, wcCodebase, SecFileName) {
    var fileExt = cadName.substring(cadName.lastIndexOf("."));
    if (fileExt == ".gph") {
        wfalert("This file cannot be opened in Pro/Engineer");
        return
    }
    params = "OpenModel?sel=" + encodeURIComponent(cadName);
    if (typeof SecFileName != "undefined" && SecFileName != null && SecFileName.length > 0)
        params += "&sec=true&sn=" + encodeURIComponent(SecFileName);
    params += "|open=true|base=" + wcCodebase;
    ProECommandVoid(params)
}
function compareNonLeafObjects(isMoreThanTwoObjectsAllowed, isOldBridgeCall, table, wsname, filename, isPrivateWorkingCopy) {
    validateSelectionAndInvokeCallBack(isMoreThanTwoObjectsAllowed, isOldBridgeCall, false, launchFilterUI, table, wsname, filename, isPrivateWorkingCopy)
}
function compareLeafObjects(isMoreThanTwoObjectsAllowed, isOldBridgeCall, table, wsname, filename, isPrivateWorkingCopy) {
    doNecessaryForProgressBar();
    validateSelectionAndInvokeCallBack(isMoreThanTwoObjectsAllowed, isOldBridgeCall, true, getRequiredDataFromServer, table, wsname, filename, isPrivateWorkingCopy)
}
function compareResultsTableObjects(baseModelOid, compareOids, contextOID, isNonLeafObject, isOldBridgeCall, wsname, filename, isPrivateWorkingCopy) {
    if (isNonLeafObject)
        callBack = launchFilterUI;
    else
        callBack = getRequiredDataFromServer;
    if (isPrivateWorkingCopy) {
        var confirmToContinue = JCAConfirm("com.ptc.netmarkets.util.utilResource.REPLACE_PRIVATE_COPY");
        if (confirmToContinue)
            callBack(baseModelOid, compareOids, contextOID, isOldBridgeCall);
        else
            return
    } else
        getProELocalStatusForModel(filename, wsname, callBack, baseModelOid, compareOids, contextOID, isOldBridgeCall)
}
var processing_label = "";
function doNecessaryForProgressBar() {
    if (processing_label == "")
        processing_label = bundleHandler.get("com.ptc.core.htmlcomp.htmlcompResource.PROCESSING_ACTION");
    var taskProgressDiv = document.getElementById("TaskProgressDiv");
    if (taskProgressDiv == null) {
        taskProgressDiv = document.createElement("div");
        taskProgressDiv.id = "TaskProgressDiv";
        taskProgressDiv.style.display = "none";
        taskProgressDiv.style.visibility = "hidden";
        document.body.appendChild(taskProgressDiv)
    }
}
function validateSelectionAndInvokeCallBack(isMoreThanTwoObjectsAllowed, isOldBridgeCall, isLeafObject, callBack, table, wsname, filename, isPrivateWorkingCopy) {
    var compareOids = new Array;
    var contextOID = objectRef;
    var baseModelOid = "";
    var selectedOids = getJCASelectedTableItems(table.id);
    var alength = selectedOids.length;
    switch (alength) {
    case 0:
        JCAAlert("com.ptc.netmarkets.util.utilResource.NONE_CHECKED");
        return;
    case 1:
        compareOids[0] = getOidFromRowValue(selectedOids[0].value);
        if (isLeafObject && compareOids[0] === contextOID) {
            JCAAlert("com.ptc.netmarkets.util.utilResource.INVALID_SELECTION");
            return
        }
        if (isOldBridgeCall)
            baseModelOid = contextOID;
        else if (isLeafObject)
            compareOids[1] = contextOID;
        else
            compareOids[1] = compareOids[0];
        break;
    case 2:
        compareOids[0] = getOidFromRowValue(selectedOids[0].value);
        compareOids[1] = getOidFromRowValue(selectedOids[1].value);
        break;
    default:
        if (!isMoreThanTwoObjectsAllowed) {
            JCAAlert("com.ptc.netmarkets.util.utilResource.MORE_THAN_TWO_OBJECTS_SELECTED");
            return
        } else
            for (var i = 0; i < alength; i++)
                compareOids.push(getOidFromRowValue(selectedOids[i].value))
    }
    if (isPrivateWorkingCopy) {
        var confirmToContinue = JCAConfirm("com.ptc.netmarkets.util.utilResource.REPLACE_PRIVATE_COPY");
        if (confirmToContinue)
            callBack(baseModelOid, compareOids, contextOID, isOldBridgeCall);
        else
            return
    } else
        getProELocalStatusForModel(filename, wsname, callBack, baseModelOid, compareOids, contextOID, isOldBridgeCall)
}
function getProELocalStatusForModel(filename, wsName, callBack, baseModelOid, compareOids, contextOID, isOldBridgeCall) {
    var params = new Array;
    params.push("GetModifiedDownloaded?");
    if (wsName != null && wsName != "")
        params.push("&ws=" + encodeURIComponent(wsName));
    var separator = "|";
    params.push("&mn=");
    params.push(filename);
    params.push("&rn=1");
    params.push(separator);
    var str_params = params.join("");
    getTop().exec_script_done = false;
    proELocalStatus_callBack = callBack;
    if (isLegacyAjaxSupported()) {
        var cmdName = "ExecuteScriptAjax";
        var context = [];
        context.baseModelOid = baseModelOid;
        context.compareOids = compareOids;
        context.contextOID = contextOID;
        context.isOldBridgeCall = isOldBridgeCall;
        var reqConfig = {
            onSuccess: function(response, context) {
                var list = eval(response);
                replacePrivateCopy(context.baseModelOid, context.compareOids, context.contextOID, context.isOldBridgeCall, list)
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
        ProECommandVoid(str_params.substring(0, str_params.length - 1));
        var localStatusFunction = "proELocalStatus('" + baseModelOid + "','" + compareOids + "','" + contextOID + "'," + isOldBridgeCall + ")";
        setTimeout(localStatusFunction, 1E3)
    }
}
var proELocalStatus_callBack;
function replacePrivateCopy(baseModelOid, compareOids, contextOID, isOldBridgeCall, list) {
    if (list == null)
        return;
    var len = list.length;
    var modifiedObjsFound = len > 0;
    var confirmToContinue = true;
    if (modifiedObjsFound)
        confirmToContinue = JCAConfirm("com.ptc.netmarkets.util.utilResource.REPLACE_PRIVATE_COPY");
    if (confirmToContinue)
        proELocalStatus_callBack(baseModelOid, compareOids, contextOID, isOldBridgeCall);
    else
        return
}
function proELocalStatus(baseModelOid, compareOids, contextOID, isOldBridgeCall) {
    var params = "ExecuteScriptResult?";
    if (getTop().exec_script_done == true && !PTC.automation.hybrid.waitForSelenium()) {
        getTop().exec_script_done = false;
        var list = eval(ProECommand(params));
        replacePrivateCopy(baseModelOid, compareOids, contextOID, isOldBridgeCall, list)
    } else
        setTimeout("proELocalStatus('" + baseModelOid + "','" + compareOids + "','" + contextOID + "'," + isOldBridgeCall + ")", 1E3)
}
function launchFilterUI(baseModelOid, compareOids, contextOID, isOldBridgeCall) {
    var ContainerOid = decodeURIComponent(extractParamValue(window.location.href, "ContainerOid"));
    var launchUrl = contentCompareURL + "&compareOids=" + compareOids + "&oid=" + contextOID + "&isOldBridgeCall=" + isOldBridgeCall + "&ContainerOid=" + ContainerOid + "&baseModelOid=" + baseModelOid;
    if (PTC.lightbox.isActionRenderedAsLightbox({
        actionURL: launchUrl
    }))
        PTC.lightbox.activate({
            activatingWindow: window,
            requestMethod: "get",
            contentHref: launchUrl
        });
    else
        wfWindowOpen(launchUrl, "ContentCompare", "resizable=yes,scrollbars=yes,menubar=no,toolbar=no,location=no,status=yes,height=450,width=550")
}
function getRequiredDataFromServer(baseModelOid, compareOids, contextOID, isOldBridgeCall) {
    var options = {
        method: "post",
        parameters: {
            baseModelOid: baseModelOid,
            compareOids: compareOids + "",
            oid: contextOID,
            isOldBridgeCall: isOldBridgeCall
        },
        onSuccess: function(transport) {
            var response = transport.responseText;
            if (response.length > 0) {
                showMainDivPage(false);
                eval(response);
                baseModelName = encodeURIComponent(baseModelName);
                baseModelName = baseModelName.replace(/[']/g, "%27");
                prepareAndInvokeBridgeCall(baseModelOID, baseModelName, compareModelsDetailsStr, compareModelsSingleString, isOldBridgeCall, openInCadToolCall, false)
            }
        }
    };
    requestHandler.doRequest(ccServerDataCollectorUrl, options)
}
var timeoutInMS;
function prepareAndInvokeBridgeCall(baseModelOID, baseModelName, compareModelsDetailsStr, compareModelsSingleString, isOldBridgeCall, openInCadToolCall, isLightBoxNeedToClose) {
    getTop().isOperationComplete = false;
    timeoutInMS = 1E3;
    if (openInCadToolCall == null) {
        getTop().isOperationComplete = true;
        getTop().isActionSuccess = true;
        timeoutInMS = 1
    } else
        eval(openInCadToolCall);
    setTimeout("openInProEComplete('" + compareModelsDetailsStr + "','" + compareModelsSingleString + "','" + baseModelName + "', " + isOldBridgeCall + ", " + isLightBoxNeedToClose + ")", timeoutInMS)
}
function openInProEComplete(compareModelsDetailsStr, compareModelsSingleString, baseModelName, isOldBridgeCall, isLightBoxNeedToClose) {
    if (getTop().isOperationComplete) {
        getTop().isOperationComplete = false;
        GenTrailSyncPageRenderedButton();
        if (!getTop().isActionSuccess) {
            showMainDivPage(true, false);
            return
        }
        ClrTrailSyncButtons();
        if (isOldBridgeCall)
            makeBridgeCallForContentCompareWithOldBridgeCall(compareModelsDetailsStr, compareModelsSingleString, isLightBoxNeedToClose);
        else
            makeBridgeCallForContentCompare(compareModelsSingleString, baseModelName, isLightBoxNeedToClose)
    } else
        setTimeout("openInProEComplete('" + compareModelsDetailsStr + "','" + compareModelsSingleString + "','" + baseModelName + "', " + isOldBridgeCall + ", " + isLightBoxNeedToClose + ")", timeoutInMS)
}
function makeBridgeCallForContentCompareWithOldBridgeCall(compareModelsDetailsStr, compareModelsSingleString, isLightBoxNeedToClose) {
    var compareModels = compareModelsSingleString.split(",");
    var compareModelOID = compareModels[0];
    var dependentsDetailsStr = "";
    if (compareModelsDependencyMap != null && compareModelsDependencyMap.containsKey(compareModelOID))
        dependentsDetailsStr = compareModelsDependencyMap.get(compareModelOID);
    if (dependentsDetailsStr != "")
        compareModelsDetailsStr = compareModelsDetailsStr + "&" + dependentsDetailsStr;
    var isOldBridgeCall = true;
    var ajaxCBName = "DifferenceReportAjax";
    if (isLegacyAjaxSupported(ajaxCBName)) {
        var context = [];
        context.isLightBoxNeedToClose = isLightBoxNeedToClose;
        var reqConfig = {
            onSuccess: function(response, context) {
                postContentCompareAction(context.isLightBoxNeedToClose)
            },
            onFailure: function(resultCode, resultCodeText) {
                PTC.JSBridge.log.error(ajaxCBName + "call failed! resultCode: " + resultCode + ", result text: " + resultCodeText)
            },
            asynchronous: true,
            context: context
        };
        new PTC.JSBridge.Request(ajaxCBName,compareModelsDetailsStr,reqConfig)
    } else {
        ProECommandVoid("DifferenceReport?" + compareModelsDetailsStr);
        setTimeout("contentCompareOperationComplete(" + isLightBoxNeedToClose + "," + isOldBridgeCall + ")", 1E3)
    }
}
var compareModelsDependencyMap = null;
var compareContentTimerReference = null;
var jsBridgeContextInfo = new Object;
function makeBridgeCallForContentCompare(compareModelsSingleString, baseModelName, isLightBoxNeedToClose) {
    var header = {
        cmdName: "CompareContent",
        dateCodeValidity: {
            from: 3202011150
        },
        isEncoded: true,
        requestType: "executeCmd",
        ignoreIfNotImplemented: true,
        isSynchronous: false,
        preBridgeCBHandler: null,
        postBridgeCBHandler: null,
        outputFormat: {
            isInParentContext: false,
            sendOnlyValues: false,
            repeatedLiterals: false,
            JSObjectName: "JSTableObject",
            wsProps: ["wsLock"]
        }
    };
    dataDescVal = ["compareModelOid", "dependentOids"];
    var compareModels = compareModelsSingleString.split(",");
    var compareModelsLength = compareModels.length;
    var dataVal = new Array(compareModelsLength);
    for (var i = 0; i < compareModelsLength; i++) {
        var compareModelOID = compareModels[i];
        var dependentOids = null;
        if (compareModelsDependencyMap != null && compareModelsDependencyMap.containsKey(compareModelOID))
            dependentOids = compareModelsDependencyMap.get(compareModelOID);
        var dataObject = new Array;
        dataObject[0] = compareModelOID;
        dataObject[1] = dependentOids;
        dataVal[i] = dataObject
    }
    var ctxData = {
        baseModel: baseModelName
    };
    getTop().isOperationComplete = false;
    var dataUtility = new JSBridgeExecCmdUtilityImpl(null,null,dataDescVal,dataVal,ctxData);
    var bridge = JSBridgeImpl.getInstance();
    var failFunc = function(obj) {};
    bridge.registerRequest("CompareContent", header, null, dataUtility, false);
    bridge.setHandlerFuncs("CompareContent", null, failFunc);
    bridge.executeRequest("CompareContent");
    var isOldBridgeCall = false;
    setTimeout("contentCompareOperationComplete(" + isLightBoxNeedToClose + "," + isOldBridgeCall + ")", 1E3)
}
function postContentCompareAction(isLightBoxNeedToClose) {
    compareModelsDependencyMap = null;
    if (isLightBoxNeedToClose) {
        parent.compareModelsDependencyMap = null;
        closeContentCompareWindow()
    } else
        showMainDivPage(true);
    jsBridgeContextInfo = new Object
}
function contentCompareOperationComplete(isLightBoxNeedToClose, isOldBridgeCall) {
    var isContentCompareDone = false;
    if (isOldBridgeCall)
        isContentCompareDone = getTop().exec_diff_report_done;
    else
        isContentCompareDone = getTop().isOperationComplete;
    if (isContentCompareDone && !PTC.automation.hybrid.waitForSelenium()) {
        getTop().isOperationComplete = false;
        postContentCompareAction(isLightBoxNeedToClose)
    } else
        setTimeout("contentCompareOperationComplete(" + isLightBoxNeedToClose + "," + isOldBridgeCall + ")", 1E3)
}
var callProcessOkFunction = null;
var isHotLinkBrowse = false;
var folderWindow = null;
var mylocation;
var browsFoldersLogger = log4javascript.getLogger("PTC.browseFolders");
function decodeBrowseFoldersValue(value) {
    if (value !== null) {
        var decodedValue = value;
        browsFoldersLogger.debug("decodeBrowseFoldersValue: value is " + decodedValue);
        decodedValue = decodedValue.replace(/\+/g, "%20");
        browsFoldersLogger.debug("decodeBrowseFoldersValue: decodedValue after replace is " + decodedValue);
        decodedValue = decodeURIComponent(decodedValue);
        browsFoldersLogger.debug("decodeBrowseFoldersValue: decodedValue after decodeURIComponent is " + decodedValue);
        return decodedValue
    } else {
        browsFoldersLogger.debug("decodeBrowseFoldersValue: value is null");
        return null
    }
}
function getFolderWindow() {
    return folderWindow
}
function setFolderWindow(theWindow) {
    folderWindow = theWindow
}
function closeFolderWindow() {
    var openedWindow = getFolderWindow();
    wfWindowCloseMyWindow(openedWindow)
}
function submitForm(formName, nextPage) {
    formName.action = nextPage;
    formName.submit()
}
function launchABrowseMenu(url, myLoc, callbackFunction, contextArg) {
    if (contextArg != null)
        url = url + "&" + contextArg;
    launchBrowseFolders(url, myLoc, callbackFunction)
}
function launchBrowseFoldersMenu(url, myLoc) {
    launchBrowseFolders(url, myLoc, null)
}
function checkinBrowseFoldersMenu(url, myLoc, isCallBackFunction) {
    if (isCallBackFunction)
        launchBrowseFolders(url, myLoc, processBrowseFoldersOK);
    else
        launchBrowseFolders(url, myLoc, null)
}
function launchBrowseFolders(url, myLoc, callBackFunction) {
    mylocation = myLoc;
    browsFoldersLogger.debug("setLocationPicker.launchBrowseFolders: mylocation: " + mylocation);
    callProcessOkFunction = callBackFunction;
    var windowName = "browse_folders";
    var sizeString = getWindowSize(windowName);
    setFolderWindow(wfWindowOpen(url, windowName, "resizable=yes,scrollbars=yes,menubar=no,toolbar=no,location=no,status=yes," + sizeString))
}
function getWindowSize(pWindowName) {
    var width = 450;
    var height = Ext.isIE ? 300 : 350;
    var sizeData = PTC.action.getWindowSizeFromCookie(pWindowName);
    if (sizeData) {
        width = sizeData.width;
        height = sizeData.height
    }
    return "width=" + width + ",height=" + height
}
function getCurrentLocation() {
    return mylocation
}
function getcallProcessOkFunction() {
    return callProcessOkFunction
}
function moveback() {
    document.browseFolders.submitAction.value = "back";
    document.browseFolders.submit()
}
function movetoparentfolder() {
    document.browseFolders.LocationToReturn.value = document.browseFolders.parentFolderPath.value;
    document.browseFolders.currentFolderId.value = document.browseFolders.parentFolderId.value;
    document.browseFolders.currentFolderPath.value = document.browseFolders.parentFolderPath.value;
    document.browseFolders.LocationSelect.value = document.browseFolders.parentFolderId.value;
    document.browseFolders.submitAction.value = "moveup";
    document.browseFolders.submit()
}
function browseHotLinks() {
    document.browseFolders.submitAction.value = "browse_hotlinks";
    document.browseFolders.submit()
}
function showSelected(button) {
    var locationInput = document.getElementById("LocationToReturn");
    var folderOID = getLocationSelectValue();
    if (folderOID != null)
        locationInput.value = getDisplayLocationForFolder(folderOID);
    else
        locationInput.value = ""
}
function createHotlink() {
    var selectedFolder = getLocationSelectValue();
    if (!selectedFolder)
        return;
    if (typeof csrf_nonce !== "undefined" && csrf_nonce)
        appendFormHiddenInput(document.forms["browseFolders"], "CSRF_NONCE", csrf_nonce);
    document.browseFolders.submitAction.value = "create_hotlink";
    document.browseFolders.submit()
}
function expandSelected(button) {
    var selectedFolder = getLocationSelectValue();
    if (!selectedFolder)
        return;
    button.form.submitAction.value = "expand";
    button.form.submit()
}
function processOK(button) {
    var error = checkForm();
    if (error != -1) {
        var mylocation = top.opener.getCurrentLocation();
        var callProcessOkFunction = top.opener.getcallProcessOkFunction();
        var locationInput = document.getElementById("LocationToReturn");
        var folderOID = getLocationSelectValue();
        var folderValues = getLocationItem(folderOID);
        if (mylocation != null) {
            browsFoldersLogger.debug("browseFoldersUtils.processOK(): Setting display location in opener window equal to " + folderValues.displayLocation);
            mylocation.value = folderValues.displayLocation;
            browsFoldersLogger.debug("browseFoldersUtils.processOK(): Folder location was set to: " + folderValues.displayLocation)
        } else
            browsFoldersLogger.warn("browseFoldersUtils.processOK(): top.opener.getCurrentLocation() returned null?");
        if (callProcessOkFunction != null) {
            callProcessOkFunction = null;
            browsFoldersLogger.debug("browseFoldersUtils.processOK(): Calling callProcessOkFunction().");
            top.opener.callProcessOkFunction(folderValues)
        } else
            browsFoldersLogger.warn("browseFoldersUtils.processOK(): callProcessOkFunction function is null?");
        wfWindowClose()
    }
}
function selectFolder() {
    var found = false;
    var browseFoldersForm = document.getElementById("browseFoldersId");
    var locSelectOptions = browseFoldersForm.LocationSelect.options;
    var length = browseFoldersForm.LocationSelect.length;
    var selectValue = decodeBrowseFoldersValue(browseFoldersForm.valueToSelect.value);
    if (selectValue == null || selectValue.length < 1 || selectValue.value == "null")
        for (i = 0; i < length && !found; i++) {
            if (locSelectOptions[i].text == "/.") {
                found = true;
                locSelectOptions[i].selected = true
            }
        }
    else
        for (i = 0; i < length && !found; i++)
            if (locSelectOptions[i].value == selectValue) {
                found = true;
                locSelectOptions[i].selected = true
            }
    if (!found && locSelectOptions != null && locSelectOptions.length > 0)
        locSelectOptions[0].selected = true;
    showSelected(browseFoldersForm.LocationSelect);
    browseFoldersForm.valueToSelect.value = null
}
function createFolder(button, url, inv_parent_err_msg) {
    var thisForm = button.form;
    var parentPath;
    var selectedFolder;
    var selectedFolderValue;
    var containerOid;
    for (var i = 0; i < thisForm.elements.length; i++) {
        var nextElement = thisForm.elements[i];
        if (nextElement.name == "LocationSelect") {
            var idx = nextElement.selectedIndex;
            if (idx != null && idx != -1) {
                selectedFolder = nextElement.options[idx].text;
                selectedFolderValue = nextElement.options[idx].value
            }
        } else if (nextElement.name == "parentFolderPath")
            parentPath = nextElement.value;
        else if (nextElement.name == "currentContextId")
            containerOid = nextElement.value
    }
    if (selectedFolder != null && selectedFolder.length > 0 && selectedFolder != "" && containerOid != null && containerOid.length > 0) {
        url = url + "&currentContextId=" + containerOid;
        if (selectedFolder != "/.." && selectedFolderValue.indexOf("/", 0) != 0)
            submitForm(thisForm, url);
        else if (parentPath != null && parentPath.length > 0 && parentPath != "")
            if (parentPath == "/")
                wfalert(inv_parent_err_msg);
            else
                submitForm(thisForm, url);
        else
            wfalert(inv_parent_err_msg)
    }
}
function resetSelected(element) {
    if (document.browseFolders.contextId.value == "hotlink_context_option")
        return;
    var thisForm = element.form;
    thisForm.submitAction.value = "change_context";
    thisForm.submit()
}
function onLoadHandler() {
    top.opener.setFolderWindow(self);
    selectFolder()
}
function onLoadContextOnlyHandler() {
    top.opener.setFolderWindow(self);
    selectAndClose(document.browseFolders.LocationToReturn)
}
var locationItems = [];
function WNCLocation(folderOID, folderName, displayLocation, folderPath, containerOID, containerName) {
    this.folderOID = folderOID;
    this.folderName = folderName;
    this.folderPath = folderPath;
    this.displayLocation = displayLocation;
    this.containerOID = containerOID;
    this.containerName = containerName
}
function getDisplayLocationForFolder(folderOID) {
    var locationItem = getLocationItem(folderOID);
    if (locationItem != null)
        return locationItem.displayLocation;
    return null
}
function getLocationItem(folderOID) {
    if (locationItems != null && locationItems.length > 0)
        for (var i = 0; i < locationItems.length; i++) {
            var locationItem = locationItems[i];
            if (locationItem.folderOID == folderOID)
                return locationItem
        }
    return null
}
function getLocationSelectValue() {
    var locationElement = document.getElementById("location_LocationSelect");
    var folderOID = null;
    if (locationElement != null) {
        var idx = locationElement.selectedIndex;
        if (idx != null && idx != -1)
            folderOID = locationElement.options[idx].value
    }
    return folderOID
}
var browsFoldersLogger = log4javascript.getLogger("PTC.browseFolders");
if (!("console"in window)) {
    var names = ["log", "debug", "info", "warn", "error", "assert", "dir", "dirxml", "group", "groupEnd", "time", "timeEnd", "count", "trace", "profile", "profileEnd"];
    window.console = {};
    for (var i = 0; i < names.length; ++i)
        window.console[names[i]] = function() {}
}
;