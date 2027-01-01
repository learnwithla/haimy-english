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
  /* Mã lớp nhóm: đúng dạng A0.33, Starters.2. Nhiều mã cách nhau bằng dấu gì cũng được. */
  var ADULT = ['A0', 'A1', 'A2', 'B1'], KID = ['Pre-Starters', 'Starters', 'Movers 3A', 'Movers 3B', 'Flyers 4A', 'Flyers 4B'], LV = ADULT.concat(KID);
  var DAY = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  function codes(text) { var out = [], re = new RegExp('(^|[^A-Za-z0-9.+])(' + LV.join('|') + ')\\.(\\d{1,3})(?![0-9.]*[A-Za-z0-9])', 'gi');
    var rest = (' ' + text).replace(re, function (_, a, l, n) { l = LV.filter(function (x) { return x.toLowerCase() === l.toLowerCase(); })[0]; var c = l + '.' + Number(n); if (Number(n) && !out.some(function (x) { return x.code === c; })) out.push({ code: c, course: l }); return a; });
    return { ok: out, bad: (rest.match(/[^\s,;|/&–-]*[A-Za-z0-9][^\s,;|/&–]*/g) || []) }; }
  function ascii(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').replace(/[^A-Za-z0-9]/g, '').toUpperCase(); }
  /* So đáp án viết: bỏ qua hoa thường, dấu câu cuối, khoảng trắng thừa, dạng viết tắt */
  function canon(t) { return String(t == null ? '' : t).normalize('NFC').replace(/[\u2018\u2019`\u00b4]/g, "'").toLowerCase().replace(/\s+/g, ' ').replace(/ ([,.!?])/g, '$1').trim().replace(/[.!?]+$/, '').trim()
    .replace(/\bcan ?not\b/g, "can't").replace(/\bwill not\b/g, "won't").replace(/\b(is|are|was|were|do|does|did|could|have|has|had|should|would|must) not\b/g, "$1n't")
    .replace(/\bi am\b/g, "i'm").replace(/\b(you|we|they) are\b/g, "$1're").replace(/\b(he|she|it|there|what|where|that|who) is\b/g, "$1's").replace(/\b(i|you|he|she|it|we|they) will\b/g, "$1'll").replace(/\b(i|you|we|they) have\b/g, "$1've"); }
  function qs(z) { return z.s.reduce(function (a, x) { return a.concat(x.q); }, []); }
  function mark(q, a) { if (q.t === 'mc') return String(a) === String(q.k) ? q.p : 0; if (q.t === 'es') return -1; var c = canon(a); return c && q.a.some(function (x) { return canon(x) === c; }) ? q.p : 0; }
  var LATE = 90000;
  /* Đọc bảng lịch dạy: mỗi dòng [giáo viên, lớp, mã, hình thức, trình độ, ngày, giờ, email, zalo]. Tên giáo viên chỉ có ở dòng đầu của mỗi người. */
  function docLich(v) { var T = [], C = [], t = null, seen = {}, dem = {};
    v.forEach(function (r) { var ten = String(r[0]).replace(/\s+/g, ' ').trim(), raw = String(r[1]).replace(/\s+/g, ' ').trim();
      if (ten) { var em = String(r[7]).trim().toLowerCase(); if (!em) { t = null; return; } t = T.filter(function (x) { return x.email === em; })[0]; if (!t) T.push(t = { email: em, phone: String(r[8]), name: ten.toLowerCase().replace(/(^|[\s(])([^\s(])/g, function (_, a, b) { return a + b.toUpperCase(); }) }); }
      if (!t || !raw || /chưa có|chưa được|nhận lớp được|^các lớp 1:1$/i.test(raw)) return;
      var m = /^(A0|A1|A2|B1)\.(\d{1,3})(?!\d)/.exec(raw), k = /^(Pre-Starters|Starters|Movers|Flyers) (\d+)$/i.exec(raw), lv = ADULT.indexOf(String(r[4]).trim()) >= 0 ? String(r[4]).trim() : '';
      if (m || k) { var nm = m ? m[1] + '.' + Number(m[2]) : k[1].charAt(0).toUpperCase() + k[1].slice(1).toLowerCase() + ' ' + Number(k[2]); if (nm.indexOf('Pre-s') === 0) nm = nm.replace('Pre-s', 'Pre-S'); if (seen[nm]) return; seen[nm] = 1;
        var kc = nm.replace(/ \d+$/, ''); C.push({ name: nm, kind: m ? 'nhom' : 'kid', course: m ? m[1] : kc === 'Movers' ? 'Movers 3A' : kc === 'Flyers' ? 'Flyers 4A' : kc, email: t.email, raw: raw }); return; }
      var n1 = raw.replace(/\([^)]*\)?/g, ' ').replace(/^(A0|A1|A2|B1)\s*[:.]\s*/, '').replace(/^lớp\s+/i, '').replace(/^1[:\-]1\s*(của\s+)?/i, '').replace(/\s+\d+$/, '').replace(/[.,;:\s]+$/, '').trim();
      if (/^$|1\s*[:\-+]\s*1|^(kèm|lop|lớp|ielts|A\d|B\d)/i.test(n1)) n1 = ''; var id = t.email + '|' + (n1 || '?'); dem[id] = (dem[id] || 0) + 1;
      C.push({ name: '1:1 ' + (n1 ? n1 + (dem[id] > 1 ? ' (' + dem[id] + ')' : '') : 'chưa có tên ' + dem[id]), kind: '1:1', course: lv, email: t.email, raw: raw, trong: !n1 }); });
    return { gv: T, lop: C }; }
  var MIN = 60000, HOUR = 60 * MIN;

  function handle(db, action, p, now) {
    p = p || {};
    /* Lớp đã xóa chỉ bị ẩn (xoa = 1), điểm và học viên vẫn còn để khôi phục */
    var goc = db; db = Object.create(goc); db.all = function (t) { var r = goc.all(t); return t === 'classes' ? r.filter(function (c) { return c.xoa !== '1'; }) : r; };
    var daXoa = function () { return goc.all('classes').filter(function (c) { return c.xoa === '1'; }); };
    var maMoi = function (id) { var x = id, i = 2; while (goc.all('classes').some(function (c) { return c.id === x; })) x = id + 'B' + i++; return x; };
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
    /* Khóa tra link thư mục: lớp nhóm dùng mã A0.40, lớp khác dùng mã máy tạo để không lẫn khi trùng tên */
    var lk = function (c) { return /\.\d+$/.test(c.name) || (/^(Pre-Starters|Starters|Movers|Flyers) \d+$/.test(c.name) && db.links().some(function (l) { return l.code === c.name; })) ? c.name : c.id; };
    /* Quyền Drive một giáo viên cần có: giáo trình của trình độ đang dạy (xem) và thư mục lớp (sửa). Chỉ tính lớp đã duyệt. */
    var cap = function (uid) { if (!db.capQuyen) return ''; var u = find('users', uid); if (!u) return ''; var want = {}, L = db.links();
      if (u.active === '1' && u.email && u.mailok === '1') db.all('classes').forEach(function (c) { if (c.teacher !== uid || c.ok !== '1') return; L.forEach(function (l) { if (c.course && l.code === c.course) want[l.url] = want[l.url] || 'xem'; if (l.code === lk(c)) want[l.url] = 'sua'; }); });
      var warn = ''; db.all('grants').forEach(function (g) { if (g.user !== uid || g.on !== '1') return; if (want[g.url] === g.role && g.email === u.email) { delete want[g.url]; return; } if (db.capQuyen(g.url, g.email, g.role, false)) db.set('grants', g.id, { on: '' }); });
      Object.keys(want).forEach(function (url) { var k = db.capQuyen(url, u.email, want[url], true); if (k === 'moi') db.add('grants', { id: newId(), user: uid, email: u.email, url: url, role: want[url], on: '1' }); else if (!k) warn = 'Chưa cấp được quyền Drive cho ' + u.email + '. Kiểm tra đây có phải tài khoản Google không.'; }); return warn; };
    /* So với sheet lịch dạy. Sheet hiện do giáo viên tự khai nên chỉ để gợi ý cho quản lý. Có file tổng chính thức thì đặt Script Property tuDuyet = 1 để tự duyệt khi đúng email và đúng mã. */
    var ds = function () { return db.dsLop ? db.dsLop() : { lop: [], nguoi: [] }; }, tail = function (t) { return String(t || '').replace(/\D/g, '').slice(-9); };
    var khop = function (uid) { var u = find('users', uid); if (!db.tuDuyet || !db.tuDuyet() || !u || !u.email || u.mailok !== '1') return []; var D = ds().lop, hit = [];
      db.all('classes').forEach(function (c) { if (c.teacher === uid && c.ok !== '1' && D.some(function (d) { return d.code === c.name && d.email === u.email; })) { db.set('classes', c.id, { ok: '1' }); hit.push(c.name); } }); return hit; };
    var coThuMuc = function (c) { return !!db.links && db.links().some(function (l) { return l.code === lk(c); }); };
    var folder = function (c) { if (!db.taoThuMuc || coThuMuc(c)) return; var t = find('users', c.teacher); db.taoThuMuc(c, lk(c), t ? t.name : ''); };
    var docs = function (c) { return (db.links ? db.links() : []).filter(function (l) { return /^https:\/\/(drive|docs)\.google\.com\//.test(l.url) && (l.code === lk(c) || l.code === c.course); }).map(function (l) { return { t: l.code === lk(c) ? 'Thư mục lớp ' + c.name : 'Giáo trình ' + c.course, u: l.url }; }).sort(function (a, b) { return a.t < b.t ? -1 : 1; }); };
    var tmLop = function (c) { return (docs(c).filter(function (d) { return d.t.indexOf('Thư mục') === 0; })[0] || {}).u || ''; };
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

      case 'teachers': admin(); return { teachers: db.all('users').map(function (u) { var o = out(u); o.email = u.email || ''; o.mailok = u.mailok === '1'; return o; }) };
      case 'duyetMail': { admin(); var dm = find('users', p.user); if (!dm || !dm.email) fail('Giáo viên này chưa nhập email.'); db.set('users', dm.id, { mailok: '1' }); khop(dm.id); return { warn: cap(dm.id) }; }
      case 'duyetLop': { admin(); var dl = find('classes', p.cls); if (!dl || !dl.teacher) fail('Lớp này chưa có giáo viên.'); db.set('classes', dl.id, { ok: '1' }); folder(find('classes', dl.id)); return { warn: cap(dl.teacher) }; }
      case 'addTeacher': { admin(); var t = addUser(p.user, p.name, 'teacher'), tp = tempPass(); setPass(t, tp, true); return { user: t, pass: tp }; }
      case 'resetTeacher': { var ad = admin(), r = find('users', p.user); if (!r) fail('Không tìm thấy tài khoản.'); if (r.id === ad.id) fail('Hãy dùng mục Đổi mật khẩu cho tài khoản của bạn.');
        var rp = tempPass(); setPass(r.id, rp, true); db.all('sessions').forEach(function (x) { if (x.user === r.id && x.kind === 'staff') db.set('sessions', x.id, { exp: '0' }); }); return { user: r.id, pass: rp }; }
      case 'lockTeacher': { var am = admin(), l = find('users', p.user); if (!l || l.id === am.id) fail('Không khóa được tài khoản này.'); db.set('users', l.id, { active: p.active ? '1' : '' }); return { warn: cap(l.id) }; }

      case 'classes': { var m = staff(), all = db.all('students'), wait = m.role === 'admin' && db.all('classes').some(function (c) { return c.teacher && c.ok !== '1'; }) ? ds().lop : []; return { classes: db.all('classes').filter(function (c) { return m.role === 'admin' || c.teacher === m.id; })
        .map(function (c) { return { id: c.id, name: c.name, course: c.course, teacher: c.teacher, sheet: m.role === 'admin' ? c.sheet || '' : '', claimed: Number(c.claimed || 0), ok: c.ok === '1', cua: c.ok === '1' ? '' : (wait.filter(function (d) { return d.code === c.name; })[0] || {}).name || (c.teacher ? '' : (db.links().filter(function (l) { return l.code === c.name; })[0] || {}).gv || ''), dung: c.ok !== '1' && wait.some(function (d) { return d.code === c.name && d.email === (find('users', c.teacher) || {}).email; }), docs: docs(c), tm: coThuMuc(c), n: all.filter(function (x) { return x.cls === c.id; }).length }; }), xoa: m.role !== 'admin' ? [] : daXoa().map(function (c) { return { id: c.id, name: c.name, gv: (find('users', c.teacher) || {}).name || '', n: all.filter(function (x) { return x.cls === c.id; }).length }; }) }; }
      case 'addClass': { admin(); var nm = clean(p.name, 34); if (!nm) fail('Chưa nhập tên lớp.'); if (!find('users', p.teacher)) fail('Chưa chọn giáo viên.');
        var gc = codes(nm), crs = clean(p.course, 20), one = /^1[:\-]1\s*/.test(nm), code; if (gc.ok.length === 1 && !gc.bad.length) { nm = gc.ok[0].code; crs = gc.ok[0].course; if (db.all('classes').some(function (y) { return y.name === nm; })) fail('Lớp ' + nm + ' đã có trên trang. Đổi giáo viên ở thẻ lớp.'); code = maMoi(ascii(crs) + 'N' + nm.split('.').pop()); }
        else { if (one) { var hv1 = nm.replace(/^1[:\-]1\s*/, ''); if (!hv1) fail('Gõ tên học viên sau 1:1.'); nm = '1:1 ' + hv1; } else if (ADULT.indexOf(crs) >= 0) fail('Lớp nhóm gõ mã dạng A0.40. Lớp một học viên gõ 1:1 rồi tên, ví dụ 1:1 Lan Anh.'); do { code = (one ? ascii(crs) + ascii(hv1).slice(0, 8) : ascii(nm).slice(0, 6) || 'LOP') + pin().slice(1); } while (maMoi(code) !== code); }
        db.add('classes', { id: code, name: nm, course: crs, teacher: p.teacher, sheet: '', claimed: '', ok: '1' }); if (one) db.add('students', { id: newId(), cls: code, name: hv1, pin: pin(), fails: '0', lock: '' });
        folder(find('classes', code)); return { id: code, warn: cap(p.teacher) }; }
      case 'moveClass': { admin(); var mv = find('classes', p.cls); if (!mv || !find('users', p.teacher)) fail('Không tìm thấy lớp hoặc giáo viên.'); var was = mv.teacher; db.set('classes', p.cls, { teacher: p.teacher, ok: '1' }); folder(find('classes', p.cls)); if (was && was !== p.teacher) cap(was); return { warn: cap(p.teacher) }; }
      case 'xoaLop': { admin(); var xl = find('classes', p.cls); if (!xl) fail('Không tìm thấy lớp này.'); db.set('classes', xl.id, { xoa: '1' }); return { name: xl.name, warn: xl.teacher ? cap(xl.teacher) : '' }; }
      case 'khoiPhucLop': { admin(); var kl = daXoa().filter(function (c) { return c.id === p.cls; })[0]; if (!kl) fail('Không tìm thấy lớp đã xóa này.'); if (kl.name.indexOf('1:1 ') !== 0 && db.all('classes').some(function (c) { return c.name.toLowerCase() === kl.name.toLowerCase(); })) fail('Đang có lớp khác tên ' + kl.name + '. Xóa lớp đó trước rồi khôi phục.'); db.set('classes', kl.id, { xoa: '' }); return { name: kl.name, warn: kl.teacher ? cap(kl.teacher) : '' }; }
      /* Thư mục lớp trên Drive: lớp giao tiếp và lớp thiếu nhi làm y như nhau */
      case 'taoThuMuc': { var tu = staff(), tl = myClass(tu, p.cls); if (!tl.teacher || tl.ok !== '1') fail('Lớp chưa có giáo viên hoặc đang chờ quản lý duyệt.'); if (!tl.course || /chưa có tên/.test(tl.name)) fail('Điền tên học viên và trình độ trước.'); folder(tl); if (!coThuMuc(tl)) fail('Chưa tạo được thư mục trên Drive. Thử lại sau ít phút.'); return { docs: docs(tl), warn: cap(tl.teacher) }; }
      case 'ganThuMuc': { admin(); var gl = find('classes', p.cls), gm = /^https:\/\/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([\w-]{20,})/.exec(String(p.url || '').trim()); if (!gl) fail('Không tìm thấy lớp này.'); if (!gm) fail('Dán đúng link thư mục Google Drive, dạng drive.google.com/drive/folders/…'); var gu1 = 'https://drive.google.com/drive/folders/' + gm[1];
        if (db.links().some(function (l) { return l.url.indexOf(gm[1]) >= 0 && LV.indexOf(l.code) >= 0; })) fail('Đây là thư mục giáo trình, không dùng làm thư mục lớp được vì học viên sẽ thấy.'); if (db.links().some(function (l) { return l.url.indexOf(gm[1]) >= 0 && l.code !== lk(gl); })) fail('Thư mục này đang dùng cho lớp khác.');
        if (!db.ganLink(lk(gl), (find('users', gl.teacher) || {}).name || '', gu1)) fail('Trang không mở được thư mục này. Kiểm tra lại link.'); return { docs: docs(gl), warn: gl.teacher ? cap(gl.teacher) : '' }; }
      /* Giáo viên tự nhận lớp. Lớp đã có người dạy thì không nhận đè, vì trong đó có PIN và điểm của học viên. */
      case 'claim': { var cu = staff(), g = codes(clean(p.text, 300)), res = { added: [], mine: [], taken: [], bad: g.bad };
        if (!g.ok.length) fail('Chưa đúng mã lớp. Gõ đúng dạng A0.33. Nhiều lớp thì cách nhau bằng dấu phẩy.');
        g.ok.slice(0, 20).forEach(function (x) { var id = ascii(x.course) + '-' + x.code.split('.')[1]; id = maMoi(id.replace('-', 'N')); var c = db.all('classes').filter(function (y) { return y.name === x.code; })[0];
          if (!c) { db.add('classes', { id: id, name: x.code, course: x.course, teacher: cu.id, sheet: '', claimed: String(now) }); res.added.push(x.code); }
          else if (c.teacher === cu.id) res.mine.push(x.code); else if (c.teacher) res.taken.push(x.code); else { db.set('classes', c.id, { teacher: cu.id, claimed: String(now), ok: '' }); res.added.push(x.code); } });
        if (res.added.length) { res.ok = khop(cu.id); if (res.ok.length) res.warn = cap(cu.id); res.email = cu.email || ''; } return res; }
      case 'claim1': { var c1u = staff(), hv = clean(p.name, 30), lv = LV.indexOf(p.course) < 0 ? '' : p.course, key = ascii(hv); if (!key) fail('Chưa nhập tên học viên.'); if (!lv) fail('Chưa chọn trình độ.');
        if (db.all('classes').some(function (c) { return c.teacher === c1u.id && c.course === lv && c.name.indexOf('1:1 ') === 0 && ascii(c.name.slice(4)) === key; })) fail('Bạn đã nhận học viên này rồi.');
        var id1; do { id1 = ascii(lv) + key.slice(0, 8) + pin().slice(1); } while (maMoi(id1) !== id1);
        db.add('classes', { id: id1, name: '1:1 ' + hv, course: lv, teacher: c1u.id, sheet: '', claimed: String(now) }); db.add('students', { id: newId(), cls: id1, name: hv, pin: pin(), fails: '0', lock: '' }); return { id: id1, name: '1:1 ' + hv }; }
      case 'unclaim': { var uc = myClass(staff(), p.cls); if (!uc.claimed) fail('Lớp này do quản lý giao. Nhắn quản lý để đổi.');
        if (db.all('results').some(function (x) { return x.cls === uc.id; }) || (uc.name.indexOf('1:1 ') !== 0 && db.all('students').some(function (x) { return x.cls === uc.id; }))) fail('Lớp đã có học viên hoặc điểm nên không tự bỏ được. Nhắn quản lý để chuyển lớp.');
        var ut = uc.teacher; db.set('classes', uc.id, { teacher: '', ok: '' }); cap(ut); return {}; }

      /* Nhập giáo viên và lớp từ sheet lịch dạy. Chạy lại nhiều lần được: chỉ thêm phần còn thiếu, không sửa lớp đã có. */
      case 'nhapXem': case 'nhapGV': case 'nhapLop': { var qa = admin(), N = docLich(db.dayRows()), chu = db.chuEmail ? db.chuEmail() : '';
        var tk = function (g) { var U = db.all('users'); return U.filter(function (u) { return u.src === g.email || u.email === g.email; })[0] || (g.email === chu ? qa : null) || U.filter(function (u) { return u.role !== 'admin' && ascii(u.name) === ascii(g.name); })[0]; };
        var co = function (c, uid) { return goc.all('classes').some(function (y) { return y.name.toLowerCase() === c.name.toLowerCase() && (c.kind !== '1:1' || y.teacher === uid || y.src === c.email + '|' + c.name) || y.src === c.email + '|' + c.name; }); };
        var them = db.links().filter(function (l) { return /^(A0|A1|A2|B1)\.\d+$/.test(l.code) && !N.lop.some(function (c) { return c.name === l.code; }); }).map(function (l) { return { name: l.code, kind: 'nhom', course: l.code.slice(0, 2), email: '', gv: l.gv || '' }; });
        if (action === 'nhapXem') return { gv: N.gv.map(function (g) { var u = tk(g); return { email: g.email, name: g.name, user: u ? u.id : '', n: N.lop.filter(function (c) { return c.email === g.email; }).length }; }), lop: N.lop.concat(them).map(function (c) { var g = N.gv.filter(function (x) { return x.email === c.email; })[0], u = g && tk(g); return { name: c.name, kind: c.kind, course: c.course, email: c.email, raw: c.raw || '', xoa: !db.all('classes').some(function (y) { return y.name.toLowerCase() === c.name.toLowerCase() || y.src === c.email + '|' + c.name; }) && co(c, u ? u.id : '-'), gv: c.gv || '', trong: !!c.trong, co: co(c, u ? u.id : '-'), cu: c.kind === '1:1' ? '' : (function () { var y = db.all('classes').filter(function (z) { return z.name.toLowerCase() === c.name.toLowerCase(); })[0], w = y && find('users', y.teacher); return w && (!u || w.id !== u.id) ? w.name : ''; })() }; }) };
        if (action === 'nhapGV') { var made = []; N.gv.filter(function (g) { return !tk(g); }).slice(0, 5).forEach(function (g) { var w = g.name.replace(/\([^)]*\)/g, '').trim().split(' ').slice(-2).map(ascii).join('').toLowerCase().slice(0, 20) || 'gv', un = w, i = 2; if (un.length < 3) un = w = 'gv' + un; while (find('users', un)) un = w + i++; addUser(un, g.name, 'teacher'); var pw = tempPass(); setPass(un, pw, true); db.set('users', un, { src: g.email }); made.push({ user: un, name: g.name, pass: pw }); });
          N.gv.forEach(function (g) { var u = tk(g); if (u && !u.src) db.set('users', u.id, { src: g.email }); }); return { made: made, left: N.gv.filter(function (g) { return !tk(g); }).length }; }
        var khoa = p.khoa || {}, nNew = 0, thieu = 0; N.lop.concat(them).forEach(function (c) { var g = N.gv.filter(function (x) { return x.email === c.email; })[0], u = g && tk(g); if (g && !u) { thieu++; return; } if (co(c, u ? u.id : '-') || nNew >= 40) return;
          var crs = c.kind === 'kid' && KID.indexOf(khoa[c.name]) >= 0 ? khoa[c.name] : c.course, id; if (c.kind === 'nhom') id = maMoi(ascii(c.course) + 'N' + c.name.split('.')[1]); else do { id = (ascii(c.name.replace(/^1:1 /, '')).slice(0, 8) || 'LOP') + pin().slice(1); } while (maMoi(id) !== id);
          db.add('classes', { id: id, name: c.name, course: crs, teacher: u ? u.id : '', sheet: '', claimed: '', ok: u ? '1' : '', src: c.email ? c.email + '|' + c.name : '' }); if (c.kind === '1:1' && !c.trong) db.add('students', { id: newId(), cls: id, name: c.name.slice(4, 34), pin: pin(), fails: '0', lock: '' }); nNew++; });
        var con = N.lop.concat(them).filter(function (c) { var g = N.gv.filter(function (x) { return x.email === c.email; })[0], u = g && tk(g); return !(g && !u) && !co(c, u ? u.id : '-'); }).length;
        if (!con) db.all('users').forEach(function (u) { if (u.email && u.mailok === '1') cap(u.id); }); return { made: nNew, left: con, thieu: thieu }; }
      /* Lớp 1:1 nhập từ sheet còn thiếu tên hoặc trình độ. Giáo viên tự đổi trình độ thì chờ quản lý duyệt lại để mở giáo trình. */
      case 'suaLop': { var su1 = staff(), sc1 = myClass(su1, p.cls), ten1 = clean(p.name, 30), kc1 = LV.indexOf(p.course) < 0 ? '' : p.course; if (sc1.name.indexOf('1:1 ') !== 0) fail('Chỉ sửa được lớp 1:1.'); if (!ten1 || /^chưa có tên/i.test(ten1)) fail('Chưa nhập tên học viên.'); if (!kc1) fail('Chưa chọn trình độ.');
        if (kc1 !== sc1.course && (db.all('attempts').some(function (x) { return x.cls === sc1.id; }) || db.all('results').some(function (x) { return x.cls === sc1.id; }))) fail('Lớp đã có điểm nên không đổi trình độ được. Tạo lớp mới cho trình độ mới.');
        var hv0 = db.all('students').filter(function (x) { return x.cls === sc1.id; })[0]; if (hv0) db.set('students', hv0.id, { name: ten1 }); else db.add('students', { id: newId(), cls: sc1.id, name: ten1, pin: pin(), fails: '0', lock: '' });
        db.set('classes', sc1.id, { name: '1:1 ' + ten1, course: kc1, ok: su1.role === 'admin' || (kc1 === sc1.course && sc1.ok === '1') ? '1' : '' }); return { warn: cap(sc1.teacher) }; }

      /* Lịch rảnh: đọc và ghi thẳng vào Google Sheet của trung tâm. m = 34 khung nửa tiếng từ 6h, mỗi khung là 7 bit T2 đến CN. */
      case 'lich': { var lu = staff(); if (!lu.email) return { email: '' }; return { email: lu.email, mailok: lu.mailok === '1', row: db.lichGet(lu.email) }; }
      case 'noiLich': { var nu = staff(), em = String(p.email || '').trim().toLowerCase(), tel = String(p.phone || '').replace(/\D/g, '').slice(-9);
        if (!/^[^\s@<>=]+@[^\s@<>=]+\.[a-z]{2,}$/.test(em)) fail('Email chưa đúng.'); if (tel.length < 9) fail('Số Zalo chưa đúng.');
        if (db.all('users').some(function (x) { return x.email === em && x.id !== nu.id; })) fail('Email này đang gắn với tài khoản khác. Nhắn Zalo cô Lâm Anh.');
        var old = db.lichGet(em), biet = ds().nguoi.filter(function (x) { return x.email === em; }); if (old || biet.length) guard('users', nu, function () { return (old && tail(old.phone) === tel) || biet.some(function (x) { return tail(x.phone) === tel; }); }, 'Số Zalo không khớp với số bạn đã báo trung tâm. Kiểm tra lại hoặc nhắn Zalo cô Lâm Anh.');
        db.set('users', nu.id, { email: em, mailok: old || biet.length ? '1' : '' }); khop(nu.id); cap(nu.id); return { email: em, row: old || { name: nu.name, phone: '0' + tel, levels: '', form: '', max: '', from: '', note: '', m: [] } }; }
      case 'luuLich': { var su = staff(), L = p.row || {}; if (!su.email) fail('Hãy nhập email và số Zalo trước.');
        var mm = (Array.isArray(L.m) ? L.m : []).slice(0, 34).map(function (x) { return Number(x) & 127; }); if (mm.length !== 34) fail('Lịch chưa đủ khung giờ. Tải lại trang rồi thử lại.');
        var row = { name: clean(L.name, 60), phone: String(L.phone || '').replace(/\D/g, '').slice(0, 11), levels: clean(L.levels, 120), form: clean(L.form, 30), max: clean(L.max, 10), from: /^\d{4}-\d\d-\d\d$/.test(L.from) ? L.from : '', note: clean(L.note, 300) };
        if (!row.name) fail('Chưa nhập họ tên.'); if (row.phone.length < 9) fail('Số Zalo chưa đúng.'); if (!row.levels) fail('Chưa chọn trình độ muốn dạy.'); if (!row.form) fail('Chưa chọn hình thức dạy.');
        row.slots = mm.map(function (x) { return DAY.filter(function (_, i) { return x >> i & 1; }).join(', ') || 'Không rảnh'; }); db.lichSave(su.email, row, now); return { time: now }; }
      case 'lichTong': admin(); return { list: db.lichAll(), url: db.lichUrl ? db.lichUrl() : '' };

      /* ---------- Bài kiểm tra A0 đến B1: máy chủ giữ đáp án và đồng hồ ---------- */
      case 'thi': case 'batDau': case 'nghe': case 'nop': case 'xemBai': {
        var hs = find('students', who('kid').user), hc = hs && find('classes', hs.cls); if (!hc) fail('Không tìm thấy lớp của bạn.');
        var mineA = function (id) { return db.all('attempts').filter(function (x) { return x.student === hs.id && x.quiz === id && x.void !== '1'; }); };
        if (action === 'thi') { var op = db.all('opens').filter(function (o) { return o.cls === hc.id && o.on === '1'; }), meta = db.bankList ? db.bankList() : [];
          return { name: hs.name, folder: tmLop(hc), list: meta.filter(function (z) { return z.lv === hc.course && (op.some(function (o) { return o.quiz === z.id; }) || mineA(z.id).some(function (x) { return x.end; })); }).map(function (z) { var A = mineA(z.id), d = A.filter(function (x) { return x.end; })[0], live = A.filter(function (x) { return !x.end && Number(x.due) > now; })[0];
            return { id: z.id, name: z.name, sub: z.sub, min: z.min, n: z.n, total: z.total, done: d ? { att: d.id, score: Number(d.score), wait: d.wait === '1' } : null, live: !!live, left: d ? 0 : live ? 1 : Math.max(0, 2 - A.length) }; }) }; }
        if (action === 'batDau') { var z1 = db.bank ? db.bank(String(p.id)) : null; if (!z1 || z1.lv !== hc.course) fail('Không tìm thấy bài này.');
          var A1 = mineA(z1.id); if (A1.some(function (x) { return x.end; })) fail('Bạn đã nộp bài này rồi.');
          var at = A1.filter(function (x) { return Number(x.due) > now; })[0];
          if (!at) { if (!db.all('opens').some(function (o) { return o.cls === hc.id && o.quiz === z1.id && o.on === '1'; })) fail('Giáo viên chưa mở bài này.');
            if (A1.length >= 2) fail('Bạn đã dùng hết lượt làm lại. Nhắn giáo viên để được mở thêm.');
            at = { id: newId(), student: hs.id, cls: hs.cls, quiz: z1.id, start: String(now), due: String(now + z1.min * MIN), end: '', plays: '', answers: '', marks: '', score: '', total: String(z1.total), wait: '', void: '', auto: '' }; db.add('attempts', at); }
          return { att: at.id, again: A1.length > 0 && at.start === String(now), left: Number(at.due) - now, plays: at.plays, quiz: { id: z1.id, name: z1.name, sub: z1.sub, min: z1.min, total: z1.total, s: z1.s.map(function (x) { return { h: x.h, d: x.d || '', r: x.r || '', v: x.v || '', q: x.q.map(function (q) { return { t: q.t, q: q.q, o: q.o, p: q.p, d: q.d || '' }; }) }; }) } }; }
        var a2 = find('attempts', String(p.att)); if (!a2 || a2.student !== hs.id) fail('Không tìm thấy bài làm.');
        var z2 = db.bank(a2.quiz), Q2 = qs(z2), view = function (x) { var an = JSON.parse(x.answers || '[]'), mk = x.marks.split(',').map(Number);
          return { name: z2.name, score: Number(x.score), total: Number(x.total), wait: x.wait === '1', auto: x.auto === '1', q: Q2.map(function (q, i) { return { q: q.q, p: q.p, got: mk[i], me: q.t === 'mc' ? (q.o[an[i]] || '') : an[i] || '', ok: q.t === 'mc' ? q.o[q.k] : q.t === 'tx' ? q.a[0] : '' }; }) }; };
        if (action === 'nghe') { if (a2.end || Number(a2.due) + LATE < now) fail('Bài đã kết thúc.'); var pl = a2.plays ? a2.plays.split(',').map(Number) : [], ix = Number(p.sec) | 0; if (ix < 0 || ix > 9) fail('Yêu cầu không hợp lệ.'); while (pl.length <= ix) pl.push(0); if (pl[ix] >= 2) fail('Bạn đã nghe đủ 2 lần.'); pl[ix]++; db.set('attempts', a2.id, { plays: pl.join(',') }); return { plays: pl.join(',') }; }
        if (action === 'xemBai') { if (!a2.end) fail('Bài chưa nộp.'); return view(a2); }
        if (a2.end) return view(a2);
        if (now > Number(a2.due) + LATE) fail('Hết giờ mà bài chưa tới máy chủ. ' + (mineA(a2.quiz).length < 2 ? 'Bạn được làm lại 1 lần.' : 'Nhắn giáo viên để được mở lại.'));
        var an2 = Q2.map(function (q, i) { var v = (p.answers || [])[i]; return q.t === 'mc' ? (v === 0 || Number(v) ? Number(v) | 0 : '') : String(v == null ? '' : v).slice(0, q.t === 'es' ? 4000 : 300); }), mk2 = Q2.map(function (q, i) { return mark(q, an2[i]); }), es = mk2.indexOf(-1) >= 0, sc2 = mk2.reduce(function (x, y) { return x + Math.max(0, y); }, 0);
        var pt = { end: String(now), answers: JSON.stringify(an2), marks: mk2.join(','), score: String(sc2), wait: es ? '1' : '', auto: p.auto ? '1' : '' }; db.set('attempts', a2.id, pt); for (var pk in pt) a2[pk] = pt[pk];
        if (!es && db.onResult) db.onResult(hs, hc, { time: String(now), unit: z2.id + ' ' + z2.name, score: a2.score, total: a2.total, parts: '', missed: '', first: '1' }); return view(a2); }

      case 'lopThi': { var tc = myClass(staff(), p.cls); return { cls: { id: tc.id, name: tc.name, course: tc.course }, quizzes: (db.bankList ? db.bankList() : []).filter(function (z) { return z.lv === tc.course; }), opens: db.all('opens').filter(function (o) { return o.cls === tc.id && o.on === '1'; }).map(function (o) { return o.quiz; }),
        students: db.all('students').filter(function (x) { return x.cls === tc.id; }).map(function (x) { return { id: x.id, name: x.name, pin: x.pin }; }),
        att: db.all('attempts').filter(function (x) { return x.cls === tc.id && x.void !== '1'; }).map(function (x) { return { id: x.id, student: x.student, quiz: x.quiz, start: Number(x.start), due: Number(x.due), end: Number(x.end || 0), score: Number(x.score || 0), total: Number(x.total), wait: x.wait === '1', auto: x.auto === '1', marks: x.marks ? x.marks.split(',').map(Number) : [] }; }) }; }
      case 'moBai': { var oc = myClass(staff(), p.cls), oq = String(p.quiz); if (!db.bankList().some(function (z) { return z.id === oq && z.lv === oc.course; })) fail('Không tìm thấy bài này.'); var od = oc.id + '|' + oq; if (find('opens', od)) db.set('opens', od, { on: p.on ? '1' : '' }); else db.add('opens', { id: od, cls: oc.id, quiz: oq, on: p.on ? '1' : '' }); return {}; }
      case 'loiGiai': { var kc = myClass(staff(), p.cls), kz = db.bank ? db.bank(String(p.quiz)) : null, kn = 0; if (!kz || kz.lv !== kc.course) fail('Không tìm thấy bài này.');
        return { id: kz.id, name: kz.name, s: kz.s.map(function (x) { return { h: x.h, q: x.q.map(function (q) { return { n: ++kn, t: q.t, q: q.q, ok: q.t === 'mc' ? q.o[q.k] : q.t === 'tx' ? q.a.slice(0, 2).join(' / ') : '', g: q.g || '' }; }) }; }) }; }
      case 'baiLam': case 'chamViet': case 'moLai': { var a3 = find('attempts', String(p.att)); if (!a3) fail('Không tìm thấy bài làm.'); var c4 = myClass(staff(), a3.cls);
        if (action === 'moLai') { db.all('attempts').forEach(function (x) { if (x.student === a3.student && x.quiz === a3.quiz && x.void !== '1') db.set('attempts', x.id, { void: '1' }); }); return {}; }
        if (!a3.end) fail('Học viên chưa nộp bài.'); var z3 = db.bank(a3.quiz), Q3 = qs(z3), m3 = a3.marks.split(',').map(Number), e3 = Q3.map(function (q) { return q.t; }).indexOf('es');
        if (action === 'chamViet') { var v3 = Number(p.score); if (e3 < 0) fail('Bài này không có phần viết.'); if (!(v3 >= 0 && v3 <= Q3[e3].p) || v3 * 2 % 1) fail('Điểm viết từ 0 đến ' + Q3[e3].p + ', lẻ 0,5 được.'); m3[e3] = v3; a3.score = String(m3.reduce(function (x, y) { return x + Math.max(0, y); }, 0)); db.set('attempts', a3.id, { marks: m3.join(','), score: a3.score, wait: '' });
          if (db.onResult) db.onResult(find('students', a3.student), c4, { time: String(now), unit: z3.id + ' ' + z3.name, score: a3.score, total: a3.total, parts: 'Viết ' + v3 + '/' + Q3[e3].p, missed: '', first: '1' }); }
        var n3 = JSON.parse(a3.answers); return { att: a3.id, name: z3.name, score: Number(a3.score), total: Number(a3.total), wait: action === 'chamViet' ? false : a3.wait === '1', auto: a3.auto === '1', q: Q3.map(function (q, i) { return { t: q.t, q: q.q, p: q.p, got: m3[i], me: q.t === 'mc' ? (q.o[n3[i]] || '') : n3[i] || '', ok: q.t === 'mc' ? q.o[q.k] : q.t === 'tx' ? q.a.slice(0, 2).join(' / ') : '', g: q.g || '' }; }) }; }

      case 'addStudents': { var c1 = myClass(staff(), p.cls), have = db.all('students').filter(function (x) { return x.cls === c1.id; }).map(function (x) { return x.name.toLowerCase(); }), add = 0;
        (p.names || []).slice(0, 40).forEach(function (n) { n = clean(n, 30); if (n && have.indexOf(n.toLowerCase()) < 0) { have.push(n.toLowerCase()); add++; db.add('students', { id: newId(), cls: c1.id, name: n, pin: pin(), fails: '0', lock: '' }); } });
        if (!add) fail('Chưa có tên mới nào được thêm.'); return { added: add }; }
      case 'resetPin': { var st = find('students', p.student); if (!st) fail('Không tìm thấy học sinh.'); myClass(staff(), st.cls); var np2 = pin(); db.set('students', st.id, { pin: np2, fails: '0', lock: '' }); return { pin: np2 }; }
      case 'results': { var c2 = myClass(staff(), p.cls); return { cls: { id: c2.id, name: c2.name, course: c2.course },
        students: db.all('students').filter(function (x) { return x.cls === c2.id; }).map(function (x) { return { id: x.id, name: x.name, pin: x.pin }; }),
        results: db.all('results').filter(function (x) { return x.cls === c2.id; }).map(function (x) { return { time: Number(x.time), student: x.student, unit: x.unit, score: Number(x.score), total: Number(x.total), parts: x.parts, missed: x.missed ? x.missed.split(', ') : [], first: x.first === '1' }; }) }; }

      case 'classNames': { var c3 = find('classes', String(p.cls || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase()) || db.all('classes').filter(function (c) { return c.name.toLowerCase() === String(p.cls || '').trim().toLowerCase(); })[0]; if (!c3) fail('Không tìm thấy mã lớp. Kiểm tra lại hoặc hỏi giáo viên nhé.');
        return { cls: c3.id, name: c3.name, course: c3.course, students: db.all('students').filter(function (x) { return x.cls === c3.id; }).map(function (x) { return { id: x.id, name: x.name }; }) }; }
      case 'kidLogin': { var k = find('students', p.student), kl1 = k && find('classes', k.cls); if (!kl1) fail('Không tìm thấy tên này.');
        guard('students', k, function () { return k.pin === String(p.pin || ''); }, 'Mã PIN chưa đúng. Con thử lại nhé.'); return { token: session(k.id, 'kid', 6), name: k.name, folder: tmLop(kl1) }; }
      case 'submit': { var ks = find('students', who('kid').user); if (!ks || !find('classes', ks.cls)) fail('Không tìm thấy lớp của bạn.'); var sc = Math.round(Number(p.score)), to = Math.round(Number(p.total));
        if (!/^\d-\d{1,2}$/.test(p.unit) || !(to > 0 && to <= 50) || !(sc >= 0 && sc <= to)) fail('Kết quả không hợp lệ.');
        var first = !db.all('results').some(function (x) { return x.student === ks.id && x.unit === p.unit; });
        var row = { id: newId(), time: String(now), cls: ks.cls, student: ks.id, unit: p.unit, score: String(sc), total: String(to), parts: clean(p.parts, 40), missed: clean((p.missed || []).slice(0, 20).join(', '), 300), first: first ? '1' : '' };
        db.add('results', row); if (db.onResult) db.onResult(ks, find('classes', ks.cls), row); return { first: first }; }
    }
    fail('Yêu cầu không hợp lệ.');
  }
  return { handle: handle, sha256: sha256, codes: codes, canon: canon, mark: mark, docLich: docLich };
})();
if (typeof module !== 'undefined') module.exports = CORE;

/* ---------- Phần dành cho Google Apps Script ---------- */
var COLS = { users: ['id', 'name', 'role', 'salt', 'hash', 'temp', 'active', 'fails', 'lock', 'email', 'mailok', 'src'], sessions: ['id', 'user', 'kind', 'exp'],
  classes: ['id', 'name', 'course', 'teacher', 'sheet', 'claimed', 'ok', 'src', 'xoa'], students: ['id', 'cls', 'name', 'pin', 'fails', 'lock'],
  results: ['id', 'time', 'cls', 'student', 'unit', 'score', 'total', 'parts', 'missed', 'first'],
  grants: ['id', 'user', 'email', 'url', 'role', 'on'],
  opens: ['id', 'cls', 'quiz', 'on'], attempts: ['id', 'student', 'cls', 'quiz', 'start', 'due', 'end', 'plays', 'answers', 'marks', 'score', 'total', 'wait', 'void', 'auto'] };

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

/* Sheet lịch rảnh trung tâm đang dùng. Chỉ ghi vào tab trả lời biểu mẫu, các tab khác tự tính bằng công thức. */
/* Mã các sheet riêng nằm trong Project Settings, Script Properties: sheetLich, sheetLink, sheetQuiz, sheetGiaoAn, sheetDay, thuMucLop. Không ghi vào code vì kho code công khai. */
function prop_(k) { var v = PropertiesService.getScriptProperties().getProperty(k); if (!v) throw new Error('Thiếu Script Property ' + k); return v; }
var LICH_FORM = 'Câu trả lời biểu mẫu 1', LICH_DS = 'Danh sách giáo viên', LICH_MAX = 70;
function lichRows_() { return SpreadsheetApp.openById(prop_('sheetLich')).getSheetByName(LICH_DS).getRange(2, 1, 60, 49).getDisplayValues().filter(function (r) { return r[3]; }); }
function lichRow_(r) { return { name: r[1], phone: r[2], levels: r[4], form: r[5], from: r[6].replace(/^(\d\d?)\/(\d\d?)\/(\d{4}).*$/, function (_, d, m, y) { return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2); }), note: r[7],
  m: r.slice(15, 49).map(function (t) { return ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].reduce(function (a, d, i) { return a | (t.indexOf(d) >= 0 ? 1 << i : 0); }, 0); }) }; }
/* Dòng mới nhất của một email trong tab trả lời, -1 là chưa có */
function lichFind_(vals, col, email) { for (var i = vals.length - 1; i > 0; i--) if (String(vals[i][col]).trim().toLowerCase() === email) return i + 1; return -1; }
function lichCols_(head) { var c = {}, at = function (k, re) { c[k] = head.findIndex(function (h) { return re.test(h); }); if (c[k] < 0) throw new Error('Sheet lịch thiếu cột ' + k); };
  at('name', /Họ và tên/); at('phone', /Số điện thoại/); at('email', /Email/); at('levels', /Trình độ/); at('form', /Hình thức/); at('max', /Số buổi tối đa/); at('from', /nhận lớp mới từ/); at('note', /Ghi chú/);
  c.slots = []; for (var i = 0; i < 34; i++) { var s = 360 + i * 30, k = head.findIndex(function (h) { var x = /^7\. .*\[(\d+)h(\d*)\s*-\s*(\d+)h(\d*)\]$/.exec(h); return x && x[1] * 60 + Number(x[2]) === s && x[3] * 60 + Number(x[4]) === s + 30; }); if (k < 0) throw new Error('Sheet lịch thiếu khung giờ ' + s); c.slots.push(k); }
  return c; }

/** Chạy một lần sau khi thêm quyền Drive: Google sẽ hỏi, bấm Cho phép. Hàm này chỉ đọc. */
function xinQuyenDrive() { var P = JSON.parse(prop_('thuMucLop')); Object.keys(P).forEach(function (k) { Logger.log(k + ': ' + DriveApp.getFolderById(P[k]).getName()); }); }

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
    guides: function () { return SpreadsheetApp.openById(prop_('sheetGiaoAn')).getSheets()[0].getDataRange().getDisplayValues().slice(1).map(function (r) { return { id: r[0], name: r[1], book: r[2], n: r[3], data: r[4] }; }); },
    /* Link tài liệu theo mã lớp và trình độ, nằm trong một Google Sheet riêng. Nhớ tạm 5 phút cho nhanh. */
    links: function () { if (mem.links) return mem.links; var ca = CacheService.getScriptCache(), hit = ca.get('links2'); if (hit) return mem.links = JSON.parse(hit);
      try { mem.links = SpreadsheetApp.openById(prop_('sheetLink')).getSheets()[0].getDataRange().getDisplayValues().slice(1).filter(function (r) { return r[0] && r[2]; }).map(function (r) { return { code: r[0].trim(), gv: r[1].trim(), url: r[2].trim() }; }); ca.put('links2', JSON.stringify(mem.links), 300); } catch (err) { console.error(err); mem.links = []; }
      return mem.links; },
    /* Đề và đáp án A0 đến B1 nằm trong một Google Sheet riêng (cột: mã, trình độ, tên, ghi chú, phút, số câu, tổng điểm, đề). Đáp án không bao giờ gửi ra trang khi học viên chưa nộp. */
    bankList: function () { if (mem.bankL) return mem.bankL; var ca = CacheService.getScriptCache(), hit = ca.get('bankL'); if (hit) return mem.bankL = JSON.parse(hit); var s = SpreadsheetApp.openById(prop_('sheetQuiz')).getSheets()[0];
      mem.bankL = s.getRange(2, 1, s.getLastRow() - 1, 7).getDisplayValues().filter(function (r) { return r[0]; }).map(function (r) { return { id: r[0], lv: r[1], name: r[2], sub: r[3], min: Number(r[4]), n: Number(r[5]), total: Number(r[6]) }; }); ca.put('bankL', JSON.stringify(mem.bankL), 300); return mem.bankL; },
    bank: function (id) { var L = db.bankList(), i = L.map(function (z) { return z.id; }).indexOf(id); if (i < 0) return null; var ca = CacheService.getScriptCache(), t = ca.get('q' + id); if (!t) { var v = SpreadsheetApp.openById(prop_('sheetQuiz')).getSheets()[0].getRange(i + 2, 1, 1, 8).getDisplayValues()[0]; if (v[0] !== id) throw new Error('Sheet đề lệch dòng ' + id); t = v[7]; ca.put('q' + id, t, 300); }
      var z = L[i], o = { s: JSON.parse(t) }; for (var k in z) o[k] = z[k]; return o; },
    lichUrl: function () { return 'https://docs.google.com/spreadsheets/d/' + prop_('sheetLich') + '/edit?gid=2001#gid=2001'; },
    /* Thêm hoặc gỡ một email trên thư mục Drive. Trả về 'moi' nếu vừa thêm, 'co' nếu người đó đã có quyền từ trước (không ghi lại, để sau này không gỡ nhầm). */
    capQuyen: function (url, email, role, on) { try { var f = DriveApp.getFolderById(url.split('/folders/')[1].split(/[?#]/)[0]);
        if (!on) { role === 'sua' ? f.removeEditor(email) : f.removeViewer(email); return 'go'; }
        var co = f.getEditors().concat(role === 'xem' ? f.getViewers() : []).some(function (u) { return u.getEmail().toLowerCase() === email; }) || f.getOwner().getEmail().toLowerCase() === email; if (co) return 'co';
        role === 'sua' ? f.addEditor(email) : f.addViewer(email); return 'moi'; } catch (err) { console.error(err); return ''; } },
    /* Lớp mới: tạo thư mục cạnh các lớp cũ, mở cho ai có link xem (học viên cần vào), rồi ghi vào sheet link */
    taoThuMuc: function (c, ma, gv) { try { var P = JSON.parse(prop_('thuMucLop')), key = c.name.indexOf('1:1 ') === 0 ? '1:1' : c.course.split(' ')[0], f = DriveApp.getFolderById(P[key] || P.khac).createFolder(c.name + (gv ? '. ' + gv : ''));
        f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); var s = SpreadsheetApp.openById(prop_('sheetLink')).getSheets()[0], n = s.getLastRow() + 1; s.getRange(n, 1, 1, 3).setNumberFormat('@').setValues([[ma, gv, f.getUrl()]]);
        db.links().push({ code: ma, url: f.getUrl() }); CacheService.getScriptCache().remove('links2'); } catch (err) { console.error(err); } },
    /* Gắn thư mục có sẵn cho một lớp. Chỉ ghi link, không đổi quyền chia sẻ của thư mục. */
    ganLink: function (ma, gv, url) { try { DriveApp.getFolderById(url.split('/folders/')[1]).getName(); var s = SpreadsheetApp.openById(prop_('sheetLink')).getSheets()[0], v = s.getDataRange().getDisplayValues(), i = v.map(function (r) { return r[0].trim(); }).lastIndexOf(ma), n = i > 0 ? i + 1 : v.length + 1;
        s.getRange(n, 1, 1, 3).setNumberFormat('@').setValues([[ma, gv, url]]); mem.links = db.links().filter(function (l) { return l.code !== ma; }).concat([{ code: ma, gv: gv, url: url }]); CacheService.getScriptCache().remove('links2'); return true; } catch (err) { console.error(err); return false; } },
    /* Sheet "Lịch dạy giáo viên", tab "Lịch dạy chi tiết": B tên, C lớp, I Gmail, J Zalo. Tên giáo viên chỉ ghi ở dòng đầu của mỗi người. */
    dayRows: function () { var s = SpreadsheetApp.openById(prop_('sheetDay')).getSheetByName('Lịch dạy chi tiết'); return s.getRange(8, 2, Math.max(1, s.getLastRow() - 7), 9).getDisplayValues(); },
    dsLop: function () { if (mem.ds) return mem.ds; var ca = CacheService.getScriptCache(), hit = ca.get('ds2'); if (hit) return mem.ds = JSON.parse(hit); mem.ds = { lop: [], nguoi: [] };
      try { var D = CORE.docLich(db.dayRows()), ten = {}; D.gv.forEach(function (x) { ten[x.email] = x.name; mem.ds.nguoi.push(x); }); mem.ds.lop = D.lop.filter(function (c) { return c.kind !== '1:1'; }).map(function (c) { return { code: c.name, email: c.email, name: ten[c.email] }; }); ca.put('ds2', JSON.stringify(mem.ds), 300); } catch (err) { console.error(err); }
      return mem.ds; },
    chuEmail: function () { try { return DriveApp.getRootFolder().getOwner().getEmail().toLowerCase(); } catch (err) { return ''; } },
    tuDuyet: function () { return PropertiesService.getScriptProperties().getProperty('tuDuyet') === '1'; },
    lichAll: function () { return lichRows_().map(lichRow_); },
    lichGet: function (email) { var r = lichRows_().filter(function (x) { return x[3].trim().toLowerCase() === email; })[0]; if (!r) return null; var o = lichRow_(r), v = SpreadsheetApp.openById(prop_('sheetLich')).getSheetByName(LICH_FORM).getDataRange().getDisplayValues(), c = lichCols_(v[0]), i = lichFind_(v, c.email, email); o.max = i > 0 ? v[i - 1][c.max] : ''; return o; },
    lichSave: function (email, o, now) { var s = SpreadsheetApp.openById(prop_('sheetLich')).getSheetByName(LICH_FORM), v = s.getDataRange().getValues(), c = lichCols_(v[0].map(String)), i = lichFind_(v, c.email, email);
      if (i < 0) { i = v.length; while (i > 1 && !String(v[i - 1][c.email]).trim() && !String(v[i - 1][c.name]).trim()) i--; i++; if (i > LICH_MAX) { var e = new Error('Sheet lịch đã đầy. Nhắn Zalo cô Lâm Anh.'); e.user = true; throw e; } }
      var put = function (col, x, text) { var g = s.getRange(i, col + 1); if (text) g.setNumberFormat('@'); g.setValue(x); };
      put(0, new Date(now)); put(c.name, o.name); put(c.phone, o.phone, true); put(c.email, email); put(c.levels, o.levels); put(c.form, o.form); put(c.max, o.max); put(c.note, o.note);
      if (o.from) { var d = o.from.split('-').map(Number); put(c.from, new Date(d[0], d[1] - 1, d[2])); }
      /* Ghi từng dải cột liền nhau cho nhanh */
      var cells = o.slots.map(function (t, k) { return [c.slots[k], t]; }).sort(function (a, b) { return a[0] - b[0]; }), run = [];
      cells.forEach(function (x, k) { run.push(x[1]); if (!cells[k + 1] || cells[k + 1][0] !== x[0] + 1) { s.getRange(i, x[0] + 2 - run.length, 1, run.length).setValues([run]); run = []; } });
      SpreadsheetApp.flush(); },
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
