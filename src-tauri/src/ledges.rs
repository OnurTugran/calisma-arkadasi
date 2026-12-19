// Ledges: the strong horizontal lines inside windows (a toolbar's lower edge, a banner's bottom, a thick rule),
// found in a picture of the screen, so Clawd can stand on them as on a window's top.

/// A screen picture: BGRA (or BGRx) rows, `w` wide, its top left at (x, y) on the screen.
pub struct Shot { pub x: i32, pub y: i32, pub w: usize, pub h: usize, pub px: Vec<u8> }

// the brightness step (0..255) a line must make against the row above: a dark theme's tab bar edge is ~20
// (measured on this screen: 40 found none, 16..20 the bars and not the text)
const EDGE: i32 = 16;
const GAP: usize = 2; // pixels of a line that may be missing (anti-aliasing, a dotted rule)

/// The ledges in the shot: [x0, x1, y, z], y the first row under the step, z the index in `rects` (top of the
/// z-order first) of the window it belongs to. A line counts where that window is the visible one, at least about
/// a third of its width long (120..360 px), and not its own top or bottom edge (those are floors already).
/// `skip`: his own window [l, t, r, b]: what it shows never breaks a line, nor makes one, so he does not stand
/// on himself, and his body does not cut the line he stands on.
pub fn find(shot: &Shot, rects: &[[i32; 4]], skip: [i32; 4]) -> Vec<[i32; 4]> {
    let (w, h) = (shot.w, shot.h);
    if w == 0 || h < 2 || shot.px.len() < w * h * 4 { return Vec::new(); }
    // which window shows at each pixel: painted from the bottom of the z-order up, 255 for the desktop
    let mut owner = vec![255u8; w * h];
    for (z, r) in rects.iter().enumerate().take(250).rev() {
        let (x0, x1) = ((r[0] - shot.x).clamp(0, w as i32) as usize, (r[2] - shot.x).clamp(0, w as i32) as usize);
        let (y0, y1) = ((r[1] - shot.y).clamp(0, h as i32) as usize, (r[3] - shot.y).clamp(0, h as i32) as usize);
        for y in y0..y1 { owner[y * w + x0..y * w + x1].fill(z as u8); }
    }
    let luma = |i: usize| { let p = &shot.px[i * 4..i * 4 + 3]; (p[0] as i32 + 5 * p[1] as i32 + 2 * p[2] as i32) >> 3 };
    let mine = |x: usize, y: usize| { let (sx, sy) = (x as i32 + shot.x, y as i32 + shot.y); sx >= skip[0] && sx < skip[2] && sy >= skip[1] && sy < skip[3] };
    let mut out: Vec<[i32; 4]> = Vec::new();
    for y in 1..h {
        let sy = y as i32 + shot.y;
        // a run: its window, where it starts, its last edge pixel, how many real (not his) edge pixels
        let (mut z, mut x0, mut last, mut real) = (255u8, 0usize, 0usize, 0usize);
        let close = |z: u8, x0: usize, last: usize, real: usize, out: &mut Vec<[i32; 4]>| {
            let Some(r) = rects.get(z as usize) else { return };
            let need = (((r[2] - r[0]) as f32 * 0.35) as usize).clamp(120, 360);
            if real >= need && sy > r[1] + 10 && sy < r[3] - 6 { out.push([x0 as i32 + shot.x, last as i32 + shot.x, sy, z as i32]); }
        };
        for x in 0..w {
            let i = y * w + x;
            let o = owner[i];
            let his = mine(x, y);
            let edge = his || (owner[i - w] == o && (luma(i) - luma(i - w)).abs() >= EDGE);
            if edge && o == z && x - last <= GAP + 1 { last = x; real += !his as usize; continue; }
            if z != 255 { close(z, x0, last, real, &mut out); }
            (z, x0, last, real) = if edge && o != 255 && !his { (o, x, x, 1) } else { (255, 0, 0, 0) };
        }
        if z != 255 { close(z, x0, last, real, &mut out); }
    }
    // a thick line steps twice, and a soft one over a few rows: keep the top row of lines that lie that close
    out.sort_by_key(|l| (l[3], l[2]));
    let mut kept: Vec<[i32; 4]> = Vec::new();
    for l in out {
        if !kept.iter().any(|k| k[3] == l[3] && l[2] - k[2] <= 8 && l[0] < k[1] && k[0] < l[1]) { kept.push(l); }
    }
    kept
}

/// The screen's picture in [x, y, w, h] (physical pixels), as the screen shows it now.
#[cfg(windows)]
pub fn grab(x: i32, y: i32, w: i32, h: i32) -> Option<Shot> {
    use windows::Win32::Graphics::Gdi::*;
    if w <= 0 || h <= 0 { return None; }
    unsafe {
        let screen = GetDC(None);
        let mem = CreateCompatibleDC(Some(screen));
        let bmp = CreateCompatibleBitmap(screen, w, h);
        let old = SelectObject(mem, bmp.into());
        let ok = BitBlt(mem, 0, 0, w, h, Some(screen), x, y, SRCCOPY).is_ok();
        let mut info = BITMAPINFO { bmiHeader: BITMAPINFOHEADER { biSize: size_of::<BITMAPINFOHEADER>() as u32, biWidth: w, biHeight: -h, biPlanes: 1, biBitCount: 32, biCompression: BI_RGB.0, ..Default::default() }, ..Default::default() };
        let mut px = vec![0u8; (w * h * 4) as usize];
        let rows = if ok { GetDIBits(mem, bmp, 0, h as u32, Some(px.as_mut_ptr().cast()), &mut info, DIB_RGB_COLORS) } else { 0 };
        SelectObject(mem, old);
        let _ = DeleteObject(bmp.into());
        let _ = DeleteDC(mem);
        ReleaseDC(None, screen);
        (rows == h).then_some(Shot { x, y, w: w as usize, h: h as usize, px })
    }
}

#[cfg(target_os = "linux")]
pub fn grab(x: i32, y: i32, w: i32, h: i32) -> Option<Shot> {
    crate::linux::grab(x, y, w, h).map(|px| Shot { x, y, w: w as usize, h: h as usize, px })
}

#[cfg(not(any(windows, target_os = "linux")))]
pub fn grab(_x: i32, _y: i32, _w: i32, _h: i32) -> Option<Shot> { None }

#[cfg(test)]
mod tests {
    use super::*;
    // a white screen; a 600-px window at (100, 100) with a grey toolbar down to row 140, a 2-px dark rule at row 300,
    // and a line of "text" (short dark bits); a smaller window over its right part
    fn screen() -> (Shot, Vec<[i32; 4]>) {
        let (w, h) = (900usize, 600usize);
        let mut px = vec![255u8; w * h * 4];
        let mut paint = |x0: usize, x1: usize, y0: usize, y1: usize, v: u8| for y in y0..y1 { for x in x0..x1 { px[(y * w + x) * 4..(y * w + x) * 4 + 3].fill(v); } };
        paint(100, 700, 100, 140, 180); // toolbar
        paint(100, 700, 300, 302, 40); // rule
        for k in 0..40 { paint(120 + k * 12, 126 + k * 12, 400, 408, 0); } // text
        paint(500, 850, 200, 500, 255); // the window on top: plain white
        (Shot { x: 0, y: 0, w, h, px }, vec![[500, 200, 850, 500], [100, 100, 700, 550]])
    }
    #[test]
    fn finds_toolbar_and_rule_not_text() {
        let (s, rects) = screen();
        let got = find(&s, &rects, [0, 0, 0, 0]);
        assert_eq!(got, vec![[100, 699, 140, 1], [100, 499, 300, 1]]); // the toolbar's bottom; the rule, up to the window over it
    }
    #[test]
    fn his_window_neither_cuts_nor_makes_a_line() {
        let (mut s, rects) = screen();
        for y in 250..300 { for x in 200..260 { s.px[(y * 900 + x) * 4..(y * 900 + x) * 4 + 3].fill(90); } } // him, standing on the rule
        let got = find(&s, &rects, [200, 250, 260, 300]);
        assert!(got.contains(&[100, 499, 300, 1]), "{got:?}");
        assert_eq!(got.len(), 2, "{got:?}");
    }
}
