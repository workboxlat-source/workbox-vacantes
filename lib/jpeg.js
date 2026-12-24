// Codificador JPEG baseline en JS puro (4:4:4, sin submuestreo, para texto nítido).
// Basado en el algoritmo estándar JFIF (tablas Huffman y cuantización del Anexo K de ITU T.81).

const ZIGZAG = [0,1,5,6,14,15,27,28,2,4,7,13,16,26,29,42,3,8,12,17,25,30,41,43,9,11,18,24,31,40,44,53,10,19,23,32,39,45,52,54,20,22,33,38,46,51,55,60,21,34,37,47,50,56,59,61,35,36,48,49,57,58,62,63];
const Y_Q = [16,11,10,16,24,40,51,61,12,12,14,19,26,58,60,55,14,13,16,24,40,57,69,56,14,17,22,29,51,87,80,62,18,22,37,56,68,109,103,77,24,35,55,64,81,104,113,92,49,64,78,87,103,121,120,101,72,92,95,98,112,100,103,99];
const C_Q = [17,18,24,47,99,99,99,99,18,21,26,66,99,99,99,99,24,26,56,99,99,99,99,99,47,66,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99];
const DC_L_N = [0,0,1,5,1,1,1,1,1,1,0,0,0,0,0,0,0], DC_L_V = [0,1,2,3,4,5,6,7,8,9,10,11];
const AC_L_N = [0,0,2,1,3,3,2,4,3,5,5,4,4,0,0,1,0x7d];
const AC_L_V = [0x01,0x02,0x03,0x00,0x04,0x11,0x05,0x12,0x21,0x31,0x41,0x06,0x13,0x51,0x61,0x07,0x22,0x71,0x14,0x32,0x81,0x91,0xa1,0x08,0x23,0x42,0xb1,0xc1,0x15,0x52,0xd1,0xf0,0x24,0x33,0x62,0x72,0x82,0x09,0x0a,0x16,0x17,0x18,0x19,0x1a,0x25,0x26,0x27,0x28,0x29,0x2a,0x34,0x35,0x36,0x37,0x38,0x39,0x3a,0x43,0x44,0x45,0x46,0x47,0x48,0x49,0x4a,0x53,0x54,0x55,0x56,0x57,0x58,0x59,0x5a,0x63,0x64,0x65,0x66,0x67,0x68,0x69,0x6a,0x73,0x74,0x75,0x76,0x77,0x78,0x79,0x7a,0x83,0x84,0x85,0x86,0x87,0x88,0x89,0x8a,0x92,0x93,0x94,0x95,0x96,0x97,0x98,0x99,0x9a,0xa2,0xa3,0xa4,0xa5,0xa6,0xa7,0xa8,0xa9,0xaa,0xb2,0xb3,0xb4,0xb5,0xb6,0xb7,0xb8,0xb9,0xba,0xc2,0xc3,0xc4,0xc5,0xc6,0xc7,0xc8,0xc9,0xca,0xd2,0xd3,0xd4,0xd5,0xd6,0xd7,0xd8,0xd9,0xda,0xe1,0xe2,0xe3,0xe4,0xe5,0xe6,0xe7,0xe8,0xe9,0xea,0xf1,0xf2,0xf3,0xf4,0xf5,0xf6,0xf7,0xf8,0xf9,0xfa];
const DC_C_N = [0,0,3,1,1,1,1,1,1,1,1,1,0,0,0,0,0], DC_C_V = [0,1,2,3,4,5,6,7,8,9,10,11];
const AC_C_N = [0,0,2,1,2,4,4,3,4,7,5,4,4,0,1,2,0x77];
const AC_C_V = [0x00,0x01,0x02,0x03,0x11,0x04,0x05,0x21,0x31,0x06,0x12,0x41,0x51,0x07,0x61,0x71,0x13,0x22,0x32,0x81,0x08,0x14,0x42,0x91,0xa1,0xb1,0xc1,0x09,0x23,0x33,0x52,0xf0,0x15,0x62,0x72,0xd1,0x0a,0x16,0x24,0x34,0xe1,0x25,0xf1,0x17,0x18,0x19,0x1a,0x26,0x27,0x28,0x29,0x2a,0x35,0x36,0x37,0x38,0x39,0x3a,0x43,0x44,0x45,0x46,0x47,0x48,0x49,0x4a,0x53,0x54,0x55,0x56,0x57,0x58,0x59,0x5a,0x63,0x64,0x65,0x66,0x67,0x68,0x69,0x6a,0x73,0x74,0x75,0x76,0x77,0x78,0x79,0x7a,0x82,0x83,0x84,0x85,0x86,0x87,0x88,0x89,0x8a,0x92,0x93,0x94,0x95,0x96,0x97,0x98,0x99,0x9a,0xa2,0xa3,0xa4,0xa5,0xa6,0xa7,0xa8,0xa9,0xaa,0xb2,0xb3,0xb4,0xb5,0xb6,0xb7,0xb8,0xb9,0xba,0xc2,0xc3,0xc4,0xc5,0xc6,0xc7,0xc8,0xc9,0xca,0xd2,0xd3,0xd4,0xd5,0xd6,0xd7,0xd8,0xd9,0xda,0xe2,0xe3,0xe4,0xe5,0xe6,0xe7,0xe8,0xe9,0xea,0xf2,0xf3,0xf4,0xf5,0xf6,0xf7,0xf8,0xf9,0xfa];

function huffTable(nrcodes, values) {
  const t = []; let code = 0, k = 0;
  for (let len = 1; len <= 16; len++) {
    for (let j = 0; j < nrcodes[len]; j++) { t[values[k++]] = [code, len]; code++; }
    code <<= 1;
  }
  return t;
}
const YDC = huffTable(DC_L_N, DC_L_V), YAC = huffTable(AC_L_N, AC_L_V);
const CDC = huffTable(DC_C_N, DC_C_V), CAC = huffTable(AC_C_N, AC_C_V);

function scaleQ(base, quality) {
  const sf = quality < 50 ? Math.floor(5000 / quality) : Math.floor(200 - quality * 2);
  const out = new Array(64);
  for (let i = 0; i < 64; i++) {
    let v = Math.floor((base[i] * sf + 50) / 100);
    out[ZIGZAG[i]] = Math.min(255, Math.max(1, v));
  }
  return out; // en orden zigzag
}

const AAN = [1.0, 1.387039845, 1.306562965, 1.175875602, 1.0, 0.785694958, 0.541196100, 0.275899379];
function fdtblFrom(qz) {
  const f = new Float64Array(64); let k = 0;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { f[k] = 1.0 / (qz[ZIGZAG[k]] * AAN[r] * AAN[c] * 8.0); k++; }
  return f;
}

function fdct(data, fdtbl, out) {
  let d0, d1, d2, d3, d4, d5, d6, d7, t0, t1, t2, t3, t4, t5, t6, t7, t10, t11, t12, t13, z1, z2, z3, z4, z5, z11, z13;
  for (let p = 0; p < 64; p += 8) {
    d0 = data[p]; d1 = data[p+1]; d2 = data[p+2]; d3 = data[p+3]; d4 = data[p+4]; d5 = data[p+5]; d6 = data[p+6]; d7 = data[p+7];
    t0 = d0 + d7; t7 = d0 - d7; t1 = d1 + d6; t6 = d1 - d6; t2 = d2 + d5; t5 = d2 - d5; t3 = d3 + d4; t4 = d3 - d4;
    t10 = t0 + t3; t13 = t0 - t3; t11 = t1 + t2; t12 = t1 - t2;
    data[p] = t10 + t11; data[p+4] = t10 - t11;
    z1 = (t12 + t13) * 0.707106781; data[p+2] = t13 + z1; data[p+6] = t13 - z1;
    t10 = t4 + t5; t11 = t5 + t6; t12 = t6 + t7;
    z5 = (t10 - t12) * 0.382683433; z2 = 0.541196100 * t10 + z5; z4 = 1.306562965 * t12 + z5; z3 = t11 * 0.707106781;
    z11 = t7 + z3; z13 = t7 - z3;
    data[p+5] = z13 + z2; data[p+3] = z13 - z2; data[p+1] = z11 + z4; data[p+7] = z11 - z4;
  }
  for (let p = 0; p < 8; p++) {
    d0 = data[p]; d1 = data[p+8]; d2 = data[p+16]; d3 = data[p+24]; d4 = data[p+32]; d5 = data[p+40]; d6 = data[p+48]; d7 = data[p+56];
    t0 = d0 + d7; t7 = d0 - d7; t1 = d1 + d6; t6 = d1 - d6; t2 = d2 + d5; t5 = d2 - d5; t3 = d3 + d4; t4 = d3 - d4;
    t10 = t0 + t3; t13 = t0 - t3; t11 = t1 + t2; t12 = t1 - t2;
    data[p] = t10 + t11; data[p+32] = t10 - t11;
    z1 = (t12 + t13) * 0.707106781; data[p+16] = t13 + z1; data[p+48] = t13 - z1;
    t10 = t4 + t5; t11 = t5 + t6; t12 = t6 + t7;
    z5 = (t10 - t12) * 0.382683433; z2 = 0.541196100 * t10 + z5; z4 = 1.306562965 * t12 + z5; z3 = t11 * 0.707106781;
    z11 = t7 + z3; z13 = t7 - z3;
    data[p+40] = z13 + z2; data[p+24] = z13 - z2; data[p+8] = z11 + z4; data[p+56] = z11 - z4;
  }
  for (let i = 0; i < 64; i++) { out[ZIGZAG[i]] = Math.round(data[i] * fdtbl[i]); }
}

export function encodeJPEG(rgb, width, height, quality = 90) {
  const yq = scaleQ(Y_Q, quality), cq = scaleQ(C_Q, quality);
  const yf = fdtblFrom(yq), cf = fdtblFrom(cq);
  const bytes = []; let bitBuf = 0, bitCnt = 0;
  const w8 = (b) => bytes.push(b & 255);
  const w16 = (v) => { w8(v >> 8); w8(v); };
  const writeBits = (code, len) => {
    for (let i = len - 1; i >= 0; i--) {
      bitBuf = (bitBuf << 1) | ((code >> i) & 1); bitCnt++;
      if (bitCnt === 8) { w8(bitBuf); if (bitBuf === 0xff) w8(0); bitBuf = 0; bitCnt = 0; }
    }
  };
  // Cabeceras
  w16(0xFFD8);
  w16(0xFFE0); w16(16); [0x4A,0x46,0x49,0x46,0,1,1,0,0,1,0,1,0,0].forEach(w8);
  w16(0xFFDB); w16(132); w8(0); for (let i = 0; i < 64; i++) w8(yq[i]); w8(1); for (let i = 0; i < 64; i++) w8(cq[i]);
  w16(0xFFC0); w16(17); w8(8); w16(height); w16(width); w8(3);
  w8(1); w8(0x11); w8(0); w8(2); w8(0x11); w8(1); w8(3); w8(0x11); w8(1);
  w16(0xFFC4); w16(418);
  const ht = (cls, n, v) => { w8(cls); for (let i = 1; i <= 16; i++) w8(n[i]); v.forEach(w8); };
  ht(0x00, DC_L_N, DC_L_V); ht(0x10, AC_L_N, AC_L_V); ht(0x01, DC_C_N, DC_C_V); ht(0x11, AC_C_N, AC_C_V);
  w16(0xFFDA); w16(12); w8(3); w8(1); w8(0); w8(2); w8(0x11); w8(3); w8(0x11); w8(0); w8(0x3f); w8(0);

  const cat = (v) => { let a = v < 0 ? -v : v, n = 0; while (a) { n++; a >>= 1; } return n; };
  const bits = (v, n) => (v < 0 ? v + (1 << n) - 1 : v);
  const Y = new Float64Array(64), U = new Float64Array(64), V = new Float64Array(64), q = new Int32Array(64);
  let dcY = 0, dcU = 0, dcV = 0;
  const block = (data, fdtbl, dc, HDC, HAC) => {
    fdct(data, fdtbl, q);
    const diff = q[0] - dc; let n = cat(diff);
    writeBits(HDC[n][0], HDC[n][1]); if (n) writeBits(bits(diff, n), n);
    let end = 63; while (end > 0 && q[end] === 0) end--;
    if (end === 0) { writeBits(HAC[0][0], HAC[0][1]); return q[0]; }
    let i = 1;
    while (i <= end) {
      const start = i; while (q[i] === 0 && i <= end) i++;
      let run = i - start;
      while (run >= 16) { writeBits(HAC[0xF0][0], HAC[0xF0][1]); run -= 16; }
      n = cat(q[i]); const s = (run << 4) + n;
      writeBits(HAC[s][0], HAC[s][1]); writeBits(bits(q[i], n), n); i++;
    }
    if (end !== 63) writeBits(HAC[0][0], HAC[0][1]);
    return q[0];
  };
  for (let by = 0; by < height; by += 8) {
    for (let bx = 0; bx < width; bx += 8) {
      for (let k = 0; k < 64; k++) {
        const y = Math.min(by + (k >> 3), height - 1), x = Math.min(bx + (k & 7), width - 1);
        const p = (y * width + x) * 3, r = rgb[p], g = rgb[p+1], b = rgb[p+2];
        Y[k] = 0.299 * r + 0.587 * g + 0.114 * b - 128;
        U[k] = -0.16874 * r - 0.33126 * g + 0.5 * b;
        V[k] = 0.5 * r - 0.41869 * g - 0.08131 * b;
      }
      dcY = block(Y, yf, dcY, YDC, YAC);
      dcU = block(U, cf, dcU, CDC, CAC);
      dcV = block(V, cf, dcV, CDC, CAC);
    }
  }
  if (bitCnt > 0) writeBits((1 << (8 - bitCnt)) - 1, 8 - bitCnt);
  w16(0xFFD9);
  return new Uint8Array(bytes);
}
