const { app, BrowserWindow } = require('electron')
const remote = require("@electron/remote/main");
const Menu = require('electron').Menu;
remote.initialize();
const ipcMain = require('electron').ipcMain;

const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
    app.quit();
}
const path = require('path')
let mainWindow;
function createWindow () {
    mainWindow = new BrowserWindow({
        width: 300+50,
        height: 500+60,
        resizable:false,
        frame: false,
        transparent: true,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            enableRemoteModule: true
        }
    })

    mainWindow.loadFile('login.html')

  // Open the DevTools.
    //mainWindow.webContents.openDevTools()
    remote.enable(mainWindow.webContents);
}

var server, username, password;
// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
    createWindow()
    Menu.setApplicationMenu(null);
    app.on('activate', function () {
        if (BrowserWindow.getAllWindows().length === 0)
            createWindow()
    })
})


app.on('window-all-closed', function () {
    if (process.platform !== 'darwin')
        app.quit()
})
var server,username,password
exports.setUserInfo = function(_server,_username,_password) {
    server = _server;
    username = _username;
    password = _password;
    mainWindow.loadFile('cenger.html');
}

ipcMain.on('loginSuccessful', function (event,_server,_username,_password) {
    mainWindow.close();
    mainWindow = new BrowserWindow({
        width: 300,
        height: 600,
        resizable: false,
        //frame: false,
        transparent: true,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            enableRemoteModule: true
        }
    });
    mainWindow.loadFile('cenger.html');
    remote.enable(mainWindow.webContents);
    server = _server;
    username = _username;
    password = _password;
})

ipcMain.on('cengerIndexLoaded', function (event) {
    event.returnValue = {
        server: server,
        username: username,
        password: password
    };
});
var winCnt = 0
var chatWins = Array()
var chatWinsInfo = Array();
ipcMain.on('newChat', function (event, friend,server,username,password) {
    chatWins[winCnt] = new BrowserWindow({
        width: 800,
        height: 600,
        //resizable: false,
        //frame: false,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            enableRemoteModule: true
        },
		minWidth:200,
		minHeight:400
    });
	
    chatWins[winCnt].loadFile('chatbox.html');
    chatWinsInfo[winCnt] = {
        server: server,
        username: username,
        password: password,
        friend: friend
    };
    winCnt++;
    event.returnValue = 0;
});
ipcMain.on('newChatLoaded', function (event) {
    event.returnValue = chatWinsInfo[winCnt - 1];
});
