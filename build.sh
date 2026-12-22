#!/bin/bash
# Medieval Chat -> build/medieval-chat/pak01_dir.vpk (one mod; "/medieval" in chat picks all / screen / send / off).
# The layouts are Valve's chat.xml and citadel_hud_top_bar_chat.xml plus our <scripts> include and
# chat.xml's oninputsubmit: recheck them against the game's copies after Deadlock patches (dl extract + diff).
set -e; cd "$(dirname "$0")"
DL=../../tools/dl; OUT=../../build/medieval-chat
INC='	<scripts>\n		<include src="s2r://panorama/scripts/olde_chat.vjs_c" />\n	</scripts>'
node test/olde.test.mjs > /dev/null
W=work; rm -rf $W; mkdir -p $W/src/panorama/{layout,scripts}
{ grep -v '^if (typeof module' src/scripts/olde_core.js; cat src/scripts/olde_chat.js; } > $W/src/panorama/scripts/olde_chat.js
for f in chat citadel_hud_top_bar_chat; do
  sed "0,/<\/styles>/s||&\n$INC|" src/layout/$f.xml | grep -v 'xml reconstructed' > $W/src/panorama/layout/$f.xml
done
sed -i 's|oninputsubmit="CitadelChatInputSubmitted();"|oninputsubmit="if (typeof OldeChatSubmit === \&apos;function\&apos;) { OldeChatSubmit(); } else { $.DispatchEvent(\&apos;CitadelChatInputSubmitted\&apos;, $.GetContextPanel().FindChildTraverse(\&apos;ChatInput\&apos;)); }"|' $W/src/panorama/layout/chat.xml
grep -c olde_chat.vjs $W/src/panorama/layout/*.xml
$DL panorama $W/src $W/game
rm -rf $OUT; mkdir -p $OUT
$DL vpk $W/game $OUT/pak01_dir.vpk
