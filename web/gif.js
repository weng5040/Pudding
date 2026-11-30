// ============================================================================
// GIF 导出（gif）—— 把逐帧像素编码成动图，供「保存 GIF」功能使用
// ============================================================================
//
// 【调用链】
//   behavior.js 触发截图/录制 → 逐帧拿到 RGBA 像素（Uint8ClampedArray，每像素 4 字节）
//   → K.gif.encode(frames, w, h, delay) → Uint8Array（完整 GIF89a 文件字节）
//   → Rust 侧写文件。
//
// 本文件是整个前端唯一自行实现 GIF 编码的地方（不依赖任何第三方库），因此下面
// 分三层说明：调色板量化 → LZW 压缩 → 文件结构。
//
// ---------------------------------------------------------------------------
// 第一层：调色板量化（palette）
// ---------------------------------------------------------------------------
// GIF 每帧最多 256 色。桌面猫画面色彩极少（平涂 + 少量渐变），但抗锯齿和阴影
// 会产生大量近似色，因此必须做量化。
//
// 做法是「中位切分（median cut）」：
//   1. 把每个像素压成 15 位色（RGB 各 5 位，共 32768 个桶），统计每桶出现次数。
//      压缩到 5 位既省内存（Uint32Array 32768 项），也天然把近似色合并。
//   2. 初始只有一个「盒子」，装着所有出现过的桶。
//   3. 反复挑一个盒子切成两半，直到 256 个盒子：
//        挑选依据 score = (该盒在某通道上的跨度) × sqrt(该盒像素总数)
//        —— 跨度大（颜色散）且像素多（影响大）的盒子优先切，这是误差最小化的
//           经典启发式；
//        切分通道取跨度最大的那个通道（遍历 c=0/1/2 时取 score 最大者）；
//        切分点按像素数累计到一半处（加权中位），而不是桶数量的一半。
//   4. 每个盒子取「按像素数加权的平均色」作为调色板项。
//      乘 8.226 是把 5 位值（0..31）映射回 8 位（0..255）：255/31 ≈ 8.226。
//   5. 盒子不足 256 个时用黑色补齐 —— GIF 调色板必须满 256 项。
//   6. 建一张 32768 项的缓存表 lookup（Int16Array），把「15 位桶号 → 调色板下标」
//      的最近色搜索结果记住。同一桶只算一次，逐帧映射时几乎是 O(1)。
//
// 注意 nearest 里的颜色距离是欧氏距离的平方（省一次开方），比较结果等价。
//
// ---------------------------------------------------------------------------
// 第二层：LZW 压缩（lzw）
// ---------------------------------------------------------------------------
// GIF 用的是 LZW 变长码。这里的最小码长 MIN = 8（因为调色板是 256 色），
// 因此有两个保留码：CLEAR = 256（清空字典）、END = 257（数据结束），
// 首个可分配的新码是 258。
//
// 编码流程（标准 LZW）：
//   - 输出 CLEAR 开始；
//   - 以第一个像素为「当前前缀」，逐像素 k 往后看：
//       若「前缀 + k」已在字典里 → 前缀 = 该码，继续；
//       否则 → 输出当前前缀，把「前缀 + k」登记为新码，前缀 = k。
//   - 字典满 4096（12 位码的上限）时输出 CLEAR 并重置字典。
//   - 结束时输出当前前缀，再输出 END。
//
// 两个关键细节：
//   1. 码宽增长条件 `next > 1 << size && size < 12`：字典项数超过当前码宽能
//      表示的范围就加宽，最多 12 位。这与解码端必须严格一致，改错会得到花屏。
//   2. 位打包：GIF 的位流是「低位在前」的小端打包（acc |= code << bits），
//      攒满 8 位就吐出一个字节。
//
// 输出格式：GIF 的数据流不是连续字节，而是「子块」序列 —— 每块先写长度字节
// （最多 255），再写这么多字节；全部写完写一个 0 长度字节表示结束。因此这里
// 先攒到 bytes 数组，最后按 255 切块推进 out。
//
// ---------------------------------------------------------------------------
// 第三层：文件结构（K.gif.encode）
// ---------------------------------------------------------------------------
//   'GIF89a'                     文件头（6 字节）
//   w, h                         逻辑屏幕宽高（各 2 字节，小端）
//   0xF7, 0, 0                   打包字段 0xF7 = 有全局色表 + 8 位色深 + 256 项；
//                                背景色索引 0；像素宽高比 0（不指定）
//   256 × RGB                    全局调色板（768 字节）
//   0x21 0xFF 0x0B 'NETSCAPE2.0' 3 1 0 0 0
//                                应用扩展块：循环播放，次数 0 = 无限循环
//   每帧：
//     0x21 0xF9 0x04 0x04 dlo dhi 0 0
//                                图形控制扩展：处置方式 4（恢复背景）、
//                                延迟时间（单位 1/100 秒，小端）、透明色索引 0
//     0x2C 0 0 w h 0x00        图像描述符：整幅图，无局部色表，不隔行
//     LZW 数据（含子块与结束的 0 字节）
//   0x3B                         文件结束
// ============================================================================

'use strict';

(() => {
  /**
   * 把 8 位 RGB 压成 15 位桶号（各通道取高 5 位）。
   * 位布局：rrrrr ggggg bbbbb，即 r 占 10..14 位、g 占 5..9 位、b 占 0..4 位。
   * 与 ch() 的取法必须互为逆运算。
   */
  const binOf = (r, g, b) => r >> 3 << 10 | g >> 3 << 5 | b >> 3;

  /**
   * 中位切分量化，返回调色板与「桶号 → 调色板下标」的映射函数。
   *
   * @param {Uint8ClampedArray[]} frames 每帧的 RGBA 像素，长度 = w*h*4
   * @returns {{colors: number[][], nearest: (bin:number)=>number}}
   */
  function palette(frames) {
    // 15 位桶的出现次数。32768 = 2^15，正好覆盖全部 5-5-5 组合。
    const counts = new Uint32Array(32768);
    for (const f of frames) {
      // 步长 8 = 每两个像素取一个（跳过 alpha 字节后仍是每 4 字节一个像素，
      // 这里隔一个像素采样，纯为提速；量化统计对采样密度不敏感）。
      for (let i = 0; i < f.length; i += 8) {
        counts[binOf(f[i], f[i + 1], f[i + 2])]++;
      }
    }

    // 只保留出现过的桶，后续切分只在这些桶上做。
    const bins = [];
    for (let i = 0; i < counts.length; i++) {
      if (counts[i]) {
        bins.push(i);
      }
    }

    /**
     * 取桶号 bin 的第 c 个通道（0=R,1=G,2=B）的 5 位值。
     * 移位量：R 在 10 位、G 在 5 位、B 在 0 位，故 10 - c*5。
     */
    const ch = (bin, c) => bin >> 10 - c * 5 & 31;

    // 盒子列表。初始一个盒子装全部桶。
    let boxes = [bins];

    // 反复切分直到 256 个盒子（或再也切不动）。
    while (boxes.length < 256) {
      let best = -1;        // 待切分的盒子下标
      let bestScore = 0;    // 该盒子的切分收益
      let bestC = 0;        // 在哪个通道上切
      boxes.forEach((box, i) => {
        // 单桶盒子无法再切
        if (box.length < 2) {
          return;
        }
        for (let c = 0; c < 3; c++) {
          let lo = 31;
          let hi = 0;
          let n = 0;   // 该盒的像素总数（加权用）
          for (const b of box) {
            const v = ch(b, c);
            lo = Math.min(lo, v);
            hi = Math.max(hi, v);
            n += counts[b];
          }
          // 收益 = 通道跨度 × sqrt(像素数)：
          // 跨度大说明这个通道颜色散、切开能减少误差；
          // 像素多说明切它能影响更多像素；开方是为了压制超大盒子的支配性。
          const score = (hi - lo) * Math.sqrt(n);
          if (score > bestScore) {
            bestScore = score;
            best = i;
            bestC = c;
          }
        }
      });
      // 所有盒子都只剩单桶，无法继续切分
      if (best < 0) {
        break;
      }

      // 沿选定通道排序，然后按「像素数加权中位」找切点。
      const box = boxes[best].sort((a, b) => ch(a, bestC) - ch(b, bestC));
      let total = 0;
      let half = 0;
      let cut = 1;
      for (const b of box) {
        total += counts[b];
      }
      for (let i = 0; i < box.length - 1; i++) {
        half += counts[box[i]];
        if (half >= total / 2) {
          cut = i + 1;
          break;
        }
      }
      // 用两半替换原盒子（保持 boxes 长度 +1）
      boxes.splice(best, 1, box.slice(0, cut), box.slice(cut));
    }

    // 每个盒子算加权平均色，作为调色板的一项。
    const colors = boxes.map(box => {
      let r = 0;
      let g = 0;
      let b = 0;
      let n2 = 0;
      for (const bin of box) {
        const w = counts[bin];   // 权重 = 该桶像素数
        r += ch(bin, 0) * w;
        g += ch(bin, 1) * w;
        b += ch(bin, 2) * w;
        n2 += w;
      }
      // 5 位 → 8 位：乘 255/31 ≈ 8.226，再取整并夹到 255
      return [r / n2 * 8.226, g / n2 * 8.226, b / n2 * 8.226].map(v => Math.min(255, Math.round(v)));
    });

    // 补足到 256 项（GIF 全局色表必须是 2 的幂且满额，这里固定 256）
    while (colors.length < 256) {
      colors.push([0, 0, 0]);
    }

    // 最近色缓存：-1 表示未计算。Int16 足够存 0..255 的下标。
    const lookup = new Int16Array(32768).fill(-1);
    /**
     * 给定 15 位桶号，返回最接近的调色板下标（结果会缓存）。
     * @param {number} bin 桶号
     * @returns {number} 调色板下标 0..255
     */
    const nearest = bin => {
      if (lookup[bin] >= 0) {
        return lookup[bin];
      }
      // 桶号还原成 8 位近似色
      const r = ch(bin, 0) * 8.226;
      const best = ch(bin, 1) * 8.226;
      const b2 = ch(bin, 2) * 8.226;
      let best2 = 0;
      let bestD2 = Infinity;
      // 线性扫描全部 256 色。用距离平方省一次开方，比较结果不变。
      for (let i = 0; i < boxes.length; i++) {
        const c = colors[i];
        const d2 = (c[0] - r) ** 2 + (c[1] - best) ** 2 + (c[2] - b2) ** 2;
        if (d2 < bestD2) {
          bestD2 = d2;
          best2 = i;
        }
      }
      return lookup[bin] = best2;
    };

    return {
      colors,
      nearest
    };
  }

  /**
   * 对一帧的调色板下标序列做 GIF 变体 LZW 压缩，结果按子块格式追加到 out。
   *
   * @param {Uint8Array} indices 每像素的调色板下标（0..255）
   * @param {number[]} out 输出字节数组，直接原地追加
   */
  function lzw(indices, out) {
    const MIN = 8;         // 最小码长（256 色 → 8 位）
    const CLEAR = 256;     // 清空字典的保留码
    const END = 257;       // 数据结束的保留码

    out.push(MIN);         // 先写「最小码长」字节，解码端据此初始化

    const bytes = [];      // 位打包后的字节缓冲
    let acc = 0;           // 位累加器
    let bits = 0;          // acc 里已攒的位数
    let size = MIN + 1;    // 当前码宽，从 9 位起步

    /**
     * 把一个码按当前码宽压入位流（低位在前）。
     * 攒满 8 位就切出一个字节。
     */
    const emit = code => {
      acc |= code << bits;
      bits += size;
      while (bits >= 8) {
        bytes.push(acc & 255);
        acc >>>= 8;
        bits -= 8;
      }
    };

    // 字典：key = (前缀码 << 8) | 下一字节，value = 新分配的码。
    // 用 Map 而非数组，因为键是稀疏的（码最多 4096 个但组合远多于 4096）。
    let dict = new Map();
    let next = END + 1;    // 下一个可分配的码 = 258

    emit(CLEAR);

    // 标准 LZW 主循环
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = prefix << 8 | k;
      const hit = dict.get(key);
      if (hit !== undefined) {
        // 「前缀+k」已在字典中，延长前缀继续找
        prefix = hit;
        continue;
      }
      // 未命中：输出当前前缀，登记新串
      emit(prefix);
      if (next < 4096) {
        dict.set(key, next++);
        // 码宽增长：字典项数超出当前码宽可表示范围就加宽，上限 12 位。
        // 这个条件必须与解码端严格一致，否则位流错位。
        if (next > 1 << size && size < 12) {
          size++;
        }
      } else {
        // 字典满：通知解码端清表，从头再来
        emit(CLEAR);
        dict = new Map();
        next = END + 1;
        size = MIN + 1;
      }
      prefix = k;
    }
    // 收尾：最后一个前缀 + 结束码
    emit(prefix);
    emit(END);

    // 位流尾部不足一字节的余位也要写出去（解码端靠 END 码判断真正的结束）
    if (bits > 0) {
      bytes.push(acc & 255);
    }

    // 按 GIF 子块格式输出：长度字节 + 至多 255 字节数据，最后写 0 结束
    for (let i = 0; i < bytes.length; i += 255) {
      const chunk = bytes.slice(i, i + 255);
      out.push(chunk.length, ...chunk);
    }
    out.push(0);
  }

  // -------------------------------------------------------------------------
  // 对外接口
  // -------------------------------------------------------------------------
  K.gif = {
    /**
     * 把多帧像素编码成完整 GIF89a 文件。
     *
     * @param {Uint8ClampedArray[]} frames 每帧 RGBA 像素（长度 w*h*4）
     * @param {number} w 宽（像素）
     * @param {number} h 高（像素）
     * @param {number} delay 帧间隔，单位 1/100 秒（GIF 规范单位）
     * @returns {Uint8Array} 可直接写盘的 GIF 文件字节
     *
     * 注意：所有帧共用一张全局调色板（一次性对全部帧统计），这样帧间颜色
     * 不会闪烁，代价是单帧的色彩精度略低于逐帧独立量化。
     */
    encode(frames, w, h, delay) {
      const {
        colors,
        nearest
      } = palette(frames);

      const out = [];   // 输出字节的普通数组，最后转 Uint8Array

      /** 写一个 16 位小端整数 */
      const word = v => out.push(v & 255, v >> 8);

      // --- 文件头 ---
      out.push(...[...'GIF89a'].map(c => c.charCodeAt(0)));
      word(w);
      word(h);
      // 打包字段 0xF7 = 1(有全局色表) 111(8 位色深) 0(未排序) 111(色表 2^8=256 项)
      out.push(247, 0, 0);

      // --- 全局调色板（256 × RGB） ---
      for (const c of colors) {
        out.push(...c);
      }

      // --- 应用扩展：NETSCAPE2.0，循环次数 0 = 无限循环 ---
      out.push(33, 255, 11, ...[...'NETSCAPE2.0'].map(c => c.charCodeAt(0)), 3, 1, 0, 0, 0);

      // --- 逐帧 ---
      for (const f of frames) {
        // 图形控制扩展：0x21 0xF9 块长4 打包0x04(处置方式=恢复背景) 延迟(小端) 透明色索引0 块结束
        out.push(33, 249, 4, 4, delay & 255, delay >> 8, 0, 0);
        // 图像描述符：0x2C, 左边0, 上边0, 宽, 高, 打包0x00(无局部色表,不隔行)
        out.push(44);
        word(0);
        word(0);
        word(w);
        word(h);
        out.push(0);

        // 把本帧 RGBA 映射成调色板下标
        const indices = new Uint8Array(w * h);
        for (let i = 0, p = 0; p < indices.length; i += 4, p++) {
          indices[p] = nearest(binOf(f[i], f[i + 1], f[i + 2]));
        }
        lzw(indices, out);
      }

      // --- 文件结束 ---
      out.push(59);
      return new Uint8Array(out);
    }
  };
})();
