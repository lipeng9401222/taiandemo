//在跳转前处理用户授权
const appword = "aKd20dbGdFvmuwrt"; // 固定值
console.log("SM", SM, "lightAppJssdk", lightAppJssdk);
var Ticket;
// window.onload = function() {
//   getUserInfo()
// }

const AppSecret =
  "00f2bef35f1b085eafd92de62ec24fe710f932acf89005278d64b09f3eb2736671";
function getUserInfo() {
  console.log("111");
  return new Promise((resolve, reject) => {
    lightAppJssdk.user.getUserInfoWithEncryptedParamByAppId({
      appId: "taszfhcxjsjsfdjrzqwscweasu", // 接入方在成功创建应用后自动生成
      success: async function (data) {
        console.log("data", data);

        if (data.result == "false" || data == "未登录") onLoginApp();
        else {
          if (typeof data == "string") data = JSON.parse(data);

          // 对于该方法的返回结果,需要进行两步解密才能得到明文用户信息,
          // 先对返回结果进行sm2解密,需要用到 接入方在创建应用时,选择应用的加密方式为sm2,并成功创建应用后,拿到的应用私钥来进行解密
          const sm2_privateKey =
            "475c298b75a2e9ba56b52b4a6c7591c45538bc4435f6781397bd1d2fea682d03"; //'接入方在创建应用时,选择应用的加密方式为sm2,并成功创建应用后,拿到的应用私钥'
          let sm2_encrypt_result = data.data;
          console.log("sm2_encrypt_result", sm2_encrypt_result);
          let sm2_decrypt_result = sm2_Decrypt(
            sm2_encrypt_result,
            sm2_privateKey
          );
          console.log("sm2_decrypt_result", sm2_decrypt_result);
          if (typeof sm2_decrypt_result == "string")
            sm2_decrypt_result = JSON.parse(sm2_decrypt_result);

          // 其次,对sm2解密后的结果进行 aes解密
          // aes解密需要用到 appword , 为固定值,使用示例代码中的即可
          let aes_encrypt_result = sm2_decrypt_result.data;
          console.log("aes_encrypt_result", aes_encrypt_result);
          let aes_decrypt_result = aes_Decrypt(aes_encrypt_result, appword); //解密后参数
          console.log("aes_decrypt_result", aes_decrypt_result);
          window.localStorage.clear();
          console.log("userInfo", JSON.parse(aes_decrypt_result));
          localStorage.setItem(
            "idcardnum2",
            JSON.parse(aes_decrypt_result).papersnumber
          );
          //resolve(aes_decrypt_result)
          const role = await getusertype(
            JSON.parse(aes_decrypt_result).papersnumber
          );
          console.log("role", role);
          //获取用户类型，获取token
          console.log(
            "JSON.parse(aes_decrypt_result).papersnumber",
            JSON.parse(aes_decrypt_result).papersnumber
          );
          GetToken(role, JSON.parse(aes_decrypt_result).papersnumber).then(
            () => {
              console.log("5");
              lightAppJssdk.notification.hidePreloader({
                success: function (data) {
                  //成功回调
                },
                fail: function (data) {
                  //错误返回
                },
              });
              window.location.href = "./js/dist/index.html#/homepage/index";
            }
          );
        }
      },
      fail: function (data) {
        console.log(444, data);
      },
    });
  });
  console.log("t5");
}

/**
 * 使用jssdk调用登录页面
 */
function onLoginApp() {
  console.log("t1");
  lightAppJssdk.user.loginapp({
    success: function (data) {
      console.log("t2");
      if (data == "未登录") {
        console.log("t3");
        //取消登录或登录失败，关闭页面
        oncloseWindow();
      } else {
        console.log("t4");
        getUserInfo();
      }
    },
    fail: function (data) {
      //关闭页面
      oncloseWindow();
    },
  });
}

/**
 * 关闭容器
 */
function oncloseWindow() {
  lightAppJssdk.navigation.close({
    success: function (data) {},
    fail: function (data) {},
  });
}
function GetTwiceTciket(num) {
  return new Promise((resolve, reject) => {
    lightAppJssdk.user.getTicketWithoutDialog({
      success: function (res) {
        console.log(
          "----------------",
          num,
          "res",
          res,
          "JSON.parse(res)",
          JSON.parse(res)
        );
        let ticket = JSON.parse(JSON.parse(res).data).ticket;
        console.log("Ticket:", ticket);
        Ticket = ticket;
        if (ticket) {
          resolve(ticket);
        } else {
          reject(false);
        }
      },
      fail: function (err) {
        console.log("err", err);
        reject(false);
      },
    });
  });
}
// aes解密
function aes_Decrypt(word, key) {
  var key = CryptoJS.enc.Utf8.parse(key); //转为128bit
  var srcs = CryptoJS.enc.Hex.parse(word); //转为16进制
  var str = CryptoJS.enc.Base64.stringify(srcs); //变为Base64编码的字符串
  var decrypt = CryptoJS.AES.decrypt(str, key, {
    mode: CryptoJS.mode.ECB,
    spadding: CryptoJS.pad.Pkcs7,
  });
  return decrypt.toString(CryptoJS.enc.Utf8);
}

// sm2解密,需要创建加密应用时的私钥
function sm2_Decrypt(word, key) {
  return SM.decrypt(word, key);
}

function getusertype(idcard) {
  console.log("idcard", idcard);
  return new Promise(async (resolve, reject) => {
    let data = {
      paras: {
        idcardnum: idcard,
      },
    };
    var extraData = {
      header: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        Authorization: "Bearer " + "",
      },
      verificationHeaders: {
        interfaceTicket: await GetTwiceTciket(1),
      }, //二次核验请求头
    };
    let key =
      "04dbc78ca6477e459a1d85c25461e9314af64fae96b9d79cb3d8a946d46069171eb333520a3137439cc81b04cf90731c68e55cf761c2448cbaa56a0c20f48106af";
    data = SM.encrypt(JSON.stringify(data), key);
    vaildInterface(
      "tasrqaqzhjgptuavgk",
      "gettarqusertypenew",
      data,
      "2",
      extraData
    )
      .then((result) => {
        console.log("decrypted", result);
        result = SM.decrypt(result, AppSecret);
        console.log("解密后：", JSON.parse(result).ReturnInfo.usertype);
        const ReturnInfo = JSON.parse(result).ReturnInfo;
        console.log("ReturnInfo", ReturnInfo);
        console.log("ReturnInfo.usertype", ReturnInfo.usertype);
        if (ReturnInfo.code !== "1") {
          //   ejs.ui.toast('未检测到用户，请至pc端注册后使用');
          lightAppJssdk.notification.hidePreloader({
            success: function (data) {
              //成功回调
            },
            fail: function (data) {
              //错误返回
            },
          });

          document.querySelector(".app").style.display = "flex";
          // 使用事件委托，确保能监听到动态渲染的.btn元素
          document.querySelector(".app").addEventListener("click", (e) => {
            if (
              e.target.classList.contains("btn") ||
              e.target.closest(".btn")
            ) {
              lightAppJssdk.navigation.close({
                success: function (data) {
                  //成功回调
                },
                fail: function (data) {
                  //错误返回
                },
              });
            }
          });

          return;
          Toast.error(
            "尊敬的用户，本应用限泰安市燃气安全智慧监管平台用户使用。其他用户若需使用本应用，敬请联系管理员申请使用。若您有其他疑问，请致电18951132087"
          );
          setTimeout(() => {
            lightAppJssdk.navigation.close({
              success: function (data) {
                //成功回调
              },
              fail: function (data) {
                //错误返回
              },
            });
          }, 1500);
          return;
        }
        localStorage.setItem("usertype", ReturnInfo.usertype);
        localStorage.setItem("UserType", ReturnInfo.usertype);
        localStorage.setItem("role", ReturnInfo.usertype);
        localStorage.setItem("UT", ReturnInfo.usertype);
        localStorage.setItem("Role", ReturnInfo.usertype);
        localStorage.setItem("Ticket", Ticket);
        console.log("1");
        resolve(ReturnInfo.usertype);
      })
      .catch((error) => {
        console.log("2");
        console.log("error", error);
      });
  });
}

function GetToken(role, idcard) {
  console.log("3");
  let id;
  let key;
  if (role == "qy") {
    id = "taappmemgettokennew";
    key =
      "04e2d6ed8bcf2d2fd178791feadff94ae7cddb36e7238038b0f869a2a4747719a32d45243802cff22254997704a405792fb2540bbfe9e916e0cd11458747c8a8e3";
  } else {
    id = "taappusergettokennew";
    key =
      "0418f63d904410bd85676015e541902ec2d72fcd2f70db4ae303682ae44cbe0b8dae1ced2b7050e685bb93062387eeb8b9774909bbd11569a4a5ebbeea2a12f1fd";
  }
  return new Promise(async (resolve, reject) => {
    console.log("4");
    let data = {
      params: {
        username: idcard,
        password: "Epoint@123",
        platform: "mobile",
        grant_type: "password",
        loadtype: "asdlogin",
        client_id: "98d266b9-5cd4-4d8e-a905-5dd96fcb3179",
        client_secret: "b7295daa-f504-413f-aaf1-50c0f1c59bd8",
        loadtype: "asdlogin",
      },
    };
    var extraData = {
      header: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        Authorization: "Bearer " + "",
      },
      verificationHeaders: {
        interfaceTicket: await GetTwiceTciket(2),
      }, //二次核验请求头
    };
    console.log("6");
    data = SM.encrypt(JSON.stringify(data), key);

    console.log("Token加密", data);

    vaildInterface("tasrqaqzhjgptuavgk", id, data, "2", extraData)
      .then((result) => {
        console.log("decrypted", result);
        result = SM.decrypt(result, AppSecret);
        console.log("解密后1：", JSON.parse(result));
        result = JSON.parse(result);
        if (result.status.code !== "1") {
          //   ejs.ui.toast('未检测到用户，请至pc端注册后使用');

          lightAppJssdk.notification.hidePreloader({
            success: function (data) {
              //成功回调
            },
            fail: function (data) {
              //错误返回
            },
          });

          Toast.error(
            "尊敬的用户，本应用限泰安市燃气安全智慧监管平台用户使用。其他用户若需使用本应用，敬请联系管理员申请使用。若您有其他疑问，请致电18951132087"
          );
          setTimeout(() => {
            lightAppJssdk.navigation.close({
              success: function (data) {
                //成功回调
              },
              fail: function (data) {
                //错误返回
              },
            });
          }, 1500);

          return;
        }

        localStorage.setItem("h5_access_token", result.custom.access_token);
        localStorage.setItem(
          "late",
          parseInt(new Date().getTime() + parseInt(result.custom.expires_in))
        );
        resolve(result.custom.access_token);
      })
      .catch((error) => {
        console.log("error", error);
      });
  });
}

(function () {
  lightAppJssdk.notification.showPreloader({
    text: "加载中..", //loading 显示的字符，空表示不显示文字
    success: function (data) {
      //成功回调
    },
    fail: function (data) {
      //错误返回
    },
  });
  console.log("执行");

  //  GetTwiceTciket(2).then(res=>{
  // 	console.log('ticket获取',res)
  //  })

  getUserInfo();
})();
