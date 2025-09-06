
/**
 * Collects user info from all the fields and
 * Saves the data by sending it to the app part of the plugin.
 */
const save = function() {
    if ($SD){
        try {
        var payload = {};
        [].forEach.call(document.querySelectorAll(".submission"), element => {
            payload[element.id] = element.value;
        })
        sendValueToPlugin(payload)
        updateSettings(payload)
        }catch(err) {
            console.error("Error saving settings:", err);        }   
    } else {
        console.log("Error, $SD not found");
    }
}

//Websocket for communicating with stream deck
var websocket = null;
//ID of this instance of the property inspector
var propertyInspectorUUID = null;
//Extra info
var actionInfo = {}

/**
 * Connects the property inspector to the Stream Deck plugin via WebSocket.
 * This allows the property inspector to send and receive settings and other data
 * between the Stream Deck software and the plugin (app.js).
 *
 * @param {number} inPort - The port the stream deck uses for the conenction
 * @param {string} inPropertyInspectorUUID - Identifier of the property inspector
 * @param {string} inRegisterEvent - the event type to register this plugin
 * @param {Object} inInfo - additional info
 * @param {string} inActionInfo - json containing the info around action
 */
function connectElgatoStreamDeckSocket(inPort, inPropertyInspectorUUID, inRegisterEvent, inInfo, inActionInfo){
    propertyInspectorUUID = inPropertyInspectorUUID;
    actionInfo = JSON.parse(inActionInfo);
    websocket = new WebSocket("ws://localhost:" + inPort);
    //Register the plugin with the stream deck
    function registerPlugin(inPropertyInspectorUUID) {
        var json = {
            event: inRegisterEvent,
            uuid: inPropertyInspectorUUID,
        };

        websocket.send(JSON.stringify(json));
        
    }
    //Gets the settings from the plugin
    function getSettings(){
        var json = {
            "event": "getSettings",
            "context": propertyInspectorUUID
        };
        websocket.send(JSON.stringify(json));
    }

    //Called once the websocket connects
    websocket.onopen = function () {
        registerPlugin(propertyInspectorUUID);
        getSettings();
      };
      websocket.onmessage = function (evt) {
        var jsonObj = JSON.parse(evt.data);
        var event = jsonObj["event"];
        console.log("Received Message: " + event)
        // console.log(jsonObj);
        if (event == "sendToPropertyInspector") {
          var value = jsonObj.payload;
          setSettingsElements(value);
        } else if (event == "didReceiveSettings"){
            setSettingsElements(jsonObj.payload.settings);
            sendValueToPlugin(jsonObj.payload.settings)
            console.log("SettingsREc")
        }
      };
}

/**
 * Sets the settings values into the html elements.
 * @param {*} value dict of values to be set
 */
function setSettingsElements(value){
    document.getElementById("name").value = value.name ?? "";
    document.getElementById("headers").value = value.headers ?? "";
    document.getElementById("url").value = value.url ?? "";
    document.getElementById("timeout").value = value.timeout ?? "";
    document.getElementById("failCount").value = value.failCount ?? "";
    document.getElementById("datatype").value = value.datatype ?? "Text";
}

/**
 * Sends a json version of the data from this property inspector to the instance of the app(app.js).
 * @param {*} payload data to be sent
 */
function sendValueToPlugin(payload) {
    if (websocket) {
        const json = {
                "action": actionInfo['action'],
                "event": "sendToPlugin",
                "context": propertyInspectorUUID,
                "payload": payload
         }
         websocket.send(JSON.stringify(json));
         console.log("JSON:" + JSON.stringify(json))
    }
}

/**
 * Sets the settings on to the stream deck software.
 * @param {Object} settings - Dict of the settings.
 */
function updateSettings(settings){
	var json = {
		event: "setSettings",
		context: propertyInspectorUUID,
		payload: settings
	};
	websocket.send(JSON.stringify(json));
}





