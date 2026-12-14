/* Coordinate models for the PhyEvo theory exhibit. All surfaces are projected from
   their analytic definitions. Charts in the final two views use the same samples. */
class CuprateFigure {
  static tau = 2 * Math.PI;
  static blue = '#79dfff';
  static amber = '#ffb779';
  static ink = '#d5e6fb';
  static dim = '#98abc6';
  static rule = '#6280a04d';

  constructor(context) {
    this.ctx = context;
    this.canvas = context.canvas;
    this.height = 460;
    this.size = 1;
    this.width = 800;
    this.turn = Math.PI / 180;
    this.makeOrbital();
    this.resize();
  }

  resize() {
    const {clientWidth: width, clientHeight: height} = this.canvas;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.height = this.width * height / width;
    this.size = Math.max(1, Math.min(2.05, 660 / width));
    this.ctx.setTransform(this.canvas.width / this.width, 0, 0, this.canvas.height / this.height, 0, 0);
    this.ctx.lineJoin = this.ctx.lineCap = 'round';
  }

  // Presland et al. empirical dome. p is holes per planar copper site.
  // Normalized temperatures avoid assigning a measured Tc to a hypothetical sample.
  tc(p) { return Math.max(0, 1 - 82.6 * (p - .16) ** 2); }

  path(points, stroke, width = 1, fill, dash) {
    const c = this.ctx;
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) c.lineTo(points[i][0], points[i][1]);
    if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); }
    if (stroke) {
      if (dash) c.setLineDash(dash);
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
      if (dash) c.setLineDash([]);
    }
  }

  dot([x,y], r, fill, stroke, width = 1.2) {
    const c = this.ctx;
    c.beginPath();
    c.arc(x, y, r, 0, CuprateFigure.tau);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); }
  }

  glow(pos, radius, color, opacity = .5) {
    const c = this.ctx;
    const g = c.createRadialGradient(pos[0], pos[1], 0, pos[0], pos[1], radius);
    g.addColorStop(0, color);
    g.addColorStop(.21, color + '8f');
    g.addColorStop(.53, color + '31');
    g.addColorStop(1, color + '00');
    const alpha = c.globalAlpha;
    c.globalAlpha *= opacity;
    this.dot(pos, radius, g);
    c.globalAlpha = alpha;
  }

  label(x,y,str,color = CuprateFigure.ink,size = 16,align = 'left',math = false) {
    const c = this.ctx;
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.font = math ? 'italic '+ size*this.size +'px "Times New Roman",serif'
      : '500 '+ size*this.size +'px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
    c.fillText(str,x,y);
  }

  gradient(x,y,u,v,stops) {
    const g = this.ctx.createLinearGradient(x,y,u,v);
    for (const [p, color] of stops) g.addColorStop(p, color);
    return g;
  }

  marker(p, color, r = 6) {
    r *= Math.sqrt(this.size);
    this.glow(p, r * 5, color, .55);
    this.dot(p, r * 1.65, color+'19', color+'af', 1.1);
    this.dot(p, r, '#081728', color, 2.5);
    this.dot(p, r*.4, '#f6fbff');
  }

  metal(pos,r,copper) {
    const c = this.ctx;
    const [x,y] = pos;
    const colors = copper ? ['#fff1d1','#efa874','#7e4236','#422837','#d47c55','#ffdc9d']
      : ['#dfefff','#88cbff','#235db8','#142955','#578ada','#cdf9ff'];
    const g = c.createRadialGradient(x-r*.19,y-r*.44,r*.04,x,y,r*1.02);
    [0,.18,.43,.64,.86,1].forEach((k,i) => g.addColorStop(k,colors[i]));
    this.dot(pos,r,g,colors[0]+'88',.9);
    c.beginPath();
    c.ellipse(x-r*.21,y-r*.52,.4*r,.13*r,-.29,0,CuprateFigure.tau);
    c.fillStyle = '#ffffffd4';
    c.fill();
    c.beginPath();
    c.arc(x,y,.79*r,.37,1.66);
    c.lineWidth = Math.max(.7,r*.07);
    c.strokeStyle = colors[0]+'b5';
    c.stroke();
  }

  // A lobe is r ∝ |n_x² − n_y²| in a frame aligned with a Cu–O bond.
  // Constant azimuth and polar lines follow the actual 3-D angular surface.
  makeOrbital() {
    const rows = 36, cols = 66;
    this.lobe = [];
    for (let j = 0; j <= rows; j++) {
      const line = [];
      for (let i = 0; i <= cols; i++) {
        const phi = i * CuprateFigure.tau / cols;
        const u = j / rows * Math.atan2(1, Math.abs(Math.cos(phi)));
        const x = Math.cos(u), y = Math.sin(u) * Math.cos(phi), z = Math.sin(u) * Math.sin(phi);
        const r = Math.max(0, x*x - y*y);
        line.push([x*r,y*r,z*r]);
      }
      this.lobe.push(line);
    }
  }

  orbital(degrees) {
    const {blue,amber,dim,ink} = CuprateFigure;
    const c = this.ctx;
    const a = degrees * this.turn, sin = Math.sin(a), cos = Math.cos(a);
    const mid = this.height*.49;
    const project = (x,y,z = 0) => {
      const u = x*cos-y*sin, v = x*sin+y*cos;
      const depth = v*.815+z*.579, scale = 1410/(1410-depth);
      return [400+scale*u, mid + scale*(v*.579-z*.815),depth,scale];
    };
    // A faint extension of the square net provides a reference as the plane rotates.
    for (let i = -3; i <= 3; i++) {
      for (const axis of [0,1]) {
        const f = p => axis ? project(100*i,p) : project(p,100*i);
        const s = f(-298), e = f(298);
        const g = this.gradient(s[0],s[1],e[0],e[1],[[0,'#5185c400'],[.48,'#689cda64'],[1,'#5185c400']]);
        this.path([s,e],g,.9);
      }
    }
    const site = 190;
    const atoms = [];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const p = project(i*site,j*site);
      atoms.push([p,true]);
      for (const [dx,dy] of [[1,0],[0,1]]) {
        if (i+dx>1 || j+dy>1) continue;
        const other = project((i+dx)*site,(j+dy)*site);
        const o = project((i+dx*.5)*site,(j+dy*.5)*site);
        atoms.push([o,false]);
        this.path([p,other], '#739ddb28', 7);
        this.path([p,other], '#92c9f5ad', 1.8);
      }
    }
    atoms.sort(([p],[q]) => p[2]-q[2]);
    const paintAtoms = front => {
      for (const [p,cu] of atoms) {
        if ((p[2]>=0) !== front || p[0]===400 && p[1]===mid) continue;
        this.glow(p,cu?34:20,cu?amber:blue,.27);
        this.metal(p,(cu?13:8.1)*p[3],cu);
      }
    };
    paintAtoms(false);
    const lobes = [[1,0],[-1,0],[0,1],[0,-1]].sort(([x,y],[u,v]) => (x-u)*sin+(y-v)*cos);
    for (const [dx,dy] of lobes) {
      const color = dx ? blue : amber;
      const hue = dx ? '#279aff' : '#ff723c';
      const center = project(dx*69, dy*69);
      const tip = project(dx*128,dy*128);
      const points = this.lobe.map(row => row.map(([x,y,z]) =>
        project(128*(dx*x-dy*y),128*(dy*x+dx*y),128*z)));
      this.glow(center, 111, hue,.32);
      this.glow(center, 65, color,.32);
      const g = this.gradient(400,mid,tip[0],tip[1],[[0,hue+'05'],[.38,hue+'40'],[.83,color+'79'],[1,'#f0faffaa']]);
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (let j = 1; j < points.length; j++) this.path(points[j],g,.87);
      for (let i = 0; i < points[0].length-1; i++) {
        this.path(points.map(row => row[i]),color+'47',.84);
      }
      c.restore();
    }
    this.metal(project(0,0),14,true);
    paintAtoms(true);
    const cu = atoms.filter(([,c])=>c).map(([p])=>p).sort((p,q)=>p[0]-q[0])[0];
    const o = atoms.filter(([,c])=>!c).map(([p])=>p).sort((p,q)=>q[0]-p[0])[0];
    const guide = (point,side,name) => {
      const x = 400 + side*322;
      const y = mid + (point[1]-mid)*.67 - side*43;
      this.path([[point[0]+side*12,point[1]], [x-side*34,point[1]], [x-side*13,y],[x,y]],'#a6bfd6bd',1.26);
      this.label(x+side*8,y,name,ink,17,side===-1?'right':'left');
    };
    guide(cu,-1,'Cu');
    guide(o,1,'O');
    this.label(32,this.height-24*this.size,'+ ψ',blue,18,'left',true);
    this.label(32+50*this.size,this.height-24*this.size,'− ψ',amber,18,'left',true);
  }

  // Signed energy is the height above the zero plane, with the angular position
  // on a circular Fermi contour encoded in the other two dimensions.
  gap(deg) {
    const c = this.ctx;
    const {blue,amber,ink,dim,tau} = CuprateFigure;
    const phi = deg*this.turn;
    const mid = this.height*.465;
    const at = (theta, r=1, f=1) => {
      const a = theta + this.gapRotation;
      return [400 + 238*r*Math.cos(a), mid - 96*r*Math.sin(a)-84*f*Math.cos(2*theta)];
    };
    for (let n=1; n<=6; n++) {
      const r=n*.218;
      c.beginPath();
      c.ellipse(400,mid,238*r,96*r,0,0,tau);
      c.lineWidth = 1;
      c.strokeStyle = '#659bd732';
      c.stroke();
    }
    for (let i=0;i<48;i++) {
      const theta = tau*i/48;
      this.path([at(theta,1.26,0),at(theta,i%6 ? 1.31 : 1.36,0)],'#92bcee99',i%6 ? 1 : 1.9);
      if (i%6 === 0) this.path([[400,mid],at(theta,1.28,0)],'#86aed873',1.2,null,[5,6]);
    }
    this.path([at(0,1.43,0),at(Math.PI,1.43,0)],'#88aed58a',1.2);
    this.path([at(Math.PI/2,1.43,0),at(1.5*Math.PI,1.43,0)],'#88aed58a',1.2);
    this.label(...at(0,1.49,0),'kₓ',ink,19,'left',true);
    this.label(...at(Math.PI/2,1.55,0),'kᵧ',ink,19,'center',true);
    const flat = Array.from({length:241},(_,i)=>at(i*tau/240,1,0));
    this.path(flat,'#c0d6f6a8',1.5);
    const node = Math.PI/4;
    const petals = [1,0,2,3];
    for (const part of petals) {
      const center = part * Math.PI/2;
      const pos = part%2===0;
      const color = pos ? blue : amber;
      const hue = pos ? '#2289ff' : '#f86029';
      const poly = (r,f=1) => Array.from({length:81},(_,i) => at(center + (i/40-1)*node,r,f));
      const top = poly(1.16), bottom = poly(.84);
      const high = at(center), base = at(center,1,0);
      const shade = this.gradient(high[0],high[1],base[0],base[1],[[0,color+'66'],[.5,hue+'35'],[1,hue+'0b']]);
      this.path([...poly(1),...poly(1,0).reverse()],null,1,shade);
      const g = this.gradient(400,mid,high[0],high[1],[[0,'#18233992'],[.65,hue+'67'],[1,color+'63']]);
      this.path([...top,...bottom.slice().reverse()],null,1,g);
      this.glow(high,112,hue,.23);
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (let i=0;i<=22;i++) this.path(poly(.84+i*.32/22),color+(i%7===0?'6b':'38'),.75);
      for (let i=0; i<=80; i++) {
        const a = center + node*(i/40-1);
        this.path([top[i],bottom[i]],color+(i%5?'2d':'6e'),.77);
        if (i%2===0) this.path([at(a,1,0),at(a)],color+'2a',.83);
      }
      this.path(top,color+'b0',1.35);
      this.path(bottom,color+'c9',1.35);
      this.path(poly(1),color,1.65);
      c.restore();
      if (part === 0 || part === 3) this.label(high[0]+5,high[1]+(pos?-38:35),' '+(pos?'+':'−')+'Δ',color,18,'center',true);
    }
    const active = at(phi), line = at(phi,1,0);
    this.path([[400,mid],line,active],'#ecf5ffda',1.9);
    this.dot([400,mid],3,'#c2dcfb');
    const direction = Math.cos(2*phi);
    const tone = direction >=0 ? blue : amber;
    const trail = Array.from({length:18},(_,n) => at(phi-(17-n)*.012));
    this.path(trail,'#ffffffcc',2.9);
    const radius = 5.5*Math.sqrt(this.size);
    for (let i=0;i<4;i++) {
      const p = at(node*(1+2*i));
      this.glow(p,20,'#a5eaff',.46);
      this.dot(p,radius,'#060a16','#f2f6ff',2);
      this.dot(p,radius*.31,'#ddebff');
    }
    this.marker(active,Math.abs(direction)<.012?'#ffffff':tone,7.2);
    const atNode = at(node*5);
    const sideX = 40,sideY=mid+this.height*.32;
    this.path([[atNode[0]-7,atNode[1]+5],[atNode[0]-49,sideY],[sideX+this.size*49,sideY]],'#c2daefb3',1.2);
    this.label(sideX,sideY,this.en?'Node':'节点',dim,15);
  }

  get gapRotation() { return .41; }

  get axes() {
    const l = 50 + 16*this.size, r = 755;
    const top = 32 + 33*this.size;
    const base = this.height - 17 - 36*this.size;
    return {l,r,top,base,span:r-l};
  }

  dome(p) {
    const {l,r,top,base,span} = this.axes;
    const {blue, amber, ink, rule, dim} = CuprateFigure;
    const x = v => l + (v-.04)/.24*span;
    const y = t => base - t*(base-top);
    const sample = (u,f=1) => [x(u),y(this.tc(u)*f)];
    const gradient = this.gradient(0,top,0,base,[[0,'#56bdff56'],[.58,'#4163ff26'],[1,'#3855d600']]);
    const contour = (f=1) => Array.from({length:221},(_,i)=>sample(.05+i*.001,f));
    this.label(l,24*this.size, 'Tc / Tc,max',ink,16,'left',true);
    this.label(r,24*this.size, this.en?'Holes per Cu':'空穴浓度 p',dim,15,'right');
    for (let n=0;n<=4;n++) {
      const v=n/4, k=y(v);
      this.path([[l,k],[r,k]],rule,1);
      this.label(l-12,k,String(v),dim,14,'right');
    }
    for (let n=0;n<5;n++) {
      const v=.06+n*.05, k=x(v);
      this.path([[k,base],[k,top]],rule,1,null,[4,6]);
      this.label(k,base+22*this.size,v.toFixed(2),dim,14,'center');
    }
    this.path([[l,top],[l,base],[r,base]],'#91b4db83',1.4);
    this.path(contour(),null,1,gradient);
    // Nested normalized curves fade into the filled phase region.
    for (let j=1;j<28;j++) {
      this.path(contour(j/28), 'rgba(106,194,255,'+(.02+.16*(j/28)**3)+')',.92);
    }
    const line = this.gradient(l,0,r,0,[[0,'#687cff'],[.3,'#89d6ff'],[.5,'#ddfbff'],[.75,'#89d6ff'],[1,'#687cff']]);
    this.path(contour(),'#369eff1c',16);
    this.path(contour(),'#73bdff32',7);
    this.path(contour(),line,2.8);
    for (const [v,color,name] of [[.10,amber,'A'], [p,blue,'B']]) {
      const point = sample(v);
      const dx = name==='A' ? -1 : 1;
      this.path([point,[point[0],base]],color+'bd',1.7,null,[5,5]);
      this.glow(point,65,color,.25);
      this.marker(point,color,6.7);
      this.label(point[0]+dx*18,point[1]-15*this.size,name,color,20,dx<0?'right':'left');
      this.dot([point[0],base],3.6,color);
    }
  }

  cooling(p,temp) {
    const {l,r,top,base,span} = this.axes;
    const {blue,amber,ink,dim,rule} = CuprateFigure;
    const c = this.ctx;
    const x = t => l + span*(t-.20)/.95;
    const k = x(temp);
    const height = (base-top)/2;
    const tick = this.size*15;
    const drop = (t,tc) => 1/(1+Math.exp(-(t-tc)/.012));
    const y = (row,t,tc) => row===0
      ? top+height*(.88-(.43+.30*t)*drop(t,tc))
      : top+height*(1.28+.61*(1-drop(t,tc)));
    this.label(l,24*this.size,this.en?'Cooling':'降温过程',ink,16);
    for (const [pos,col,name,val] of [[r-205*this.size,amber,'A',.10],[r-96*this.size,blue,'B',p]]) {
      this.path([[pos,24*this.size],[pos+19*this.size,24*this.size]],col,2.6,null,name==='A'?[5,4]:null);
      this.label(pos+26*this.size,24*this.size,name+'  '+val.toFixed(val===.10?2:3),col,15);
    }
    for (let n=0;n<=4;n++) {
      const t=.20+.20*n;
      this.path([[x(t),top],[x(t),base]],rule,1,null,[4,5]);
      this.label(x(t),base+tick*1.35,t.toFixed(1),dim,14,'center');
    }
    this.label(r+12,base+tick*1.35,'T',ink,17,'right',true);
    for(const row of [0,1]) {
      const pos = top+row*height;
      this.path([[l,pos],[r,pos]],rule,1.1);
      this.label(l-16,pos+height*.53,row?'χ':'R',ink,23,'right',true);
      this.path([[l,pos+height*.53],[r,pos+height*.53]],rule,.9);
    }
    this.path([[l,top],[l,base],[r,base]],'#91b4db83',1.3);
    for (const [v,col,dash] of [[p,blue,null],[.10,amber,[8,6]]]) {
      const tc=this.tc(v);
      this.path([[x(tc),top],[x(tc),base]],col+'63',1.5,null,[4,5]);
      for(const row of [0,1]) {
        const path = Array.from({length:241},(_,i) => {
          const t=.20+.95*i/240;
          return [x(t),y(row,t,tc)];
        });
        this.path(path,col+'66',2.8,null,dash);
        c.save();
        c.beginPath(); c.rect(k,0,r-k,this.height); c.clip();
        this.path(path,col+'1a',10,null,dash);
        this.path(path,col,3.3,null,dash);
        c.restore();
      }
    }
    const w = 43;
    const glow = this.gradient(k-w,0,k+w,0,[[0,'#77cfff00'],[.5,'#87daff2c'],[1,'#77cfff00']]);
    c.fillStyle = glow;
    c.fillRect(k-w,top,w*2,base-top);
    this.path([[k,top],[k,base]],'#dfefffcc',1.7);
    for (const row of [0,1]) {
      const a = y(row,temp,this.tc(.1));
      const b = y(row,temp,this.tc(p));
      if (Math.abs(a-b)<5) {
        this.dot([k,a],9,amber);
        this.dot([k,b],5,'#061a2a',blue,2.4);
      } else {
        this.marker([k,a],amber,5);
        this.marker([k,b],blue,5);
      }
    }
  }

  pick(stage, x, y) {
    const {l,span} = this.axes;
    if (stage === 1) {
      const angle = Math.atan2((.465-y)*this.height/96, (this.width*x-400)/238);
      return ((angle-this.gapRotation)/this.turn+360)%360;
    }
    const position = (this.width*x-l)/span;
    return stage === 2 ? .04 + .24*position : .20 + .95*position;
  }

  draw(stage, [rotation,phi,p,temperature], en) {
    this.en = en;
    this.ctx.clearRect(0,0,this.width,this.height);
    if (stage===0) this.orbital(rotation);
    if (stage===1) this.gap(phi);
    if (stage===2) this.dome(p);
    if (stage===3) this.cooling(p,temperature);
  }
}
