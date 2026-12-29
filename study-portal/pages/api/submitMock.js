const { getAuthUser } = require('@/lib/apiAuth');
const { createClient } = require('@supabase/supabase-js');
const { scoreMockPlay } = require('@/lib/scoring');

function getServiceClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;
  if (!supabaseUrl || !supabaseServiceKey) return null;
  return createClient(supabaseUrl, supabaseServiceKey);
}

const _scoringCache = new Map(); // test_id -> {at, promise}
const SCORING_TTL_MS = 10 * 60 * 1000;

async function getScoringBundle(supabase, test_id) {
  const key = String(test_id);
  const hit = _scoringCache.get(key);
  if (hit && Date.now() - hit.at < SCORING_TTL_MS) return hit.promise;
  const promise = (async () => {
    const { data: groups } = await supabase
      .from('mock_groups')
      .select('*,subject(*)')
      .eq('test', test_id);
    const sectionRows = (groups || []).filter(
      (s) => s.type === 'subject' || (s.subject != null && s.module == null),
    );
    const { data: moduleRowsRaw } = (groups || []).length
      ? await supabase
          .from('mock_groups')
          .select('*,module(*)')
          .in('parent_sub', groups.map((g) => g.id))
      : { data: [] };
    const moduleRows = (moduleRowsRaw || []).filter((m) => m.module);
    const { data: questions } = moduleRows.length
      ? await supabase
          .from('mock_questions')
          .select('id,parent,type,options')
          .in('parent', moduleRows.map((m) => m.module.id))
      : { data: [] };
    return { sectionRows, moduleRows, questions: questions || [] };
  })();
  _scoringCache.set(key, { at: Date.now(), promise });
  return promise;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let user = await getAuthUser(req);
  let renewedSession = null;
  if (!user && typeof req.body?.refresh_token === 'string' && req.body.refresh_token.length > 10) {
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 10000);
      const r = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`,
        {
          method: 'POST',
          headers: {
            apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ refresh_token: req.body.refresh_token }),
          signal: ctl.signal,
        },
      );
      clearTimeout(timer);
      if (r.ok) {
        const s = await r.json();
        if (s?.user?.email && s.access_token) {
          user = s.user;
          renewedSession = { access_token: s.access_token, refresh_token: s.refresh_token };
        }
      }
    } catch (e) {
      /* fall through to 401 */
    }
  }
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { test_id, report, data: miscData, duration } = req.body;

  if (!test_id) {
    return res.status(400).json({ error: 'Missing test_id' });
  }

  const supabase = getServiceClient();
  if (!supabase) {
    return res.status(500).json({ error: 'Server configuration error' });
  }

  try {
    const { openMock } = await import('@/lib/mockAccess'); // must be import(): with require() it arrives as a promise and the check never ran
    const gate = await openMock(Number(test_id), user.email);
    if (gate.error) return res.status(gate.status).json({ error: gate.error });
  } catch (e) {
    console.error('submitMock access check:', e && e.message);
  }

  try {
    let canonicalScore = null;
    let statAttempted = null, statCorrect = null, statMaxMarks = null;
    try {
      const { sectionRows, moduleRows, questions } = await getScoringBundle(supabase, test_id);
      const scored = scoreMockPlay(sectionRows, moduleRows, questions, report || []);
      if (scored && Number.isFinite(scored.total.score)) {
        canonicalScore = scored.total.score;
        statAttempted = Number.isFinite(scored.total.attempted) ? scored.total.attempted : null;
        statCorrect = Number.isFinite(scored.total.correct) ? scored.total.correct : null;
        statMaxMarks = Number.isFinite(scored.total.maxMarks) ? scored.total.maxMarks : null;
      }
    } catch (e) {
      canonicalScore = null;
    }

    try {
      const sig = (rep) =>
        JSON.stringify(
          (Array.isArray(rep) ? rep : [])
            .map((r) => [String(r?.id), String(r?.value ?? r?.text ?? "")])
            .sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0)),
        );
      const since = new Date(Date.now() - 6 * 3600 * 1000).toISOString();
      const { data: recent } = await supabase
        .from('mock_plays')
        .select('*')
        .eq('test_id', test_id)
        .eq('user', user.email)
        .gte('created_at', since)
        .order('created_at', { ascending: false })
        .limit(5);
      const mine = sig(report);
      const same = (recent || []).find((p) => sig(p.report) === mine);
      if (same && (report || []).length > 0) {
        return res.status(200).json({ data: same, duplicate: true, session: renewedSession });
      }
    } catch (e) {
      /* dedupe is best-effort, never block a submission */
    }

    // Try full insert with all columns
    let result = await supabase
      .from('mock_plays')
      .insert({
        test_id: test_id,
        status: 'completed',
        report: report || [],
        user: user.email,
        name: user.user_metadata?.full_name || user.email,
        duration: Number.isFinite(Number(duration)) ? Math.round(Number(duration)) : null,
        score: canonicalScore,
        attempted: statAttempted,
        correct: statCorrect,
        max_marks: statMaxMarks,
      })
      .select();

    // If full insert fails (likely missing columns), retry with minimum columns
    if (result.error) {
      result = await supabase
        .from('mock_plays')
        .insert({
          test_id: test_id,
          status: 'completed',
          report: report || [],
          user: user.email,
          score: canonicalScore,
        })
        .select();
    }

    if (result.error) {
      result = await supabase
        .from('mock_plays')
        .insert({
          test_id: test_id,
          status: 'completed',
          report: report || [],
          user: user.email,
        })
        .select();
    }

    if (result.error) {
      return res.status(500).json({ error: result.error.message, details: result.error });
    }

    if (result.data && result.data.length > 0) {
      const tabs = Math.round(Number(req.body?.tab_switches));
      if (Number.isFinite(tabs) && tabs > 0) {
        try {
          await supabase.from('mock_plays').update({ tab_switches: tabs }).eq('id', result.data[0].id);
          result.data[0].tab_switches = tabs;
        } catch (e) { /* column not added yet */ }
      }
      return res.status(200).json({ data: result.data[0], session: renewedSession });
    }

    return res.status(500).json({ error: 'Insert returned no data' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
