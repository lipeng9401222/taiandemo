/**
 * 作者: wsze
 * 创建时间: 2017/06/08
 * 版本: [1.0, 2017/06/08 ]
 * 版权: 江苏国泰新点软件有限公司
 * 描述: 统一js引用的控制，根据是否是debug，不同的系统环境以及不同的ejs版本进行切换
 */
(function () {
    var arr = [];

    // 如要增加自定义的文件，请勿在paths中增加（默认release无法打包）
    // 请在111行后面将要增加的文件push到arr中
    var paths = {
        // base层会最先加载，作为框架的基石，base层之后是ejs层再然后才是core层
        base: [

        ],
        // core层会在base层和ejs层加载完毕后再加载
        core: [

            './crypto-js.js',
            './util.sm2.js',
            // 这个会对 ajax 和 upload都进行一次数据请求的代理

            // 依赖了下面的 ejs 类库，以3.x的用法 来兼容部分2.x的 api

        ],
        ejsv2: {
            base: [

            ],
            h5: [

            ],
            dd: [

            ]
        },
        ejsv3: {
            base: [

            ],
            h5: [

            ],
            dd: [

            ],
            ejs: [

            ],
            f9: [

            ]
        }
    };

    function createPathArr(paths, ejsVer, env, bizRootPath) {
        var arr = [],
            envs = env.split('_');

        // ejs 层
        var correctPaths = paths['ejsv' + ejsVer];

        if (bizRootPath !== '' || bizRootPath !== '/') {
            paths.base = paths.base.map(function (e) {
                return bizRootPath + e;
            });

            correctPaths.base = correctPaths.base.map(function (e) {
                return bizRootPath + e;
            });

            paths.core = paths.core.map(function (e) {
                return bizRootPath + e;
            });
        }

        // base 层
        arr = arr.concat(paths.base);
        arr = arr.concat(correctPaths.base);

        for (var i = 0, len = envs.length; i < len; i++) {
            var item = correctPaths[envs[i]] || [];

            item = item.map(function (e) {
                return bizRootPath + e;
            });

            arr = arr.concat(item || []);
        }

        // core 层
        arr = arr.concat(paths.core);

        return arr;
    }

    if (typeof Config !== 'undefined') {

    }

    if (typeof module !== 'undefined' && module.exports) {
        // 暴露给gulpfile自动构建
        module.exports = {
            paths: paths,
            createPathArr: createPathArr
        };
    }
}());