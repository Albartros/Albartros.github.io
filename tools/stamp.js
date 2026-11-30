const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({viewport:{width:1200,height:1000}});
  await p.setContent(`<body style="margin:0">${fs.readFileSync('src/cycle.svg','utf8')}</body>`);
  await p.waitForTimeout(400);
  const out = await p.evaluate(() => {
    const svg = document.querySelector('svg');
    let n = 0;
    svg.querySelectorAll('*').forEach(el => { if (!el.id) el.id = 'z' + (n++); });
    const root = svg.getScreenCTM();
    const boxes = {};
    svg.querySelectorAll('path,circle,ellipse,rect,text,use,image,line,polygon,polyline,g').forEach(el => {
      let bb; try { bb = el.getBBox(); } catch (e) { return; }
      if (!bb.width && !bb.height) return;
      const m = root.inverse().multiply(el.getScreenCTM());
      const pts = [[bb.x,bb.y],[bb.x+bb.width,bb.y],[bb.x,bb.y+bb.height],[bb.x+bb.width,bb.y+bb.height]]
        .map(([x,y]) => new DOMPoint(x,y).matrixTransform(m));
      const xs = pts.map(q=>q.x), ys = pts.map(q=>q.y);
      const cs = getComputedStyle(el);
      boxes[el.id] = { tag: el.tagName, x:+Math.min(...xs).toFixed(2), y:+Math.min(...ys).toFixed(2),
        w:+(Math.max(...xs)-Math.min(...xs)).toFixed(2), h:+(Math.max(...ys)-Math.min(...ys)).toFixed(2),
        fill: cs.fill, stroke: cs.stroke, text: el.tagName === 'text' ? el.textContent.trim() : undefined };
    });
    return { svg: svg.outerHTML, boxes };
  });
  fs.writeFileSync('src/stamped.svg', out.svg);
  fs.writeFileSync('src/boxes.json', JSON.stringify(out.boxes));
  console.log('ids', Object.keys(out.boxes).length);
  await b.close();
})();
