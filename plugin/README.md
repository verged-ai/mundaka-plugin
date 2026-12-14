# Mundaka

![Mundaka](.claude-plugin/icon.png)

Mundaka helps people in Germany with the bureaucracy of everyday life, inside the AI assistant they already use. It answers from official registers and public sources and names the source of every answer.

## What the plugin does

- **Errands at German authorities.** The steps of a life situation such as moving house or renewing a passport, the office responsible at a place, the online service where one exists, and the requirements, documents, costs and deadlines of a single procedure. Sources: the Federal Information Management (FIM), the portal network PVOG and a curated procedure map.
- **Name checks.** EU trade marks and international registrations designating the EU in the EUIPO register, domain names under the endings de, com, eu, io and ai, and the German company registers.
- **Company facts.** Commercial, cooperative, partnership and association registers through the Registerportal der Länder, including officers and their power of representation.

Mundaka reports what a source contains. It gives no legal advice, never states that a name is free, available or protectable, and submits no application.

## What the plugin contains and connects to

The plugin holds one skill, which tells the assistant when to use Mundaka and where to start, and connects the assistant to the Mundaka server, a remote server operated by Verged.

Nothing runs on the user's computer. When the assistant calls a Mundaka tool, the question and the tool arguments (for example a place, a procedure or a name to check) are sent to the Mundaka server. Mundaka reads public sources to answer and stores nothing about the user's situation.

## What the tools can change

All tools of the Mundaka server only read, except one. The tool account_delete deletes the user's own Mundaka account or guest access, with its sessions, tokens and usage records. This cannot be undone. No tool sends messages, publishes content, makes payments or changes anyone else's access.

## Getting started

No account is needed. On the connect page, choose to continue without an account and accept the terms. Usage limits apply to guest access; when one is reached, Mundaka names the limit and when it resets.

## Links

- [Terms of use](https://verged.ai/solutions/mundaka/terms)
- [Privacy policy](https://verged.ai/solutions/mundaka/privacy)
- [Support](https://verged.ai/solutions/mundaka/support)
- [Documentation](https://verged.ai/solutions/mundaka/connector)

Mundaka is a product of Verged and is not a service of any public authority.

## License

MIT, see [LICENSE](LICENSE).
