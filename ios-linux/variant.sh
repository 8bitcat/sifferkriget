# Appvärdena för bygget i WSL (kopierat från santa-surfer/ios-linux b347d84 2026-12-13; Add & Conquer har bara en variant).
#   . ios-linux/variant.sh [sk]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-sk}
case "$VARIANT" in
  sk) APPNAMN=AddConquer; BUNDLE=io.eightbitcat.sifferkriget; APPID=6844266864; NAMN="Add \&amp; Conquer"; SCHEMA=addconquer ;;
  *) echo "okänd variant «$VARIANT» (bara sk)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
