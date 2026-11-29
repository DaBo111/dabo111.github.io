# Documentation for _data/*.yml files

## projects.yml

* `name`: Name of your project
* `descr`: Description of your project
* `demo`: Link to your project
* `tags`: List of technologies you used in your projects

Example of a project:

```yml
- name: project X
  descr: "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam"
  demo: https://example.com/
  tags:
    - tag: MongoDB
    - tag: Express
    - tag: AngularJS
    - tag: Node
```

## skills-frameworks.yml

* `name`: Name of your framework
* `weight`: Describes how good you know the framework - values from 1 up to 5 (a half such as 2.5 shows a half dot)

Example of a framework:

```yml
- name: Jekyll
  weight: 3
```

## skills-languages.yml

* `name`: Name of your programming language
* `weight`: Describes how good you know the language - values from 1 up to 5 (a half such as 2.5 shows a half dot)

Example of a language:

```yml
- name: CSS
  weight: 3
```

## skills-tools.yml

* `name`: Name of your dev tool
* `weight`: Describes how good you know the tool - values from 1 up to 5 (a half such as 2.5 shows a half dot)

Example of a dev tool:

```yml
- name: Git
  weight: 3
```

## timeline.yml

One entry per organisation, newest first. The timeline has two lanes, education on the left and experience on the right, along a shared time axis with the newest month at the top. Each card stretches over the months from its role's `from` to its `to`, so roles in the same lane should not overlap in time. Roles of one organisation with the same lane, `from` and `to` share a card. A very short role takes a little more height than its share of the axis, so its text fits.

From 600px wide, cards show everything: the full names and titles, topics, awards, details and tags. Narrower phones get compact cards with the short name, the short title, awards and dates.

The dates on the cards are written out in each language from `from`, `to` and `precision` (month names come from `_data/i18n.yml`).

* `name`: Name of the university or work place
* `short`: Shorter name for the compact phone cards (optional, defaults to `name`)
* `url`: Link for the name
* `also`: Other organisations shown next to the name, each with a `name` and `url` (optional)
* `logo`: Path to a logo image, relative to `assets/img/` (optional)
* `roles`: What you did there, in the order you want them listed. Each role has:
  * `title`: Role or degree
  * `topic`: What it was about, shown after the title (optional)
  * `short`: Shorter title for the compact phone cards (optional, defaults to `title`)
  * `type`: `education` or `experience`, which picks the lane
  * `from`: First month, as `"YYYY-MM"` in quotes, where the card starts on the time axis
  * `to`: Last month as `"YYYY-MM"`, or `present` (optional, defaults to `present`)
  * `precision`: `year` to show only the years of `from` and `to` (optional)
  * `awards`: Awards for this role, shown as gold badges (optional). Each is either a short name, or a `name` with a `url` to make the badge a link, plus an optional `i18n` map with translated `name`s
  * `details`: An extra line, hidden on compact phone cards (optional)
  * `tags`: List of keywords shown at the bottom of the card, hidden on compact phone cards (optional). Their translations live in `_data/i18n.yml` under `tags`
  * `i18n`: Translations of `title`, `topic`, `short` and `details`, per language (optional, see "Languages" below)

Example of a timeline entry:

```yml
- name: airbnb
  url: https://example.com/
  logo: "airbnb-logo.svg"
  roles:
    - title: Fullstack Developer
      topic: Payments team
      type: experience
      from: "2019-09"
      to: present
      tags:
        - React
        - Ruby
      i18n:
        fr:
          title: Développement full-stack
          topic: Équipe paiements
```

## awards.yml

Honours and awards, shown as gold cards at the end of the About section, newest first. The section only appears when the file has at least one entry. To also show an award as a badge in Education & Experience, add its short name to the matching role's `awards` list in `timeline.yml`.

* `name`: Name of the award
* `url`: Page about the award, such as an announcement of the winners (optional)
* `link_text`: The part of `name` that links to `url` (optional, defaults to the whole name)
* `issuer`: Who gave it
* `issuer_url`: Link for the issuer (optional)
* `year`: Year received
* `icon`: An emoji shown on the card (optional, defaults to 🏆)
* `description`: One sentence on what it was for (optional)
* `i18n`: Translations of `name`, `link_text`, `issuer` and `description`, per language (optional)

Example of an award:

```yml
- name: Example Prize
  url: https://example.com/prize-winners
  issuer: Example University
  issuer_url: https://example.com/
  year: 2024
  icon: "🏆"
  description: For outstanding results in the first year.
```

## Languages (i18n.yml)

The site exists in English (`/`), French (`/fr/`), Chinese (`/zh/`) and Vietnamese (`/vi/`). Each language is a page (`index.html`, `fr/index.html`, `zh/index.html`, `vi/index.html`) that sets `lang` in its front matter, and a button at the bottom left switches between them, keeping the section you are reading.

The English home page also picks a language by itself: if the visitor chose one with the button before (stored in the browser's `localStorage` as `site-lang`), it opens that one; otherwise it looks only at the browser's first language, and stays in English if the site doesn't have it. Links to `/fr/`, `/zh/` and `/vi/` always open as they are.

* `_data/i18n.yml` holds the interface text of each language: navigation, section titles, buttons, the bug-report form, month names and date format, and the translations of tags, project categories and language names. Placeholders between percent signs, like `%name%`, are filled in by the templates.
* The English About text, contact text and description stay in `_config.yml`; the other languages override them in `_data/i18n.yml`. The landing greeting ("Bienvenue! Welcome to ...") and the typed messages under it stay the same in every language.
* Content in the other data files is translated in place, with an `i18n` map on each item. Anything missing falls back to English. For example, in `projects.yml`:

```yml
- name: "Runtime Verification of Multi-Agent Systems"
  descr: "One paper on runtime verification ..."
  i18n:
    fr:
      name: "Vérification à l'exécution des systèmes multi-agents"
      descr: "Un article sur la vérification à l'exécution ..."
```

The same goes for `title` and `description` in `project_titles.yml`, the award fields in `awards.yml`, and the role fields in `timeline.yml`. To add a language, copy one block of `_data/i18n.yml` under a new code, add `<code>/index.html` with `lang: <code>` and `permalink: /<code>/`, and add `i18n` translations where you want them.
