# Example: diagnosing a failed Maven build

## Naive (token-gobbling) approach

```
$ mvn test
[... 4,800 lines of Maven/Surefire output streamed into the agent's context ...]
```

The agent reads all 4,800 lines to find the one relevant error, at full token cost,
and risks losing track of the actual failure amid unrelated INFO/WARN noise.

## Token-frugal approach

```
$ run-quiet -- mvn test
FAIL: mvn test (exit 1)
--- last 40 lines (full log: /tmp/run-quiet.ab12cd.log) ---
[ERROR] Tests run: 214, Failures: 1, Errors: 0, Skipped: 3
[ERROR] FooServiceTest.testParsesEmptyInput:42 expected:<200> but was:<500>
[ERROR] Please refer to /project/target/surefire-reports for the individual test results.
```

The agent gets exactly the failing test, the assertion, and exit status — 5 lines
instead of 4,800. If it needs more (e.g. the stack trace above the assertion), it can
grep the full log file directly (`grep -A 20 'testParsesEmptyInput' /tmp/run-quiet...`)
without re-paying for the rest of the log.

---

# Example: waiting for a server to become ready

## Naive approach

Agent runs the server in the foreground or repeatedly polls with `curl`/`tail -f`,
streaming partial startup logs into context on every check.

## Token-frugal approach

```
$ ./start-server.sh > server.log 2>&1 &
$ wait-for-log server.log "Started .* in [0-9.]+ seconds" 60
MATCH: 2026-07-21T10:00:03  Started Application in 3.482 seconds
```

One blocking call, one line back. If the server never starts, the tool times out
with a short message instead of an ever-growing log dump.

---

# Example: reading one field from an API response

## Naive approach

```
$ curl -s https://api.example.com/status
{"status":"ok","version":"3.4.1","uptime_s":128341,"checks":[{"name":"db","ok":true}, ... ]}
```

Agent reads the entire JSON blob to find `status`.

## Token-frugal approach

```
$ curl -s https://api.example.com/status | json-peek - .status
.status: ok
```
