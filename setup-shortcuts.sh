#!/bin/zsh
# Binds Jumper's menu commands to hotkeys in the Figma desktop app
# via macOS App Shortcuts (same as System Settings → Keyboard → App Shortcuts).
#
#   Ctrl+1…9        Go to View 1…9
#   Ctrl+Opt+1…9    Save View 1…9
#   Ctrl+0          Jump Back
#
# Run:   ./setup-shortcuts.sh          (add shortcuts)
#        ./setup-shortcuts.sh --remove (remove them again)
# Then quit and reopen Figma.

set -e
APP=com.figma.Desktop

if [[ "$1" == "--remove" ]]; then
  PLIST=~/Library/Preferences/$APP.plist
  for i in {1..9}; do
    /usr/libexec/PlistBuddy -c "Delete ':NSUserKeyEquivalents:Go to View $i'" $PLIST 2>/dev/null || true
    /usr/libexec/PlistBuddy -c "Delete ':NSUserKeyEquivalents:Save View $i'" $PLIST 2>/dev/null || true
  done
  /usr/libexec/PlistBuddy -c "Delete ':NSUserKeyEquivalents:Jump Back'" $PLIST 2>/dev/null || true
  killall cfprefsd 2>/dev/null || true
  echo "Removed Jumper shortcuts. Quit and reopen Figma."
  exit 0
fi

# Key codes: ^ = Ctrl, ~ = Option, @ = Cmd, $ = Shift
for i in {1..9}; do
  defaults write $APP NSUserKeyEquivalents -dict-add "Go to View $i" "^$i"
  defaults write $APP NSUserKeyEquivalents -dict-add "Save View $i" "^~$i"
done
defaults write $APP NSUserKeyEquivalents -dict-add "Jump Back" "^0"

echo "Shortcuts added:"
defaults read $APP NSUserKeyEquivalents
echo "\nQuit and reopen Figma for them to take effect."
