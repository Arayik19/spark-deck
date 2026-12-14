## Branch names

Name every branch `type-ticketnumber-description`. No other branch names.

- `type` is one of `feature`, `bugfix`, `refactor`, `hotfix`.
  - `feature`: new behaviour or setup.
  - `bugfix`: fixes something that is broken, found during normal work.
  - `refactor`: changes structure without changing behaviour.
  - `hotfix`: an urgent fix for something already released.
- `ticketnumber` is the GitHub issue number, without `#`. If there is no issue yet, open one first.
- `description` is short kebab-case: lowercase letters and digits, words joined with `-`, at most 5 words.

CI checks this on every pull request (`.github/workflows/branch-name.yml`) and fails if the name does not match. The pattern is:

```
^(feature|bugfix|refactor|hotfix)-[0-9]+-[a-z0-9]+(-[a-z0-9]+){0,4}$
```

### Correct

```
feature-7-eas-build
bugfix-11-swipe-threshold
refactor-14-round-engine
hotfix-23-iap-restore
```

### Wrong

```
feature/7-eas-build            # slash instead of hyphen
feat-7-eas-build               # type not in the list
feature-eas-build              # no ticket number
feature-#7-eas-build           # "#" in the ticket number
feature-7-EAS_Build            # uppercase and underscore
feature-7-configure-eas-build-and-ship-first-testflight   # description too long
claude/project-thread-ozk8uw   # arbitrary name
```
