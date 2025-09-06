//The socket to connect to the stream deck
var websocket = null;
//The id of the plugin
var pluginUUID = null;
//Timer
var timer;
//Context used for sending stuff back to the stream deck
var finalcontext;
//Number of fails that have occured
var failCount = 0;

var DestinationEnum = Object.freeze({ HARDWARE_AND_SOFTWARE: 0, HARDWARE_ONLY: 1, SOFTWARE_ONLY: 2 });
//Dict to be used for storing the settings set by the user
var settingsStorage = {}
//Default timeout if not sent by a user
const DEFAULT_TIMEOUT = 8;
//Default fail count before the alerts are shown
const DEFAULT_FAIL_COUNT = 5;
/**
 * Detect the user's actions
 */
var Action = {
	type: "com.daribear.test.getRequest",

	//Detection of the user pressing the key
	//Toggles the state
	onKeyDown: function (context, settings, coordinates, stateNumber) {
		if (stateNumber == 1){
			stateNumber = 0;
		} else {
			stateNumber = 1;
		}
		checkState(stateNumber)
	}, 

	onKeyUp: function (context, settings, coordinates, stateNumber) {
		
	},
	//When the property starts
	onWillAppear: function (context, settings, coordinates, stateNumber) {
		alterSettingsCache(settings);
		checkState(stateNumber);
	},
	//Stopping the timer
	onWillDisappear: function(){
		stopTimer()
	},
	//When the property inspector has saved a value and send it other
	
	sendValueToPlugin: function(context, payload) {
		alterSettingsCache(payload)
		console.log("Received" + JSON.stringify(payload))
	}





};

/**
 * Detects whether the app is in the send state or the waiting state
 * @param {*} stateNumber which state the program is in
 */
function checkState(stateNumber){
	if (stateNumber == 1){
		startTimer();
	} else {
		stopTimer();
		setTitle("");
	}
}

/**
 * Alters the cache of settings with new settings 
 * @param {*} settings settings to be applied
 */
function alterSettingsCache(settings){
	settingsStorage.url = settings.url;
	settingsStorage.name = settings.name;
	settingsStorage.headers = settings.headers;
	settingsStorage.timeout = settings.timeout;
	settingsStorage.failCount = settings.failCount;
	settingsStorage.datatype = settings.datatype;
}


/**
 * Starts the timer between api requests.
 * Currently set at 3000 ms (3 seconds)
 */
function startTimer(){
	timer = window.setInterval(() => {
		init(settingsStorage.url);
		console.log("Timer called: " + new Date().getMinutes() + " : " + new Date().getSeconds() + " : " + new Date().getMilliseconds())
	}, 3000);
}
/**
 * Clears the timer interval.
 */
function stopTimer(){
	window.clearInterval(timer); 
}

/**
 * Creates an asnc get request which attempts to fetch a given url, aplies a timeout and
 * updates the title of the stream deck with the result.
 * 
 * If a certain number of fails(set by failCount) occur, it shows an alert.
 * @param {*} url the url for the query to 
 */
const init = async (url) => {
	try {
		const timeoutFromStorage = (settingsStorage.timeout != null && settingsStorage.timeout !== "") ? Number(settingsStorage.timeout): DEFAULT_TIMEOUT;		
		const timeout = timeoutFromStorage * 1000;
		const controller = new AbortController();
		const id = setTimeout(() => controller.abort(), timeout)
		const response = await fetch(url, {
			"method" : "GET",
			"headers": getHeaders(),
			signal: controller.signal
		});
		clearTimeout(id);
		const data = await response.json();
		var titleText;
		switch (settingsStorage.datatype){
			case "Percentage":
				titleText =  Math.round(parseFloat(data)) + "%";
				break;
			case "Bool":
				titleText = JSON.stringify(data);
				break;
			case "Text":
			default:
				titleText = JSON.stringify(data);
		}
		setTitle(titleText)
	} catch(error) {
		showAlert()
		console.log(error)
		
	} 
}

/**
 * Creates a header as an applciation/json type with the users set header details.
 * @returns the headers set by the user as a dictionary
 */
function getHeaders(){
	var headerString = settingsStorage.headers;
	var headerDict = {};
	headerDict["content-type"] = "application/json";
	if (headerString != null){
		headerString = headerString.replace(/\n|\r/g, "");
		headerString = headerString.trim()
		if (headerString.includes(",")){
			headerString.split(",").forEach(header => {
				const headerSubArray = header.split(":");
				headerDict[headerSubArray[0].trim()] = headerSubArray[1].trim();
			});
		}
	}


	return headerDict;
}



/**
 * Shows an elert to the user
 */
function showAlert(){
	//Check if the fails count is less than the fail total, so that the alert can be shown
	const failTotal = (settingsStorage.failCount !== undefined && settingsStorage.failCount !== "")? Number(settingsStorage.failCount): DEFAULT_FAIL_COUNT;	failCount += 1;
	if (failCount >= failTotal){
		console.log("Alert shown" + pluginUUID)
		var json = {
			"event": "showAlert",
			"context": finalcontext
		};
		websocket.send(JSON.stringify(json));
	}		
}

/**
 * Sets the program's title as a value
 * @param {*} value value to set as the title
 */
function setTitle(value){
	var json = {
		"event": "setTitle",
		"context": finalcontext,
		"payload": {
			"title": value,
			"target": DestinationEnum.HARDWARE_AND_SOFTWARE
		}
	};
	failCount = 0;
	websocket.send(JSON.stringify(json));
}


/**
 * Creates a connection between the stream deck and the plugin.
 * The stream deck will send event to the plugin, which are handled.
 * Responses can be sent to the stream deck
 * 
 * @param {*} inPort the port number that the stream deck uses for the conenction.
 * @param {*} inPluginUUID the identifier for this instance of th plugin
 * @param {*} inRegisterEvent the event type, when registering the plugin
 * @param {*} inInfo extra info required
 */
function connectElgatoStreamDeckSocket(inPort, inPluginUUID, inRegisterEvent, inInfo) {
	pluginUUID = inPluginUUID;

	// Open the web socket
	websocket = new WebSocket("ws://127.0.0.1:" + inPort);

	function registerPlugin(inPluginUUID) {
		var json = {
			event: inRegisterEvent,
			uuid: inPluginUUID,
		};

		websocket.send(JSON.stringify(json));
	}

	websocket.onopen = function () {
		registerPlugin(pluginUUID);
	};

	websocket.onmessage = function (evt) {
		// Received message from Stream Deck
		var jsonObj = JSON.parse(evt.data);
		var event = jsonObj['event'];
		var action = jsonObj['action'];
		var context = jsonObj['context'];
		finalcontext = context;
		//Detect key press
		if(event == "keyDown")
		{
			var jsonPayload = jsonObj['payload'];
			var settings = jsonPayload['settings'];
			var coordinates = jsonPayload['coordinates'];
			var stateNumber = jsonPayload['state'];
			Action.onKeyDown(context, settings, coordinates, stateNumber);
		}
		//Detect release of key
		else if(event == "keyUp")
		{
			var jsonPayload = jsonObj['payload'];
			var settings = jsonPayload['settings'];
			var coordinates = jsonPayload['coordinates'];
			var stateNumber = jsonPayload['state'];
			Action.onKeyUp(context, settings, coordinates, stateNumber);
		}
		//Detect creation of plugin
		else if(event == "willAppear")
		{
			var jsonPayload = jsonObj['payload'];
			var settings = jsonPayload['settings'];
			var coordinates = jsonPayload['coordinates'];
			var stateNumber = jsonPayload['state'];
			Action.onWillAppear(context, settings, coordinates, stateNumber);
		} 
		//Detect saving of data to plugin
		else if (event == "sendToPlugin"){
			var jsonPayload = jsonObj['payload'];
			Action.sendValueToPlugin(context, jsonPayload)
		} 
		//Detect the showing of alert
		else if (event == "showAlert"){
			console.log("Alert shown")
		}
		//Detect the action stopping
		else if (event == "willDisappear"){
			Action.onWillDisappear(); 
		}
	};

	websocket.onclose = function () {
		
	};

}







