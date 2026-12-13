# Unbound website

Static English landing page for [Unbound](https://github.com/ShayperCool/unbound).
The intended production origin is https://unboundengine.dev/. Fonts, icons and both terrain renders ship with the site.

## Local preview

From this directory, run `python3 -m http.server 8080 --bind 127.0.0.1`, then open
http://127.0.0.1:8080/. The page uses native ES modules, which need an HTTP origin.
There is no build step or package manager. The copy buttons use the Clipboard API
on localhost or HTTPS and fall back to selecting the command if permission is denied.

## Publishing

The tracked files can go straight to a static host. For GitHub Pages, publish
the repository root, set the custom domain to `unboundengine.dev` in Pages settings,
verify ownership and configure DNS following
[GitHub’s custom domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site).
Enable HTTPS before announcing the address. The .dev top-level domain requires HTTPS.
The canonical URL and social metadata in `index.html` already reference that origin.
The repository contains no DNS settings or deployment credentials.

Keep the release link, requirements and compatibility notes in sync with
the [engine README](https://github.com/ShayperCool/unbound#install).
Use a fresh capture of the first screen as `share.jpg` when its design changes.

## Comparison video

The opening media area is `#showreel` in `index.html`. Today it compares two
Unbound renders of a procedural mountain mesh with a native range control.
The plan is to show one project running in Unbound and then in Unity.

When the film is ready, put its files under `media/` and replace only the
`.scene` child of `#showreel` with a native player. For example, with an English
caption track and a 16:9 export, use

```html
<video controls playsinline preload="metadata" width="1920" height="1080"
       aria-label="The same project running in Unbound and Unity">
  <source src="media/comparison.mp4" type="video/mp4">
  <track kind="captions" src="media/comparison.en.vtt" srclang="en" label="English" default>
  <a href="media/comparison.mp4">Download the comparison video</a>
</video>
```

The video styles preserve its aspect ratio. The slider script runs only
when the comparison scene is present. Update the social image and its alt text
to match. No placeholder video or third-party player loads on the current page.

## Credits

* Site and original renders under the [MIT license](LICENSE). Unbound icon from the engine repository.
* Frontend components from [taste-skill](https://github.com/Leonxlnx/taste-skill) under [MIT](assets/LICENSE).
* [Host Grotesk](fonts/hostgrotesk-OFL.txt) and [JetBrains Mono](fonts/jetbrainsmono-OFL.txt) under the SIL Open Font License.
* [Icon sources](assets/icons/icons-credits.json) and [Lucide license](assets/icons/LUCIDE-LICENSE). GitHub retains its trademark.
* The example game lives in its own [public repository](https://github.com/ShayperCool/unbound-showcase).
