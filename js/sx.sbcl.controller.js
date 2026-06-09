//事项中的资料
var materials;
//附件上传的父节点
var fjclParentV;
var arr

$(function() {
	initData();
	setOneScreen_sbcl();
	setClick();
});

function setClick() {
	//等页面被vue加载出来，再添加渲染事件
	setTimeout(function() {
		$(".mult-pics-ul").each(function() {
			var picsParentId = $(this).attr("id");
			var id = $(this).parent(".pic-wrapper-div2").siblings('.sbcx-subtitle-div').find(".input-file-fj").attr("id");
			chooseFile(id, picsParentId);
		})
	}, 500);

	//延时操作，等待vue将前段元素渲染出来
	setTimeout(function() {
		$(".button-zlk").click(function() {
			mui.alert("该功能敬请期待！")
		})
	}, 500);

	//vue渲染需要时间，主线程中异步执行
	setTimeout(function() {
		$(".button-dzzz").click(function() {
			mui.alert("该功能敬请期待！")
		})
	}, 500);

	//点击提交
	$('#submit').click(function() {

		var name = "附件";
		//对每一个必填的事项进行筛选
		$('.star-cl').each(function() {
			var isOk = false;
			name = $(this).siblings("span").html();
			//材料的信息
			var picUl = $(this).parent(".sbcx-subtitle-div").next(".pic-wrapper-div2").find(".mult-pics-ul");
			picUl.find("li").each(function() {
				var aa = $(this).find(".mult-pics-item");
				if($(this).find(".mult-pics-item") != null && $(this).find(".mult-pics-item") != undefined && $(this).find(".mult-pics-item").length == 1) {
					isOk = true;
					return;
				}
			});
			if(!isOk) {
				canNext = false;
				return false;
			} else {
				canNext = true;
			}
		});
		if($('.star-cl')[0] == undefined) {
			getSblsh()
			return;
		}
		if(arr == undefined || arr.length <= 0 || !canNext) {
			mui.alert("请先上传" + name);
		} else {
			getSblsh(); //获取申报流水号,提交接口
		}
	})
}

/**
 * 保存当前的数据
 */
function saveData() {
	var canNext = false; //是否有必填资料未填写
	//遍历循环保存materialinfo
	arr = [];
	str = '';
	$('.mult-pics-item').each(function() {
		//材料的信息
		var materialInfo = $(this).parent("li").parent(".mult-pics-ul").data("materialinfo");
		//附件的信息
		var fileInfo = $(this).data("filedata");
		var materialname = materialInfo.materialname;
		var materialuuid = sessionStorage.getItem("uuid");
		var materialcode = materialInfo.materailcode;
		var filedocid = fileInfo.docid;
		arr.push({
			"OPERATOR_NAME": materialname, //材料名称
			"OPERATOR_ID": sessionStorage.getItem('uuid'), //uuid
			"DOCUMENT_ID": materialcode, //申请材料id
			"FILE_PATH": filedocid,
			"FILE_NAME": fileInfo.name,
			"URL": fileInfo.url,
			"TYPE": "1",
			"DOCUMENT_NAME": materialname
		})
	});

	sessionStorage.setItem("item_metail", JSON.stringify(arr));
	console.log('附件存储', arr);
}

function initData() {
	materials = JSON.parse(sessionStorage.getItem("item_materials"));
	if(materials == null || materials == undefined) {
		mui.alert("获取材料信息失败！");
	} else {
		//通过事项详情中的materials来获取当前所需要提交的附件
		fjclParentV = new Vue({
			el: '#parent',
			created() {
				$('.body-jbxx').show();
			},
			data: {
				mitems: []
			}
		});
		$.each(materials, function(index, value) {
			var name = value.NAME
			var must = value.MUST;
			var code = value.CODE;
			var uuid = value.UUID;
			var isshow = value.PUBLISHER;
			var materialinfo = {
				materialname: name,
				materailcode: code,
				materailuuid: uuid
			}
			if(must == 0) {
				//非必要
				fjclParentV.mitems.push({
					clazz: "hide",
					name: name,
					inputid: code + index,
					picsParentId: code,
					materialinfo: JSON.stringify(materialinfo)
				});
			} else {
				//必要
				fjclParentV.mitems.push({
					clazz: "star-cl",
					name: name,
					inputid: code + index,
					picsParentId: code,
					materialinfo: JSON.stringify(materialinfo)
				});
			}
		});
	}
}

/**
 * 选择本地附件，并且上传
 * @param {Object} id
 * @param {Object} picsParentId
 */
function chooseFile(id, picsParentId) {
	var upload = document.getElementById(id);
	upload.addEventListener('change', function(event) {
		var files = upload.files;
		if(files == null || files == undefined || files.length == 0) {
			mui.alert("附件选择失败！");
			return;
		} else {
			for(var i = 0; i < files.length; i++) {
				var fileItem = files[i];
				var base64 = '';
				var reader = new FileReader();
				reader.readAsDataURL(fileItem);
				reader.onload = function(e) {
					base64 = e.target.result.split("base64,")[1].trim();
					var filetype = "";
					if(fileItem != undefined && fileItem != null && fileItem.type.indexOf("/")) {
						filetype = fileItem.type.split("/")[fileItem.type.split("/").length - 1];
					}
					var map = new Map();
					map.set("fileName", fileItem.size);
					map.set("fileType", filetype);
					map.set("fileContent", base64);
					map.set("fullName", fileItem.name);
					var datapic = {
						"params": JSON.stringify(strMapToObj(map))
					}
					$('.loaddiv').show();
					$.ajax({
						type: "post",
						url: uploadUrl,
						async: true,
						data: datapic,
						success: function(data) {
							$('.loaddiv').hide();
							console.log('提交成功返回', data)
							if(data != null && data != undefined) {
								if(data.success != true) {
									mui.alert("附件上传失败！请选择小于1.5M的图片");
								} else {
									var result = JSON.parse(data.params.data);
									var fullName = result[0].url; //附件全名
									var fileData = {};
									fileData.docid = result[0].scc.docid;
									fileData.name = fullName;
									fileData.url = fullName;
									var htmls = "";
									htmls = "<li style='width:50%;'>" +
										"<div class='mult-pics-item' data-fileData=" + JSON.stringify(fileData) + ">" + fullName + "</div>" +
										"<img src = '../image/pics_item_close.png' class='mult-pics-item-close' onclick='closeFile(this)' />" +
										"</li>";
									// $('#' + picsParentId).html($('#' + picsParentId).html() + htmls);
									$('#' + picsParentId).append(htmls);
									saveData();
									//追加底部横线
									$("#" + id).parent().parent().parent().parent().parent().css("border-bottom", "1px solid #F1F1F5");
								}
							}
						},
						error: function(res) {
							$('.loaddiv').hide();
							console.log(JSON.stringify(res));
						}
					});
				}
				upload.value = "";
			}
		}
		upload.value = "";
	}, false);
}

/**
 * 删除当前节点的内容
 * @param {Object} _this
 */
function closeFile(_this) {
	//清空并且隐藏img外的div(因为有vue的item所以不能去删除节点)
	$(_this).parent('li').hide();
	$(_this).parent('li').empty();
}

//不满一屏时候设置一屏显示
function setOneScreen_sbcl() {
	var winHeight = $(window).height();
	var docHeight = document.body.clientHeight;
	var bottHeight = $('.bottom-btn').outerHeight(true);
	var minHeight = winHeight - bottHeight;
	if(winHeight > docHeight) {
		$('.wrapper-gdbscx').css("min-height", minHeight + 'px');
	}
}