# NOTT for Telegram macOS

Nótt, Rökkr and Dagr, the dark, graphite and light variants of [NOTT theme](https://github.com/nott-theme/nott), for Telegram for macOS.

<!-- screenshots -->
<p><img src="images/nott.png" alt="NOTT Nótt in Telegram for macOS"></p>

<p><img src="images/rokkr.png" alt="NOTT Rökkr in Telegram for macOS"></p>

<p><img src="images/dagr.png" alt="NOTT Dagr in Telegram for macOS"></p>
<!-- /screenshots -->

## Install

Telegram for macOS cannot open a theme file directly, so you make a theme from the file:

1. Download [`NOTT Nótt.palette`](NOTT%20Nótt.palette), [`NOTT Rökkr.palette`](NOTT%20Rökkr.palette) or [`NOTT Dagr.palette`](NOTT%20Dagr.palette).
2. In Telegram, open **Settings → Appearance → New Theme**, enter a name and click **Create**.
3. In **Edit Theme**, click **Create from File…** and choose the file.
4. Click **Save**.

The theme is saved to your Telegram account. Nobody else sees it unless you share its link.

Or apply a theme in one click: [NOTT Nótt](https://t.me/addtheme/hSEwk6kyGzLHTplm), [NOTT Rökkr](https://t.me/addtheme/qGTBvzwBN5b3CQkH), [NOTT Dagr](https://t.me/addtheme/bR3BhzmqVBAw0PYY).

### Chat background

The theme sets colours only, not a picture. For the picture behind the chats, download **Shift** from [nott-theme/wallpapers](https://github.com/nott-theme/wallpapers) or [nottlab.org/theme](https://nottlab.org/theme#wallpapers): `nott/shift-desktop.png` for Nótt, `rokkr/shift-desktop.png` for Rökkr, `dagr/shift-desktop.png` for Dagr. Then set it in **Settings → Appearance → Chat Wallpaper → Select From File**.

## Manual install

1. Download the `.palette` file for the variant you want.
2. Open Telegram and go to **Settings → Appearance**.
3. Click **New Theme**. Enter a name, for example `NOTT Nótt`, and click **Create**.
4. If **Edit Theme** does not open, right-click the new theme in the theme list and choose **Edit**.
5. Click **Create from File…** (or **Update from File…**) and choose the file. In the file dialog, press <kbd>⇧</kbd><kbd>⌘</kbd><kbd>G</kbd> to type a path.
6. The preview in the window shows the new colours. Click **Save** to apply them.
7. To switch back, choose another theme in **Settings → Appearance**. To delete NOTT, right-click it in the theme list and choose **Remove**.

For a chat background, take a picture from [nott-theme/wallpapers](https://github.com/nott-theme/wallpapers) and set it in **Settings → Appearance → Chat Wallpaper → Select From File**.

## Contributing

Issues and pull requests are welcome. The colours come from the palette in [nott-theme/nott](https://github.com/nott-theme/nott), so a colour change starts there.

The theme files are written by `scripts/build.mjs` from `palette.json`, a copy of that palette; do not edit them by hand. Run:

```bash
node scripts/build.mjs
```

The build checks the contrast of every text and icon pair. It fails below 4.5:1 for text or 3:1 for icons, unless the pair is a recorded exception. [DESIGN.md](DESIGN.md) explains each choice.

## License

[MIT](./LICENSE)
