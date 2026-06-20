# Quickstart

Run the CLI with Node 22 and the experimental type stripping flag.

```
node --experimental-strip-types app/cli.ts inspect --vault vault.json
node --experimental-strip-types app/cli.ts restore --vault vault.json --out payload.bin --candidates list.txt
node --experimental-strip-types app/cli.ts paths --prefix 1852' --accounts 0,1 --indexes 0
```

All operations are local and deterministic. No network calls are made.
