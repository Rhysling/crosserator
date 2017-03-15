/// <reference path="../../_d.ts/rpk-utilities.d.ts" />
// RPK.util -- defined below
var RPK = RPK || {
    ///////////////// Number - Supplemental Functions ////////////////
    num: {
        formatComma: function (n, decimals) {
            "use strict";
            //var nStr = n + '';
            decimals = decimals || 0;
            var nStr = n.toFixed(decimals);
            var x = nStr.split('.');
            var x1 = x[0];
            var x2 = x.length > 1 ? '.' + x[1] : '';
            var rgx = /(\d+)(\d{3})/;
            while (rgx.test(x1)) {
                x1 = x1.replace(rgx, '$1' + ',' + '$2');
            }
            return x1 + x2;
        },
        isNumber: function (n) {
            return !isNaN(parseFloat(n)) && isFinite(n);
        }
    },
    ///////////////// String - Supplemental Functions ////////////////
    str: {
        trim: function (s) {
            if (!s)
                return "";
            return s.replace(/^\s+|\s+$/g, "");
        },
        ltrim: function (s) {
            if (!s)
                return "";
            return s.replace(/^\s+/, "");
        },
        rtrim: function (s) {
            if (!s)
                return "";
            return s.replace(/\s+$/, "");
        },
        startsWith: function (s, prefix) {
            if (!s || !prefix)
                return false;
            return s.indexOf(prefix) === 0;
        },
        endsWith: function (s, suffix) {
            if (!s || !suffix)
                return false;
            return s.indexOf(suffix, s.length - suffix.length) !== -1;
        },
        camelCase: function (s) {
            if (!s)
                return "";
            if (s.length == 1)
                return s.toLowerCase();
            return s.charAt(0).toLowerCase() + s.substring(1);
        },
        pascalCase: function (s) {
            if (!s)
                return "";
            if (s.length == 1)
                return s.toUpperCase();
            return s.charAt(0).toUpperCase() + s.substring(1);
        }
    },
    ///////////////// Utilities ////////////////
    util: {
        // Retrieve QuesryString Params
        parseQueryString: function () {
            "use strict";
            var urlParams = {};
            var e, a = /\+/g, // Regex for replacing addition symbol with a space
            r = /([^&=]+)=?([^&]*)/g, d = function (s) { return decodeURIComponent(s.replace(a, " ")); }, q = window.location.search.substring(1);
            while (e = r.exec(q))
                urlParams[d(e[1])] = d(e[2]);
            return urlParams;
        }
    }
};
//# sourceMappingURL=rpk-utilities.js.map