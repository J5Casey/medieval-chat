#!/bin/bash
# Ye Olde Chat: two versions -> build/ye-olde-chat/{ye-olde-chat,ye-olde-chat-herald}/pak01_dir.vpk
#   ye-olde-chat         only what you see is rewritten (others see your messages as you typed them)
# Both hook chat.xml's oninputsubmit for the /yeolde on/off command.
#   ye-olde-chat-herald  also rewrites your messages before they are sent, so everyone reads them olde
# The layouts are Valve's chat.xml and citadel_hud_top_bar_chat.xml plus our <scripts> include and
# chat.xml's oninputsubmit: recheck them against the game's copies after Deadlock patches (dl extract + diff).
set -e; cd "$(dirname "$0")"
DL=../../tools/dl; OUT=../../build/ye-olde-chat
INC='	<scripts>\n		<include src="s2r://panorama/scripts/olde_chat.vjs_c" />\n	</scripts>'
node test/olde.test.mjs > /dev/null
for v in ye-olde-chat ye-olde-chat-herald; do
  W=work/$v; rm -rf $W; mkdir -p $W/src/panorama/{layout,scripts}
  herald=false; [ $v = ye-olde-chat-herald ] && herald=true
  { grep -v '^if (typeof module' src/scripts/olde_core.js; sed "s/__HERALD__/$herald/" src/scripts/olde_chat.js; } > $W/src/panorama/scripts/olde_chat.js
  for f in chat citadel_hud_top_bar_chat; do
    sed "0,/<\/styles>/s||&\n$INC|" src/layout/$f.xml | grep -v 'xml reconstructed' > $W/src/panorama/layout/$f.xml
  done
  sed -i 's|oninputsubmit="CitadelChatInputSubmitted();"|oninputsubmit="if (typeof OldeChatSubmit === \&apos;function\&apos;) { OldeChatSubmit(); } else { $.DispatchEvent(\&apos;CitadelChatInputSubmitted\&apos;, $.GetContextPanel().FindChildTraverse(\&apos;ChatInput\&apos;)); }"|' $W/src/panorama/layout/chat.xml
  grep -c olde_chat.vjs $W/src/panorama/layout/*.xml
  $DL panorama $W/src $W/game
  mkdir -p $OUT/$v; rm -f $OUT/$v/pak01_dir.vpk
  $DL vpk $W/game $OUT/$v/pak01_dir.vpk
done
ls -la $OUT/*/
