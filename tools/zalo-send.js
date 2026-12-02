/* Gửi báo cáo NCC trong chat.zalo.me (đã đăng nhập).
 * Báo cáo do trang guibaocao/?relay=1 dựng sẵn và gửi lên trạm Apps Script; Zalo chỉ cho nhúng khung *.google.com nên lấy qua khung relay.
 *   await __zaloLoad()        -> số báo cáo nhận được (window.__ZR.items)
 *   await __zaloStage(i)      -> dán ảnh + Excel + tin nhắn của báo cáo i vào ô chat đang mở
 *   __zaloSend()              -> bấm nút Gửi
 *   __zaloChat()              -> tên cuộc trò chuyện đang mở
 */
(function () {
  var EXEC = 'https://script.google.com/macros/s/AKfycbzRAMaclrPMA6xTRAS0ber2mcQk9YmSr3Fcre-MO2cbpNquWsgleVTP1Hh3Pzome1-R/exec';
  var K = '259aed26d00a472a';
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  window.__zaloLoad = function () {
    return new Promise(function (res, rej) {
      window.__ZR = null;
      var on = function (e) {
        if (e.data && e.data.type === 'ncc-relay' && /\.googleusercontent\.com$/.test(e.origin)) {
          window.removeEventListener('message', on); window.__ZR = e.data.data;
          if (!e.data.data.ok) return rej(new Error(e.data.data.error || 'relay lỗi'));
          res(e.data.data.items.length);
        }
      };
      window.addEventListener('message', on);
      var o = document.getElementById('__rly'); if (o) o.remove();
      var f = document.createElement('iframe'); f.id = '__rly';
      f.style.cssText = 'position:fixed;left:-3000px;top:0;width:10px;height:10px';
      f.src = EXEC + '?relay=1&k=' + K + '&_=' + Date.now();
      document.body.appendChild(f);
      setTimeout(function () { rej(new Error('Không nhận được báo cáo từ trạm relay (quá 60 giây)')); }, 60000);
    });
  };
  var toFile = function (b64, name, type) {
    var s = atob(b64), u = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return new File([u], name, { type: type });
  };
  window.__zaloChat = function () {
    var ed = document.getElementById('richInput'), p = ed ? (ed.getAttribute('placeholder') || '') : '';
    var m = /tin nhắn tới\s+(.+)$/.exec(p); return m ? m[1].trim() : '';
  };
  window.__zaloStage = async function (i) {
    var it = window.__ZR.items[i], ed = document.getElementById('richInput');
    if (!ed) throw new Error('Chưa mở cuộc trò chuyện');
    ed.focus();
    var dt = new DataTransfer();
    if (it.img) dt.items.add(toFile(it.img, it.imgName, 'image/png'));
    if (it.xlsx) dt.items.add(toFile(it.xlsx, it.xlsxName, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'));
    ed.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
    await sleep(1500);
    var dt2 = new DataTransfer(); dt2.setData('text/plain', it.text);
    ed = document.getElementById('richInput'); ed.focus();
    ed.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt2, bubbles: true, cancelable: true }));
    await sleep(1200);
    return { ncc: it.ncc, files: (it.img ? 1 : 0) + (it.xlsx ? 1 : 0), textOk: (document.getElementById('richInput').innerText || '').indexOf(it.ncc) >= 0 };
  };
  window.__zaloSend = function () {
    var b = document.querySelector('.send-msg-btn');
    if (!b) throw new Error('Không thấy nút Gửi');
    b.click(); return true;
  };

  /** Mở cuộc trò chuyện/nhóm theo đúng tên (tìm trong ô Tìm kiếm). Trả về true nếu mở đúng. */
  window.__zaloOpen = async function (name) {
    var norm = function (t) { return String(t || '').replace(/\s+/g, ' ').trim().toLowerCase(); };
    var inp = document.getElementById('contact-search-input');
    if (!inp) { var back = document.querySelector('[icon="arrow-left"], .back-btn'); if (back) back.click(); await sleep(800); inp = document.getElementById('contact-search-input'); }
    if (!inp) throw new Error('Không thấy ô tìm kiếm Zalo');
    inp.focus(); inp.click();
    var set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    set.call(inp, name); inp.dispatchEvent(new Event('input', { bubbles: true }));
    for (var t = 0; t < 12; t++) {
      await sleep(700);
      var hit = Array.from(document.querySelectorAll('div,span')).filter(function (e) { return e.children.length === 0 && norm(e.textContent) === norm(name) && e.getBoundingClientRect().height > 0 && e !== inp; })[0];
      if (hit) {
        (hit.closest('[class*="item"], [class*="conv"], [class*="row"]') || hit).click();
        await sleep(1500);
        return norm(window.__zaloChat()) === norm(name);
      }
    }
    return false;
  };
})();
