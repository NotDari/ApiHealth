## Introduction

This is a stream plugin that allows the constant querying of an api, and retrieve and display a value. This will allow you to use your stream deck as a quick dashboard to see the status 

## Table of Contents

- [Installation](#installation)
- [File Structure](#file-structure)
- [Images & Screenshots](#images--screenshots)
- [Settings Explained](#settings-explained)
- [Future Improvements](#future-improvements)


## Installation

### Step 1: Go into the Stream Deck plugins folder
Windows command prompt:
```
cd "%appdata%\Elgato\StreamDeck\Plugins"
```
Mac:
```
cd "~/Library/Application Support/com.elgato.StreamDeck/Plugins"
```

### Step 2: Make the required folder, and cd into it
```
mkdir com.daribear.apihealth.sdplugin
cd "com.daribear.apihealth.sdplugin"
```

### Step 3: Clone the Repository in the folder
```
git clone https://github.com/NotDari/ApiHealth.git .
```

### Step 4: Restart the stream deck 
Restart the stream deck.

### Step 5: Drag the plugin
Get the plugin from the Dariber category and drag it to your dashboard. [See image](#full-screen-the-plugin-in-your-deck)



## File Structure
```
com.daribear.apihealth.sdplugin/
├── assets/
│   ├── default.png
│   ├── cutout.png
│   └── daribearLogo.png
├── app/
│   ├── app.html
│   └── app.js
├── property-inspector/
│   ├── inspector.html
│   └── inspector.js
├── common/
│   └── common.js
├── read-me-assets/
│   ├── full-screen.png
│   ├── settings.png
├── manifest.json
└── README.md
```


## Images & Screenshots

### Full Screen: The plugin in your deck
![Full Screen screenshot](read-me-assets/full-screen.png)

This is showing what you can expect to see from finding the plugin in your search, and returning a query from your server


### Settings page: A user altering the settings
![Settings screenshot](read-me-assets/settings.png)

Here you can the settings page where the user is entering in their api settings to allow for the plugin to query them.



## Settings Explained

### Title
The title that will be displayed in the centre. Do not edit as will mess up the displaying of the value.

### URL
The api endpoint the plugin will query for data.

### Headers
Optional HTTP headers to include with requests.

### Data Type
How the plugin should interpret the returned data (Percentage, Text, Bool).

### Timeout
The maximum time (in seconds) to wait for a response. (Default - 8)

### Fail Count
The number of failed attempts before showing an alert. (Default - 5)


## Future Improvements:

### Interval field
Allow the user to enter the interval between api queries into the text box.

### Value Json Retrieval
In its current state, the api link chosen has to return the exact value in order to be displayed.

This can be improved by allowing a json path, where the plugin will search for the value.

