# prompt-hasher

Prompt files drift. An editor adds a trailing space, a Windows checkout flips
the line endings, and every digest in the review notes stops matching. This CLI
normalizes a prompt body first and hashes it with SHA-256, so the same text
always produces the same result.

It started as a check on the prompt templates for a few rpc endpoint helpers,
where a whitespace diff should never look like a content change.

## What it does

- reads files directly, or every `.md` file inside a directory
- rewrites CRLF and lone CR to `\n`
- applies Unicode NFKC folding
- strips trailing spaces and tabs from each line
- collapses runs of three or more newlines into one blank line
- trims the body, then hashes it with SHA-256
- prints a short prefix, the file name, and the normalized byte count

## Usage

```sh
node --experimental-strip-types src/cli.ts prompts/
```

```
3f2a91c4d1e0  rpc-timeout.md  412b
8b7c0e55aa19  rpc-retry.md    287b
```

`--json` prints an array instead of lines. `--short 16` lengthens the prefix,
`--lower` folds case before hashing, and `--keep-trailing` / `--no-collapse`
turn the two cleanup steps off.

## Caveats

- the digest covers the normalized body, not the file name or the flags
- NFKC folding can merge characters that look distinct in an editor
- `--short` values below 6 are rejected to keep collisions unlikely

## Tests

```sh
npm test
```
