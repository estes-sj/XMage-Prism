# Security

Please report security problems privately, not in a public issue: use
[Report a vulnerability](https://github.com/estes-sj/xmage-tabletop/security/advisories/new) on GitHub.
Say what you found, how to reproduce it, and which commit or image you tested.

Problems in the rules engine itself belong to upstream [XMage](https://github.com/magefree/mage), unless one of the
changes in `patches/` causes them.

## Running a server

- Keep the original client's ports (17171, 17172) on `127.0.0.1`, the default. That protocol uses Java serialization.
  If you open them with `SWING_BIND`, set `ADMIN_PASSWORD`.
- Never expose the test-mode stack (`docker/compose.dev.yml`): it lets every player run cheats.
- Keep `.env` out of git and out of images. It holds your keys and webhook.
