var BrowserWindow = require("@electron/remote");
const ipcRenderer = require('electron').ipcRenderer;
if (typeof module === 'object') { window.jQuery = window.$ = module.exports; };

function validateIPOrDomain(ipDomain) {
	var regexIP = /^((25[0-5]|2[0-4]\d|((1\d{2})|([1-9]?\d)))\.){3}(25[0-5]|2[0-4]\d|((1\d{2})|([1-9]?\d)))$/g;
	var regexDomain = /^([0-9a-zA-Z-]{1,}\.)+([a-zA-Z]{2,})$/;
	if (regexIP.test(ipDomain) + regexDomain.test(ipDomain)) {
		return true;
	} else if (ipDomain != '') {
		return false;
	} 
}
$('#loginBtn').on('click', function () {
	$('#loginBtn').attr('disabled', 'disabled');
	if (!validateIPOrDomain($('#serverInput').val())) {
		mdui.snackbar({
			message: 'Server illegal.',
			timeout: 2000,
			position: 'right-top'

		});
		$('#loginBtn').attr('disabled', null);
		return 1;
	}
	server = $('#serverInput').val(), username = $('#usernameInput').val(), password = $('#passwordInput').val();
	if (username == '' || password == '') {
		mdui.snackbar({
			message: 'Username or Password is empty.',
			timeout: 2000,
			position: 'right-top'

		});
		$('#loginBtn').attr('disabled', null);
		return 2;
	}
	$('#loginProgress').removeClass("mdui-hidden");
	$.post("http://" + server + "/cenger.php", {
		op: "login",
		username: username,
		password: password
	}, function (data, status) {
		$('#loginProgress').addClass("mdui-hidden");
		if (data == "0") {
			/*r win = new BrowserWindow.BrowserWindow({
				width: 800,
				height: 600,
				webPreferences: {
					nodeIntegration: true,
					contextIsolation: false,
					enableRemoteModule: true
				}
			})
			
			win.loadFile("cenger.html");
			window.close();*/
			//window.location.href = "./cenger.html";
			ipcRenderer.sendSync('loginSuccessful', server, username, password);
			$('#loginBtn').attr('disabled', null);
			return 0;
		} else if(data == "1"){
			mdui.snackbar({
				message: 'Wrong Password',
				timeout: 2000,
				position: 'right-top'

			});
			$('#loginBtn').attr('disabled', null);
			return 11;
		} else if (data == "2") {
			mdui.snackbar({
				message: 'User not exists',
				timeout: 2000,
				position: 'right-top'

			});
			$('#loginBtn').attr('disabled', null);
			return 12;
		}
	});


	$('#loginBtn').attr('disabled', null);
});

$('#exitBtn').on('click', function () {
	BrowserWindow.app.quit()
});

$('#serverInput').on('keyup', function () {
	$('#serverInput').val($('#serverInput').val().replace(/[\\ \/=]/g, ""));
})

$('#passwordOut').on("keydown",function (e) {
	if (e.keyCode == 13) {
		$('#loginBtn').click();
	}
})