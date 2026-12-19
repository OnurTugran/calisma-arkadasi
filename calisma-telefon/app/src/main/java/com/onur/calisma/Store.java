package com.onur.calisma;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.IOException;
import java.io.InputStream;

/** The state (the desktop's JSON shape), the current short reaction, and Claude's frames. */
final class Store {
    private Store() {}

    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("calisma", Context.MODE_PRIVATE); }

    static JSONObject load(Context c) {
        String j = prefs(c).getString("state", null);
        if (j == null) return Logic.fresh();
        try { return Logic.withDefaults(new JSONObject(j)); } catch (JSONException e) { return Logic.fresh(); }
    }
    // commit, not apply: a widget's receiver can be killed right after it returns
    static void save(Context c, JSONObject s) { prefs(c).edit().putString("state", s.toString()).commit(); }

    static final long FLASH_MS = 60_000; // a reaction stays a minute, so a glance at the phone still catches it

    static void flash(Context c, String face, long now) {
        if (face != null) prefs(c).edit().putString("flash", face).putLong("flashUntil", now + FLASH_MS).commit();
    }
    static String flashNow(Context c, long now) { SharedPreferences p = prefs(c); return now < p.getLong("flashUntil", 0) ? p.getString("flash", null) : null; }
    static long flashUntil(Context c) { return prefs(c).getLong("flashUntil", 0); }

    static final int FRAMES = 8; // = F in tools/export.mjs

    /** one frame's time: each loop's length in the pfx code (happy 1 s, angry 1.2, detective 2.4, mood 2) / FRAMES */
    static int periodMs(String face) {
        return ("hop".equals(face) ? 1000 : "angry".equals(face) ? 1200 : "detective".equals(face) ? 2400 : 2000) / FRAMES;
    }

    /** the loop's frames from the strip in assets/clawd, each 56x56 scaled up by whole pixels so it stays sharp */
    static Bitmap[] frames(Context c, String face, int stage, String outfit, int scale) {
        String name = "clawd/" + face + "_" + stage + "_" + outfit + ".png";
        try (InputStream in = c.getAssets().open(name)) {
            BitmapFactory.Options o = new BitmapFactory.Options(); o.inScaled = false;
            Bitmap strip = BitmapFactory.decodeStream(in, null, o);
            int w = strip.getWidth() / FRAMES;
            Bitmap[] out = new Bitmap[FRAMES];
            // keep the 44x44 around Claude (feet at y 50, effects rise above his head): the rest of the 56x56 is empty
            for (int f = 0; f < FRAMES; f++) out[f] = Bitmap.createScaledBitmap(Bitmap.createBitmap(strip, f * w + 6, 10, 44, 44), 44 * scale, 44 * scale, false);
            return out;
        } catch (IOException e) {
            if (!"normal".equals(face) || !"none".equals(outfit)) return frames(c, "normal", stage, "none", scale);
            throw new IllegalStateException("missing " + name, e);
        }
    }
}
