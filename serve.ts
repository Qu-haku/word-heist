import { readFile, realpath } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, isAbsolute, relative, sep } from 'node:path';

const types = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
]);

createServer(async (request, response) => {
  try {
    const target = request.url ?? '/';
    decodeURI(target);
    const { pathname } = new URL(target, 'http://localhost');
    const path = pathname === '/' || pathname === '/game/' ? '/game/index.html' : pathname;
    const gamePath = path.startsWith('/src/') ? '/game' + path : path;
    const type = types.get(extname(gamePath));
    if (!type || !/^\/game\/(?:index\.html|src\/[a-z-]+\.js)$/.test(gamePath)) {
      response.writeHead(404).end('Not found');
      return;
    }
    try {
      const gameRoot = await realpath(new URL('./game/', import.meta.url));
      const filePath = await realpath(new URL('.' + gamePath, import.meta.url));
      const relativePath = relative(gameRoot, filePath);
      if (!relativePath || relativePath === '..' || relativePath.startsWith('..' + sep) || isAbsolute(relativePath)) {
        response.writeHead(404).end('Not found');
        return;
      }
      const file = await readFile(filePath);
      response.writeHead(200, { 'Content-Type': type }).end(file);
    } catch {
      response.writeHead(404).end('Not found');
    }
  } catch {
    response.writeHead(400).end('Bad request');
  }
}).listen(8080, 'localhost', () => console.log('http://localhost:8080'));
