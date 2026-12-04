# OGI Web

Responsive static website for **Open Game Info (OGI)**.

Canonical game records, fixtures, and data validation live in
[opengameinfo/ogi-data](https://github.com/opengameinfo/ogi-data). This
repository owns only the browser experience, build integration, and GitHub
Pages deployment.

## Local development

Clone `ogi-data` next to this repository:

```text
C:\Source\ogi-web\
C:\Source\ogi-data\
```

Build the deployment artifact:

```sh
python scripts/build_site.py ..\ogi-data\games
```

Then serve the `website/` directory with any static HTTP server.

The build creates:

```text
website/
  games/       # deployment-only copies of ogi-data records
  generated/
    games.json # browse/search manifest
```

Both generated directories are ignored by Git.

Game detail pages present all available record metadata in structured sections.
The code icon in the detail card switches between that presentation and the
pretty-printed source JSON without leaving the page.

## Pages

The Pages workflow checks out `opengameinfo/ogi-data`, runs the build script, and
publishes only the resulting static artifact. A game record is available at a
path such as:

```text
/games/half-life-1998.json
```

The deployed site is hosted at [https://opengameinfo.github.io/ogi-web/](https://opengameinfo.github.io/ogi-web/):

```text
https://opengameinfo.github.io/ogi-web/
```

## License

MIT
