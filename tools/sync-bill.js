/* Cập nhật Sheet 3 từ logistic.thegioididong.com (chạy trong trang Quản lý chứng từ vận chuyển đã đăng nhập).
 * 1) Hỏi Apps Script danh sách bill chưa hoàn tất (31 ngày)  2) tra từng bill  3) gửi cộng dồn vào Sheet 3.
 * Tiến độ: window.__BS  (state: running | done | error)
 */
window.__billSync = async function (opt) {
  opt = opt || {};
  var EXEC = 'https://script.google.com/macros/s/AKfycbzRAMaclrPMA6xTRAS0ber2mcQk9YmSr3Fcre-MO2cbpNquWsgleVTP1Hh3Pzome1-R/exec';
  var K = '259aed26d00a472a';
  var S = window.__BS = { state: 'running', step: 'pending', done: 0, total: 0, ok: 0, miss: [], errs: [], t0: Date.now() };
  try {
    if (!window.angular) throw new Error('Chưa đăng nhập hoặc không đúng trang Quản lý chứng từ vận chuyển.');
    var el = document.querySelector('[ng-app]') || document.documentElement;
    var xsrf = angular.element(el).injector().get('$http').defaults.headers.common['X-XSRF-Token'];
    var P = await fetch(EXEC, { method: 'POST', body: JSON.stringify({ k: K, op: 'pending' }) }).then(function (r) { return r.json(); });
    if (!P.ok) throw new Error('Apps Script: ' + (P.error || 'lỗi'));
    var bills = P.bills || []; S.total = bills.length; S.finalKept = P.finalKept; S.step = 'fetch';
    var f = new Date(P.from + 'T00:00:00+07:00'), t = new Date(); t.setHours(23, 59, 0, 0);
    var base = { FromDate: f.toISOString(), ToDate: t.toISOString(), TransportTypeID: '2,21,61,81,121,141,201,221,241,261,281,301,321,341,361,381,401,421,441,442,482,501,521,541,561,601,', TransportVoucherTypeID: '-1', CreatedByID: '-1', DistrictID: '-1', ProvinceID: '-1', KeyWord: '', SearchBy: '4', FromStoreID: '-1', ToStoreID: '-1', IsDeleted: false, StatusID: '-1', PageSize: 20, PageIndex: 1, IsPaid: -1, CustomerID: '-1', ApplyDatePaid: 0, FromDatePaid: t.toISOString(), ToDatePaid: t.toISOString(), CustomerIdOption2: '-1', SortBy: 0, SortType: 0 };
    var D = function (s) { var m = /Date\((-?\d+)\)/.exec(s || ''); if (!m || +m[1] < 0) return ''; var d = new Date(+m[1] + 7 * 36e5); var p = function (n) { return String(n).padStart(2, '0'); }; return p(d.getUTCDate()) + '/' + p(d.getUTCMonth() + 1) + '/' + d.getUTCFullYear() + ' ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()); };
    var N = function (v) { return v == null ? '' : v; };
    var st = function (id, nm) { return id != null && id !== '' ? id + ' - ' + N(nm) : N(nm); };
    var map = function (x) { return [x.TRANSPORTVOUCHERID, N(x.TRANSPORTTYPENAME), D(x.CREATEDDATE), N(x.CREATEDUSER), x.TRACKINGORDER || x.TRANSPORTVOUCHERID, st(x.FROMSTOREID, x.FROMSTOREIDNAME), N(x.PROVINCENAME_FROM), N(x.DISTRICTNAME_FROM), N(x.SENDUSERNAME), st(x.TOSTOREID, x.TOSTOREIDNAME), N(x.PROVINCENAME_TO), N(x.DISTRICTNAME_TO), N(x.RECEIVER), N(x.RECEIVERPHONE), N(x.SUPPLIERID), N(x.SUPPLIERNAME), N(x.ADDRESSTO), N(x.QUANTITYPACKAGE), N(x.TOTALWEIGHT), N(x.TOTALWEIGHTOFPARTNER), N(x.TOTALWEIGHTEXCHANGE), N(x.INTERNALWEIGHTEXCHANGE), N(x.TOTALLENGTH), N(x.TOTALWIDTH), N(x.TOTALHEIGHT), N(x.TOTALVOLUME), N(x.TRANSPORTVOUCHERTYPENAME), N(x.TRANSPORTSHIPPINGTYPENAME), N(x.TRANSPORTPAYMENTTYPENAME), x.ISDELETED ? 'Có' : '', N(x.DESCRIPTION), N(x.NOTE), N(x.PACKINGTYPE), N(x.STATUSNAME), D(x.STATUSUPDATEDDATE), N(x.TOTALSHIPPINGCOST)]; };
    var out = [], i = 0;
    var one = async function (b) {
      for (var a = 0; a < 2; a++) {
        try {
          var r = await fetch('/TranportVoucher/TransportVoucher_GetDataByOption', { method: 'POST', headers: { 'Content-Type': 'application/json;charset=utf-8', 'Accept': 'application/json, text/plain, */*', 'X-XSRF-Token': xsrf }, body: JSON.stringify(Object.assign({}, base, { KeyWord: b })) });
          var tx = await r.text();
          if (tx.charAt(0) !== '{') throw new Error('Phiên đăng nhập logistic đã hết hạn.');
          var j = JSON.parse(tx), rows = j.Data || [];
          var hit = rows.filter(function (x) { return String(x.TRANSPORTVOUCHERID).toUpperCase() === b || String(x.TRACKINGORDER).toUpperCase() === b; })[0];
          if (hit && !hit.ISDELETED) { out.push(map(hit)); S.ok++; } else S.miss.push(b);
          return;
        } catch (e) { if (a === 1 || /hết hạn/.test(e.message)) { S.errs.push(b + ': ' + e.message); return; } }
      }
    };
    var worker = async function () { while (i < bills.length) { var b = bills[i++]; await one(b); S.done++; } };
    await Promise.all([1, 2, 3, 4].map(worker));
    if (S.errs.length && /hết hạn/.test(S.errs.join())) throw new Error('Phiên đăng nhập logistic đã hết hạn, cần đăng nhập lại.');
    S.step = 'upsert';
    var H = ['Mã chứng từ', 'Đối tác vận chuyển', 'Thời gian tạo', 'Người tạo', 'Mã chứng từ đối tác', 'Nơi gửi', 'Tỉnh gửi', 'Phường/Xã gửi', 'Người gửi', 'Nơi nhận', 'Tỉnh nhận', 'Phường/Xã nhận', 'Người nhận', 'SĐT người nhận', 'Mã NCC', 'Tên NCC', 'Địa chỉ nhận', 'Số kiện', 'Trọng lượng', 'Trọng lượng NVC', 'Trọng lượng quy đổi NVC', 'Trọng lượng quy đổi ERP', 'Dài', 'Rộng', 'Cao', 'Thể tích', 'Loại chứng từ vận chuyển', 'Hình thức vận chuyển', 'Hình thức thanh toán', 'Đã xóa', 'Ghi chú nội dung hàng hóa', 'Ghi chú thông tin liên quan', 'Loại đóng kiện', 'Trạng thái giao hàng', 'Ngày cập nhật trạng thái', 'Phí vận chuyển'];
    var U = { ok: true, info: null };
    if (out.length && !opt.dry) U = await fetch(EXEC, { method: 'POST', body: JSON.stringify({ k: K, op: 'upsert', header: H, rows: out, file: 'Tự động logistic.thegioididong.com · ' + out.length + ' bill' }) }).then(function (r) { return r.json(); });
    if (!U.ok) throw new Error('Ghi Sheet 3 lỗi: ' + U.error);
    S.rows = out; S.info = U.info;
    S.status = out.reduce(function (a, x) { a[x[33]] = (a[x[33]] || 0) + 1; return a; }, {});
    S.state = 'done'; S.sec = Math.round((Date.now() - S.t0) / 1000);
  } catch (e) { S.state = 'error'; S.error = e.message; }
  return S;
};
