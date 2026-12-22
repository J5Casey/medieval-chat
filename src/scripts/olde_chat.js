// Medieval Chat: the panel side. Loaded by our copies of chat.xml (the chat box) and citadel_hud_top_bar_chat.xml
// (the speech bubbles over the top bar). Every 0.15 s it rewrites the newest chat lines and pings on screen, and
// chat.xml's enter key goes through OldeChatSubmit() so what you send can be rewritten too.
// "/medieval" cycles the mode: all (screen + what you send) -> screen (only what you see) -> send (only what you send)
// -> off. "/medieval all|screen|send|off" picks one. Starts off each game launch; kept on the top UI panel until the game closes.
// Start a message with "\" to send it exactly as typed.
// The hooks follow the uwuify mod (gamebanana.com/mods/756694): which labels hold the text, and sending through
// the CitadelChatInputSubmitted event from chat.xml's oninputsubmit (a panel event set from JS is ignored).
(function () {
  "use strict";
  var MODES = ["all", "screen", "send", "off"];
  var SAY = { all: "all chat, thine and theirs", screen: "only what thou seest", send: "only what thou sendest", off: "off" };
  var A_OUT = "olde_out", A_SRC = "olde_src", A_COUNT = "olde_count", A_SENT = "olde_sent";
  var MAX_PER_LABEL = 3, MAX_SENT = 10, MAX_CHARS = 1024;

  var ctx = $.GetContextPanel(), root = ctx;
  while (root.GetParent()) root = root.GetParent();
  function alive(p) { try { return !!(p && p.IsValid()); } catch (e) { return false; } }
  function bare(t) { return t.replace(/<[^>]*>|&#?\w+;|\s+/g, ""); }

  // what we sent, kept on the top panel so both the chat box and the bubbles know it when it comes back
  function sent() { try { return JSON.parse(root.GetAttributeString(A_SENT, "[]")); } catch (e) { return []; } }
  function remember(t) { var s = sent(); s.push(t); if (s.length > MAX_SENT) s.shift(); root.SetAttributeString(A_SENT, JSON.stringify(s)); }

  function mode() { var m = root.GetAttributeString("olde_mode", "off"); return MODES.indexOf(m) < 0 ? "off" : m; }
  function screenOn() { var m = mode(); return m === "all" || m === "screen"; }
  function sendOn() { var m = mode(); return m === "all" || m === "send"; }
  function toast(text) {   // a short note over the chat box, gone in 2 seconds
    for (var c of root.Children()) if (c && c.IsValid() && String(c.id).indexOf("OldeToast") === 0) c.DeleteAsync(0);
    var l = $.CreatePanel("Label", root, "OldeToast" + Date.now(), { text: text, hittest: "false" });
    Object.assign(l.style, { horizontalAlign: "left", verticalAlign: "bottom", margin: "0px 0px 330px 24px", fontSize: "22px",
      fontWeight: "bold", color: "#e8d9a8", textShadow: "0px 0px 4px 3.0 #000000", zIndex: "120" });
    $.Schedule(2, function () { if (l.IsValid()) l.DeleteAsync(0); });
  }

  function rewrite(label, ping) {
    if (!alive(label)) return;
    var now = label.text;
    if (!now || now.indexOf("{") !== -1) return;   // empty, or a {s:...} the game has not filled in yet
    var src = label.GetAttributeString(A_SRC, ""), out = label.GetAttributeString(A_OUT, "");
    if (!screenOn()) { if (src && now === out && out !== src) label.text = src; return; }   // put the original back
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

  // sending: chat.xml's enter key calls OldeChatSubmit(); if anything goes wrong it sends as typed.
  var input = ctx.FindChildTraverse("ChatInput");
  if (input) {
    var last = 0;
    var g = typeof globalThis !== "undefined" ? globalThis : Function("return this")();
    g.OldeChatSubmit = function () {
      try {
        var t = Date.now();
        if (t - last < 100) return;   // enter can fire twice
        last = t;
        var typed = input.text || "";
        var cmd = /^\s*\/medieval(?:\s+(\w+))?\s*$/i.exec(typed);
        if (cmd) {   // never sent
          var want = (cmd[1] || "").toLowerCase(), next = MODES[(MODES.indexOf(mode()) + 1) % MODES.length];
          var m = MODES.indexOf(want) >= 0 ? want : want === "on" ? "all" : next;
          root.SetAttributeString("olde_mode", m);
          toast("Medieval Chat: " + SAY[m] + (m === "off" ? "" : ". Hark!"));
          input.text = "";   // an empty submit sends nothing and closes the chat box
        } else if (/^\s*\\/.test(typed)) {   // escape, like in code
          typed = typed.replace(/^\s*\\/, "");
          remember(typed);   // and don't rewrite it on our own screen either
          input.text = typed;
        } else if (sendOn() && typed.trim() && typed[0] !== "/") {   // leave /commands alone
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
