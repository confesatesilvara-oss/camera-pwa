#!/bin/sh
# Публикация на GitHub Pages: проверяет, собирает и отправляет папку dist в ветку gh-pages.
# Запуск: npm run deploy
set -e
npm test
npm run build
touch dist/.nojekyll
REMOTE=$(git remote get-url origin)
cd dist
rm -rf .git
git init -q -b gh-pages
git add -A
git -c user.name="$(git -C .. config user.name)" -c user.email="$(git -C .. config user.email)" commit -q -m "deploy: $(date '+%Y-%m-%d %H:%M')"
git push -q -f "$REMOTE" gh-pages
rm -rf .git
echo "Опубликовано."
