/* Minimal dependency-free PDF writer (A4, Helvetica). PDF.Doc: text(), rect(), line(), need(), build() -> Blob */
window.PDF = (() => {
const W = 595, H = 842;
const CLR = {navy: [.145, .216, .278], cyan: [0, .757, .835], orange: [.965, .553, .18], purple: [.478, .255, .514], magenta: [.675, .078, .353], lime: [.592, .843, 0], mute: [.42, .47, .52], light: [.94, .96, .97], white: [1, 1, 1]};
class Doc {
  constructor() { this.pages = []; this.newPage(); }
  newPage() { this.cur = []; this.pages.push(this.cur); this.y = H - 48; }
  clean(s) { return String(s).replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/[^\x20-\x7E]/g, ''); }
  esc(s) { return this.clean(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)'); }
  text(x, y, s, size = 10, bold = false, c = CLR.navy) { this.cur.push(`BT /F${bold ? 2 : 1} ${size} Tf ${c.join(' ')} rg ${x.toFixed(2)} ${y.toFixed(2)} Td (${this.esc(s)}) Tj ET`); }
  rect(x, y, w, h, c) { this.cur.push(`${c.join(' ')} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`); }
  line(x1, y1, x2, y2, c = CLR.mute, wd = .5) { this.cur.push(`${c.join(' ')} RG ${wd} w ${x1} ${y1} m ${x2} ${y2} l S`); }
  need(h) { if (this.y - h < 48) this.newPage(); }
  build() {
    const objs = []; const add = s => { objs.push(s); return objs.length; };
    add('<< /Type /Catalog /Pages 2 0 R >>'); add(''); add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'); add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const kids = [];
    this.pages.forEach(p => { const body = p.join('\n'), pg = objs.length + 1, ct = pg + 1; kids.push(pg + ' 0 R'); add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${ct} 0 R >>`); add(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`); });
    objs[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`;
    let out = '%PDF-1.4\n', off = [];
    objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const x = out.length; out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
    return new Blob([out], {type: 'application/pdf'});
  }
}
return {Doc, CLR, W, H};
})();
