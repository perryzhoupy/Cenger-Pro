var BrowserWindow = require("@electron/remote");
const ipcRenderer = require('electron').ipcRenderer;
if (typeof module === 'object') { window.jQuery = window.$ = module.exports; };
var info
$(document).ready(function () {
    info = ipcRenderer.sendSync('cengerIndexLoaded');
    $('title').text(info.username + '@' + info.server);
    //mdui.snackbar({
    //    message: "Hi, "+info.username + '@' + info.server + '!',
    //    timeout: 2000,
    //    position: 'right-top'
    //})
    getList();
})

$('#exitApp').on('click', function () {
    BrowserWindow.app.quit();
})
var msgbox = new mdui.Dialog('#chatbox', { modal: true });
function openMsgbox(friend) {
    $('#chatboxTitleText').text(friend);
    $('iframe').attr('src', './chatbox.html?friend=' + friend + '&server=' + info.server + '&username=' + info.username + '&password=' + info.password)
    msgbox.handleUpdate()
    msgbox.open()
    msgbox.handleUpdate()
}

function sendMsg() {
	$.post("http://" + info.server + "/cenger.php", {
		op: "send",
		username: info.username,
		password: info.password,
		receiver: $('#sendTo').val(),
		text:$('#msg').val()
	}, function (data, status) {
        if (data == '0') {
            mdui.snackbar({
                message: 'OK',
                timeout: 200,
                position: 'right-top',
                onClosed: function () {
                    window.location.reload();
                }
            });

        } else {
            mdui.snackbar({
                message: 'Something went wrong.',
                timeout: 200,
                position: 'right-top',
                onClosed: function () {
                    window.location.reload();
                }
            });
        }
	});
}

$('#sendMsgBtn').on('click', function () {
    sendMsg();
})


function getList() {
    $.post("http://" + info.server + "/cenger.php", {
        op: "show_friends",
        username: info.username,
        password: info.password,
    }, function (data, status) {
        console.log(data);
        if (data == '1') {
            mdui.snackbar({
                message: 'Failed',
                timeout: 1000,
                position: 'right-top',
                onClosed: function () {
                    window.location.reload();
                }
            });

        } else {
            if (data == '0') {
                //document.write('<div class="mdui-typo-body-1-opacity">You don\'t have a friend. Chat now!</div>');
            } else {
                $('ul').removeClass('mdui-hidden');
                var friends = data.split('\\n');
                console.log(friends);
                for (var i = 0; i < friends.length-1; i++) {
                    var listFormat = "";
                    listFormat += '<li class="mdui-list-item mdui-ripple" id="' + friends[i] + '" onclick="ipcRenderer.sendSync(\'newChat\',\'' + friends[i] + '\',\'' + info.server + '\',\'' + info.username + '\',\'' + info.password + '\')" >';
                    listFormat += '<div class="mdui-list-item-content"> '+friends[i]+'</div>';
                    listFormat += '<i class="mdui-list-item-icon mdui-icon material-icons"> chat_bubble</i ></li>';
                    $("ul").append(listFormat);
                }
                $("ul").after("<br>")
            }
        }
    });
}