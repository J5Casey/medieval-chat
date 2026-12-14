// Ye Olde Chat: the panel side. Loaded by our copies of chat.xml (the chat box) and citadel_hud_top_bar_chat.xml
// (the speech bubbles over the top bar). Every 0.15 s it rewrites the newest chat lines and pings on screen.
// HERALD (set by build.sh): also rewrite what you type before it is sent, so everyone sees it. Start a message
// with "\" to send it as typed.
// The hooks follow the uwuify mod (gamebanana.com/mods/756694): which labels hold the text, and sending through
// the CitadelChatInputSubmitted event from chat.xml's oninputsubmit (a panel event set from JS is ignored).
(function () {
  "use strict";
  var HERALD = __HERALD__;
  var A_OUT = "olde_out", A_SRC = "olde_src", A_COUNT = "olde_count", A_SENT = "olde_sent";
  var MAX_PER_LABEL = 3, MAX_SENT = 10, MAX_CHARS = 1024;

  var ctx = $.GetContextPanel(), root = ctx;
  while (root.GetParent()) root = root.GetParent();
  function alive(p) { try { return !!(p && p.IsValid()); } catch (e) { return false; } }
  function bare(t) { return t.replace(/<[^>]*>|&#?\w+;|\s+/g, ""); }

  // what we sent, kept on the top panel so both the chat box and the bubbles know it when it comes back
  function sent() { try { return JSON.parse(root.GetAttributeString(A_SENT, "[]")); } catch (e) { return []; } }
  function remember(t) { var s = sent(); s.push(t); if (s.length > MAX_SENT) s.shift(); root.SetAttributeString(A_SENT, JSON.stringify(s)); }

  function rewrite(label, ping) {
    if (!alive(label)) return;
    var now = label.text;
    if (!now || now.indexOf("{") !== -1) return;   // empty, or a {s:...} the game has not filled in yet
    var src = label.GetAttributeString(A_SRC, ""), out = label.GetAttributeString(A_OUT, "");
    if (!src && sent().some(function (t) { return bare(t) === bare(now); })) {   // our own words, already olde
      label.SetAttributeString(A_SRC, now); label.SetAttributeString(A_OUT, now); return;
    }
    if (src && now === src) { label.text = out; return; }            // the game put the original back
    if (out && (now === out || bare(now) === bare(out))) return;      // already done
    var repeatPing = ping && !!src && now.replace(/!+$/, "") === src.replace(/!+$/, "");
    var n = label.GetAttributeInt(A_COUNT, 0);
    if (!repeatPing && n >= MAX_PER_LABEL) return;                    // a label the game keeps changing: give up
    out = ping ? oldeifyPing(now) : oldeify(now, true);
    label.SetAttributeString(A_SRC, now); label.SetAttributeString(A_OUT, out);
    if (!repeatPing) label.SetAttributeInt(A_COUNT, n + 1);
    label.text = out;
  }

  // sending (herald only): chat.xml's enter key calls OldeChatSubmit(); anything wrong and it sends as typed
  var input = ctx.FindChildTraverse("ChatInput");
  if (HERALD && input) {
    var last = 0;
    var g = typeof globalThis !== "undefined" ? globalThis : Function("return this")();
    g.OldeChatSubmit = function () {
      try {
        var t = Date.now();
        if (t - last < 100) return;   // enter can fire twice
        last = t;
        var typed = input.text || "";
        if (/^\s*\\/.test(typed)) {   // "\" first: send the rest exactly as typed (escape, like in code)
          typed = typed.replace(/^\s*\\/, "");
          remember(typed);   // and don't rewrite it on our own screen either
          input.text = typed;
        } else if (typed.trim() && typed[0] !== "/") {   // leave /commands alone
          var olde = oldeify(typed, true).slice(0, MAX_CHARS);
          remember(olde);
          input.text = olde;
        }
      } catch (e) { $.Msg("[olde] " + e); }
      $.DispatchEvent("CitadelChatInputSubmitted", input);
    };
  }

  if (ctx.GetAttributeString("olde_loaded", "") === "1") return;
  ctx.SetAttributeString("olde_loaded", "1");

  var list = null, bubbles = false;
  function start() {
    list = ctx.FindChildTraverse("ChatMessages");
    if (!list) { list = ctx.FindChildTraverse("Messages"); bubbles = !!list; }
    if (!list) { $.Schedule(0.5, start); return; }
    tick();
  }
  function tick() {
    if (!alive(list)) { list = null; $.Schedule(0.5, start); return; }
    try {
      var count = list.GetChildCount();
      for (var i = Math.max(0, count - 12); i < count; i++) {   // only the newest lines change
        var m = list.GetChild(i);
        if (!m) continue;
        if (bubbles) { var b = m.FindChildTraverse("MessageText"); if (b) rewrite(b, /!!$/.test(b.text || "")); continue; }
        rewrite(m.FindChildTraverse("PingLabel"), true);
        var text = m.FindChildrenWithClassTraverse("Text")[0];
        if (text && text.GetChildCount() > 0) rewrite(text.GetChild(0), false);
      }
    } catch (e) { $.Msg("[olde] " + e); }
    $.Schedule(0.15, tick);
  }
  start();
})();
