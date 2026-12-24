import { writeFile } from 'node:fs/promises'
await writeFile(
  'out/index.html',
  '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=./en/"><title>Luma · Office lighting</title><a href="./en/">English</a> · <a href="./ar/" lang="ar">العربية</a></html>',
)
