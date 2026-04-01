"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HTTPstatus = void 0;
var HTTPstatus;
(function (HTTPstatus) {
    HTTPstatus[HTTPstatus["OK"] = 200] = "OK";
    HTTPstatus[HTTPstatus["BAD_REQUEST"] = 400] = "BAD_REQUEST";
    HTTPstatus[HTTPstatus["Created"] = 201] = "Created";
    HTTPstatus[HTTPstatus["Conflict"] = 409] = "Conflict";
    HTTPstatus[HTTPstatus["Servererror"] = 500] = "Servererror";
    HTTPstatus[HTTPstatus["Invalid"] = 401] = "Invalid";
})(HTTPstatus || (exports.HTTPstatus = HTTPstatus = {}));
