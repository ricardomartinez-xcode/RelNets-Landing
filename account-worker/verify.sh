set -eu
case "$1" in
 account-preview) spec=preview.json;;
 account) spec=client.json;;
 *) exit 1;;
esac
ssh -o BatchMode=yes -i ~/.ssh/atenea_hermes_ed25519 ubuntu@100.70.240.35 "python3 -c $(printf %q "$(cat register.py portal-smoke.py)") $1" < "$spec"
