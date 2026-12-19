package com.onur.calisma;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;

/** The same cases as the desktop's logic.test.js, for the rules both apps share. */
public class LogicTest {
    private static JSONObject withDays(int... ticksPerDayAgo) throws Exception {
        JSONObject s = Logic.fresh(), c = s.getJSONObject("checks");
        for (int i = 0; i < ticksPerDayAgo.length; i++) {
            JSONArray a = new JSONArray(); for (int k = 0; k < ticksPerDayAgo[i]; k++) a.put("x" + k);
            if (a.length() > 0) c.put(Logic.addDays("2026-12-19", -i), a);
        }
        return s;
    }

    @Test public void daysCrossMonthsAndYears() {
        assertEquals("2026-12-31", Logic.addDays("2027-01-01", -1));
        assertEquals("2026-03-01", Logic.addDays("2026-02-28", 1));
    }

    @Test public void streakCountsBackAndKeepsAnOpenToday() throws Exception {
        assertEquals(3, Logic.streak(withDays(1, 2, 1, 0, 1), "2026-12-19"));
        assertEquals(2, Logic.streak(withDays(0, 1, 1), "2026-12-19")); // today open
        assertEquals(0, Logic.streak(withDays(0, 0, 1), "2026-12-19"));
    }

    @Test public void stages() {
        assertEquals(0, Logic.stageOf(9)); assertEquals(1, Logic.stageOf(10)); assertEquals(2, Logic.stageOf(40));
        assertEquals(1, Logic.toNext(9)); assertEquals(0, Logic.toNext(55));
    }

    @Test public void tickGivesXpAndUntickTakesItBack() throws Exception {
        JSONObject s = Logic.fresh();
        assertEquals("hop", Logic.toggleTask(s, "t1", "2026-12-19"));
        assertEquals(10, s.getInt("xp"));
        assertTrue(Logic.isChecked(s, "t1", "2026-12-19"));
        assertNull(Logic.toggleTask(s, "t1", "2026-12-19"));
        assertEquals(0, s.getInt("xp"));
        assertEquals(0, Logic.totalChecks(s));
    }

    @Test public void evolvingIsStarry() throws Exception {
        JSONObject s = withDays(0, 9); // 9 ticks yesterday, the 10th opens Claude
        assertEquals("starry", Logic.toggleTask(s, "t1", "2026-12-19"));
        assertEquals(1, Logic.stageOf(Logic.totalChecks(s)));
    }

    @Test public void lostStreakIsSadOnce() throws Exception {
        JSONObject s = withDays(0, 0, 1); s.put("lastStreak", 4);
        assertEquals("sad", Logic.checkStreakLost(s, "2026-12-19"));
        assertNull(Logic.checkStreakLost(s, "2026-12-19"));
    }

    @Test public void outfitsOpenByTheRules() throws Exception {
        JSONObject s = withDays(4, 4, 2); s.put("bestStreak", 3); s.put("outfit", "frog");
        assertTrue(Logic.unlocked(s).contains("frog")); assertTrue(Logic.unlocked(s).contains("strawberry"));
        assertEquals("frog", Logic.outfitOf(s));
        s.put("outfit", "crown");
        assertEquals("none", Logic.outfitOf(s));
    }
}
