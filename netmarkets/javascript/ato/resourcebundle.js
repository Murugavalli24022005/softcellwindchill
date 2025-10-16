Ext.namespace("ATO.util");
var bundlescache = new Object();
ATO.util.ResourceBundle = Ext.extend(Object, {
    constructor: function(config) {
        this.loadBundle(config.resource);
    },
    loadBundle : function(resource) {
        this.bundle = bundlescache[resource];
        if(this.bundle === undefined) {
            var options = {
                parameters: {'resource' : resource},
                asynchronous: false
            };
            var transport = requestHandler.doRequest("ptc1/resourceBundle", options);
            bundlescache[resource] = Ext.util.JSON.decode(transport.responseText);
            this.bundle = bundlescache[resource];
        }
    },
    get : function(key, inserts) {       
        var message = this.bundle[key];
        if (inserts && inserts.length > 0) {
            var inserts_length = inserts.length;
            for (var i = 0; i < inserts_length; i++) {
                message = message.replace("{" + i + "}", inserts[i]);
            }
        }
        return message;
    }
});

//# sourceURL=http://vpsplm05.chnsoftcell.com/Windchill/netmarkets/javascript/ato/resourcebundle.js