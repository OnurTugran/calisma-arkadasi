package com.onur.calisma;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;

/**
 * The desktop app's rules (calisma-arkadasi/src/logic.js) on the same JSON state, so the two can share it.
 * Pure: no Android, tested by LogicTest. The phone has no focus sessions, so its face comes from today's ticks and the clock.
 */
final class Logic {
    private Logic() {}

    static final String[] STAGE_NAMES = {"Yavru", "Claude", "Usta"};
    static final int[] STAGE_AT = {0, 10, 40};
    static final int TASK_XP = 10;

    // ---------- days, as "YYYY-MM-DD" in local time like dayOf() in logic.js ----------
    static String dayOf(Calendar c) {
        return String.format(Locale.ROOT, "%04d-%02d-%02d", c.get(Calendar.YEAR), c.get(Calendar.MONTH) + 1, c.get(Calendar.DAY_OF_MONTH));
    }
    static String today(long now) { Calendar c = Calendar.getInstance(); c.setTimeInMillis(now); return dayOf(c); }
    static String addDays(String day, int n) {
        String[] p = day.split("-");
        Calendar c = Calendar.getInstance(); c.clear();
        c.set(Integer.parseInt(p[0]), Integer.parseInt(p[1]) - 1, Integer.parseInt(p[2]));
        c.add(Calendar.DAY_OF_MONTH, n);
        return dayOf(c);
    }

    static JSONObject fresh() {
        try {
            JSONObject s = new JSONObject();
            JSONArray tasks = new JSONArray();
            String[][] t = {{"t1", "Kod"}, {"t2", "Siber güvenlik"}, {"t3", "Araba"}, {"t4", "Claude"}};
            for (String[] x : t) tasks.put(new JSONObject().put("id", x[0]).put("title", x[1]));
            return s.put("tasks", tasks).put("checks", new JSONObject()).put("xp", 0).put("focusMin", 0).put("sessions", 0)
                    .put("nightSession", false).put("bestStreak", 0).put("lastStreak", 0).put("outfit", JSONObject.NULL);
        } catch (JSONException e) { throw new IllegalStateException(e); }
    }

    /** a saved state with the keys fresh() has filled in, like `{ ...fresh(), ...saved }` */
    static JSONObject withDefaults(JSONObject saved) {
        JSONObject s = fresh();
        for (Iterator<String> k = saved.keys(); k.hasNext(); ) { String key = k.next(); try { s.put(key, saved.get(key)); } catch (JSONException ignored) { } }
        return s;
    }

    static JSONArray checksOn(JSONObject s, String day) {
        JSONArray a = s.optJSONObject("checks") == null ? null : s.optJSONObject("checks").optJSONArray(day);
        return a == null ? new JSONArray() : a;
    }
    static boolean has(JSONArray a, String id) { for (int i = 0; i < a.length(); i++) if (id.equals(a.optString(i))) return true; return false; }
    static boolean isChecked(JSONObject s, String id, String today) { return has(checksOn(s, today), id); }

    static int totalChecks(JSONObject s) {
        JSONObject c = s.optJSONObject("checks"); int n = 0;
        if (c != null) for (Iterator<String> k = c.keys(); k.hasNext(); ) { JSONArray a = c.optJSONArray(k.next()); if (a != null) n += a.length(); }
        return n;
    }

    /** days in a row with at least one tick, ending today (or yesterday, while today is still open) */
    static int streak(JSONObject s, String today) {
        String d = checksOn(s, today).length() > 0 ? today : addDays(today, -1);
        int n = 0;
        while (checksOn(s, d).length() > 0 && n < 3660) { n++; d = addDays(d, -1); }
        return n;
    }

    static int stageOf(int checks) { int i = 0; while (i + 1 < STAGE_AT.length && checks >= STAGE_AT[i + 1]) i++; return i; }
    /** ticks still needed for the next stage, or 0 at the last one */
    static int toNext(int checks) { int i = stageOf(checks); return i + 1 < STAGE_AT.length ? STAGE_AT[i + 1] - checks : 0; }

    /** tick or untick a task for today; changes s and returns the face it earns, or null */
    static String toggleTask(JSONObject s, String id, String today) {
        try {
            JSONArray list = checksOn(s, today), next = new JSONArray();
            boolean on = has(list, id);
            int beforeStage = stageOf(totalChecks(s)), beforeStreak = streak(s, today), best = s.optInt("bestStreak");
            for (int i = 0; i < list.length(); i++) if (!id.equals(list.optString(i))) next.put(list.optString(i));
            if (!on) next.put(id);
            if (s.optJSONObject("checks") == null) s.put("checks", new JSONObject());
            s.getJSONObject("checks").put(today, next);
            s.put("xp", Math.max(0, s.optInt("xp") + (on ? -TASK_XP : TASK_XP)));
            if (on) return null;
            int n = totalChecks(s), st = streak(s, today);
            s.put("bestStreak", Math.max(best, st));
            s.put("lastStreak", st);
            if (stageOf(n) > beforeStage) return "starry";
            if (st > beforeStreak && st > best && best > 0) return "cool";
            if (st == 7 && beforeStreak == 6) return "love";
            if (toNext(n) == 1) return "starry";
            return "hop";
        } catch (JSONException e) { throw new IllegalStateException(e); }
    }

    /** at start-up: was a streak lost since last time? changes lastStreak, returns "sad" or null */
    static String checkStreakLost(JSONObject s, String today) {
        int st = streak(s, today), last = s.optInt("lastStreak");
        try { s.put("lastStreak", st); } catch (JSONException ignored) { }
        return last > 0 && st == 0 ? "sad" : null;
    }

    /** today's ticks that belong to tasks still on the list */
    static int doneToday(JSONObject s, String today) {
        JSONArray tasks = s.optJSONArray("tasks"), list = checksOn(s, today); int n = 0;
        if (tasks != null) for (int i = 0; i < tasks.length(); i++) if (has(list, tasks.optJSONObject(i).optString("id"))) n++;
        return n;
    }

    /** The face to show on the phone. A flash wins; then night; then today's ticks and the evening. */
    static String faceOf(JSONObject s, String flash, long now) {
        if (flash != null) return flash;
        Calendar c = Calendar.getInstance(); c.setTimeInMillis(now);
        int h = c.get(Calendar.HOUR_OF_DAY);
        if (h >= 23 || h < 6) return "sleepy";
        String today = dayOf(c);
        int done = doneToday(s, today), all = s.optJSONArray("tasks") == null ? 0 : s.optJSONArray("tasks").length();
        if (all > 0 && done >= all) return "laugh";
        if (done > 0) return "focus";
        if (h >= 20) return "worry";
        return "normal";
    }

    static String bubble(String face) {
        switch (face) {
            case "detective": return "Hani ders?";
            case "angry": return "Derse dön!";
            case "sulk": return "Küstüm.";
            case "worry": return "Hiç görev yok…";
            case "dizzy": return "Mola ver!";
            case "laugh": return "Hepsi bitti!";
            case "cry": return "Yarım kaldı…";
            case "sad": return "Serimiz bozuldu";
            case "starry": return "Az kaldı!";
            case "cool": return "Rekor!";
            case "love": return "7 gün!";
            case "hop": return "Yaşasın!";
            case "focus": return "Devam!";
            case "sleepy": return "Uyku vakti";
            default: return "Hadi başlayalım";
        }
    }

    /** outfits and how they open (logic.js UNLOCKS), in the same order */
    static final String[] OUTFITS = {"headphones", "frog", "strawberry", "cat", "flowers", "mushroom", "beret", "party", "grad", "crown"};
    static final String[] OUTFIT_NAMES = {"Kulaklık", "Kurbağa", "Çilek", "Kedi bere", "Çiçek tacı", "Mantar", "Ressam beresi", "Parti şapkası", "Mezuniyet kepi", "Taç"};
    static final String[] OUTFIT_RULES = {"İlk odak oturumu", "3 günlük seri", "10 görev", "Gece oturumu", "7 günlük seri", "25 görev", "10 saat toplam odak", "Claude evresi", "Usta evresi", "30 günlük seri"};
    static boolean unlocked(JSONObject s, int i) {
        int n = totalChecks(s), best = s.optInt("bestStreak");
        switch (i) {
            case 0: return s.optInt("sessions") >= 1;
            case 1: return best >= 3;
            case 2: return n >= 10;
            case 3: return s.optBoolean("nightSession");
            case 4: return best >= 7;
            case 5: return n >= 25;
            case 6: return s.optInt("focusMin") >= 600;
            case 7: return stageOf(n) >= 1;
            case 8: return stageOf(n) >= 2;
            default: return best >= 30;
        }
    }
    static List<String> unlocked(JSONObject s) { List<String> l = new ArrayList<>(); for (int i = 0; i < OUTFITS.length; i++) if (unlocked(s, i)) l.add(OUTFITS[i]); return l; }

    /** the outfit to draw: the chosen one, if it is still open */
    static String outfitOf(JSONObject s) {
        String o = s.isNull("outfit") ? null : s.optString("outfit", null);
        return o != null && unlocked(s).contains(o) ? o : "none";
    }
}
