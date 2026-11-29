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

* `name`: Name of the university or work place
* `short`: Shorter name for the compact phone cards (optional, defaults to `name`)
* `url`: Link for the name
* `also`: Other organisations shown next to the name, each with a `name` and `url` (optional)
* `logo`: Path to a logo image, relative to `assets/img/` (optional)
* `date`: Overall time span as text, shown when a role has no `date` of its own
* `roles`: What you did there, in the order you want them listed. Each role has:
  * `title`: Role or degree
  * `topic`: What it was about, shown after the title (optional)
  * `short`: Shorter title for the compact phone cards (optional, defaults to `title`)
  * `type`: `education` or `experience`, which picks the lane
  * `from`: First month, as `"YYYY-MM"` in quotes, where the card starts on the time axis
  * `to`: Last month as `"YYYY-MM"`, or `present` (optional, defaults to `present`)
  * `date`: Time span of this role as text (optional, defaults to the entry's `date`)
  * `awards`: Awards for this role, shown as gold badges (optional). Each is either a short name, or a `name` with a `url` to make the badge a link
  * `details`: An extra line, hidden on compact phone cards (optional)
  * `tags`: List of keywords shown at the bottom of the card, hidden on compact phone cards (optional)

Example of a timeline entry:

```yml
- name: airbnb
  url: https://example.com/
  logo: "airbnb-logo.svg"
  date: Sep 2019 - Present
  roles:
    - title: Fullstack Developer
      topic: Payments team
      type: experience
      from: "2019-09"
      to: present
      tags:
        - React
        - Ruby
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
