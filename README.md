# Unbound website

Static English landing page for [Unbound](https://github.com/ShayperCool/unbound).
The intended production origin is https://unboundengine.dev/. The site serves its own fonts, icons, screenshots and video.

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

## Showcase

The hero links to [the comparison recording](media/unbound-unity-skybell.mp4).
The same scene opens in Unity, runs in Unbound, then reopens in Unity.
The local MP4 is a 1920×1080 H.264 export at 30 fps with the original AAC audio.
Its metadata is at the start of the file so playback can begin during the download.

The browser initially loads a responsive WebP cover showing the project in the Unbound Editor.
On a click, `site.js` attaches the video source, opens the native dialog and starts playback.
Closing the dialog pauses the film. A playback error offers a download.
With scripts disabled, the cover links directly to the MP4.
When replacing the recording, update the duration and accessible labels in
`index.html` and check the download link inside `#film`.

## Workflow

The GUI tab opens by default. It shows adding a project from disk, opening it in
Unbound Hub and pressing Play in the editor. The three `media/hub-*.webp` images
come from an Unbound session with a procedural mountain scene.
The previews focus on the relevant controls on phones. Select any preview for the full screenshot.
The CLI tab covers running, editing, connecting an MCP client, testing and diagnostics.
Both views preserve the active step when switching tabs within the page.

## Credits

* Site code and original terrain renders under the [MIT license](LICENSE). Unbound icon from the engine repository.
* The Unbound project owner supplied the showcase recording and editor screenshot. The site code license does not grant rights to third-party material shown in the recording.
* Frontend components from [taste-skill](https://github.com/Leonxlnx/taste-skill) under [MIT](assets/LICENSE).
* [Host Grotesk](fonts/hostgrotesk-OFL.txt) and [JetBrains Mono](fonts/jetbrainsmono-OFL.txt) under the SIL Open Font License.
* [Icon sources](assets/icons/icons-credits.json) and [Lucide license](assets/icons/LUCIDE-LICENSE). GitHub retains its trademark.
* The example game lives in its own [public repository](https://github.com/ShayperCool/unbound-showcase).
