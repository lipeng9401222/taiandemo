//在跳转前处理用户授权
const appword = "aKd20dbGdFvmuwrt"; // 固定值
console.log("[Auth Debug] 脚本开始加载。SM:", window.SM, "lightAppJssdk:", window.lightAppJssdk);
var Ticket;

const AppSecret =
  "00f2bef35f1b085eafd92de62ec24fe710f932acf89005278d64b09f3eb2736671";
const HOME_URL = "./js/dist/index.html#/homepage/index";

function getJssdk() {
  return window.lightAppJssdk || {};
}

function gotoHome() {
  console.log("[Auth Debug] 执行 gotoHome，即将跳转到: ", HOME_URL);
  window.location.replace(HOME_URL);
}

function safeNotification(method, options) {
  const notification = getJssdk().notification;
  if (notification && typeof notification[method] === "function") {
    notification[method](
      options || {
        success: function () {},
        fail: function () {},
      }
    );
  }
}

function safeCloseWindow() {
  const navigation = getJssdk().navigation;
  if (navigation && typeof navigation.close === "function") {
    navigation.close({
      success: function () {},
      fail: function () {},
    });
    return;
  }
  gotoHome();
}

function hasAuthApi() {
  const user = getJssdk().user;
  const hasMethod = user && typeof user.getUserInfoWithEncryptedParamByAppId === "function";
  return hasMethod;
}

function waitForAuthApi(timeout) {
  console.log(`[Auth Debug] 开始轮询等待 JSBridge 初始化，超时时间: ${timeout}ms`);
  return new Promise(function (resolve) {
    const startTime = Date.now();
    const timer = setInterval(function () {
      if (hasAuthApi()) {
        console.log("[Auth Debug] 检测到 getUserInfoWithEncryptedParamByAppId 存在！");
        clearInterval(timer);
        resolve(true);
        return;
      }
      if (Date.now() - startTime >= timeout) {
        console.log("[Auth Debug] 轮询超时！方法 getUserInfoWithEncryptedParamByAppId 不存在！当前 user 对象:", getJssdk().user);
        clearInterval(timer);
        resolve(false);
      }
    }, 100);
  });
}

function callVaildInterface(appId, interfaceId, data, origin, extraData) {
  if (typeof window.vaildInterface !== "function") {
    console.error("[Auth Debug] callVaildInterface 失败: vaildInterface 未定义！");
    return Promise.reject(new Error("vaildInterface is not defined"));
  }
  console.log(`[Auth Debug] 发起接口请求: ${interfaceId}`);
  return window.vaildInterface(appId, interfaceId, data, origin, extraData);
}

function showNoPermission() {
  safeNotification("hidePreloader");
  const app = document.querySelector(".app");
  if (!app) return;
  app.style.display = "flex";
  if (app.dataset.boundClose === "1") return;
  app.dataset.boundClose = "1";
  app.addEventListener("click", function (e) {
    if (e.target.classList.contains("btn") || e.target.closest(".btn")) {
      safeCloseWindow();
    }
  });
}

function getUserInfo() {
  console.log("[Auth Debug] 进入 getUserInfo()");
  if (!hasAuthApi()) {
    console.warn("[Auth Debug] 严重错误：当前 JSSDK 不支持授权接口！跳过授权逻辑");
    safeNotification("hidePreloader");
    if (typeof Toast !== 'undefined') Toast.error("JSSDK加载失败或版本过低，授权终止");
    // 延迟 1.5 秒跳转，以便查看日志
    setTimeout(() => {
        gotoHome();
    }, 1500);
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    console.log("[Auth Debug] 开始调用 getUserInfoWithEncryptedParamByAppId...");
    getJssdk().user.getUserInfoWithEncryptedParamByAppId({
      appId: "taszfhcxjsjsfdjrzqwscweasu", // 接入方在成功创建应用后自动生成
      success: async function (data) {
        console.log("[Auth Debug] getUserInfo 成功返回 data:", data);

        try {
          if (data.result == "false" || data == "未登录") {
            console.log("[Auth Debug] 结果为未登录，跳转 onLoginApp");
            onLoginApp();
          } else {
            if (typeof data == "string") data = JSON.parse(data);

            const sm2_privateKey =
              "475c298b75a2e9ba56b52b4a6c7591c45538bc4435f6781397bd1d2fea682d03"; 
            let sm2_encrypt_result = data.data;
            console.log("[Auth Debug] 准备 SM2 解密:", sm2_encrypt_result);
            
            let sm2_decrypt_result = sm2_Decrypt(
              sm2_encrypt_result,
              sm2_privateKey
            );
            console.log("[Auth Debug] SM2 解密结果:", sm2_decrypt_result);
            if (!sm2_decrypt_result) throw new Error("SM2 解密结果为空或异常");
            if (typeof sm2_decrypt_result == "string")
              sm2_decrypt_result = JSON.parse(sm2_decrypt_result);

            let aes_encrypt_result = sm2_decrypt_result.data;
            console.log("[Auth Debug] 准备 AES 解密:", aes_encrypt_result);
            let aes_decrypt_result = aes_Decrypt(aes_encrypt_result, appword); 
            console.log("[Auth Debug] AES 解密结果:", aes_decrypt_result);
            if (!aes_decrypt_result) throw new Error("AES 解密结果为空或异常");

            window.localStorage.clear();
            const userInfo = JSON.parse(aes_decrypt_result);
            console.log("[Auth Debug] 解析后用户信息:", userInfo);
            localStorage.setItem("idcardnum2", userInfo.papersnumber);
            
            console.log("[Auth Debug] 开始获取用户角色 (getusertype)...");
            const role = await getusertype(userInfo.papersnumber).catch((error) => {
              console.error("[Auth Debug] getusertype error:", error);
              return "";
            });
            
            if (!role) {
              console.error("[Auth Debug] 角色获取失败，跳往首页");
              safeNotification("hidePreloader");
              gotoHome();
              return;
            }
            console.log("[Auth Debug] 获取到的 role:", role);
            
            console.log("[Auth Debug] 开始获取 Token...");
            GetToken(role, userInfo.papersnumber)
              .then(() => {
                console.log("[Auth Debug] Token 获取成功，准备跳转！");
                safeNotification("hidePreloader");
                gotoHome();
              })
              .catch((error) => {
                console.error("[Auth Debug] GetToken error:", error);
                safeNotification("hidePreloader");
                setTimeout(() => { gotoHome(); }, 1500);
              });
          }
        } catch (error) {
          console.error("[Auth Debug] getUserInfo try-catch 捕获到异常:", error);
          safeNotification("hidePreloader");
          setTimeout(() => { gotoHome(); }, 1500);
        }
      },
      fail: function (data) {
        console.error("[Auth Debug] getUserInfoWithEncryptedParamByAppId 失败:", data);
        safeNotification("hidePreloader");
        setTimeout(() => { gotoHome(); }, 1500);
      },
    });
  });
}

function onLoginApp() {
  console.log("[Auth Debug] 执行 onLoginApp()");
  const user = getJssdk().user;
  if (!user || typeof user.loginapp !== "function") {
    console.error("[Auth Debug] onLoginApp: loginapp 方法不存在");
    safeNotification("hidePreloader");
    gotoHome();
    return;
  }
  user.loginapp({
    success: function (data) {
      console.log("[Auth Debug] loginapp success:", data);
      if (data == "未登录") {
        console.warn("[Auth Debug] 用户取消登录或登录失败，关闭页面");
        oncloseWindow();
      } else {
        console.log("[Auth Debug] 登录成功，再次获取 userInfo");
        getUserInfo();
      }
    },
    fail: function (data) {
      console.error("[Auth Debug] loginapp fail:", data);
      oncloseWindow();
    },
  });
}

function oncloseWindow() {
  safeCloseWindow();
}

function GetTwiceTciket(num) {
  return new Promise((resolve, reject) => {
    console.log(`[Auth Debug] 准备获取 Ticket(${num})...`);
    const user = getJssdk().user;
    if (!user || typeof user.getTicketWithoutDialog !== "function") {
      console.error("[Auth Debug] getTicketWithoutDialog 不支持");
      reject(new Error("getTicketWithoutDialog is not supported"));
      return;
    }
    user.getTicketWithoutDialog({
      success: function (res) {
        console.log(`[Auth Debug] Ticket(${num}) 原始结果:`, res);
        let ticket = JSON.parse(JSON.parse(res).data).ticket;
        console.log(`[Auth Debug] Ticket(${num}) 解析后:`, ticket);
        Ticket = ticket;
        if (ticket) {
          resolve(ticket);
        } else {
          reject(false);
        }
      },
      fail: function (err) {
        console.error(`[Auth Debug] 获取 Ticket(${num}) 失败:`, err);
        reject(false);
      },
    });
  });
}

function aes_Decrypt(word, key) {
  try {
      var keyObj = CryptoJS.enc.Utf8.parse(key); 
      var srcs = CryptoJS.enc.Hex.parse(word); 
      var str = CryptoJS.enc.Base64.stringify(srcs); 
      var decrypt = CryptoJS.AES.decrypt(str, keyObj, {
        mode: CryptoJS.mode.ECB,
        spadding: CryptoJS.pad.Pkcs7,
      });
      return decrypt.toString(CryptoJS.enc.Utf8);
  } catch(e) {
      console.error("[Auth Debug] AES 解密抛出异常:", e);
      return false;
  }
}

function sm2_Decrypt(word, key) {
  try {
      return SM.decrypt(word, key);
  } catch(e) {
      console.error("[Auth Debug] SM2 解密抛出异常:", e);
      return false;
  }
}

function getusertype(idcard) {
  console.log("[Auth Debug] ===== getusertype -> gettarqusertypenew 开始 =====");
  console.log("[Auth Debug] getusertype called with idcard:", idcard);
  return new Promise(async (resolve, reject) => {
    let interfaceTicket = "";
    try {
      console.log("[Auth Debug] [getusertype] 准备获取 Ticket(1)...");
      interfaceTicket = await GetTwiceTciket(1);
      console.log("[Auth Debug] [getusertype] Ticket(1) 获取成功:", interfaceTicket);
    } catch (error) {
      console.error("[Auth Debug] getusertype 获取 Ticket(1) 失败:", error);
      reject(error);
      return;
    }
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
        interfaceTicket: interfaceTicket,
      }, 
    };
    let key =
      "04dbc78ca6477e459a1d85c25461e9314af64fae96b9d79cb3d8a946d46069171eb333520a3137439cc81b04cf90731c68e55cf761c2448cbaa56a0c20f48106af";
    let rawDataStr = JSON.stringify(data);
    console.log("[Auth Debug] getusertype 加密前原始入参 (rawDataStr):", rawDataStr);
    console.log("[Auth Debug] getusertype 使用的 SM2 Key:", key);
    
    try {
        data = SM.encrypt(rawDataStr, key);
        console.log("[Auth Debug] getusertype 加密后密文参数 (data):", data);
    } catch(e) {
        console.error("[Auth Debug] getusertype 执行 SM.encrypt 失败:", e);
    }

    const requestTrace = {
      appId: "tasrqaqzhjgptuavgk",
      interfaceId: "gettarqusertypenew",
      origin: "1",
      header: extraData.header,
      verificationHeaders: extraData.verificationHeaders,
      rawDataStr: rawDataStr,
      encryptedData: data,
    };
    console.log("[Auth Debug] [gettarqusertypenew] 请求头(header):", JSON.stringify(extraData.header));
    console.log(
      "[Auth Debug] [gettarqusertypenew] 校验请求头(verificationHeaders):",
      JSON.stringify(extraData.verificationHeaders)
    );
    console.log("[Auth Debug] [gettarqusertypenew] 完整请求摘要:", JSON.stringify(requestTrace));
    console.log("[Auth Debug] [gettarqusertypenew] 开始调用 callVaildInterface...");
    callVaildInterface(
      "tasrqaqzhjgptuavgk",
      "gettarqusertypenew",
      data,
      "1",
      extraData
    )
      .then((result) => {
        console.log("[Auth Debug] [gettarqusertypenew] callVaildInterface 调用成功，开始处理返回值");
        console.log("[Auth Debug] [gettarqusertypenew] 返回值类型:", typeof result);
        console.log("[Auth Debug] gettarqusertypenew 返回加密数据:", result);
        try {
            result = SM.decrypt(result, AppSecret);
            console.log("[Auth Debug] gettarqusertypenew 解密后:", result);
            const parsedResult = JSON.parse(result);
            const ReturnInfo = parsedResult.ReturnInfo;
            console.log("[Auth Debug] ReturnInfo:", ReturnInfo);
            if (ReturnInfo.code !== "1") {
              console.error("[Auth Debug] 返回 code 不为 1");
              showNoPermission();
              Toast.error(
                "尊敬的用户，本应用限泰安市燃气安全智慧监管平台用户使用。"
              );
              setTimeout(() => { safeCloseWindow(); }, 1500);
              return;
            }
            localStorage.setItem("usertype", ReturnInfo.usertype);
            localStorage.setItem("UserType", ReturnInfo.usertype);
            localStorage.setItem("role", ReturnInfo.usertype);
            localStorage.setItem("UT", ReturnInfo.usertype);
            localStorage.setItem("Role", ReturnInfo.usertype);
            localStorage.setItem("Ticket", Ticket);
            console.log("[Auth Debug] role 设置完成:", ReturnInfo.usertype);
            console.log("[Auth Debug] ===== getusertype -> gettarqusertypenew 成功结束 =====");
            resolve(ReturnInfo.usertype);
        } catch(e) {
            console.error("[Auth Debug] gettarqusertypenew 数据处理异常:", e);
            console.error("[Auth Debug] [gettarqusertypenew] 数据处理异常时的原始返回值:", result);
            reject(e);
        }
      })
      .catch((error) => {
        console.error("[Auth Debug] gettarqusertypenew 接口请求失败:", error);
        console.error("[Auth Debug] [gettarqusertypenew] 失败时请求摘要:", JSON.stringify(requestTrace));
        if (error && error.stack) {
          console.error("[Auth Debug] [gettarqusertypenew] error.stack:", error.stack);
        }
        reject(error);
      });
  });
}

function GetToken(role, idcard) {
  console.log("[Auth Debug] GetToken called, role:", role);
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
    let interfaceTicket = "";
    try {
      interfaceTicket = await GetTwiceTciket(2);
    } catch (error) {
      console.error("[Auth Debug] GetToken 获取 Ticket(2) 失败:", error);
      reject(error);
      return;
    }
    let data = {
      params: {
        username: idcard,
        password: "Epoint@123",
        platform: "mobile",
        grant_type: "password",
        loadtype: "asdlogin",
        client_id: "98d266b9-5cd4-4d8e-a905-5dd96fcb3179",
        client_secret: "b7295daa-f504-413f-aaf1-50c0f1c59bd8",
      },
    };
    var extraData = {
      header: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        Authorization: "Bearer " + "",
      },
      verificationHeaders: {
        interfaceTicket: interfaceTicket,
      }, 
    };
    let rawDataStr = JSON.stringify(data);
    console.log("[Auth Debug] GetToken 加密前原始入参 (rawDataStr):", rawDataStr);
    console.log("[Auth Debug] GetToken 使用的 SM2 Key:", key);

    try {
        data = SM.encrypt(rawDataStr, key);
        console.log("[Auth Debug] Token 加密后参数 (data):", data);
    } catch(e) {
        console.error("[Auth Debug] GetToken 执行 SM.encrypt 失败:", e);
    }

    console.log("[Auth Debug] 调用 callVaildInterface, extraData:", JSON.stringify(extraData));
    callVaildInterface("tasrqaqzhjgptuavgk", id, data, "1", extraData)
      .then((result) => {
        console.log("[Auth Debug] 获取 Token 接口返回密文:", result);
        try {
            result = SM.decrypt(result, AppSecret);
            console.log("[Auth Debug] 获取 Token 解密后:", result);
            result = JSON.parse(result);
            if (result.status.code !== "1") {
              console.error("[Auth Debug] Token获取 code 不为 1");
              safeNotification("hidePreloader");
              Toast.error(
                "尊敬的用户，本应用限泰安市燃气安全智慧监管平台用户使用。"
              );
              setTimeout(() => { safeCloseWindow(); }, 1500);
              return;
            }

            localStorage.setItem("h5_access_token", result.custom.access_token);
            localStorage.setItem(
              "late",
              parseInt(new Date().getTime() + parseInt(result.custom.expires_in))
            );
            console.log("[Auth Debug] Token 本地存储设置完成！");
            resolve(result.custom.access_token);
        } catch(e) {
            console.error("[Auth Debug] Token 数据处理异常:", e);
            reject(e);
        }
      })
      .catch((error) => {
        console.error("[Auth Debug] 获取 Token 接口调用失败:", error);
        reject(error);
      });
  });
}

(function () {
  console.log("[Auth Debug] ------ 脚本执行入口 ------");

  waitForAuthApi(1500).then(function (hasApi) {
    if (hasApi) {
      console.log("[Auth Debug] 准备显示加载框并调起授权");
      safeNotification("showPreloader", {
        text: "加载中..", 
        success: function () {},
        fail: function () {},
      });
    }
    try {
      getUserInfo();
    } catch (error) {
      console.error("[Auth Debug] getUserInfo 同步抛出异常:", error);
      safeNotification("hidePreloader");
      setTimeout(() => { gotoHome(); }, 1500);
    }
  });
})();
