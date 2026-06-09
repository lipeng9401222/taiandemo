//事项提交
function getSblsh() {
	$('#loaddiv').show()
	var jbmap = new Map();
	jbmap.set("GongChengMingChen", sessionStorage.getItem('grxx_gcmc'));
	jbmap.set("GongChengDiZhi", sessionStorage.getItem('grxx_lxdz'));
	jbmap.set("XingMing", sessionStorage.getItem('item_realName'));
	jbmap.set("LianXiDianHua", sessionStorage.getItem('item_mobilePhone'));
	var windowsubarr = [];
	var mailInfostr = {
		"jglqfs": "0"
	}
	var picstr = [];
	if (sessionStorage.getItem("item_metail") != undefined) {
		picstr = JSON.parse(sessionStorage.getItem("item_metail"));
	}
	var paramData = {
		"formId": sessionStorage.getItem('formId'),
		"dataId": sessionStorage.getItem('dataId'),
		"mailInfo": mailInfostr,
		"metail": picstr,
		"info": strMapToObj(jbmap),
		"windowsub": [],
		"zjhm": sessionStorage.getItem('item_idCard'),
		"sqrxm": sessionStorage.getItem('item_realName'),
		"lxrxm": sessionStorage.getItem('item_realName'),
		"lxrphone": sessionStorage.getItem('item_mobilePhone'),
		"userName": sessionStorage.getItem('item_realName'),
		"ucid": sessionStorage.getItem('uuid'), // 必须从接口获取uuid
		"objectType": "1",
		"powerType": "XK",
		"power_source": "",
		"receiveNum": "",
		"itemId": sessionStorage.getItem('item_itemId'),
		"itemCode": sessionStorage.getItem('item_itemCode'),
		"itemName": sessionStorage.getItem('item_name'),
		"orgCode": sessionStorage.getItem('ORG_CODE'),
		"orgName": sessionStorage.getItem('ORG_NAME'),
		"regionCode": sessionStorage.getItem('REGION_CODE'),
		"regionName": sessionStorage.getItem('REGION_NAME'),
		"formName": sessionStorage.getItem('formName'),
		"InnerCode": sessionStorage.getItem('INNER_CODE'),
		"assort": sessionStorage.getItem('ASSORT'),
		"is_online_yichuang": sessionStorage.getItem('IS_ONLINE_YICHUANG'),
		"Transferred": "1",
		"state": "sp",
		"ly": "app"
	};
	var resultdata = JSON.stringify(paramData)
	var datasssssss = {
		formId: "ZiBoShiTongYongBiaoDan",
		Data: resultdata
	}
	console.log('最后提交的数据>>>>>>>', datasssssss);
	$.ajax({
		data: datasssssss,
		type: "post",
		url: submitUrl,
		timeout: 500000, //超时时间设置，单位毫秒
		async: true,
		success: function(data) {
			$('#loaddiv').hide();
			var dataObj = data;
			if(dataObj.success == true) {
				window.location.href = 'http://isdapp.shandong.gov.cn/jmopen/webapp/html5/sdsgpsxpublic/index.html';
			} else {
				mui.alert('申报失败，请检查网络！');
			}
		},
		error: function(e) {
			$('#loaddiv').hide();
			mui.alert('申报失败，请检查网络！');
		}
	});
}