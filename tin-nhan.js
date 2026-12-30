/* Tin nhắn Zalo soạn sẵn cho giáo viên gửi ba mẹ. Muốn đổi lời văn thì sửa ở đây. */
/* Nghĩa và gợi ý cho từng từ, mẫu câu hay sai. Thêm quiz mới thì thêm dòng ở đây; thiếu thì tin chỉ hiện từ đó. */
const NGHIA = {
  grapes: 'quả nho', burger: 'bánh burger', apple: 'quả táo', egg: 'quả trứng', juice: 'nước ép', salad: 'món salad', cake: 'bánh ngọt', cheese: 'phô mai',
  "There's": 'có một thứ. Ví dụ: There\'s a burger.', 'There are': 'có từ hai thứ trở lên. Ví dụ: There are green apples.', 'How many': 'hỏi có bao nhiêu. Ví dụ: How many grapes are there?',
  'some juice': 'một ít nước ép, không nói "a juices"', 'a cake': 'một cái bánh, dùng "a", không dùng "an"', 'Yes, please': 'đồng ý lịch sự khi được mời "Would you like...?"' };
const PHAN = [
  { i: '🎧', t: 'Nghe', gioi: 'nghe và nhận ra từ rất tốt', viec: 'Mở lại quiz, cho con nghe từng từ, nhắc lại to rồi nói nghĩa. Mỗi từ 3 lần.' },
  { i: '🔤', t: 'Từ vựng', gioi: 'nhớ từ và mặt chữ rất chắc', viec: 'Nhìn hình hoặc đồ vật thật, con nói to từ tiếng Anh, rồi chép lại mỗi từ cần ôn 3 lần.' },
  { i: '💬', t: 'Câu và đọc hiểu', gioi: 'dùng đúng mẫu câu của bài', viec: 'Con đọc to lại câu cần ôn, rồi tự nói 2 câu theo mẫu đó. Con nói sai thì ba mẹ đọc lại câu đúng cho con nhắc theo.' }];
const TIN = (() => {
  const link = (c, k) => `${location.origin + location.pathname}?lop=${c.id}${k && !QUIZ[k].cu ? '&bai=' + k : ''}#quiz`, ngay = t => new Date(t).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const muc = r => r >= 1 ? '✅ nắm chắc' : r >= .5 ? '🟡 gần chắc' : '🔴 cần ôn kỹ';
  const chung = r => r >= .9 ? '🏆 Con nắm bài rất chắc' : r >= .7 ? '👍 Con nắm bài khá tốt, còn vài chỗ cần ôn' : r >= .5 ? '🌱 Con hiểu được một phần, cần ôn thêm ở nhà' : '🤝 Bài này còn khó với con, giáo viên sẽ ôn lại cùng con';
  const nghia = (w, u) => { const v = (NGHIA_TU[String(u)[0]] || {})[w] || NGHIA[w]; return v ? ': ' + v : ''; };
  /* Tin riêng, có PIN */
  const rieng = (s, c) => `Chào ba mẹ ${s.name},\nGiáo viên gửi mã làm quiz tiếng Anh của con, lớp ${c.name}.\n\n🔑 MÃ PIN CỦA CON: ${s.pin}\n📌 Mã này rất quan trọng và dùng được mãi cho mọi quiz. Ba mẹ GHIM tin này lại nhé: giữ ngón tay vào tin nhắn, chọn "Ghim". Lần sau chỉ cần mở tin ghim là vào được.\n\n📱 Cách vào làm quiz:\n1. Bấm link: ${link(c)}\n2. Mã lớp ${c.id} đã điền sẵn, bấm "Vào lớp"\n3. Bấm vào tên con: ${s.name}\n4. Nhập mã PIN: ${s.pin}\n5. Chọn bài và làm\n\n🔒 Mã PIN là của riêng con. Ba mẹ đừng gửi vào nhóm lớp, vì bạn khác có mã sẽ vào làm thay và điểm của con bị sai.\n🎯 Điểm lần đầu là điểm chính, ba mẹ để con tự làm nhé. Làm xong con có thể làm lại nhiều lần để luyện thêm.\n🔊 Nhớ bật loa vì có câu nghe.`;
  /* Tin nhóm, không có PIN */
  const nhom = (c, bai, k) => `📣 Lớp ${c.name} có quiz tiếng Anh${bai ? ': ' + bai : ''}\n\n1. Bấm link: ${link(c, k)}\n2. Bấm "Vào lớp", rồi bấm tên con\n3. Nhập mã PIN riêng của con\n4. Bấm "Làm bài hôm nay", chỉ 6 câu, khoảng 3 phút\n\n🔑 Mã PIN nằm trong tin nhắn riêng giáo viên đã gửi từng nhà (tin đã ghim). Chưa thấy mã, ba mẹ nhắn riêng cho giáo viên.\n🔒 Ba mẹ không gửi mã PIN lên nhóm, để các bạn không vào nhầm tên nhau.\n🎯 Điểm lần đầu là điểm chính, để con tự làm nhé!`;
  const nhac = (s, c, bai, k) => `Chào ba mẹ ${s.name},\n⏰ Con chưa làm quiz: ${bai}\n\n1. Bấm link: ${link(c, k)}\n2. Bấm "Vào lớp", rồi bấm tên con\n3. Nhập mã PIN của con (trong tin đã ghim)\n4. Bấm "Làm bài hôm nay", chỉ 6 câu\n\nBa mẹ nhắc con làm trong hôm nay nhé, để giáo viên biết con cần ôn gì.`;
  /* Báo điểm. x: {s, f: lần đầu, n: số lượt, best}, truoc: kết quả bài trước (nếu có) */
  const diem = (x, c, bai, truoc) => { const f = x.f, r = f.score / f.total, P = (f.parts || '').split(' · ').map(v => v.split('/').map(Number)).filter(v => v[1] > 0), co = P.length === 3, ti = P.map(([a, b]) => a / b);
    const tot = co ? PHAN.filter((_, i) => ti[i] >= 1) : [], yeu = co ? PHAN.map((p, i) => [p, ti[i]]).filter(v => v[1] < 1).sort((a, b) => a[1] - b[1]).slice(0, 2).map(v => v[0]) : [];
    const d = [`🌟 HẢI MY ENGLISH: KẾT QUẢ QUIZ`, `🧒 Học sinh: ${x.s.name}, lớp ${c.name}`, `📅 Ngày làm: ${ngay(f.time)}`, `📘 Bài: ${bai}`, '', `🎯 ĐIỂM CHÍNH: ${f.score}/${f.total}`, chung(r)];
    if (x.n > 1) d.push(`🔁 Con đã luyện thêm ${x.n - 1} lần, điểm cao nhất ${x.best}/${f.total}${x.best > f.score ? ', có tiến bộ!' : ''}`);
    if (truoc) { const k = r - truoc.score / truoc.total; d.push(`${k > .001 ? '📈' : k < -.001 ? '📉' : '➡️'} Bài trước: ${truoc.score}/${truoc.total}${k > .001 ? ', lần này con làm tốt hơn' : k < -.001 ? ', lần này thấp hơn' : ', con giữ vững'}`); }
    if (co) d.push('', '📊 TỪNG PHẦN', ...PHAN.map((p, i) => `${p.i} ${p.t}: ${P[i][0]}/${P[i][1]} ${muc(ti[i])}`));
    if (tot.length) d.push('', '💪 CON LÀM TỐT', ...tot.map(p => `• Con ${p.gioi}`));
    if (f.missed.length) d.push('', '✏️ CON CẦN ÔN', ...f.missed.map(w => `• ${w}${nghia(w, f.unit)}`));
    d.push('', '🏠 TỐI NAY Ở NHÀ (5 phút)', ...(yeu.length ? yeu.map(p => '• ' + p.viec) : f.missed.length ? ['• Con đọc to và chép lại các từ cần ôn, mỗi từ 3 lần.'] : ['• Con kể cho ba mẹ nghe 3 câu tiếng Anh về bài hôm nay.']), `• ${f.missed.length ? 'Làm lại quiz' : 'Luyện lại cho nhớ lâu'}: ${link(c, f.unit)}`, '  (dùng mã PIN trong tin đã ghim)', '', 'Cảm ơn ba mẹ đã đồng hành cùng con! ❤️');
    return d.join('\n'); };
  /* Chèn hoặc thay lời nhắn riêng, giữ nguyên phần giáo viên đã sửa tay */
  const loi = (t, v) => { t = t.replace(/\n✍️ GIÁO VIÊN NHẮN: .*\n/, '\n'); v = v.trim().replace(/\s*\n\s*/g, ' '); return v ? t.replace(/\nCảm ơn ba mẹ/, () => `\n✍️ GIÁO VIÊN NHẮN: ${v}\n\nCảm ơn ba mẹ`).replace(/\n\n\n+/g, '\n\n') : t.replace(/\n\n\n+/g, '\n\n'); };
  return { rieng, nhom, nhac, diem, loi };
})();
