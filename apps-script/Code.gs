/* Hải My English: phần xử lý tài khoản, lớp và điểm.
   Dùng chung cho bản thử (lưu trên máy) và bản thật (Google Apps Script). */
var CORE = (function () {
  function sha256(str) {
    var K = [], H = [], n = 2, c = 0, frac = function (x) { return ((x - Math.floor(x)) * 4294967296) | 0; };
    while (c < 64) { var p = true; for (var f = 2; f * f <= n; f++) if (n % f === 0) { p = false; break; }
      if (p) { if (c < 8) H[c] = frac(Math.pow(n, 1 / 2)); K[c++] = frac(Math.pow(n, 1 / 3)); } n++; }
    var s = unescape(encodeURIComponent(str)), b = [], i, j;
    for (i = 0; i < s.length; i++) b[i >> 2] |= s.charCodeAt(i) << (24 - (i % 4) * 8);
    b[s.length >> 2] |= 0x80 << (24 - (s.length % 4) * 8);
    var N = ((s.length + 8 >> 6) + 1) * 16; b[N - 1] = s.length * 8;
    var r = function (x, k) { return (x >>> k) | (x << (32 - k)); };
    for (i = 0; i < N; i += 16) { var w = [], h = H.slice();
      for (j = 0; j < 64; j++) {
        if (j < 16) w[j] = b[i + j] | 0; else { var x = w[j - 15], y = w[j - 2];
          w[j] = (w[j - 16] + (r(x, 7) ^ r(x, 18) ^ (x >>> 3)) + w[j - 7] + (r(y, 17) ^ r(y, 19) ^ (y >>> 10))) | 0; }
        var t = (h[7] + (r(h[4], 6) ^ r(h[4], 11) ^ r(h[4], 25)) + ((h[4] & h[5]) ^ (~h[4] & h[6])) + K[j] + w[j]) | 0,
            u = ((r(h[0], 2) ^ r(h[0], 13) ^ r(h[0], 22)) + ((h[0] & h[1]) ^ (h[0] & h[2]) ^ (h[1] & h[2]))) | 0;
        h = [(t + u) | 0, h[0], h[1], h[2], (h[3] + t) | 0, h[4], h[5], h[6]]; }
      for (j = 0; j < 8; j++) H[j] = (H[j] + h[j]) | 0; }
    return H.map(function (v) { return ('00000000' + (v >>> 0).toString(16)).slice(-8); }).join('');
  }
  function passHash(salt, pass) { var h = salt + ':' + pass; for (var i = 0; i < 3000; i++) h = sha256(salt + h); return h; }
  function fail(m) { var e = new Error(m); e.user = true; throw e; }
  function clean(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/^[\s=+\-@']+/, '').replace(/\s+/g, ' ').trim().slice(0, n || 60); }
  var MIN = 60000, HOUR = 60 * MIN;

  function handle(db, action, p, now) {
    p = p || {};
    var find = function (t, id) { return db.all(t).filter(function (r) { return r.id === id; })[0]; };
    var newId = function () { return db.random(10); };
    var tempPass = function () { var a = 'abcdefghjkmnpqrstuvwxyz23456789', r = db.random(16), o = ''; for (var i = 0; i < 8; i++) o += a[parseInt(r.substr(i * 2, 2), 16) % a.length]; return o; };
    var pin = function () { return ('000' + parseInt(db.random(8), 16) % 10000).slice(-4); };
    var session = function (user, kind, hours) { var t = db.random(40); db.add('sessions', { id: sha256(t), user: user, kind: kind, exp: String(now + hours * HOUR) }); return t; };
    var who = function (kind) { var s = p.token && find('sessions', sha256(String(p.token)));
      if (!s || s.kind !== kind || Number(s.exp) < now) fail('Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.'); return s; };
    var staff = function () { var u = find('users', who('staff').user); if (!u || u.active !== '1') fail('Tài khoản đang bị khóa.');
      if (u.temp === '1' && action !== 'changePass') fail('Hãy đổi mật khẩu tạm trước.'); return u; };
    var admin = function () { var u = staff(); if (u.role !== 'admin') fail('Chỉ quản lý mới làm được việc này.'); return u; };
    var myClass = function (u, id) { var c = find('classes', id); if (!c || (u.role !== 'admin' && c.teacher !== u.id)) fail('Bạn không phụ trách lớp này.'); return c; };
    var guard = function (t, r, ok, msg) { if (Number(r.lock || 0) > now) fail('Sai quá nhiều lần. Thử lại sau 10 phút.');
      if (ok()) { if (r.fails !== '0' || r.lock) db.set(t, r.id, { fails: '0', lock: '' }); return; }
      var n = Number(r.fails || 0) + 1; db.set(t, r.id, n >= 5 ? { fails: '0', lock: String(now + 10 * MIN) } : { fails: String(n) }); fail(msg); };
    var setPass = function (id, pass, temp) { var s = db.random(16); db.set('users', id, { salt: s, hash: passHash(s, pass), temp: temp ? '1' : '', fails: '0', lock: '' }); };
    var out = function (u) { return { id: u.id, name: u.name, role: u.role, temp: u.temp === '1', active: u.active === '1' }; };
    var addUser = function (id, name, role) { id = String(id || '').trim().toLowerCase(); name = clean(name);
      if (!/^[a-z0-9._]{3,24}$/.test(id)) fail('Tên đăng nhập gồm 3 đến 24 ký tự: chữ không dấu, số, dấu chấm.');
      if (!name) fail('Chưa nhập tên.'); if (find('users', id)) fail('Tên đăng nhập này đã có.');
      db.add('users', { id: id, name: name, role: role, salt: '', hash: '', temp: '1', active: '1', fails: '0', lock: '' }); return id; };

    switch (action) {
      case 'status': return { ready: db.all('users').length > 0, canSetup: !!db.canSetup };
      case 'setup': { if (!db.canSetup || db.all('users').length) fail('Tài khoản quản lý đã được tạo.');
        if (String(p.pass || '').length < 8) fail('Mật khẩu cần ít nhất 8 ký tự.');
        var a = addUser(p.user, p.name, 'admin'); setPass(a, String(p.pass), false); return { token: session(a, 'staff', 12), me: out(find('users', a)) }; }
      case 'login': { var u = find('users', String(p.user || '').trim().toLowerCase()), bad = 'Tên đăng nhập hoặc mật khẩu chưa đúng.';
        if (!u || u.active !== '1') fail(bad);
        guard('users', u, function () { return u.hash === passHash(u.salt, String(p.pass || '')); }, bad);
        return { token: session(u.id, 'staff', 12), me: out(u) }; }
      case 'me': return { me: out(staff()) };
      case 'guides': { var gu = staff(), mine = {}; db.all('classes').forEach(function (c) { if (c.teacher === gu.id) mine[c.course] = true; });
        return { guides: (db.guides ? db.guides() : []).filter(function (g) { return gu.role === 'admin' || mine[g.name] === true; }) }; }
      case 'logout': { var s = p.token && find('sessions', sha256(String(p.token))); if (s) db.set('sessions', s.id, { exp: '0' }); return {}; }
      case 'changePass': { var me = staff(), np = String(p.pass || '');
        guard('users', me, function () { return me.hash === passHash(me.salt, String(p.old || '')); }, 'Mật khẩu hiện tại chưa đúng.');
        if (np.length < 8) fail('Mật khẩu mới cần ít nhất 8 ký tự.'); if (np === p.old) fail('Mật khẩu mới phải khác mật khẩu cũ.');
        setPass(me.id, np, false); var keep = sha256(String(p.token));
        db.all('sessions').forEach(function (x) { if (x.user === me.id && x.kind === 'staff' && x.id !== keep && x.exp !== '0') db.set('sessions', x.id, { exp: '0' }); });
        return { me: out(find('users', me.id)) }; }

      case 'teachers': admin(); return { teachers: db.all('users').map(out) };
      case 'addTeacher': { admin(); var t = addUser(p.user, p.name, 'teacher'), tp = tempPass(); setPass(t, tp, true); return { user: t, pass: tp }; }
      case 'resetTeacher': { var ad = admin(), r = find('users', p.user); if (!r) fail('Không tìm thấy tài khoản.'); if (r.id === ad.id) fail('Hãy dùng mục Đổi mật khẩu cho tài khoản của bạn.');
        var rp = tempPass(); setPass(r.id, rp, true); db.all('sessions').forEach(function (x) { if (x.user === r.id && x.kind === 'staff') db.set('sessions', x.id, { exp: '0' }); }); return { user: r.id, pass: rp }; }
      case 'lockTeacher': { var am = admin(), l = find('users', p.user); if (!l || l.id === am.id) fail('Không khóa được tài khoản này.'); db.set('users', l.id, { active: p.active ? '1' : '' }); return {}; }

      case 'classes': { var m = staff(), all = db.all('students'); return { classes: db.all('classes').filter(function (c) { return m.role === 'admin' || c.teacher === m.id; })
        .map(function (c) { return { id: c.id, name: c.name, course: c.course, teacher: c.teacher, sheet: m.role === 'admin' ? c.sheet || '' : '', n: all.filter(function (x) { return x.cls === c.id; }).length }; }) }; }
      case 'addClass': { admin(); var nm = clean(p.name, 20); if (!nm) fail('Chưa nhập tên lớp.'); if (!find('users', p.teacher)) fail('Chưa chọn giáo viên.');
        var base = nm.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6) || 'LOP', code; do { code = base + pin().slice(1); } while (find('classes', code));
        db.add('classes', { id: code, name: nm, course: clean(p.course, 20), teacher: p.teacher, sheet: '' }); return { id: code }; }
      case 'moveClass': { admin(); if (!find('classes', p.cls) || !find('users', p.teacher)) fail('Không tìm thấy lớp hoặc giáo viên.'); db.set('classes', p.cls, { teacher: p.teacher }); return {}; }
      case 'addStudents': { var c1 = myClass(staff(), p.cls), have = db.all('students').filter(function (x) { return x.cls === c1.id; }).map(function (x) { return x.name.toLowerCase(); }), add = 0;
        (p.names || []).slice(0, 40).forEach(function (n) { n = clean(n, 30); if (n && have.indexOf(n.toLowerCase()) < 0) { have.push(n.toLowerCase()); add++; db.add('students', { id: newId(), cls: c1.id, name: n, pin: pin(), fails: '0', lock: '' }); } });
        if (!add) fail('Chưa có tên mới nào được thêm.'); return { added: add }; }
      case 'resetPin': { var st = find('students', p.student); if (!st) fail('Không tìm thấy học sinh.'); myClass(staff(), st.cls); var np2 = pin(); db.set('students', st.id, { pin: np2, fails: '0', lock: '' }); return { pin: np2 }; }
      case 'results': { var c2 = myClass(staff(), p.cls); return { cls: { id: c2.id, name: c2.name, course: c2.course },
        students: db.all('students').filter(function (x) { return x.cls === c2.id; }).map(function (x) { return { id: x.id, name: x.name, pin: x.pin }; }),
        results: db.all('results').filter(function (x) { return x.cls === c2.id; }).map(function (x) { return { time: Number(x.time), student: x.student, unit: x.unit, score: Number(x.score), total: Number(x.total), parts: x.parts, missed: x.missed ? x.missed.split(', ') : [], first: x.first === '1' }; }) }; }

      case 'classNames': { var c3 = find('classes', String(p.cls || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase()); if (!c3) fail('Không tìm thấy mã lớp. Con hỏi lại cô nhé.');
        return { cls: c3.id, name: c3.name, course: c3.course, students: db.all('students').filter(function (x) { return x.cls === c3.id; }).map(function (x) { return { id: x.id, name: x.name }; }) }; }
      case 'kidLogin': { var k = find('students', p.student); if (!k) fail('Không tìm thấy tên này.');
        guard('students', k, function () { return k.pin === String(p.pin || ''); }, 'Mã PIN chưa đúng. Con thử lại nhé.'); return { token: session(k.id, 'kid', 6), name: k.name }; }
      case 'submit': { var ks = find('students', who('kid').user), sc = Math.round(Number(p.score)), to = Math.round(Number(p.total));
        if (!/^\d-\d{1,2}$/.test(p.unit) || !(to > 0 && to <= 50) || !(sc >= 0 && sc <= to)) fail('Kết quả không hợp lệ.');
        var first = !db.all('results').some(function (x) { return x.student === ks.id && x.unit === p.unit; });
        var row = { id: newId(), time: String(now), cls: ks.cls, student: ks.id, unit: p.unit, score: String(sc), total: String(to), parts: clean(p.parts, 40), missed: clean((p.missed || []).slice(0, 20).join(', '), 300), first: first ? '1' : '' };
        db.add('results', row); if (db.onResult) db.onResult(ks, find('classes', ks.cls), row); return { first: first }; }
    }
    fail('Yêu cầu không hợp lệ.');
  }
  return { handle: handle, sha256: sha256 };
})();
if (typeof module !== 'undefined') module.exports = CORE;

/* ---------- Phần dành cho Google Apps Script ---------- */
var COLS = { users: ['id', 'name', 'role', 'salt', 'hash', 'temp', 'active', 'fails', 'lock'], sessions: ['id', 'user', 'kind', 'exp'],
  classes: ['id', 'name', 'course', 'teacher', 'sheet'], students: ['id', 'cls', 'name', 'pin', 'fails', 'lock'],
  results: ['id', 'time', 'cls', 'student', 'unit', 'score', 'total', 'parts', 'missed', 'first'] };

/** Chạy hàm này MỘT lần: tạo bảng dữ liệu và tài khoản quản lý. Mật khẩu tạm hiện trong Execution log. */
function setup() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('data')) props.setProperty('data', SpreadsheetApp.create('Hải My English - Dữ liệu (không sửa tay)').getId());
  var db = db_();
  if (db.all('users').length) { Logger.log('Đã có tài khoản quản lý. Không tạo thêm.'); return; }
  var salt = db.random(16); db.canSetup = true;
  var first = db.random(12);
  CORE.handle(db, 'setup', { user: 'quanly', name: 'Quản lý', pass: first }, Date.now());
  db.set('users', 'quanly', { temp: '1' });
  Logger.log('Tên đăng nhập: quanly\nMật khẩu tạm: ' + first + '\nĐăng nhập rồi đổi mật khẩu ngay.');
}

function doGet() { return json_({ ok: true, app: 'Hải My English' }); }

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var q = JSON.parse(e.postData.contents);
    lock.waitLock(25000);
    return json_(CORE.handle(db_(), String(q.action), q.data || {}, Date.now()));
  } catch (err) {
    if (!err.user) console.error(err);
    return json_({ error: err.user ? err.message : 'Hệ thống đang bận. Vui lòng thử lại.' });
  } finally { lock.releaseLock(); }
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function db_() {
  var ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('data')), mem = {};
  function sheet(t) { var s = ss.getSheetByName(t);
    if (!s) { s = ss.insertSheet(t); s.getRange(1, 1, s.getMaxRows(), s.getMaxColumns()).setNumberFormat('@'); s.getRange(1, 1, 1, COLS[t].length).setValues([COLS[t]]); s.setFrozenRows(1); }
    return s; }
  function rows(t) { if (!mem[t]) { var s = sheet(t), n = s.getLastRow() - 1;
      mem[t] = n < 1 ? [] : s.getRange(2, 1, n, COLS[t].length).getDisplayValues().map(function (r) { var o = {}; COLS[t].forEach(function (c, i) { o[c] = r[i]; }); return o; }); }
    return mem[t]; }
  function write(t, i, o) { sheet(t).getRange(i + 2, 1, 1, COLS[t].length).setNumberFormat('@').setValues([COLS[t].map(function (c) { return String(o[c] == null ? '' : o[c]); })]); }
  var db = {
    all: function (t) { return rows(t).slice(); },
    add: function (t, o) { var r = rows(t); r.push(o); write(t, r.length - 1, o); },
    set: function (t, id, patch) { var r = rows(t); for (var i = 0; i < r.length; i++) if (r[i].id === id) { for (var k in patch) r[i][k] = patch[k]; write(t, i, r[i]); return; } },
    random: function (n) { var s = ''; while (s.length < n) s += Utilities.getUuid().replace(/-/g, '').slice(0, 12) ; return s.slice(0, n); },
    canSetup: false,
    /* Giáo án nằm trong một Google Sheet riêng, chỉ trả về sau khi giáo viên đăng nhập */
    guides: function () { return SpreadsheetApp.openById('1TOO61DEvSeBOjv4kxkyKXvIVHitN7Duy2Qh0RV4VNqc').getSheets()[0].getDataRange().getDisplayValues().slice(1).map(function (r) { return { id: r[0], name: r[1], book: r[2], n: r[3], data: r[4] }; }); },
    /* Mỗi lớp có một Google Sheet riêng cho giáo viên */
    onResult: function (kid, cls, r) {
      try {
        var file;
        if (cls.sheet) file = SpreadsheetApp.openByUrl(cls.sheet);
        else { file = SpreadsheetApp.create('Kết quả quiz - Lớp ' + cls.name); db.set('classes', cls.id, { sheet: file.getUrl() });
          var h = file.getSheets()[0]; h.appendRow(['Thời gian', 'Tên', 'Khóa-Unit', 'Điểm', 'Trên', 'Nghe / Từ vựng / Câu', 'Từ sai', 'Loại']); h.setFrozenRows(1); h.getRange('B:C').setNumberFormat('@'); h.getRange('F:H').setNumberFormat('@'); }
        file.getSheets()[0].appendRow([new Date(Number(r.time)), kid.name, r.unit, Number(r.score), Number(r.total), r.parts, r.missed, r.first ? 'Điểm chính' : 'Luyện thêm']);
      } catch (err) { console.error(err); }
    }
  };
  return db;
}

/** Quên mật khẩu quản lý: chọn hàm này rồi bấm Run. Mật khẩu tạm hiện ngay bên dưới. */
function datLaiMatKhau() {
  var db = db_(), pass = db.random(12), salt = db.random(16), h = salt + ':' + pass;
  for (var i = 0; i < 3000; i++) h = CORE.sha256(salt + h);
  db.set('users', 'quanly', { salt: salt, hash: h, temp: '1', active: '1', fails: '0', lock: '' });
  Logger.log('Tên đăng nhập: quanly\nMật khẩu tạm: ' + pass);
}
