#!/bin/sh
# Runs inside node:22 container on a private Docker network with a local Verdaccio registry.
set -e
REG=http://v12reg:4873
npm install -g npm@12 >/dev/null 2>&1
echo "npm $(npm --version)"
echo "//v12reg:4873/:_authToken=local-test-only" > /root/.npmrc
for n in gate-ok gate-bad gate-pending; do
  cp -r /work/pkgs/$n /tmp/$n && cd /tmp/$n && npm publish --registry $REG >/dev/null 2>&1 && echo "published $n"
done
cp -r /work/app /tmp/app && cd /tmp/app
echo "--- A: lockfile only (scripts blocked by default)"
npm install --registry $REG --ignore-scripts >/dev/null 2>&1
grep -c '"resolved"' package-lock.json | sed 's/^/resolved entries: /'
cp package.json /work/out/package.before.json; cp package-lock.json /work/out/package-lock.json
echo "--- B: wait for allowScripts from write_policy"
while [ ! -f /work/out/package.policy.json ]; do sleep 1; done
cp /work/out/package.policy.json package.json
rm -rf node_modules
npm install --registry $REG > /work/out/install.log 2>&1 || true
for n in gate-ok gate-bad gate-pending; do
  if [ -f node_modules/$n/POSTINSTALL_RAN ]; then echo "$n: postinstall RAN"; else echo "$n: postinstall blocked"; fi
done
echo "--- npm approve-scripts --allow-scripts-pending"
npm approve-scripts --allow-scripts-pending 2>&1 | head -12 || true
