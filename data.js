/* Khóa học (độ tuổi, số buổi theo giáo trình) và câu hỏi quiz. */
const COURSES = ['Pre-Starters', 'Starters', 'Movers 3A', 'Movers 3B', 'Flyers 4A', 'Flyers 4B'];
const PATH = [['Pre-Starters', '48 buổi, bắt đầu từ số 0', 6, 7], ['Starters', '56 buổi', 7, 8], ['Movers', '2 kỳ, 94 buổi', 7, 10], ['Flyers', '2 kỳ, 78 buổi', 9, 12], ['KET / PET', 'Sau Flyers', 10, 12]];
/* p: 0 nghe, 1 từ vựng, 2 câu đúng. t: hear chọn ảnh, pick chọn từ, tap chạm ảnh, spell xếp chữ, line chọn câu.
   say: file đọc đề, ok: file đọc đáp án, w: từ để ôn lại. */
const QUIZ = {
 '0-2': { name: 'Unit 3: Food Shopping', img: 'grapes', qs: [
  { p: 0, t: 'hear', w: 'grapes', say: 'h-grapes', ok: 'grapes', o: ['apple', 'grapes', 'burger'], a: 'grapes' },
  { p: 0, t: 'hear', w: 'burger', say: 'h-burger', ok: 'burger', o: ['burger', 'egg', 'grapes'], a: 'burger' },
  { p: 0, t: 'hear', w: 'apple', say: 'h-apple', ok: 'apple', o: ['egg', 'burger', 'apple'], a: 'apple' },
  { p: 1, t: 'pick', w: 'apple', q: 'Đây là quả gì?', img: 'apple', ok: 'apple', o: ['carrot', 'apple', 'banana'], a: 'apple' },
  { p: 1, t: 'tap', w: 'egg', q: 'Chạm vào trứng trên đĩa', img: 'egg', say: 't-egg', ok: 'egg', zone: [[24, 44, 13], [44, 52, 15]] },
  { p: 1, t: 'pick', w: 'burger', q: 'Món này là gì?', img: 'burger', ok: 'burger', o: ['burger', 'rice', 'egg'], a: 'burger' },
  { p: 1, t: 'spell', w: 'grapes', q: 'Xếp chữ thành tên quả này', img: 'grapes', ok: 'grapes', a: 'GRAPES', mix: 'PAGSER' },
  { p: 2, t: 'line', w: "There's", q: 'Chọn câu đúng', img: 'burger', ok: 's-aburger', o: ["There's a burger.", 'There are a burger.'], a: "There's a burger." },
  { p: 2, t: 'line', w: 'There are', q: 'Chọn câu đúng', img: 'apple', ok: 's-apples', o: ["There's green apples.", 'There are green apples.'], a: 'There are green apples.' },
  { p: 2, t: 'line', w: 'How many', q: 'How many grapes are there?', img: 'grapes', ok: 's-alot', o: ['A lot.', 'One.'], a: 'A lot.' } ] },
 '1-3': { name: 'Unit 4: Food with friends', img: 'cake', qs: [
  { p: 0, t: 'hear', w: 'juice', say: 'h-juice', ok: 'juice', o: ['cake', 'juice', 'cheese'], a: 'juice' },
  { p: 0, t: 'hear', w: 'salad', say: 'h-salad', ok: 'salad', o: ['salad', 'cheese', 'juice'], a: 'salad' },
  { p: 0, t: 'hear', w: 'cake', say: 'h-cake', ok: 'cake', o: ['cheese', 'salad', 'cake'], a: 'cake' },
  { p: 1, t: 'pick', w: 'cheese', q: 'Món này là gì?', img: 'cheese', ok: 'cheese', o: ['bread', 'cheese', 'cake'], a: 'cheese' },
  { p: 1, t: 'spell', w: 'juice', q: 'Xếp chữ thành tên đồ uống này', img: 'juice', ok: 'juice', a: 'JUICE', mix: 'CEJIU' },
  { p: 1, t: 'pick', w: 'salad', q: 'Món này là gì?', img: 'salad', ok: 'salad', o: ['salad', 'juice', 'meatballs'], a: 'salad' },
  { p: 1, t: 'pick', w: 'cake', q: 'Món này là gì?', img: 'cake', ok: 'cake', o: ['cheese', 'bread', 'cake'], a: 'cake' },
  { p: 2, t: 'line', w: 'some juice', q: 'Chọn cụm từ đúng', img: 'juice', ok: 's-somejuice', o: ['a juices', 'some juice'], a: 'some juice' },
  { p: 2, t: 'line', w: 'a cake', q: 'Chọn cụm từ đúng cho một cái bánh', img: 'cake', ok: 's-acake', o: ['a cake', 'an cake'], a: 'a cake' },
  { p: 2, t: 'line', w: 'Yes, please', q: 'Would you like some salad?', img: 'salad', ok: 's-yes', o: ['Yes, please.', 'Yes, I am.'], a: 'Yes, please.' } ] }
};
