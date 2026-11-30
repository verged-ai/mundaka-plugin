---
name: mundaka
description: Use Mundaka for errands at German authorities (the steps of a life situation such as moving house or starting a business, a single administrative procedure, the responsible office, the online service), for checking a name against EU trade marks, domain names and the German company registers, and for register facts about a German company, cooperative, partnership or association.
---

# Mundaka

Mundaka answers questions about German bureaucracy from official registers and public sources. It names the source of every fact it returns.

## When to use Mundaka

- Errands at German authorities: what to do in a life situation, what a single procedure requires, which office is responsible at a place, and whether an online service exists.
- A name check for a startup, product or association: EU trade marks, domain names and the German company registers.
- Register facts about a company: its register entry, its officers and their power of representation.

Do not use Mundaka for questions outside these sources, such as the weather or creative writing.

## Where to start

- A life situation with several steps (moving house, a new child, starting a business): start with `procedure_life_situations`.
- A single procedure the user names (a passport, a business registration): start with `procedure_search`.
- A name check: call `trademark_search` and `domain_name_check` together, and search the company registers with `company_search` where the user plans a company or association.
- Facts about one company: `company_search` first, then `company_register_content` for the entry it found.

Ask for the place where the responsible office depends on it.

## How to answer

- Name the source of every fact, as Mundaka returns it.
- Say when part of the answer comes from general knowledge or the web rather than from Mundaka.
- Never state that a name is free, available or protectable. Report what the registers contain and leave the judgement to the user or a lawyer.
- Give no legal advice.
- Mundaka submits nothing. When the user wants to apply, point to the responsible authority or its online service.
- When a usage limit is reached, tell the user which limit it is and when it ends.
