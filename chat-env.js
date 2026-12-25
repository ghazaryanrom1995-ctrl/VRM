/* The price, text and chat files are plain browser scripts that fill window.*. This lets worker code load the same files
   (one source for prices and answers). Import it before them. */
globalThis.window = globalThis;
