# Fastest Log Secret Redactor: Mask PII & Keys

[![Make.fun](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![Rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/Jhoni1098/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![Reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/Jhoni1098/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

Replaces every API key with [KEY], then every email address with [EMAIL],
then every card number with [CARD], in that order, and leaves every other
byte of the log exactly as it was.

The file is read and written as latin1, so the text stays a one-byte string
and non-ASCII bytes pass through unchanged: every character the patterns
name is ASCII, and bytes at or above 128 are non-word characters to the
patterns either way. Keys and cards use the brief's patterns. Emails are
found by a hand-written scan anchored on '@' with indexOf instead of the
email regular expression, whose local part backtracks over every word in
the log; the scan takes the same leftmost matches, including the greedy
domain rule, at a fraction of the cost.

## Run

Node.js 22, standard library only, no network:

    node main.ts

It reads the one file in /input (or MAKEFUN_INPUT_DIR) and writes the
redacted log to the matching .out file in /output (or MAKEFUN_OUTPUT_DIR).
INPUT_PATH and OUTPUT_PATH override both paths for local testing.
